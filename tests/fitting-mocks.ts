/** MOCK. For automated tests and local development only. Nothing here makes a real AI picture, and the site never loads it. */
import type { Job, Store } from "../supabase/functions/tryon/core.ts";
import { TryOnError, type ErrorCode, type JobState, type TryOnInput, type VirtualTryOnProvider } from "../supabase/functions/tryon/provider.ts";
/** Bytes with a valid JPG size header. */
export const tinyJpeg = (w: number, h: number) => new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, h >> 8, h & 255, w >> 8, w & 255, 3, 1, 34, 0, 2, 17, 1, 3, 17, 1, 0xff, 0xd9]);
export class MockProvider implements VirtualTryOnProvider {
  readonly name = "mock"; calls: TryOnInput[] = []; down: TryOnError | null = null; picture: (i: TryOnInput) => Uint8Array = () => tinyJpeg(864, 1296);
  private state = new Map<string, JobState>();
  async generateTryOn(i: TryOnInput) { if (this.down) throw this.down; this.calls.push(i); const id = `m${this.calls.length}`; this.state.set(id, { status: "processing" }); return id; }
  finish(code?: ErrorCode) { this.state.set(`m${this.calls.length}`, code ? { status: "failed", code, detail: "mock" } : { status: "completed" }); }
  async getJobStatus(id: string) { if (this.down) throw this.down; return this.state.get(id)!; }
  async retrieveResult(id: string) { return this.picture(this.calls[+id.slice(1) - 1]); }
  async cancelJob() { return false; }
}
/** Same rules as the database function, in memory. Tokens are user names. */
export function memoryStore(now: () => number) {
  const files = new Map<string, Uint8Array>(), photos = new Map<string, { user: string; path: string; status: string }>(), jobs = new Map<string, Job & { ip: string | null }>(), limits = { user: 5, ip: 20, total: 60 };
  const photo = (user: string, id: string, data: Uint8Array, path = `${user}/photos/p.jpg`) => { photos.set(id, { user, path, status: "uploaded" }); files.set(path, data); };
  const store: Store = {
    async user(t) { return t || null; },
    async photoPath(u, id) { const p = photos.get(id); return p?.user === u ? p.path : null; },
    async markPhoto(id, s) { const p = photos.get(id); if (p) p.status = s; },
    async claim(a) { const day = [...jobs.values()].filter((j) => now() - Date.parse(j.created_at) < 864e5), mine = day.filter((j) => j.user_id === a.user); if (mine.some((j) => j.job_status === "processing")) return { refused: "busy" }; if (mine.filter((j) => j.job_status !== "failed").length >= limits.user || day.filter((j) => j.ip === a.ip).length >= limits.ip) return { refused: "daily_limit" }; if (day.reduce((n, j) => n + j.steps, 0) + a.steps > limits.total) return { refused: "site_limit" }; const id = crypto.randomUUID(), t = new Date(now()).toISOString(); jobs.set(id, { id, user_id: a.user, source_photo_id: a.photo, garments: a.garments, steps: a.steps, step: 0, provider_job_id: null, job_status: "processing", error_code: null, generated_image_path: null, created_at: t, updated_at: t, ip: a.ip }); return { id }; },
    async job(id) { const j = jobs.get(id); return j ? { ...j } : null; },
    async advance(id, holds, patch) { const j = jobs.get(id); if (!j || j.job_status !== "processing" || j.provider_job_id !== holds) return false; Object.assign(j, patch, { updated_at: new Date(now()).toISOString() }); return true; },
    async read(p) { const f = files.get(p); if (!f) throw new Error("missing"); return f; },
    async write(p, b) { files.set(p, b); },
    async sign(p) { return `https://files.test/${p}?token=x`; },
    async erase(u, id) { for (const [k, p] of photos) if (p.user === u && (!id || k === id)) { files.delete(p.path); for (const [jk, j] of jobs) if (j.source_photo_id === k) { if (j.generated_image_path) files.delete(j.generated_image_path); jobs.delete(jk); } photos.delete(k); } },
    async eraseExpired() { return 0; },
  };
  return { store, files, photos, jobs, limits, photo };
}
