/** Any try-on service can be plugged in by implementing this. Only this file knows FASHN's API. */
export type ErrorCode =
  | "photo_unclear" | "photo_rejected" | "photo_invalid" | "photo_missing" | "garment_unavailable" | "busy" | "daily_limit" | "site_limit"
  | "provider_busy" | "provider_down" | "provider_credit" | "provider_setup" | "timeout" | "storage" | "bad_request" | "not_found" | "signed_out";
export class TryOnError extends Error { code: ErrorCode; constructor(code: ErrorCode, detail = "") { super(detail || code); this.code = code; } }
export interface TryOnInput { person: Uint8Array; garment: Uint8Array; category: "tops" | "bottoms" | "one-pieces"; webhookUrl?: string }
export type JobState = { status: "processing" } | { status: "completed" } | { status: "failed"; code: ErrorCode; detail: string };
export interface VirtualTryOnProvider {
  readonly name: string;
  generateTryOn(input: TryOnInput): Promise<string>;
  getJobStatus(id: string): Promise<JobState>;
  retrieveResult(id: string): Promise<Uint8Array>;
  /** Resolves false when the service cannot stop a running job. The result is then ignored. */
  cancelJob(id: string): Promise<boolean>;
}
export const toBase64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const runtime: Record<string, ErrorCode> = { PoseError: "photo_unclear", ImageLoadError: "photo_invalid", ContentModerationError: "photo_rejected", InputValidationError: "bad_request", ThirdPartyError: "provider_down", UnavailableError: "provider_busy", PipelineError: "provider_down" };
/** FASHN Virtual Try-On v1.6. Pictures go as base64 and come back as base64, so no public link to a person ever exists. */
export class FashnProvider implements VirtualTryOnProvider {
  readonly name = "fashn-tryon-v1.6";
  private key: string; private mode: string; private http: typeof fetch;
  constructor(key: string, mode = "balanced", http: typeof fetch = fetch) { this.key = key; this.mode = mode; this.http = http; }
  private async call(path: string, init?: RequestInit) {
    let r: Response;
    try { r = await this.http(`https://api.fashn.ai/v1${path}`, { ...init, headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(25_000) }); } catch (e) { throw new TryOnError("provider_down", String(e)); }
    const body = await r.json().catch(() => null);
    if (r.ok && body) return body;
    const name = typeof body?.error === "string" ? body.error : body?.error?.name ?? "";
    throw new TryOnError(name === "OutOfCredits" ? "provider_credit" : r.status === 429 ? "provider_busy" : r.status === 401 || r.status === 403 ? "provider_setup" : r.status === 400 ? "bad_request" : r.status === 404 ? "not_found" : "provider_down", `${r.status} ${name}`);
  }
  async generateTryOn(i: TryOnInput) {
    const q = i.webhookUrl ? `?webhook_url=${encodeURIComponent(i.webhookUrl)}` : "", url = (b: Uint8Array) => `data:image/jpeg;base64,${toBase64(b)}`;
    const r = await this.call(`/run${q}`, { method: "POST", body: JSON.stringify({ model_name: "tryon-v1.6", inputs: { model_image: url(i.person), garment_image: url(i.garment), category: i.category, garment_photo_type: "flat-lay", mode: this.mode, moderation_level: "conservative", output_format: "jpeg", return_base64: true } }) });
    if (!r.id) throw new TryOnError("provider_down", "no id"); return String(r.id);
  }
  private status = (id: string) => this.call(`/status/${encodeURIComponent(id)}`);
  async getJobStatus(id: string): Promise<JobState> {
    const r = await this.status(id);
    if (r.status === "completed") return { status: "completed" };
    if (r.status === "failed") return { status: "failed", code: runtime[r.error?.name] ?? "provider_down", detail: String(r.error?.name ?? "unknown") };
    return { status: "processing" };
  }
  async retrieveResult(id: string) {
    const out = (await this.status(id)).output?.[0], m = typeof out === "string" && /^data:image\/\w+;base64,(.+)$/s.exec(out);
    if (!m) throw new TryOnError("provider_down", "no picture in result"); return fromBase64(m[1]);
  }
  async cancelJob() { return false; }
}
