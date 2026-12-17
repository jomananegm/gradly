"use client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CONSENT } from "@/data/fitting";
import { garmentKeys, type Outfit } from "./catalog";
import { pictures } from "./photo";
import { fit, type Fit, type SavedLook } from "./store";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** AI pictures are on only when the private backend is connected. See docs/FITTING-ROOM.md. */
export const aiReady = !!url && !!key;
export class ApiError extends Error { constructor(public code: string) { super(code); } }
const copy: Record<string, [string, "retry" | "photo" | "wait"]> = {
  photo_unclear: ["We could not find a full body in your photo. Use one that shows you standing, head to shoes.", "photo"], photo_rejected: ["This photo cannot be used. Choose a different one.", "photo"], photo_invalid: ["This photo did not open on our side. Upload it again or choose another.", "photo"], photo_missing: ["Your photo is no longer saved with us. Upload it again.", "photo"],
  garment_unavailable: ["One of these pieces has no try-on picture yet. Change it and try again.", "wait"], busy: ["Your last picture is still being made. Wait for it to finish.", "wait"], daily_limit: ["You have used all your pictures for today. Come back tomorrow.", "wait"], site_limit: ["The fitting room is full for today. Come back tomorrow.", "wait"],
  provider_busy: ["The fitting room is busy. Try again in a minute.", "retry"], provider_down: ["The picture did not come out. Try again.", "retry"], provider_credit: ["AI pictures are paused for now. Your outfit is still here.", "wait"], provider_setup: ["AI pictures are not open yet. Your outfit is still here.", "wait"],
  timeout: ["This took too long, so we stopped it. Try again.", "retry"], offline: ["You seem to be offline. Check your connection and try again.", "retry"], canceled: ["Stopped. Your outfit is still here.", "retry"],
};
export const explain = (code: string) => { const [text, next] = copy[code] ?? ["Something went wrong on our side. Try again.", "retry"]; return { text, next }; };
let client: Promise<SupabaseClient> | null = null;
const db = () => (client ??= import("@supabase/supabase-js").then((m) => m.createClient(url, key, { auth: { storageKey: "gradly.fitting.session" } })));
/** Anonymous account: no email, no password. It only separates one visitor's files from another's. */
async function me(create = true) { const c = await db(), { data } = await c.auth.getSession(); if (data.session) return { c, id: data.session.user.id }; if (!create) return null; const r = await c.auth.signInAnonymously(); if (r.error || !r.data.user) throw new ApiError(navigator.onLine ? "provider_setup" : "offline"); return { c, id: r.data.user.id }; }
interface Remote { id: string; status: "processing" | "completed" | "failed" | "canceled"; step: number; steps: number; error: string | null; url: string | null }
async function call<T>(body: object): Promise<T> {
  const m = (await me())!, { data } = await m.c.auth.getSession(); let r: Response;
  try { r = await fetch(`${url}/functions/v1/tryon`, { method: "POST", headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${data.session!.access_token}` }, body: JSON.stringify(body) }); } catch { throw new ApiError("offline"); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new ApiError(j.error ?? "storage"); return j as T;
}
/** Uploads the photo once and reuses it for every later outfit. */
async function sendPhoto(): Promise<string> {
  const have = fit.get().remote; if (have) return have;
  const b = await pictures.get("photo"); if (!b) throw new ApiError("photo_missing");
  const m = (await me())!, id = crypto.randomUUID(), path = `${m.id}/photos/${id}.jpg`;
  if ((await m.c.from("fitting_photos").insert({ id, storage_path: path, consent_version: CONSENT })).error) throw new ApiError("storage");
  if ((await m.c.storage.from("fitting").upload(path, b, { contentType: "image/jpeg" })).error) throw new ApiError("storage");
  fit.set({ remote: id }); return id;
}
const wait = (ms: number, s: AbortSignal) => new Promise<void>((ok) => { const t = setTimeout(ok, ms); s.addEventListener("abort", () => { clearTimeout(t); ok(); }, { once: true }); });
export type Phase = { at: "sending" } | { at: "working"; step: number; steps: number };
/** Waits for a job with growing pauses. The job lives on the server, so leaving the page does not lose it. */
export async function follow(id: string, tell: (p: Phase) => void, signal: AbortSignal): Promise<string | null> {
  const t0 = Date.now(); let pause = 1800, misses = 0;
  while (!signal.aborted) {
    await wait(pause, signal); if (signal.aborted) return null; pause = Math.min(pause * 1.25, 6000);
    let j: Remote; try { j = await call<Remote>({ action: "status", job: id }); misses = 0; } catch (e) { if (e instanceof ApiError && !["offline", "storage"].includes(e.code)) { fit.set({ job: null }); throw e; } if (++misses > 6) throw e; continue; }
    if (j.status === "processing") { tell({ at: "working", step: j.step, steps: j.steps }); if (Date.now() - t0 > 7 * 60_000) { fit.set({ job: null }); throw new ApiError("timeout"); } continue; }
    if (j.status === "completed" && j.url) { const r = await fetch(j.url).catch(() => null); if (!r?.ok) { if (++misses > 6) throw new ApiError("storage"); continue; } await pictures.set(`result:${id}`, await r.blob()); fit.set({ job: null }); return id; }
    fit.set({ job: null }); throw new ApiError(j.status === "canceled" ? "canceled" : j.error ?? "provider_down");
  }
  return null;
}
export async function generate(o: Outfit, tell: (p: Phase) => void, signal: AbortSignal) {
  tell({ at: "sending" }); const photo = await sendPhoto(); if (signal.aborted) return null;
  let j: Remote; try { j = await call<Remote>({ action: "generate", photo, garments: garmentKeys(o) }); } catch (e) { if (e instanceof ApiError && e.code.startsWith("photo_")) fit.set({ remote: null }); throw e; }
  fit.set({ job: { id: j.id, outfit: o } }); tell({ at: "working", step: j.step, steps: j.steps });
  return follow(j.id, tell, signal);
}
export async function cancel(id: string) { fit.set({ job: null }); await call({ action: "cancel", job: id }).catch(() => {}); }
/** Copies answers and looks to the private account once it exists. The browser copy stays the working one. */
export async function syncProfile(s: Fit) {
  if (!aiReady) return; const m = await me(false).catch(() => null); if (!m) return; const n = (v: string) => (v ? +v : null);
  await m.c.from("fitting_profiles").upsert({ user_id: m.id, height_cm: n(s.profile.height), weight_kg: n(s.profile.weight), body_shape: s.profile.shape, skin_tone: s.profile.tone, body_frame: s.profile.cut, preferred_styles: s.prefs.styles, preferred_colors: s.prefs.likes, avoided_colors: s.prefs.avoids, usual_clothes: s.prefs.usual, fit_preference: s.prefs.fit, top_size: s.prefs.top || null, bottom_size: s.prefs.bottom || null });
}
export async function syncLook(l: SavedLook, gone = false) {
  if (!aiReady) return; const m = await me(false).catch(() => null); if (!m) return;
  if (gone) await m.c.from("saved_outfits").delete().eq("id", l.id); else await m.c.from("saved_outfits").upsert({ id: l.id, outfit_name: l.name, outfit: l.outfit, job_id: l.job ?? null });
}
/** After the photo changes: the old one and its pictures leave the server. Pictures saved on this device stay. */
export async function dropRemotePhoto() { const id = fit.get().remote; fit.set({ remote: null, job: null }); if (aiReady && id) await call({ action: "delete_photo", photo: id }).catch(() => {}); }
/** Removes the photo and every picture made from it, here and on the server. Throws if the server part did not finish. */
export async function forgetPhoto() {
  const id = fit.get().remote; if (aiReady && id) await call({ action: "delete_photo", photo: id });
  await pictures.clear(); fit.set((s) => ({ remote: null, job: null, results: [], looks: s.looks.map((l) => ({ ...l, result: undefined, job: undefined })) }));
}
export async function forgetAll() { if (aiReady && (await me(false).catch(() => null))) await call({ action: "delete_all" }); await pictures.clear(); fit.reset(); }
