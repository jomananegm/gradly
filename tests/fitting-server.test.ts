import { beforeEach, describe, expect, it } from "vitest";
import garments from "../supabase/functions/tryon/garments.json";
import { handle, jpegSize, plan, sign, type Deps, type Garment, type Job } from "../supabase/functions/tryon/core.ts";
import { FashnProvider, TryOnError } from "../supabase/functions/tryon/provider.ts";
import { MockProvider, memoryStore, tinyJpeg } from "./fitting-mocks.ts";
import { pieces, garmentKeys, wear, without, cleanOutfit, suggest, type Outfit } from "@/lib/fitting/catalog";
import { blank, cleanNumber, prefErrors, profileErrors, restore } from "@/lib/fitting/store";
import { combos } from "@/data/fitting";
import { existsSync } from "node:fs";

const G = garments as Record<string, Garment>, SITE = "https://shop.test";
let db: ReturnType<typeof memoryStore>, ai: MockProvider, now: number, d: Deps, logs: Record<string, unknown>[];
beforeEach(() => { now = 1_800_000_000_000; logs = []; db = memoryStore(() => now); ai = new MockProvider(); d = { store: db.store, provider: ai, garments: G, garmentImage: async () => tinyJpeg(900, 1200), origins: [SITE], secret: "s3cret", cronSecret: "cron", selfUrl: "https://fn.test/tryon", log: (e) => logs.push(e), now: () => now }; db.photo("A", "a0000000-0000-4000-8000-000000000001", tinyJpeg(800, 1200)); db.photo("B", "b0000000-0000-4000-8000-000000000001", tinyJpeg(800, 1200)); });
const PA = "a0000000-0000-4000-8000-000000000001", PB = "b0000000-0000-4000-8000-000000000001";
const call = async (body: object | string, token = "A", h: Record<string, string> = {}, url = "https://fn.test/tryon") => { const r = await handle(new Request(url, { method: "POST", headers: { origin: SITE, authorization: `Bearer ${token}`, "x-forwarded-for": "1.2.3.4", ...h }, body: typeof body === "string" ? body : JSON.stringify(body) }), d); return { code: r.status, headers: r.headers, body: await r.json() }; };
const look = ["faculty-varsity-jacket:navy-ivory", "major-graphic-tee:ivory", "campus-skirt:navy"];

describe("try-on jobs", () => {
  it("dresses in order, one piece at a time, and returns a short-lived link", async () => {
    const a = await call({ action: "generate", photo: PA, garments: look }); expect(a.code).toBe(202); expect(a.body).toMatchObject({ status: "processing", step: 1, steps: 3, url: null });
    for (let i = 0; i < 3; i++) { ai.finish(); await call({ action: "status", job: a.body.id }); }
    const z = await call({ action: "status", job: a.body.id }); expect(z.body.status).toBe("completed"); expect(z.body.url).toContain(`A/results/${a.body.id}.jpg`); expect(ai.calls.map((c) => c.category)).toEqual(["bottoms", "tops", "tops"]);
  });
  it("moves once when polling and the webhook arrive together", async () => {
    const a = await call({ action: "generate", photo: PA, garments: look.slice(1) }); ai.finish(); const hook = `https://fn.test/tryon?job=${a.body.id}&key=${await sign("s3cret", a.body.id)}`;
    await Promise.all([call({ action: "status", job: a.body.id }), call("{}", "", {}, hook), call({ action: "status", job: a.body.id })]); expect(ai.calls).toHaveLength(2);
  });
  it("keeps people out of each other's jobs and photos", async () => {
    expect((await call({ action: "generate", photo: PB, garments: look })).body.error).toBe("photo_missing");
    const b = await call({ action: "generate", photo: PB, garments: look }, "B"); for (const action of ["status", "cancel"]) expect((await call({ action, job: b.body.id })).code).toBe(404);
    await call({ action: "delete_photo", photo: PB }); expect(db.files.has("B/photos/p.jpg")).toBe(true);
  });
  it("refuses strangers, other sites, forged webhooks and cleanup without the key", async () => {
    expect((await call({ action: "generate", photo: PA, garments: look }, "")).code).toBe(401); expect((await call({ action: "generate", photo: PA, garments: look }, "A", { origin: "https://evil.test" })).code).toBe(404); expect(ai.calls).toHaveLength(0);
    expect((await call("{}", "", {}, `https://fn.test/tryon?job=${PA}&key=nope`)).code).toBe(404); expect((await call({ action: "cleanup" })).code).toBe(404); expect((await call({ action: "cleanup" }, "", { "x-cron-secret": "cron" })).body).toEqual({ removed: 0 });
    expect((await call("{}", "A", { origin: "https://evil.test" })).headers.get("access-control-allow-origin")).toBeNull();
  });
  it("checks garments and the photo before spending a credit", async () => {
    for (const g of [[], ["nope:red"], ["__proto__"], ["capital-hoodie:navy", "faculty-hoodie:ivory"], ["campus-sweat-set:navy", "capital-hoodie:navy"]]) expect((await call({ action: "generate", photo: PA, garments: g })).code).toBe(400);
    db.photo("A", PA, new TextEncoder().encode("<svg onload=alert(1)>")); expect((await call({ action: "generate", photo: PA, garments: look })).body.error).toBe("photo_invalid"); db.photo("A", PA, tinyJpeg(1200, 800)); expect((await call({ action: "generate", photo: PA, garments: look })).body.error).toBe("photo_invalid"); expect(ai.calls).toHaveLength(0);
  });
  it("allows one job at a time, then applies the daily limits", async () => {
    const one = { action: "generate", photo: PA, garments: ["capital-hoodie:navy"] }; let a = await call(one); expect((await call(one)).body.error).toBe("busy");
    for (let i = 0; i < 5; i++) { ai.finish(); await call({ action: "status", job: a.body.id }); a = await call(one); } expect(a.body.error).toBe("daily_limit"); now += 25 * 3600_000; expect((await call(one)).code).toBe(202);
    db.limits.total = 2; expect((await call({ action: "generate", photo: PB, garments: look }, "B")).body.error).toBe("site_limit");
  });
  it.each([["PoseError", "photo_unclear"], ["ContentModerationError", "photo_rejected"], ["PipelineError", "provider_down"], ["UnavailableError", "provider_busy"]])("explains %s", async (name, code) => {
    const f = new FashnProvider("k", "balanced", (async () => Response.json({ id: "1", status: "failed", error: { name } })) as typeof fetch); expect(await f.getJobStatus("1")).toMatchObject({ status: "failed", code });
  });
  it("reports credit, key and rate problems without leaking the key", async () => {
    for (const [status, error, code] of [[429, "OutOfCredits", "provider_credit"], [429, "RateLimitExceeded", "provider_busy"], [401, "UnauthorizedAccess", "provider_setup"], [500, "InternalServerError", "provider_down"]] as const) { d.provider = new FashnProvider("SECRET-KEY", "balanced", (async () => Response.json({ error }, { status })) as typeof fetch); const r = await call({ action: "generate", photo: PA, garments: look }); expect(r.body).toEqual({ error: code }); expect(JSON.stringify(logs)).not.toContain("SECRET-KEY"); }
  });
  it("sends FASHN the documented request", async () => {
    let u = "", b: { model_name: string; inputs: Record<string, unknown> } | null = null; const f = new FashnProvider("k", "quality", (async (x: string, i: RequestInit) => { u = x; b = JSON.parse(i.body as string); return Response.json({ id: "77", error: null }); }) as unknown as typeof fetch);
    expect(await f.generateTryOn({ person: tinyJpeg(8, 8), garment: tinyJpeg(8, 8), category: "tops", webhookUrl: "https://x.test/?a=1&b=2" })).toBe("77"); expect(u).toBe("https://api.fashn.ai/v1/run?webhook_url=https%3A%2F%2Fx.test%2F%3Fa%3D1%26b%3D2"); expect(b!.model_name).toBe("tryon-v1.6"); expect(b!.inputs).toMatchObject({ category: "tops", mode: "quality", return_base64: true, garment_photo_type: "flat-lay" }); expect(String(b!.inputs.model_image)).toMatch(/^data:image\/jpeg;base64,/);
  });
  it("survives a short outage, and stops a job that hangs", async () => {
    const a = await call({ action: "generate", photo: PA, garments: look }); ai.down = new TryOnError("provider_down"); expect((await call({ action: "status", job: a.body.id })).body.status).toBe("processing"); ai.down = null; now += 7 * 60_000; expect((await call({ action: "status", job: a.body.id })).body).toMatchObject({ status: "failed", error: "timeout" });
  });
  it("cancels, deletes and expires everything tied to a photo", async () => {
    const a = await call({ action: "generate", photo: PA, garments: ["capital-hoodie:navy"] }); expect((await call({ action: "cancel", job: a.body.id })).body.status).toBe("canceled"); ai.finish(); expect((await call({ action: "status", job: a.body.id })).body.status).toBe("canceled");
    const b = await call({ action: "generate", photo: PA, garments: ["capital-hoodie:navy"] }); ai.finish(); await call({ action: "status", job: b.body.id }); expect(db.files.has(`A/results/${b.body.id}.jpg`)).toBe(true); await call({ action: "delete_photo", photo: PA }); expect([...db.files.keys()].some((k) => k.startsWith("A/"))).toBe(false);
  });
  it("says so when no AI service is connected", async () => { d.provider = null; expect((await call({ action: "generate", photo: PA, garments: look })).body.error).toBe("provider_setup"); });
  it("reads JPG size from the bytes", () => { expect(jpegSize(tinyJpeg(640, 960))).toEqual([640, 960]); expect(jpegSize(new Uint8Array([1, 2, 3]))).toBeNull(); });
});
describe("outfits", () => {
  const w = (o: Outfit, slug: string, color: string) => wear(o, { slug, color: color as never, size: null });
  it("changes one piece and keeps the rest", () => { let o = w(w(w({}, "major-graphic-tee", "ivory"), "campus-skirt", "navy"), "finance-sederi", "black"); o = w(o, "capital-hoodie", "sky"); expect(garmentKeys(o).sort()).toEqual(["campus-skirt:navy", "capital-hoodie:sky", "finance-sederi:black"]); expect(garmentKeys(without(o, "bottom"))).toHaveLength(2); const set = w(o, "campus-sweat-set", "navy"); expect(garmentKeys(set).sort()).toEqual(["campus-sweat-set:navy", "finance-sederi:black"]); expect(w(set, "campus-skirt", "navy").set).toBeUndefined(); });
  it("has a server entry and a real picture for every piece and colour", () => { for (const p of pieces) for (const c of p.colors) { const g = G[`${p.slug}:${c}`]; expect(g?.slot, p.slug).toBe(p.slot); for (const s of g.steps) expect(existsSync(`public/${s.image}`), s.image).toBe(true); } for (const c of combos) expect(() => plan(c.pieces.map(([s, k]) => `${s}:${k}`), G)).not.toThrow(); });
  it("drops broken saved data", () => { expect(cleanOutfit({ top: { slug: "x", color: "navy" }, bottom: { slug: "capital-hoodie", color: "navy" }, outer: { slug: "finance-sederi", color: "black", size: "3XL" } })).toEqual({ outer: { slug: "finance-sederi", color: "black", size: null } }); expect(restore("junk")).toEqual(blank); expect(restore({ looks: [null, { id: "1", outfit: {} }], prefs: 4 }).looks).toEqual([]); });
  it("puts liked colours first and avoided colours last", () => { expect(suggest({}, "top", ["sky"], []).find((x) => x.piece.slug === "capital-hoodie")!.color).toBe("sky"); expect(suggest({}, "top", [], ["burgundy"]).every((x) => x.color !== "burgundy")).toBe(true); });
  it("validates measurements and sizes", () => { expect(cleanNumber("١٧٨ cm")).toBe("178"); expect(profileErrors({ ...blank.profile, height: "178", weight: "72" })).toEqual({}); expect(Object.keys(profileErrors({ ...blank.profile, height: "17", weight: "900" }))).toEqual(["height", "weight"]); expect(profileErrors({ ...blank.profile, height: "160" })).toEqual({}); expect(Object.keys(prefErrors(blank.prefs))).toHaveLength(3); });
});
