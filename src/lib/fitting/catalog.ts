import raw from "@/data/fitting-garments.json";
import { getProduct, previewItems } from "@/data/products";
import type { ColorId, Product, Size } from "@/lib/types";
export type Slot = "outer" | "top" | "bottom" | "set";
export type Kind = "hoodie" | "crew" | "tee" | "jacket" | "vest" | "trousers" | "joggers" | "skirt";
export interface Layer { src: string; kind: Kind }
export interface Piece { slug: string; slot: Slot; name: string; line: string; product?: Product; colors: ColorId[]; image(c: ColorId): string; layers(c: ColorId): Layer[] }
export interface Worn { slug: string; color: ColorId; size: Size | null }
export type Outfit = Partial<Record<Slot, Worn>>;
export const slots: { id: Slot; name: string }[] = [{ id: "outer", name: "Layer" }, { id: "top", name: "Top" }, { id: "bottom", name: "Bottom" }, { id: "set", name: "Set" }];
const list = raw as unknown as { slug: string; slot: Slot; layers: Record<string, Layer[]> }[];
/** Everything that can be worn. A piece without a product is shown as not out yet and cannot be ordered. */
export const pieces: Piece[] = list.map((g) => {
  const product = getProduct(g.slug), soon = previewItems.find((p) => p.slug === g.slug), ids = Object.keys(g.layers) as ColorId[];
  return { slug: g.slug, slot: g.slot, product, name: product?.name ?? soon?.name ?? g.slug, line: product?.short ?? soon?.note ?? "", colors: product ? product.colors.map((c) => c.id).filter((c) => ids.includes(c)) : ids, image: (c) => product?.colors.find((x) => x.id === c)?.front ?? g.layers[c][0].src, layers: (c) => g.layers[c] ?? g.layers[ids[0]] };
});
export const getPiece = (slug?: string | null) => pieces.find((p) => p.slug === slug);
export const worn = (o: Outfit) => slots.flatMap(({ id }) => (o[id] ? [{ slot: id, piece: getPiece(o[id]!.slug)!, ...o[id]! }] : []));
/** Puts a piece on. A set replaces the top and bottom, and a top or bottom replaces the set. Everything else stays. */
export function wear(o: Outfit, w: Worn): Outfit {
  const p = getPiece(w.slug); if (!p || !p.colors.includes(w.color)) return o;
  const n: Outfit = { ...o, [p.slot]: w };
  if (p.slot === "set") { delete n.top; delete n.bottom; } if (p.slot === "top" || p.slot === "bottom") delete n.set;
  return n;
}
export function without(o: Outfit, s: Slot): Outfit { const n = { ...o }; delete n[s]; return n; }
/** Anything that no longer matches the catalogue is dropped. */
export function cleanOutfit(v: unknown): Outfit {
  const o: Outfit = {}; if (!v || typeof v !== "object") return o;
  for (const { id } of slots) { const w = (v as Outfit)[id], p = getPiece(w?.slug); if (w && p && p.slot === id && p.colors.includes(w.color)) o[id] = { slug: w.slug, color: w.color, size: w.size && p.product?.sizes[w.size] && p.product.sizes[w.size] !== "off" ? w.size : null }; }
  if (o.set) { delete o.top; delete o.bottom; } return o;
}
export const garmentKeys = (o: Outfit) => worn(o).map((w) => `${w.slug}:${w.color}`);
export const signature = (o: Outfit) => garmentKeys(o).sort().join("|");
const base = (c: ColorId) => c.split("-") as ColorId[];
/** Pieces for one slot: first what the shop pairs with the current outfit, then liked colours. Avoided colours go last. */
export function suggest(o: Outfit, slot: Slot, likes: ColorId[], avoids: ColorId[]) {
  const pairs = new Set(worn(o).flatMap((w) => w.piece.product?.pairs ?? []));
  const colorScore = (c: ColorId) => (base(c).some((x) => likes.includes(x)) ? 1 : 0) - (base(c).some((x) => avoids.includes(x)) ? 2 : 0);
  return pieces.filter((p) => p.slot === slot).map((piece) => { const color = [...piece.colors].sort((a, b) => colorScore(b) - colorScore(a))[0]; return { piece, color, score: (pairs.has(piece.slug) ? 2 : 0) + colorScore(color) }; }).sort((a, b) => b.score - a.score);
}
