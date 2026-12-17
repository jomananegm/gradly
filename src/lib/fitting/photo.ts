"use client";
import { useEffect, useRef, useState } from "react";
import { limits } from "@/data/fitting";
import { shrink } from "@/lib/photo";
/** Pictures of people stay in this browser's own database. They leave it only when someone presses Create my picture. */
const open = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open("gradly-fitting", 1); r.onupgradeneeded = () => r.result.createObjectStore("pictures"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const mem = new Map<string, Blob>(), subs = new Set<() => void>(), bump = () => subs.forEach((f) => f());
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> { try { const d = await open(); return await new Promise<T>((ok, no) => { const t = d.transaction("pictures", mode), r = f(t.objectStore("pictures")); t.oncomplete = () => { ok(r.result); d.close(); }; t.onerror = () => no(t.error); t.onabort = () => no(t.error); }); } catch { return undefined; } }
export const pictures = {
  async get(k: string) { const m = mem.get(k); if (m) return m; const b = (await run("readonly", (s) => s.get(k))) as Blob | undefined; if (b && !mem.has(k)) mem.set(k, b); return mem.get(k) ?? null; },
  async set(k: string, b: Blob) { mem.set(k, b); await run("readwrite", (s) => s.put(b, k)); bump(); },
  async remove(k: string) { mem.delete(k); await run("readwrite", (s) => s.delete(k)); bump(); },
  async clear() { mem.clear(); await run("readwrite", (s) => s.clear()); bump(); },
};
/** Address for an <img>, freed when it is no longer shown. Undefined while loading, null when there is none. */
export function usePicture(k: string | null | undefined) {
  const [url, setUrl] = useState<string | null | undefined>(undefined), [n, setN] = useState(0), last = useRef<{ b: Blob; u: string } | null>(null);
  useEffect(() => { const f = () => setN((x) => x + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  // The same picture keeps its address, so saving one thing does not redraw another.
  useEffect(() => { let live = true; const drop = () => { const o = last.current; last.current = null; if (o) setTimeout(() => URL.revokeObjectURL(o.u), 1500); }; if (!k) { drop(); setUrl(null); return; } void pictures.get(k).then((b) => { if (!live || (b && last.current?.b === b)) return; drop(); if (b) last.current = { b, u: URL.createObjectURL(b) }; setUrl(last.current?.u ?? null); }); return () => { live = false; }; }, [k, n]);
  useEffect(() => () => { if (last.current) URL.revokeObjectURL(last.current.u); last.current = null; }, []);
  return url;
}
export interface Checked { file: File; warnings: string[] }
/** What a browser can check for real: the file, its size, its shape and its light. The pose is for the person to confirm. */
export async function checkPhoto(f: File): Promise<Checked> {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) throw new Error("Use a JPG, PNG or WebP picture.");
  if (f.size > limits.photo.maxMB * 1048576) throw new Error(`This picture is over ${limits.photo.maxMB} MB. Choose a smaller one.`);
  const file = await shrink(f, 1600).catch(() => { throw new Error("This picture did not open. Take a screenshot of it and upload that."); });
  const b = await createImageBitmap(file), { width: w, height: h } = b, c = document.createElement("canvas"); c.width = 48; c.height = 64; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(b, 0, 0, 48, 64); b.close();
  if (w < limits.photo.minW || h < limits.photo.minH) throw new Error(`This picture is too small (${w} by ${h}). Use one that is at least ${limits.photo.minW} by ${limits.photo.minH}.`);
  if (h < w * 1.15) throw new Error("Use a standing, upright picture that shows you from head to shoes.");
  const d = x.getImageData(0, 0, 48, 64).data; let m = 0, q = 0; const n = d.length / 4; for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; m += l; q += l * l; } m /= n; const sd = Math.sqrt(q / n - m * m);
  if (sd < 4) throw new Error("This picture looks empty. Choose a photo of yourself.");
  return { file, warnings: [...(m < 55 ? ["This looks dark. A brighter photo gives a better result."] : []), ...(m > 225 ? ["This looks very bright. A photo with less glare gives a better result."] : [])] };
}
