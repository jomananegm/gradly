"use client";
import { useEffect, useRef, useState } from "react";
import { charts } from "@/data/content";
import boxes from "@/data/tryon-boxes.json";
import { rigs } from "@/data/fitting-rigs";
import { image } from "@/lib/assets";
import type { Size } from "@/lib/types";
import { signature, worn, type Outfit } from "./catalog";
import { pictures } from "./photo";
import type { Found } from "./pose";
import type { Prefs } from "./store";
import { dress, type Body, type Raster, type Wear } from "./warp";
const B = boxes as unknown as Record<string, [number, number, number, number]>, cache = new Map<string, Promise<Raster>>();
const ctx = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d", { willReadFrequently: true })!; };
const pixels = (x: CanvasRenderingContext2D): Raster => ({ w: x.canvas.width, h: x.canvas.height, data: x.getImageData(0, 0, x.canvas.width, x.canvas.height).data });
/** The cut-out of one garment, trimmed to its edges and shrunk to the size it is drawn at. */
function garment(src: string) {
  let p = cache.get(src); if (!p) { p = (async () => { const a = image(src), mid = a.srcSet?.split(", ").map((s) => s.split(" ")).find((s) => parseInt(s[1]) >= 800)?.[0] ?? a.src, i = new Image(); i.src = mid; await i.decode(); const [x, y, w, h] = B[src], W = 520, H = Math.round((W * h * i.naturalHeight) / (w * i.naturalWidth)), c = ctx(W, H); c.imageSmoothingQuality = "high"; c.drawImage(i, x * i.naturalWidth, y * i.naturalHeight, w * i.naturalWidth, h * i.naturalHeight, 0, 0, W, H); return pixels(c); })(); cache.set(src, p); p.catch(() => cache.delete(src)); } return p;
}
/** Wider or narrower than the visitor's usual size, taken from the size chart. */
export function sizeFactor(chart: keyof typeof charts | undefined, size: Size | null, usual: Size | "") { if (!chart || !size || !usual) return 1; const w = (s: string) => Number(charts[chart].rows.find((r) => r[0] === s)?.[1]) || 0, a = w(size), b = w(usual); return a && b ? Math.max(0.88, Math.min(1.16, a / b)) : 1; }
export async function wearing(o: Outfit, prefs: Prefs): Promise<Wear[]> {
  const rank = { bottom: 0, set: 1, top: 2, outer: 3 }, items = [...worn(o)].sort((a, b) => rank[a.slot] - rank[b.slot]), under = items.some((i) => i.slot === "outer");
  return Promise.all(items.flatMap((i) => i.piece.layers(i.color).map(async (l) => ({ img: await garment(l.src), rig: rigs[l.src], kind: l.kind, size: sizeFactor(i.piece.product?.sizeChart, i.size, i.slot === "bottom" ? prefs.bottom : prefs.top), under: under && i.slot !== "outer" && rigs[l.src].type === "top" }))));
}
interface Saved { body: Body; w: number; h: number; tips: string[] }
/** The body points are kept with the photo, so the detector runs once per photo. */
export const bodyStore = {
  async set(f: Found) { await pictures.set("photo:mask", f.mask); await pictures.set("photo:body", new Blob([JSON.stringify({ body: f.body, w: f.w, h: f.h, tips: f.tips })], { type: "application/json" })); },
  async get(): Promise<Saved | null> { const b = await pictures.get("photo:body"); try { return b ? (JSON.parse(await b.text()) as Saved) : null; } catch { return null; } },
  async move(body: Body) { const s = await bodyStore.get(); if (s) await pictures.set("photo:body", new Blob([JSON.stringify({ ...s, body })], { type: "application/json" })); },
  async clear() { await pictures.remove("photo:mask"); await pictures.remove("photo:body"); },
};
export interface Dressed { url: string; blob: Blob; w: number; h: number; sig: string }
/** The visitor's photo wearing the outfit. Redrawn a moment after every change; the last picture stays until the new one is ready. */
export function useDressed(outfit: Outfit, prefs: Prefs, body: Saved | null | undefined, photoUrl: string | null | undefined) {
  const [out, setOut] = useState<Dressed | null>(null), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), turn = useRef(0), base = useRef<{ key: string; photo: Raster; mask: Uint8Array } | null>(null);
  const sizes = worn(outfit).map((w) => w.size).join(), sig = signature(outfit);
  useEffect(() => {
    if (!body || !photoUrl) { setOut(null); return; } const me = ++turn.current; setBusy(true); setFailed(false);
    const t = setTimeout(async () => {
      try {
        if (base.current?.key !== `${photoUrl} ${body.w}x${body.h}`) { const [p, m] = await Promise.all([pictures.get("photo"), pictures.get("photo:mask")]); if (!p || !m) throw new Error("photo"); const [bp, bm] = await Promise.all([createImageBitmap(p), createImageBitmap(m)]), a = ctx(body.w, body.h), b = ctx(body.w, body.h); a.drawImage(bp, 0, 0, body.w, body.h); b.drawImage(bm, 0, 0, body.w, body.h); bp.close(); bm.close(); const d = pixels(b).data, mask = new Uint8Array(body.w * body.h); for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4 + 3]; base.current = { key: `${photoUrl} ${body.w}x${body.h}`, photo: pixels(a), mask }; }
        const w = await wearing(outfit, prefs); if (me !== turn.current) return; await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
        const r = dress(base.current.photo, base.current.mask, body.body, w), c = ctx(r.w, r.h); c.putImageData(new ImageData(new Uint8ClampedArray(r.data), r.w, r.h), 0, 0); const blob = await new Promise<Blob>((ok, no) => c.canvas.toBlob((x) => (x ? ok(x) : no(new Error("encode"))), "image/jpeg", 0.92)); if (me !== turn.current) return;
        const url = URL.createObjectURL(blob); setOut((o) => { if (o) setTimeout(() => URL.revokeObjectURL(o.url), 2000); return { url, blob, w: r.w, h: r.h, sig }; });
      } catch { if (me === turn.current) setFailed(true); } finally { if (me === turn.current) setBusy(false); }
    }, 60); return () => clearTimeout(t);
    // Only these change the picture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, sizes, prefs.top, prefs.bottom, body, photoUrl]);
  return { out, busy, failed };
}
export function useBody(photoUrl: string | null | undefined) { const [b, setB] = useState<Saved | null | undefined>(undefined), [n, setN] = useState(0); useEffect(() => { let live = true; if (photoUrl === undefined) return; void (photoUrl ? bodyStore.get() : Promise.resolve(null)).then((x) => { if (live) setB(x); }); return () => { live = false; }; }, [photoUrl, n]); return [b, () => setN((x) => x + 1)] as const; }
