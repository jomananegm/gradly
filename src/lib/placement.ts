import type { BackKind, Product } from "./types";
type Spot = { x: number; y: number; w: number; r?: number };
/** Embroidery positions in percent of the image. Adjust here when real mockups replace the concepts. */
export const backSpot: Record<BackKind, Spot> = {
  hoodie: { x: 43.6, y: 60, w: 50, r: -1.2 },
  varsity: { x: 50, y: 50, w: 35 }, crew: { x: 50, y: 49, w: 37 }, tee: { x: 50, y: 43, w: 35 }, sederi: { x: 50, y: 30, w: 24 },
};
const fronts = {
  hoodie: { name: { x: 35, y: 37, w: 19 }, patches: [{ x: 13.5, y: 50, w: 9, r: 9 }, { x: 11.5, y: 61, w: 9, r: 8 }] },
  zip: { name: { x: 36, y: 37, w: 18 }, patches: [{ x: 12.5, y: 49, w: 9, r: 9 }, { x: 10.5, y: 59, w: 9, r: 8 }] },
  crew: { name: { x: 39, y: 33, w: 19 }, patches: [{ x: 15, y: 46, w: 9, r: 8 }, { x: 12.5, y: 57, w: 9, r: 7 }] },
  varsity: { name: { x: 38, y: 37, w: 17 }, patches: [{ x: 17, y: 44, w: 9, r: 12 }, { x: 14, y: 55, w: 9, r: 10 }] },
  tee: { name: { x: 50, y: 50, w: 28 }, patches: [{ x: 14, y: 35, w: 8.5, r: 14 }, { x: 86, y: 35, w: 8.5, r: -14 }] },
  sederi: { name: { x: 31, y: 37, w: 16 }, patches: [{ x: 34, y: 60, w: 8.5 }, { x: 66, y: 60, w: 8.5 }] },
  set: { name: { x: 26, y: 27, w: 14 }, patches: [{ x: 8.5, y: 35, w: 6.5, r: 8 }, { x: 7.3, y: 43, w: 6.5, r: 8 }] },
};
export function frontSpots(p: Product): { name: Spot; patches: Spot[]; mirror: number } {
  if (p.slug === "campus-sweat-set") return { ...fronts.set, mirror: 72 };
  if (p.slug === "finance-zip-hoodie") return { ...fronts.zip, mirror: 100 };
  return { ...fronts[p.backKind], mirror: 100 };
}
export const at = (s: Spot): React.CSSProperties => ({ position: "absolute", left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, transform: `translate(-50%,-50%) rotate(${s.r ?? 0}deg)` });
