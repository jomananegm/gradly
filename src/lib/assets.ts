import manifest from "@/data/image-manifest.json";
type Entry = { w: number; h: number; widths: number[] };
const m = manifest as Record<string, Entry>;
/** Set NEXT_PUBLIC_ASSET_BASE to serve images from a CDN. */
const base = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";
export const asset = (path: string) => `${base}/${path}`;
export function image(src: string) {
  const e = m[src];
  if (!e) return { src: asset(`images/${src}.webp`), width: 800, height: 1000, srcSet: undefined };
  const url = (w: number) => asset(`images/${src}-${w}.webp`);
  return { src: url(e.widths[e.widths.length - 1]), srcSet: e.widths.map((w) => `${url(w)} ${w}w`).join(", "), width: e.w, height: e.h };
}
