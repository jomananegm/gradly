/**
 * MOCK BACKEND for local development and browser tests. Pictures it returns are stamped "MOCK, NOT AI".
 *   node --experimental-strip-types tests/fake-backend.mts 3950 http://localhost:3000
 * then run the site with NEXT_PUBLIC_SUPABASE_URL=http://localhost:3950 NEXT_PUBLIC_SUPABASE_ANON_KEY=mock
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { handle, type Garment } from "../supabase/functions/tryon/core.ts";
import type { ErrorCode } from "../supabase/functions/tryon/provider.ts";
import { MockProvider, memoryStore } from "./fitting-mocks.ts";
const port = +(process.argv[2] ?? 3950), origins = (process.argv[3] ?? "http://localhost:3000").split(","), garments = JSON.parse(readFileSync("supabase/functions/tryon/garments.json", "utf8")) as Record<string, Garment>;
const db = memoryStore(() => Date.now()), ai = new MockProvider(), ready = new Map<string, Uint8Array>(); db.limits.user = 50; db.limits.ip = 500; db.limits.total = 500; let failNext: ErrorCode | null = null;
const gen = ai.generateTryOn.bind(ai);
ai.generateTryOn = async (i) => { const id = await gen(i), n = ai.calls.length, inset = await sharp(i.garment).resize(230).jpeg().toBuffer();
  const small = await sharp(i.person).resize(864, 1296, { fit: "cover" }).toBuffer(); ready.set(id, new Uint8Array(await sharp(small).composite([{ input: inset, left: 20 + ((n - 1) % 3) * 250, top: 20 }, { input: Buffer.from(`<svg width="864" height="90"><rect width="864" height="90" fill="#642b3b"/><text x="432" y="60" font-size="44" text-anchor="middle" fill="#fff" font-family="sans-serif">MOCK, NOT AI</text></svg>`), left: 0, top: 1206 }]).jpeg().toBuffer())); setTimeout(() => { ai.finish(failNext ?? undefined); failNext = null; }, 1500); return id; };
ai.retrieveResult = async (id) => ready.get(id)!;
const jwt = (u: string) => `${Buffer.from('{"alg":"none"}').toString("base64url")}.${Buffer.from(JSON.stringify({ sub: u, exp: 4102444800 })).toString("base64url")}.x`, who = (t: string) => { try { return JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()).sub as string; } catch { return ""; } };
const user = db.store.user; db.store.user = async (t) => user(who(t)); db.store.sign = async (p) => `http://localhost:${port}/file/${p}`; const log: string[] = [];
createServer(async (q, r) => {
  const u = new URL(q.url!, `http://localhost:${port}`), origin = q.headers.origin ?? "", chunks: Buffer[] = []; for await (const c of q) chunks.push(c as Buffer); const body = Buffer.concat(chunks), me = who(String(q.headers.authorization ?? "").replace("Bearer ", ""));
  const cors = { "access-control-allow-origin": origins.includes(origin) ? origin : "null", "access-control-allow-headers": "*, authorization", "access-control-allow-methods": "*" }, send = (s: number, b?: unknown) => { r.writeHead(s, { ...cors, "content-type": "application/json" }); r.end(b === undefined ? "" : JSON.stringify(b)); };
  if (q.method === "OPTIONS") return send(200); log.push(`${q.method} ${u.pathname}`);
  if (u.pathname === "/mock/fail") { failNext = u.searchParams.get("code") as ErrorCode; return send(200, {}); } if (u.pathname === "/mock/state") return send(200, { files: [...db.files.keys()], log });
  if (u.pathname === "/auth/v1/signup") { const id = crypto.randomUUID(), us = { id, is_anonymous: true, aud: "authenticated", role: "authenticated" }; return send(200, { access_token: jwt(id), refresh_token: "r", token_type: "bearer", expires_in: 360000, expires_at: 4102444800, user: us }); }
  if (u.pathname === "/rest/v1/fitting_photos") { const b = JSON.parse(body.toString()); db.photos.set(b.id, { user: me, path: b.storage_path, status: "uploaded" }); return send(201); }
  if (u.pathname.startsWith("/rest/v1/")) return send(201);
  if (u.pathname.startsWith("/storage/v1/object/fitting/")) { const f = await new Response(body, { headers: { "content-type": String(q.headers["content-type"]) } }).formData(), b = [...f.values()].find((x): x is File => typeof x !== "string")!; db.files.set(decodeURIComponent(u.pathname.slice(27)), new Uint8Array(await b.arrayBuffer())); return send(200, { Key: "ok" }); }
  if (u.pathname.startsWith("/file/")) { const f = db.files.get(decodeURIComponent(u.pathname.slice(6))); if (!f) return send(404, {}); r.writeHead(200, { ...cors, "content-type": "image/jpeg" }); return r.end(f); }
  if (u.pathname === "/functions/v1/tryon") { const a = await handle(new Request(u, { method: "POST", headers: q.headers as Record<string, string>, body }), { store: db.store, provider: ai, garments, garmentImage: async (p) => new Uint8Array(readFileSync(`public/${p}`)), origins, secret: "mock", cronSecret: "", selfUrl: "", log: (e) => console.log(JSON.stringify(e)), now: () => Date.now() }); return send(a.status, await a.json()); }
  send(404, {});
}).listen(port, () => console.log(`mock backend on ${port}`));
