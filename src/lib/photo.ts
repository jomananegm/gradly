"use client";
import { useSyncExternalStore } from "react";
/** The visitor's own picture for the print. Kept in this tab only and never uploaded by itself. */
let img: HTMLImageElement | null = null, file: File | null = null;
const subs = new Set<() => void>();
export const photo = {
  get: () => img, file: () => file,
  async set(f: File) { const s = await shrink(f, 1000); const i = new Image(); i.src = URL.createObjectURL(s); await i.decode(); img = i; file = s; subs.forEach((x) => x()); },
  clear() { img = null; file = null; subs.forEach((x) => x()); },
};
export const usePhoto = () => useSyncExternalStore((l) => { subs.add(l); return () => { subs.delete(l); }; }, () => img, () => null);

/** Smaller JPG without location data, so it sends fast on mobile networks. */
export async function shrink(f: File, max = 1600): Promise<File> {
  if (!f.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(f.name)) throw new Error("type");
  const b = await createImageBitmap(f, { imageOrientation: "from-image" }).catch(() => { throw new Error("read"); });
  const k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); b.close();
  return toFile(c, f.name.replace(/\.\w+$/, "") + ".jpg");
}
export const toFile = (c: HTMLCanvasElement, name: string) => new Promise<File>((ok, no) => c.toBlob((b) => (b ? ok(new File([b], name, { type: "image/jpeg" })) : no(new Error("encode"))), "image/jpeg", 0.86));
