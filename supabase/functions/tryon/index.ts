import { createClient } from "npm:@supabase/supabase-js@2";
import { handle, type Garment, type Job, type Store } from "./core.ts";
import { FashnProvider, TryOnError, type ErrorCode } from "./provider.ts";
import garments from "./garments.json" with { type: "json" };

const env = (k: string, d = "") => Deno.env.get(k) ?? d, num = (k: string, d: number) => { const n = parseInt(env(k), 10); return Number.isFinite(n) && n >= 0 ? n : d; };
const url = env("SUPABASE_URL"), db = createClient(url, env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } }), files = db.storage.from("fitting");
const must = <T>(r: { data: T; error: unknown }) => { if (r.error) throw new Error(JSON.stringify(r.error)); return r.data; };
const COLS = "id,user_id,source_photo_id,garments,steps,step,provider_job_id,job_status,error_code,generated_image_path,created_at,updated_at";
/** Files first. If that fails the rows stay, so the next cleanup still knows what to remove. */
async function drop(photos: { id: string; storage_path: string }[]) {
  if (!photos.length) return;
  const jobs = must(await db.from("tryon_jobs").select("generated_image_path").in("source_photo_id", photos.map((p) => p.id))) as { generated_image_path: string | null }[];
  must(await files.remove([...photos.map((p) => p.storage_path), ...jobs.flatMap((j) => j.generated_image_path ?? [])]));
  must(await db.from("fitting_photos").delete().in("id", photos.map((p) => p.id)));
}
const store: Store = {
  async user(t) { if (!t) return null; const { data } = await db.auth.getUser(t); return data.user?.id ?? null; },
  async photoPath(user, id) { return (must(await db.from("fitting_photos").select("storage_path").eq("id", id).eq("user_id", user).maybeSingle()) as { storage_path: string } | null)?.storage_path ?? null; },
  async markPhoto(id, s) { must(await db.from("fitting_photos").update({ processing_status: s }).eq("id", id)); },
  async claim(a) {
    const r = (must(await db.rpc("claim_tryon", { p_user: a.user, p_photo: a.photo, p_garments: a.garments, p_steps: a.steps, p_provider: a.provider, p_ip: a.ip, p_user_limit: num("TRYON_USER_DAILY", 5), p_ip_limit: num("TRYON_IP_DAILY", 20), p_total_limit: num("TRYON_SITE_DAILY", 60) })) as { job_id: string | null; refused: ErrorCode | null }[])[0];
    return r.job_id ? { id: r.job_id } : { refused: r.refused ?? "storage" };
  },
  async job(id) { return must(await db.from("tryon_jobs").select(COLS).eq("id", id).maybeSingle()) as Job | null; },
  async advance(id, holds, patch) { const q = db.from("tryon_jobs").update(patch).eq("id", id).eq("job_status", "processing"); return (must(await (holds === null ? q.is("provider_job_id", null) : q.eq("provider_job_id", holds)).select("id")) as unknown[]).length === 1; },
  async read(p) { return new Uint8Array(await (must(await files.download(p)) as Blob).arrayBuffer()); },
  async write(p, d) { must(await files.upload(p, d, { contentType: "image/jpeg", upsert: true })); },
  async sign(p, s) { return (must(await files.createSignedUrl(p, s)) as { signedUrl: string }).signedUrl; },
  async erase(user, photo) {
    const q = db.from("fitting_photos").select("id,storage_path").eq("user_id", user), list = must(await (photo ? q.eq("id", photo) : q)) as { id: string; storage_path: string }[]; await drop(list);
    if (photo) return;
    for (const dir of ["photos", "results"]) { const left = must(await files.list(`${user}/${dir}`, { limit: 1000 })) as { name: string }[]; if (left.length) must(await files.remove(left.map((f) => `${user}/${dir}/${f.name}`))); }
    must(await db.from("saved_outfits").delete().eq("user_id", user)); must(await db.from("fitting_profiles").delete().eq("user_id", user));
  },
  async eraseExpired() { const list = must(await db.from("fitting_photos").select("id,storage_path").lt("retention_expiry", new Date().toISOString()).limit(200)) as { id: string; storage_path: string }[]; await drop(list); return list.length; },
};
const key = env("FASHN_API_KEY"), site = env("SITE_URL").replace(/\/$/, ""), secret = env("TRYON_SECRET");
Deno.serve((req) => {
  if (!secret || !site) return new Response(JSON.stringify({ error: "provider_setup" }), { status: 503 });
  return handle(req, {
    store, provider: key ? new FashnProvider(key, env("TRYON_MODE", "balanced")) : null, garments: garments as Record<string, Garment>,
    async garmentImage(p) { const r = await fetch(`${site}/${p}`, { signal: AbortSignal.timeout(15_000) }); if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) throw new TryOnError("garment_unavailable"); return new Uint8Array(await r.arrayBuffer()); },
    origins: env("ALLOWED_ORIGINS").split(",").map((s) => s.trim()).filter(Boolean), secret, cronSecret: env("CRON_SECRET"), selfUrl: `${url}/functions/v1/tryon`,
    log: (e) => console.log(JSON.stringify(e)), now: () => Date.now(),
  });
});
