import { patches, site } from "@/data/config";
import { getProduct } from "@/data/products";
import { colors, designs, getFaculty, getMajor } from "@/data/taxonomy";
import { skuFor } from "./sku";
import type { CartItem, Size } from "./types";

export const waLink = (message?: string) =>
  `https://wa.me/${site.whatsapp.international}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

const PENDING = "This is an order request. It is pending until GRADLY confirms the price, availability and delivery here.";

export function describeItem(i: CartItem): [string, string][] {
  const f = getFaculty(i.faculty), m = getMajor(i.faculty, i.major);
  const rows: [string, string][] = [
    ["Colour", colors[i.color].name], ["Size", i.size],
    ...(f && m ? [["Faculty", f.name], ["Major", m.name]] as [string, string][] : f ? [["Faculty", f.name]] as [string, string][] : []),
    ["Back design", i.design ? `${designs.find((d) => d.id === i.design)?.name} (${i.design})` : "None"],
    ["Graduation year", i.year ?? "Not chosen"],
    ["Name on garment", i.name.trim() || "None"],
    ...(i.phrase?.trim() ? [["Line on the back", i.phrase.trim()] as [string, string]] : []),
    ...(i.sleeve?.trim() ? [["Sleeve text", i.sleeve.trim()] as [string, string]] : []),
    ...(i.school?.trim() ? [["School or university", i.school.trim()] as [string, string]] : []),
    ["Patches", i.patches.map((p) => patches.find((x) => x.id === p)?.label).filter(Boolean).join(", ") || "None"],
  ];
  return rows;
}

export function orderMessage(items: CartItem[]): string {
  const lines = [`Hi GRADLY, I would like to request ${items.length === 1 ? "this piece" : "these pieces"}:`, ""];
  items.forEach((i, n) => {
    lines.push(`*${n + 1}. ${getProduct(i.slug)?.name}*`, `SKU: ${skuFor(i.slug, i.color, i.size)}`);
    for (const [k, v] of describeItem(i)) lines.push(`${k}: ${v}`);
    lines.push(`Quantity: ${i.qty}`, "");
  });
  lines.push(PENDING);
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

export interface Idea { name: string; school: string; year: string; piece: string; colors: string[]; vibes: string[]; liked: string[]; text: string; qty: string; photos: number; links?: string[] }
export function ideaMessage(i: Idea): string {
  const row = (k: string, v: string) => (v.trim() ? [`${k}: ${v.trim()}`] : []);
  return ["أهلاً GRADLY، عندي فكرة وعايز أنفذها", "", ...row("الاسم", i.name), ...row("المدرسة أو الكلية", i.school), ...row("الدفعة", i.year), ...row("القطعة", i.piece), ...row("العدد", i.qty), ...row("الألوان", i.colors.join("، ")), ...row("المود", i.vibes.join("، ")), ...row("عجبني من عندكم", i.liked.join("، ")), ...row("الفكرة", i.text),
    ...(i.links?.length ? ["", "الصور:", ...i.links] : i.photos ? ["", `معايا ${i.photos === 1 ? "صورة" : i.photos === 2 ? "صورتين" : i.photos + " صور"} هبعتها هنا في الشات.`] : []), "", "مستني ردكم على السعر والتفاصيل."].join("\n");
}
