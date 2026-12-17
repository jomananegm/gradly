/**
 * Puts flat garment cut-outs on a photo of a person. Plain arithmetic on pixels: no server, no graphics card, no AI picture service.
 * 1. The body points come from pose.ts. 2. Every garment is cut into body, sleeves or legs. 3. Each part is bent along the matching bone.
 * 4. The person's own head, hair and hands go back on top.
 */
import type { LegRig, Pt, Rig, SkirtRig, TopRig } from "@/data/fitting-rigs";
import type { Kind } from "./catalog";
export interface Raster { w: number; h: number; data: Uint8ClampedArray }
/** Points in pixels of the photo. L and R are the sides of the picture, not of the person. */
export interface Body { nose: Pt; mouth: Pt; ears: [Pt, Pt]; shoulder: [Pt, Pt]; elbow: [Pt, Pt]; wrist: [Pt, Pt]; hand: [Pt, Pt]; hip: [Pt, Pt]; knee: [Pt, Pt]; ankle: [Pt, Pt] }
export interface Wear { img: Raster; rig: Rig; kind: Kind; /** 1 is the person's usual size. */ size: number; under?: boolean }
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k], sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]], len = (a: Pt) => Math.hypot(a[0], a[1]), unit = (a: Pt): Pt => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1], clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Body width in shoulder widths, and how far the hem falls below the hips in body lengths. */
const ease: Record<Kind, [number, number]> = { hoodie: [1.43, 0.12], crew: [1.4, 0.1], tee: [1.34, 0.18], jacket: [1.46, 0.07], vest: [1.27, 0.1], trousers: [1.8, 0], joggers: [2.15, 0], skirt: [1.85, 0] };
export interface Frame { s: Pt; h: Pt; x: Pt; v: Pt; sw: number; t: number; hw: number }
export function frame(b: Body): Frame {
  const s = mix(b.shoulder[0], b.shoulder[1], 0.5), h = mix(b.hip[0], b.hip[1], 0.5), v = unit(sub(h, s)), t = len(sub(h, s)), u = unit(sub(b.shoulder[1], b.shoulder[0])), sw = Math.max(len(sub(b.shoulder[1], b.shoulder[0])), 0.6 * t);
  return { s, h, x: unit(mix(u, [v[1], -v[0]], 0.35)), v, sw, t, hw: Math.max(len(sub(b.hip[1], b.hip[0])), 0.52 * sw) };
}
type Map2 = (g: Pt) => Pt;
interface Part { map: Map2; keep: (g: Pt) => number }
/** Cuts a closed shape out of a garment with a soft edge. */
const inside = (poly: Pt[], p: Pt) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
/** Distance from a point to one segment, with how far along it the closest point lies. */
function bone(g: Pt, a: Pt, b: Pt, A: Pt, B: Pt, wide: number): { p: Pt; t: number } { const d = sub(b, a), l = len(d), n = unit(d), D = sub(B, A), N = unit(D), r = sub(g, a), t = dot(r, n) / l, off = r[0] * -n[1] + r[1] * n[0]; return { p: add(add(A, D, t), [-N[1], N[0]], off * wide), t }; }
export function torso(w: Wear, rig: TopRig, f: Frame) {
  const { w: iw, h: ih } = w.img, [k, drop] = ease[w.kind], chest = 2 * (rig.cx - rig.side) * iw, sx = (k * f.sw * w.size * (w.under ? 0.93 : 1)) / chest, top = -0.24 * f.sw, hem = f.t * (1 + drop) * (1 + (w.size - 1) * 0.6) * (w.under ? 0.97 : 1);
  return { sx, map: ((g) => { const X = (g[0] - rig.cx * iw) * sx, y = g[1] / ih, Y = y < rig.neck ? top + (y - rig.neck) * ih * sx : top + ((y - rig.neck) / (rig.hem - rig.neck)) * (hem - top); return add(add(f.s, f.x, X), f.v, Y); }) as Map2 };
}
function topParts(w: Wear, rig: TopRig, f: Frame, b: Body): Part[] {
  const { w: iw, h: ih } = w.img, { sx: whole, map } = torso(w, rig, f), sx = whole * (w.under ? 0.7 : 1); if (!rig.seam || !rig.cuff) return [{ map, keep: () => 1 }];
  const parts: Part[] = [], polys: Pt[][] = [];
  for (const side of [0, 1] as const) {
    const m = (p: Pt): Pt => [(side ? 2 * rig.cx - p[0] : p[0]) * iw, p[1] * ih], seam = rig.seam.map(m), out = side ? iw * 1.2 : -iw * 0.2; polys.push([[out, seam[0][1]], ...seam, ...(rig.short ? [[out, seam.at(-1)![1]] as Pt] : ([[seam.at(-1)![0], ih * 1.1], [out, ih * 1.1]] as Pt[]))]);
    const c0 = mix(seam[0], seam[1], 0.5), cuff = m(rig.cuff), P0 = map(c0), S = b.shoulder[side], E = b.elbow[side], W = b.wrist[side];
    let mv: Map2;
    if (rig.short) { const L = len(sub(cuff, c0)) * sx * (w.under ? 0.9 : 1), B = add(P0, unit(sub(E, S)), L); mv = (g) => { const r = bone(g, c0, cuff, P0, B, sx); return mix(map(g), r.p, smooth(0, 0.7, r.t)); }; }
    else {
      const e = m(rig.elbow!), l1 = len(sub(e, c0)), l2 = len(sub(cuff, e)), B1 = len(sub(E, P0)), B2 = len(sub(W, E)) * 1.13, at = (B1 / (B1 + B2 || 1)) * (l1 + l2), ge = at < l1 ? mix(c0, e, at / l1) : mix(e, cuff, (at - l1) / l2), Wx = add(E, unit(sub(W, E)), B2);
      mv = (g) => { const u = bone(g, c0, ge, P0, E, sx), d = bone(g, ge, cuff, E, Wx, sx), down = smooth(-0.22, 0.22, d.t * B2 < 0 ? ((u.t - 1) * B1) / (B1 + B2) : (d.t * B2) / (B1 + B2)); return mix(map(g), mix(u.p, d.p, down), smooth(-0.02, 0.4, u.t)); };
    }
    parts.push({ map: mv, keep: (g) => (inside(polys[side], g) ? 1 : 0) });
  }
  return [{ map, keep: (g) => (inside(polys[0], g) || inside(polys[1], g) ? 0 : 1) }, ...parts];
}
function legParts(w: Wear, rig: LegRig, f: Frame, b: Body): Part[] {
  const { w: iw, h: ih } = w.img, sx = (ease[w.kind][0] * f.hw * w.size) / (rig.hip[1] * iw), top = add(f.h, f.v, -0.1 * f.t), foot = mix(b.ankle[0], b.ankle[1], 0.5), down = unit(sub(foot, top)), L = len(sub(foot, top)) * 1.015, sy = L / (rig.leg[2][1] * ih), hx = unit(mix(f.x, [down[1], -down[0]], 0.5));
  const pelvis: Map2 = (g) => add(add(top, hx, (g[0] - 0.5 * iw) * sx), down, g[1] * sy);
  return ([0, 1] as const).map((side) => {
    const m = (p: Pt): Pt => [(side ? 1 - p[0] : p[0]) * iw, p[1] * ih], [r, k, h] = rig.leg.map(m), R = pelvis(r), K = b.knee[side], A = add(b.ankle[side], unit(sub(b.ankle[side], K)), 0.03 * L), at = clamp(len(sub(K, R)) / (len(sub(K, R)) + len(sub(A, K)) || 1), 0.3, 0.7), whole = len(sub(k, r)) + len(sub(h, k)), l1 = len(sub(k, r)), gk = at * whole < l1 ? mix(r, k, (at * whole) / l1) : mix(k, h, (at * whole - l1) / len(sub(h, k)));
    return { keep: (g) => (side ? g[0] >= iw / 2 - 5 : g[0] <= iw / 2 + 5) ? 1 : 0, map: (g) => { const u = bone(g, r, gk, R, K, sx), d = bone(g, gk, h, K, A, sx), y = g[1] / ih, p = mix(u.p, d.p, smooth(-0.25, 0.25, d.t < 0 ? u.t - 1 : d.t)), free = Math.max(smooth(0, 0.3, Math.abs(g[0] / iw - 0.5)), smooth(rig.crotch - 0.02, rig.crotch + 0.16, y)); return mix(pelvis(g), p, smooth(rig.leg[0][1] - 0.1, rig.crotch + 0.06, y) * free); } } satisfies Part;
  });
}
function skirtParts(w: Wear, rig: SkirtRig, f: Frame, b: Body): Part[] {
  const { w: iw } = w.img, sx = (ease.skirt[0] * f.hw * w.size) / ((rig.waist[1] - rig.waist[0]) * iw), top = add(f.h, f.v, -0.14 * f.t), kn = mix(b.knee[0], b.knee[1], 0.5), down = unit(mix(f.v, unit(sub(kn, f.h)), 0.5)), cx = ((rig.waist[0] + rig.waist[1]) / 2) * iw;
  return [{ keep: () => 1, map: (g) => add(add(top, f.x, (g[0] - cx) * sx), down, g[1] * sx) }];
}
const partsOf = (w: Wear, f: Frame, b: Body) => (w.rig.type === "top" ? topParts(w, w.rig, f, b) : w.rig.type === "legs" ? legParts(w, w.rig, f, b) : skirtParts(w, w.rig, f, b));
/** Draws one bent part into a transparent layer, sampling between pixels. */
function draw(src: Raster, part: Part, out: Raster, n = 30) {
  const { w: iw, h: ih, data: s } = src, { w: W, h: H, data: o } = out, gx = iw / n, gy = ih / n, pts: Pt[] = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pts.push(part.map([i * gx, j * gy]));
  // Soft cut: the part's edge is tested at four points inside each source pixel.
  const cut = new Float32Array(iw * ih); for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) if (s[(y * iw + x) * 4 + 3]) cut[y * iw + x] = (part.keep([x + 0.25, y + 0.25]) + part.keep([x + 0.75, y + 0.25]) + part.keep([x + 0.25, y + 0.75]) + part.keep([x + 0.75, y + 0.75])) / 4;
  const tri = (a: Pt, b: Pt, c: Pt, A: Pt, B: Pt, C: Pt) => {
    const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-6) return; const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - a[0], py = y + 0.5 - a[1], u = (px * (c[1] - a[1]) - py * (c[0] - a[0])) / d, v = (py * (b[0] - a[0]) - px * (b[1] - a[1])) / d; if (u < -0.002 || v < -0.002 || u + v > 1.002) continue;
      const sx = A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v - 0.5, sy = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v - 0.5, ix = Math.floor(sx), iy = Math.floor(sy), fx = sx - ix, fy = sy - iy; let r = 0, g = 0, bl = 0, al = 0;
      for (let k = 0; k < 4; k++) { const X = ix + (k & 1), Y = iy + (k >> 1); if (X < 0 || Y < 0 || X >= iw || Y >= ih) continue; const q = (k & 1 ? fx : 1 - fx) * (k >> 1 ? fy : 1 - fy), z = (Y * iw + X) * 4, m = (s[z + 3] / 255) * cut[Y * iw + X] * q; r += s[z] * m; g += s[z + 1] * m; bl += s[z + 2] * m; al += m; }
      const z = (y * W + x) * 4; if (al * 255 <= o[z + 3]) continue; o[z] = r / al; o[z + 1] = g / al; o[z + 2] = bl / al; o[z + 3] = al * 255;
    }
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i, g: Pt[] = [[i * gx, j * gy], [(i + 1) * gx, j * gy], [i * gx, (j + 1) * gy], [(i + 1) * gx, (j + 1) * gy]]; tri(pts[k], pts[k + 1], pts[k + n + 1], g[0], g[1], g[2]); tri(pts[k + 1], pts[k + n + 2], pts[k + n + 1], g[1], g[3], g[2]); }
}
const layer = (w: number, h: number): Raster => ({ w, h, data: new Uint8ClampedArray(w * h * 4) });
/** Quick even blur of one channel. */
function blur(a: Float32Array, w: number, h: number, r: number) { const t = new Float32Array(a.length); for (let p = 0; p < 2; p++) { for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w; x++) { if (x + r < w) s += a[y * w + x + r]; if (x - r - 1 >= 0) s -= a[y * w + x - r - 1]; if (x >= 0) t[y * w + x] = s / (2 * r + 1); } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) a[y * w + x] = s / (2 * r + 1); } } } return a; }
/** Light of the room: how bright and how warm the garments should look. */
export function light(photo: Raster, person: Uint8Array) { const d = photo.data; let r = 0, g = 0, b = 0, n = 0; const hist = new Uint32Array(256); for (let i = 0; i < person.length; i += 7) { const z = i * 4, l = (d[z] * 77 + d[z + 1] * 150 + d[z + 2] * 29) >> 8; hist[l]++; n++; if (person[i] < 60) { r += d[z]; g += d[z + 1]; b += d[z + 2]; } } let c = 0, p = 255; for (; p > 0 && c < n * 0.06; p--) c += hist[p]; const m = (r + g + b) / 3 || 1, gain = clamp(0.74 + (p / 255) * 0.3, 0.76, 1.02), q = (x: number) => gain * clamp(1 + (x / m - 1) * 0.4, 0.93, 1.07); return m > 1 ? [q(r), q(g), q(b)] : [gain, gain, gain]; }
/** The person's own head, and hair and hands that lie in front of the clothes. */
function own(photo: Raster, person: Uint8Array, b: Body, f: Frame, tops: Wear[]) {
  const { w: W, h: H, data: d } = photo, a = new Float32Array(W * H), face = Math.max(len(sub(b.mouth, b.nose)), 0.07 * f.sw), up = unit(mix(unit(sub(b.nose, b.mouth)), [-f.v[0], -f.v[1]], 0.6)), across: Pt = [-up[1], up[0]], chin = add(b.nose, up, -2.9 * face), hw = Math.max(len(sub(b.ears[1], b.ears[0])) * 0.5, 2.1 * face), R = across[0] > 0 ? across : ([-across[0], -across[1]] as Pt);
  const zones = tops.map((w) => { const rig = w.rig as TopRig, { map } = torso(w, rig, f), q = (p: Pt) => map([p[0] * w.img.w, p[1] * w.img.h]), [c, fr] = rig.collar, l = q(c), r = q([2 * rig.cx - c[0], c[1]]), bottom = q(fr), edge = add(chin, up, 1.1 * face); return [add(add(edge, R, -2.6 * hw), up, 9 * face), add(edge, R, -2.6 * hw), add(chin, R, -1.15 * hw), l, mix(mix(l, bottom, 0.5), add(bottom, f.v, 0), 0.35), bottom, mix(mix(r, bottom, 0.5), bottom, 0.35), r, add(chin, R, 1.15 * hw), add(edge, R, 2.6 * hw), add(add(edge, R, 2.6 * hw), up, 9 * face)] as Pt[]; });
  const low = Math.min(H, Math.ceil(Math.max(...zones.flat().map((p) => p[1]))) + 2); for (let y = 0; y < low; y++) for (let x = 0; x < W; x++) if (person[y * W + x] > 100 && zones.every((z) => inside(z, [x + 0.5, y + 0.5]))) a[y * W + x] = smooth(100, 190, person[y * W + x]);
  // Long hair: spreads from the top of the head through pixels of the same colour. Dropped when it runs into clothes of that colour.
  const seed: number[] = [0, 0, 0]; let n = 0, head = -1; const nx = Math.round(b.nose[0]); for (let y = 0; y < b.nose[1]; y++) if (person[y * W + clamp(nx, 0, W - 1)] > 150) { head = y; break; }
  if (head >= 0) { const hy = Math.round(head + face * 1.1), rr = Math.round(face * 0.7); for (let y = hy - rr; y <= hy + rr; y++) for (let x = nx - rr; x <= nx + rr; x++) if (x >= 0 && y >= 0 && x < W && y < H && person[y * W + x] > 200) { const z = (y * W + x) * 4; seed[0] += d[z]; seed[1] += d[z + 1]; seed[2] += d[z + 2]; n++; }
    if (n) { seed.forEach((_, i) => { seed[i] /= n; }); const x0 = Math.max(0, Math.floor(nx - 3.4 * hw)), x1 = Math.min(W - 1, Math.ceil(nx + 3.4 * hw)), y1 = Math.min(H - 1, Math.ceil(chin[1] + 1.5 * f.sw)), seen = new Uint8Array(W * H), stack = [hy * W + nx], got: number[] = []; let bottom = 0; const near = (i: number) => { const z = i * 4; return Math.abs(d[z] - seed[0]) + Math.abs(d[z + 1] - seed[1]) + Math.abs(d[z + 2] - seed[2]) < 78 && Math.abs(d[z] - d[z + 2] - seed[0] + seed[2]) < 20; };
      while (stack.length) { const i = stack.pop()!; if (seen[i]) continue; seen[i] = 1; const x = i % W, y = (i / W) | 0; if (x < x0 || x > x1 || y > y1 || person[i] < 150 || !near(i)) continue; got.push(i); if (y > y1 - 4) bottom++; if (x > 0) stack.push(i - 1); if (x < W - 1) stack.push(i + 1); if (y > 0) stack.push(i - W); if (y < H - 1) stack.push(i + W); }
      const below = got.filter((i) => ((i / W) | 0) > chin[1] + 0.3 * face).length; if (bottom < 0.5 * hw && below < 1.3 * (got.length - below)) for (const i of got) a[i] = 1; } }
  // Hands in front of the clothes: skin-coloured pixels beyond the wrist.
  const sk = [0, 0, 0]; let sn = 0; const cy = mix(b.nose, b.mouth, 0.5), cr = Math.max(2, Math.round(face * 0.8)); for (const k of [-1, 1]) { const c = add(cy, R, k * face * 1.1); for (let y = Math.round(c[1]) - cr; y <= c[1] + cr; y++) for (let x = Math.round(c[0]) - cr; x <= c[0] + cr; x++) if (x >= 0 && y >= 0 && x < W && y < H) { const z = (y * W + x) * 4; sk[0] += d[z]; sk[1] += d[z + 1]; sk[2] += d[z + 2]; sn++; } }
  if (sn) { const skin = new Float32Array(W * H), sl = (sk[0] + sk[1] + sk[2]) / (3 * sn) || 1; for (const s of [0, 1] as const) { const fw = len(sub(b.wrist[s], b.elbow[s])), dir = unit(sub(b.hand[s], b.wrist[s])), rad = clamp(0.62 * fw, 0.2 * f.sw, 0.62 * f.sw), c = add(b.wrist[s], dir, rad * 0.45); for (let y = Math.max(0, Math.floor(c[1] - rad)); y < Math.min(H, c[1] + rad); y++) for (let x = Math.max(0, Math.floor(c[0] - rad)); x < Math.min(W, c[0] + rad); x++) { const p: Pt = [x, y], i = y * W + x; if (person[i] < 120 || len(sub(p, c)) > rad || dot(sub(p, b.wrist[s]), dir) < 0.02 * f.sw) continue; const z = i * 4, l = (d[z] + d[z + 1] + d[z + 2]) / 3 || 1; if (l > sl * 0.45 && l < sl * 1.6 && Math.abs(d[z] / l - sk[0] / sn / sl) < 0.16 && Math.abs(d[z + 2] / l - sk[2] / sn / sl) < 0.16 && d[z] > d[z + 2] * 1.12) skin[i] = 1; } }
    const r = Math.max(2, Math.round(0.035 * f.sw)), solid = blur(Float32Array.from(skin), W, H, r); for (let i = 0; i < skin.length; i++) if (skin[i] && solid[i] > 0.62) a[i] = 1; }
  return blur(a, W, H, 1);
}
/** Returns a new picture. `wears` goes from the innermost piece to the outermost. */
export function dress(photo: Raster, person: Uint8Array, b: Body, wears: Wear[]): Raster {
  const { w: W, h: H } = photo, out: Raster = { w: W, h: H, data: new Uint8ClampedArray(photo.data) }, f = frame(b), tone = light(photo, person), o = out.data, tops = wears.filter((w) => w.rig.type === "top"), shade = Math.max(2, Math.round(f.sw * 0.035));
  for (const w of wears) {
    // An outer layer loses the inside of its collar, so the piece under it shows through.
    let img = w.img; if (w.rig.type === "top" && tops.length > 1 && w !== tops[0]) { const { collar: [c, fr], cx } = w.rig, { w: iw, h: ih } = img, hole: Pt[] = [[c[0] * iw * 0.96, -2], [c[0] * iw, c[1] * ih], [fr[0] * iw, fr[1] * ih], [(2 * cx - c[0]) * iw, c[1] * ih], [(2 * cx - c[0] * 0.96) * iw, -2]]; img = { w: iw, h: ih, data: new Uint8ClampedArray(img.data) }; for (let y = 0; y < fr[1] * ih; y++) for (let x = 0; x < iw; x++) if (inside(hole, [x + 0.5, y + 0.5])) img.data[(y * iw + x) * 4 + 3] = 0; }
    for (const [pi, part] of partsOf({ ...w, img }, f, b).entries()) {
      const L = layer(W, H); draw(img, part, L); const s = new Float32Array(W * H); for (let i = 0; i < s.length; i++) s[i] = L.data[i * 4 + 3] / 255; blur(s, W, H, shade); const k = pi ? 0.2 : 0.34;
      for (let i = 0; i < s.length; i++) { const z = i * 4, al = L.data[z + 3] / 255; if (s[i] > 0.01 && al < 1 && (pi || person[i] > 60)) { const m = 1 - s[i] * k * (1 - al); o[z] *= m; o[z + 1] *= m; o[z + 2] *= m; } if (al > 0) for (let c = 0; c < 3; c++) o[z + c] = o[z + c] * (1 - al) + L.data[z + c] * tone[c] * al; }
    }
  }
  if (tops.length) { const a = own(photo, person, b, f, tops), p = photo.data; for (let i = 0; i < a.length; i++) if (a[i] > 0) { const z = i * 4; for (let c = 0; c < 3; c++) o[z + c] = o[z + c] * (1 - a[i]) + p[z + c] * a[i]; } }
  return out;
}
/** Landmark list from the detector to the points used here. Sides follow the picture. */
export function toBody(lm: { x: number; y: number; visibility?: number }[], w: number, h: number): Body {
  const p = (i: number): Pt => [lm[i].x * w, lm[i].y * h], pair = (right: number, left: number): [Pt, Pt] => [p(right), p(left)], mean = (...i: number[]): Pt => [i.reduce((s, k) => s + lm[k].x, 0) / i.length * w, i.reduce((s, k) => s + lm[k].y, 0) / i.length * h];
  return { nose: p(0), mouth: mean(9, 10), ears: pair(8, 7), shoulder: pair(12, 11), elbow: pair(14, 13), wrist: pair(16, 15), hand: [mean(18, 20), mean(17, 19)], hip: pair(24, 23), knee: pair(26, 25), ankle: pair(28, 27) };
}
/** What makes the result unreliable, in plain words. Empty when the photo is good. */
export function photoProblems(lm: { x: number; y: number; visibility?: number }[]): { stop?: string; tips: string[] } {
  const v = (i: number) => lm[i].visibility ?? 1, tips: string[] = []; if (v(11) < 0.5 || v(12) < 0.5 || v(23) < 0.4 || v(24) < 0.4) return { stop: "We cannot see your shoulders and hips. Use a photo that shows your whole body.", tips };
  if (lm[12].x > lm[11].x) return { stop: "It looks like your back is to the camera. Use a photo that faces the camera.", tips };
  if (lm[27].y > 1 || lm[28].y > 1 || v(27) < 0.4 || v(28) < 0.4) tips.push("Your feet are out of the photo, so trousers may not sit right.");
  const inn = (w: number, a: number, b: number) => lm[w].x > lm[a].x + 0.1 * Math.abs(lm[b].x - lm[a].x) && lm[w].x < lm[b].x - 0.1 * Math.abs(lm[b].x - lm[a].x) && lm[w].y < lm[23].y; if (inn(16, 12, 11) || inn(15, 12, 11)) tips.push("Your arms cross your body. A photo with your arms by your sides looks better."); return { tips };
}
