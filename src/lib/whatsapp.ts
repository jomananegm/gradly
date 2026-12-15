import { patches, site } from "@/data/config";
import { getProduct } from "@/data/products";
import { colors, designs, getFaculty, getMajor } from "@/data/taxonomy";
import { formatPrice, isDemo, skuFor, totals, unitPrice } from "./pricing";
import type { CartItem, Size } from "./types";

export const waLink = (message?: string) =>
  `https://wa.me/${site.whatsapp.international}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

const status = isDemo ? "demo price, to be confirmed" : "listed price";
const PENDING = "This is an order request. It is pending until GRADLY confirms price, availability and delivery here.";

export function describeItem(i: CartItem): [string, string][] {
  const f = getFaculty(i.faculty), m = getMajor(i.faculty, i.major);
  const rows: [string, string][] = [
    ["Colour", colors[i.color].name], ["Size", i.size],
    ["Faculty", f?.name ?? "Not chosen"], ["Major", m?.name ?? "Not chosen"],
    ["Back design", designs.find((d) => d.id === i.design)?.name ?? "None"],
    ["Graduation year", i.year ?? "Not chosen"],
    ["Name on garment", i.name.trim() || "None"],
    ["Patches", i.patches.map((p) => patches.find((x) => x.id === p)?.label).filter(Boolean).join(", ") || "None"],
  ];
  return rows;
}

export function orderMessage(items: CartItem[]): string {
  const t = totals(items);
  const lines = [`Hi GRADLY, I would like to request ${items.length === 1 ? "this piece" : "these pieces"}:`, ""];
  items.forEach((i, n) => {
    lines.push(`*${n + 1}. ${getProduct(i.slug)?.name}*`, `SKU: ${skuFor(i.slug, i.color, i.size)}`);
    for (const [k, v] of describeItem(i)) lines.push(`${k}: ${v}`);
    lines.push(`Quantity: ${i.qty}`, `Price: ${formatPrice(unitPrice(i))} each (${status})`, "");
  });
  lines.push(`Subtotal: ${formatPrice(t.subtotal)} (${status})`);
  lines.push(`Shipping: ${t.shipping === null ? "to be confirmed" : formatPrice(t.shipping)}`, "", PENDING);
  return lines.join("\n");
}

export interface BatchInquiry {
  contact: string; university: string; faculty: string; major: string; collection: string; product: string; color: string; year: string;
  sizes: Partial<Record<Size, number>>; names: boolean; notes: string;
}
export const batchTotal = (b: Pick<BatchInquiry, "sizes">) => Object.values(b.sizes).reduce<number>((t, n) => t + (n || 0), 0);
export function batchMessage(b: BatchInquiry): string {
  return [
    "Hi GRADLY, I am organising a batch order:", "",
    `Contact: ${b.contact}`, `University: ${b.university}`, `Faculty: ${b.faculty}`, `Major: ${b.major || "Mixed"}`, `Class of: ${b.year}`,
    `Collection: ${b.collection}`, `Piece: ${b.product}`, `Colour: ${b.color}`,
    `Total pieces: ${batchTotal(b)}`,
    `Sizes: ${Object.entries(b.sizes).filter(([, n]) => n).map(([s, n]) => `${s} x ${n}`).join(", ")}`,
    `Individual names: ${b.names ? "Yes" : "No"}`, ...(b.notes.trim() ? [`Notes: ${b.notes.trim()}`] : []), "",
    "This is an inquiry. Please send a quote and a timeline.",
  ].join("\n");
}
