import { commerce, patches } from "@/data/config";
import { getProduct } from "@/data/products";
import type { CartItem, Selection } from "./types";

export interface PriceLine { label: string; amount: number }

/** Unit price with every paid option listed, so the shopper always sees what changed the total. */
export function priceLines(s: Pick<Selection, "slug" | "name" | "patches">): PriceLine[] {
  const p = getProduct(s.slug);
  if (!p) return [];
  const lines: PriceLine[] = [{ label: p.name, amount: p.price }];
  if (s.name.trim()) lines.push({ label: "Name embroidery", amount: commerce.nameEmbroidery });
  for (const id of s.patches) {
    const patch = patches.find((x) => x.id === id);
    if (patch) lines.push({ label: `${patch.label} patch`, amount: patch.price });
  }
  return lines;
}
export const unitPrice = (s: Pick<Selection, "slug" | "name" | "patches">) => priceLines(s).reduce((t, l) => t + l.amount, 0);
export const subtotal = (items: CartItem[]) => items.reduce((t, i) => t + unitPrice(i) * i.qty, 0);
export function totals(items: CartItem[]) {
  const sub = subtotal(items);
  const shipping = items.length ? commerce.shippingFlatRate : null;
  return { subtotal: sub, shipping, total: sub + (shipping ?? 0) };
}
export const formatPrice = (n: number) => `${commerce.currency} ${n.toLocaleString("en-US")}`;
export const isDemo = commerce.priceStatus === "demo";
export const skuFor = (slug: string, color: string, size: string) => {
  const p = getProduct(slug);
  const c = color.split("-").map((x) => x.slice(0, 3).toUpperCase()).join("");
  return `${p?.sku ?? "GRD"}-${c}-${size}`;
};
