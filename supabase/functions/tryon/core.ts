/** Request handling without any platform calls, so it runs the same in Supabase and in the tests. */
import { TryOnError, type ErrorCode, type VirtualTryOnProvider } from "./provider.ts";

export interface Garment { slot: string; steps: { category: "tops" | "bottoms" | "one-pieces"; image: string }[] }
export interface Job { id: string; user_id: string; source_photo_id: string; garments: string[]; steps: number; step: number; provider_job_id: string | null; job_status: "processing" | "completed" | "failed" | "canceled"; error_code: string | null; generated_image_path: string | null; created_at: string; updated_at: string }
export interface Store {
  user(token: string): Promise<string | null>;
  photoPath(user: string, id: string): Promise<string | null>;
  markPhoto(id: string, status: "accepted" | "rejected"): Promise<void>;
  claim(a: { user: string; photo: string; garments: string[]; steps: number; provider: string; ip: string | null }): Promise<{ id: string } | { refused: ErrorCode }>;
  job(id: string): Promise<Job | null>;
  /** Writes only if the job is still processing and still holds this provider id. False means another request got there first. */
  advance(id: string, holds: string | null, patch: Partial<Job> & { completed_at?: string }): Promise<boolean>;
  read(path: string): Promise<Uint8Array>;
  write(path: string, data: Uint8Array): Promise<void>;
  sign(path: string, seconds: number): Promise<string>;
  /** Removes files and rows: one photo with its results, or everything a person has. */
  erase(user: string, photo?: string): Promise<void>;
  eraseExpired(): Promise<number>;
}
export interface Deps { store: Store; provider: VirtualTryOnProvider | null; garments: Record<string, Garment>; garmentImage(path: string): Promise<Uint8Array>; origins: string[]; secret: string; cronSecret: string; selfUrl: string; log(e: Record<string, unknown>): void; now(): number }

const ORDER: Record<string, number> = { bottom: 0, set: 1, top: 2, outer: 3 };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const JOB_LIFE = 6 * 60_000, LEASE = 75_000;
const http: Partial<Record<ErrorCode, number>> = { signed_out: 401, not_found: 404, photo_missing: 404, busy: 409, daily_limit: 429, site_limit: 429, provider_busy: 503, provider_down: 502, provider_credit: 503, provider_setup: 503, storage: 500 };

/** Trousers first, then tops, then the jacket over them. */
export function plan(keys: string[], garments: Record<string, Garment>) {
  const list = keys.map((k) => (Object.hasOwn(garments, k) ? garments[k] : null));
  if (!keys.length || keys.length > 4 || list.some((g) => !g)) throw new TryOnError("garment_unavailable");
  const slots = list.map((g) => g!.slot), clash = new Set(slots).size !== slots.length || (slots.includes("set") && (slots.includes("top") || slots.includes("bottom")));
  if (clash) throw new TryOnError("bad_request", "two garments in one slot");
  return list.map((g) => g!).sort((a, b) => ORDER[a.slot] - ORDER[b.slot]).flatMap((g) => g.steps);
}
/** Size of a JPG from its header. Null when the bytes are not a JPG, whatever the file name says. */
export function jpegSize(b: Uint8Array): [number, number] | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) return null; const m = b[i + 1]; if (m === 0xff) { i++; continue; } if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [(b[i + 7] << 8) | b[i + 8], (b[i + 5] << 8) | b[i + 6]]; i += 2 + ((b[i + 2] << 8) | b[i + 3]); }
  return null;
}
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function sign(secret: string, text: string) { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text))); }
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function submit(d: Deps, job: Job, person: Uint8Array, step: number) {
  const s = plan(job.garments, d.garments)[step];
  const garment = await d.garmentImage(s.image).catch(() => { throw new TryOnError("garment_unavailable"); });
  return d.provider!.generateTryOn({ person, garment, category: s.category, webhookUrl: d.selfUrl ? `${d.selfUrl}?job=${job.id}&key=${await sign(d.secret, job.id)}` : undefined });
}
/** Moves a job forward if the provider has finished a piece. Safe to call from polling and from the webhook at the same time. */
export async function move(d: Deps, job: Job): Promise<Job> {
  if (job.job_status !== "processing" || !d.provider) return job;
  const held = job.provider_job_id, at = d.now(), fail = async (code: ErrorCode, holds: string | null, detail = "") => { await d.store.advance(job.id, holds, { job_status: "failed", error_code: code, completed_at: new Date(d.now()).toISOString() }); d.log({ event: "tryon_failed", job: job.id, step: job.step, code, detail }); };
  let holds = held;
  try {
    if (at - Date.parse(job.created_at) > JOB_LIFE || (!held && at - Date.parse(job.updated_at) > LEASE)) await fail("timeout", held);
    else if (held) {
      const s = await d.provider.getJobStatus(held);
      if (s.status === "failed") { if (s.code.startsWith("photo_") && job.step === 0) await d.store.markPhoto(job.source_photo_id, s.code === "photo_rejected" ? "rejected" : "accepted"); await fail(s.code, held, s.detail); }
      if (s.status === "completed" && (await d.store.advance(job.id, held, { provider_job_id: null }))) {
        holds = null;
        const picture = await d.provider.retrieveResult(held);
        if (job.step + 1 < job.steps) { const next = await submit(d, job, picture, job.step + 1); await d.store.advance(job.id, null, { step: job.step + 1, provider_job_id: next }); }
        else { const path = `${job.user_id}/results/${job.id}.jpg`; await d.store.write(path, picture).catch(() => { throw new TryOnError("storage"); }); await d.store.advance(job.id, null, { step: job.steps, job_status: "completed", generated_image_path: path, completed_at: new Date(d.now()).toISOString() }); d.log({ event: "tryon_done", job: job.id, steps: job.steps, ms: d.now() - Date.parse(job.created_at) }); }
      }
    }
  } catch (e) {
    const code = e instanceof TryOnError ? e.code : "provider_down";
    // A status check that could not get through is tried again on the next poll. Anything after that point ends the job.
    if (holds === null) await fail(code, null, String(e)); else d.log({ event: "tryon_retry", job: job.id, code });
  }
  return (await d.store.job(job.id)) ?? job;
}
async function shape(d: Deps, j: Job) { return { id: j.id, status: j.job_status, step: Math.min(j.step + 1, j.steps), steps: j.steps, error: j.error_code, garments: j.garments, url: j.job_status === "completed" && j.generated_image_path ? await d.store.sign(j.generated_image_path, 600) : null }; }

export async function handle(req: Request, d: Deps): Promise<Response> {
  const origin = req.headers.get("origin") ?? "", ok = d.origins.includes(origin);
  const cors: Record<string, string> = { Vary: "Origin", "Cache-Control": "no-store", ...(ok ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST" } : {}) };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply({ error: "bad_request" }, 405);
  try {
    const url = new URL(req.url), hook = url.searchParams.get("job");
    if (hook) { // Provider webhook. Its body is ignored: it only tells us to go and ask.
      if (!UUID.test(hook) || !same(url.searchParams.get("key") ?? "", await sign(d.secret, hook))) return reply({ error: "not_found" }, 404);
      const j = await d.store.job(hook); if (j) await move(d, j); return reply({ ok: true });
    }
    const text = await req.text(); if (text.length > 4000) throw new TryOnError("bad_request");
    let b: Record<string, unknown>; try { b = JSON.parse(text); } catch { throw new TryOnError("bad_request"); } if (!b || typeof b !== "object") throw new TryOnError("bad_request");
    if (b.action === "cleanup") { if (!d.cronSecret || !same(req.headers.get("x-cron-secret") ?? "", d.cronSecret)) throw new TryOnError("not_found"); return reply({ removed: await d.store.eraseExpired() }); }
    if (origin && !ok) throw new TryOnError("not_found");
    const user = await d.store.user((req.headers.get("authorization") ?? "").replace(/^Bearer\s*/i, "")); if (!user) throw new TryOnError("signed_out");
    const id = (v: unknown) => { if (typeof v !== "string" || !UUID.test(v)) throw new TryOnError("bad_request"); return v; };
    const own = async () => { const j = await d.store.job(id(b.job)); if (!j || j.user_id !== user) throw new TryOnError("not_found"); return j; };
    switch (b.action) {
      case "generate": {
        if (!d.provider) throw new TryOnError("provider_setup");
        const keys = Array.isArray(b.garments) ? b.garments.filter((x): x is string => typeof x === "string") : [], steps = plan(keys, d.garments), photo = id(b.photo);
        const path = await d.store.photoPath(user, photo); if (!path) throw new TryOnError("photo_missing");
        const person = await d.store.read(path).catch(() => { throw new TryOnError("photo_missing"); }), size = jpegSize(person);
        if (!size || Math.min(...size) < 400 || Math.max(...size) > 4000 || size[1] < size[0]) { await d.store.markPhoto(photo, "rejected"); throw new TryOnError("photo_invalid"); }
        const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
        const c = await d.store.claim({ user, photo, garments: keys, steps: steps.length, provider: d.provider.name, ip: ip ? await sign(d.secret, `ip:${ip}`) : null }); if ("refused" in c) throw new TryOnError(c.refused);
        const job = (await d.store.job(c.id))!;
        try { const pid = await submit(d, job, person, 0); await d.store.advance(job.id, null, { provider_job_id: pid }); } catch (e) { const code = e instanceof TryOnError ? e.code : "provider_down"; await d.store.advance(job.id, null, { job_status: "failed", error_code: code, completed_at: new Date(d.now()).toISOString() }); d.log({ event: "tryon_failed", job: job.id, step: 0, code, detail: String(e) }); throw e; }
        return reply(await shape(d, (await d.store.job(job.id))!), 202);
      }
      case "status": return reply(await shape(d, await move(d, await own())));
      case "cancel": { const j = await own(); if (j.job_status === "processing") { if (j.provider_job_id) await d.provider?.cancelJob(j.provider_job_id).catch(() => false); await d.store.advance(j.id, j.provider_job_id, { job_status: "canceled", completed_at: new Date(d.now()).toISOString() }); } return reply(await shape(d, (await d.store.job(j.id))!)); }
      case "delete_photo": await d.store.erase(user, id(b.photo)); return reply({ ok: true });
      case "delete_all": await d.store.erase(user); return reply({ ok: true });
      default: throw new TryOnError("bad_request");
    }
  } catch (e) {
    const code = e instanceof TryOnError ? e.code : "storage"; if (!(e instanceof TryOnError)) d.log({ event: "tryon_error", detail: String(e) });
    return reply({ error: code }, http[code] ?? 400);
  }
}
