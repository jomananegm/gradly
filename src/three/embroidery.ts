import { markPaths, orbitPath, ringed } from "@/data/marks";
import type { DesignId, MarkId } from "@/lib/types";
/** Canvas version of the crest in components/Stitch.tsx, so the same artwork can sit on a 3D garment. */
const tones = { gold: ["#e8d3a8", "#b89660", "rgba(0,0,0,.8)"], navy: ["#2a3657", "#10182d", "rgba(60,40,20,.35)"] } as const;
type Tone = keyof typeof tones;
export interface CrestSpec { design: DesignId; faculty: string; major: string; mark: MarkId; year: string; thread: Tone }
const SERIF = '"Gradly Numerals", "Cormorant Garamond Variable", "Times New Roman", serif';
export async function fontsReady() { try { await Promise.all([document.fonts.load(`700 40px ${SERIF}`, "Ab2027"), document.fonts.load('40px "Graduate"')]); } catch { /* falls back to the system serif */ } }

function thread(ctx: CanvasRenderingContext2D, tone: Tone) {
  const [hi, lo] = tones[tone]; const c = document.createElement("canvas"); c.width = c.height = 6; const x = c.getContext("2d")!;
  x.fillStyle = hi; x.fillRect(0, 0, 6, 6); x.strokeStyle = lo; x.lineWidth = 1.5; x.beginPath(); for (const o of [-6, 0, 6]) { x.moveTo(o, 6); x.lineTo(o + 6, 0); } x.stroke();
  return ctx.createPattern(c, "repeat")!;
}
const fit = (s: string, max: number, w: number) => Math.min(max, w / (Math.max(1, s.length) * 0.68));
function line(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, space: number) {
  ctx.font = `700 ${size}px ${SERIF}`; const ws = [...s].map((c) => ctx.measureText(c).width + space); let p = x - (ws.reduce((a, b) => a + b, 0) - space) / 2; ctx.textAlign = "left";
  [...s].forEach((c, i) => { ctx.fillText(c, p, y); p += ws[i]; });
}
/** Letters along a circle whose top is at (cx, y). */
function arc(ctx: CanvasRenderingContext2D, s: string, cx: number, y: number, r: number, size: number, space: number) {
  ctx.font = `700 ${size}px ${SERIF}`; const ws = [...s].map((c) => ctx.measureText(c).width + space); const total = ws.reduce((a, b) => a + b, 0) - space; let d = -total / 2; ctx.textAlign = "center";
  [...s].forEach((c, i) => { const a = (d + (ws[i] - space) / 2) / r; ctx.save(); ctx.translate(cx + Math.sin(a) * r, y + r - Math.cos(a) * r); ctx.rotate(a); ctx.fillText(c, 0, 0); ctx.restore(); d += ws[i]; });
}
function paths(ctx: CanvasRenderingContext2D, ds: string[], x: number, y: number, k: number, w: number) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = "round"; for (const d of ds) ctx.stroke(new Path2D(d)); ctx.restore(); }
function laurel(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, flip: boolean) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -k : k, k); ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.stroke(new Path2D("M12 12C-10 0-22-30-12-76"));
  const leaf = new Path2D("M0 0C-7-5-7-14 0-20 7-14 7-5 0 0Z"); const rad = Math.PI / 180;
  for (const [lx, ly, r] of [[0, 0, -62], [-9, -15, -48], [-15, -32, -32], [-17, -50, -16], [-14, -68, 2]]) for (const [ox, oy, q] of [[-6, 0, -26], [8, 2, 34]]) { ctx.save(); ctx.translate(lx, ly); ctx.rotate(r * rad); ctx.translate(ox, oy); ctx.rotate(q * rad); ctx.fill(leaf); ctx.restore(); }
  ctx.restore();
}
export function drawCrest(s: CrestSpec, width = 640): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = width; c.height = width * 1.2; const x = c.getContext("2d")!; const k = width / 400; x.scale(k, k);
  const p = thread(x, s.thread); x.fillStyle = p; x.strokeStyle = p; x.shadowColor = tones[s.thread][2]; x.shadowBlur = 3 * k; x.shadowOffsetY = 1.6 * k;
  const F = s.faculty.toUpperCase(), M = s.major.toUpperCase(), mark = (px: number, py: number, z: number, ring = ringed.has(s.mark)) => { paths(x, markPaths[s.mark], px, py, z, 2.8); if (ring) paths(x, [orbitPath], px, py, z, 2.2); };
  if (s.design === "crest") {
    arc(x, F, 200, 70, 270, fit(F, 54, 300), 2); arc(x, "FACULTY", 200, 119, 250, 40, 3); paths(x, markPaths.business, 200, 212, 2.35, 2.7); laurel(x, 92, 258, 1.15, false); laurel(x, 308, 258, 1.15, true);
    line(x, M, 200, 324, fit(M, 46, 300), 3); mark(200, 380, 1.6); line(x, `CLASS OF ${s.year}`, 200, 456, 27, 3);
  } else if (s.design === "year") {
    arc(x, "CLASS OF", 200, 100, 240, 50, 3); line(x, s.year, 200, 236, 118, -2); laurel(x, 158, 366, 1.45, false); laurel(x, 242, 366, 1.45, true); mark(200, 312, 1, false); line(x, M, 200, 424, fit(M, 34, 280), 3);
  } else { mark(200, 172, 3.2); line(x, M, 200, 338, fit(M, 62, 340), 3); line(x, `CLASS OF ${s.year}`, 200, 388, 28, 3); }
  return c;
}
export function drawName(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, w: number, tone: Tone) {
  const ar = /\p{Script=Arabic}/u.test(text); const size = ar ? Math.min(w * 0.23, w / (Math.max(3, text.length) * 0.52)) : Math.min(w * 0.17, w / (Math.max(3, text.length) * 0.8));
  ctx.save(); ctx.fillStyle = thread(ctx, tone); ctx.shadowColor = tones[tone][2]; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1.5; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${ar ? 700 : 400} ${size}px "Graduate", "Geeza Pro", "Segoe UI", serif`; ctx.fillText(ar ? text : text.toUpperCase(), cx, cy); ctx.restore();
}
export function drawPatch(ctx: CanvasRenderingContext2D, kind: string, year: string, cx: number, cy: number, w: number, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate((rot * Math.PI) / 180); ctx.scale(w / 68, w / 68); ctx.fillStyle = "#0c1428"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 4; ctx.beginPath(); ctx.arc(0, 0, 31, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = ctx.strokeStyle = tones.gold[0]; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.stroke();
  if (kind === "cap") { ctx.fill(new Path2D("M0-14 22-4 0 6-22-4ZM-12 3V11C-6 16 6 16 12 11V3L0 9Z")); } else if (kind === "laurel") { laurel(ctx, -6, 15, 0.42, false); laurel(ctx, 6, 15, 0.42, true); } else if (kind === "year") { line(ctx, year, 0, 8, 24, 0); } else paths(ctx, markPaths.business, 0, 0, 0.72, 3);
  ctx.restore();
}
