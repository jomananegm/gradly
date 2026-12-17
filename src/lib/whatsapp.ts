import { patches, site } from "@/data/config";
import { getProduct } from "@/data/products";
import { colors, designs, getFaculty, getMajor } from "@/data/taxonomy";
import { skuFor } from "./sku";
import { cleanPhone, type Details } from "./details";
import type { CartItem, Size } from "./types";

export const waLink = (message?: string) =>
  `https://wa.me/${site.whatsapp.international}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

const PENDING = "Please confirm the price, availability and delivery.";
const who = (d: Details): string[] => [`Name: ${d.name.trim()}`, `Mobile: ${cleanPhone(d.phone)}`, `University or school: ${d.university.trim()}`, `Faculty and major: ${d.major.trim()}`, `City and area: ${d.city.trim()}`];

export function describeItem(i: CartItem): [string, string][] {
  const f = getFaculty(i.faculty), m = getMajor(i.faculty, i.major);
  const rows: [string, string][] = [
    ["Colour", colors[i.color].name], ["Size", i.size],
    ...(f && m ? [["Faculty", f.name], ["Major", m.name]] as [string, string][] : f ? [["Faculty", f.name]] as [string, string][] : []),
    ["Back design", i.design ? designs.find((d) => d.id === i.design)?.name ?? "None" : "None"],
    ["Graduation year", i.year ?? "Not chosen"],
    ["Name on garment", i.name.trim() || "None"],
    ...(i.phrase?.trim() ? [["Line on the back", i.phrase.trim()] as [string, string]] : []),
    ...(i.sleeve?.trim() ? [["Sleeve text", i.sleeve.trim()] as [string, string]] : []),
    ...(i.school?.trim() ? [["School on the print", i.school.trim()] as [string, string]] : []),
    ["Patches", i.patches.map((p) => patches.find((x) => x.id === p)?.label).filter(Boolean).join(", ") || "None"],
  ];
  return rows;
}

export function orderMessage(items: CartItem[], d?: Details): string {
  const lines = [`Hi GRADLY, I would like to request ${items.length === 1 ? "this piece" : "these pieces"}:`, ""];
  items.forEach((i, n) => {
    lines.push(`*${n + 1}. ${getProduct(i.slug)?.name}*`, `SKU: ${skuFor(i.slug, i.color, i.size)}`);
    for (const [k, v] of describeItem(i)) lines.push(`${k}: ${v}`);
    lines.push(`Quantity: ${i.qty}`, "");
  });
  if (d) lines.push("*My details*", ...who(d), "");
  lines.push(PENDING);
  return lines.join("\n");
}

export interface BatchInquiry {
  contact: string; phone: string; university: string; faculty: string; major: string; collection: string; product: string; color: string; year: string;
  sizes: Partial<Record<Size, number>>; names: boolean; notes: string;
}
export const batchTotal = (b: Pick<BatchInquiry, "sizes">) => Object.values(b.sizes).reduce<number>((t, n) => t + (n || 0), 0);
export function batchMessage(b: BatchInquiry): string {
  return [
    "Hi GRADLY, I am organising a batch order:", "",
    `Contact: ${b.contact}`, `Mobile: ${cleanPhone(b.phone)}`, `University: ${b.university}`, `Faculty: ${b.faculty}`, `Major: ${b.major || "Mixed"}`, `Class of: ${b.year}`,
    `Collection: ${b.collection}`, `Piece: ${b.product}`, `Colour: ${b.color}`,
    `Total pieces: ${batchTotal(b)}`,
    `Sizes: ${Object.entries(b.sizes).filter(([, n]) => n).map(([s, n]) => `${s} x ${n}`).join(", ")}`,
    `Individual names: ${b.names ? "Yes" : "No"}`, ...(b.notes.trim() ? [`Notes: ${b.notes.trim()}`] : []), "",
    "This is an inquiry. Please send a quote and a timeline.",
  ].join("\n");
}

export interface Idea { who: Details; year: string; piece: string; colors: string[]; vibes: string[]; liked: string[]; text: string; qty: string; photos: number; links?: string[] }
export function ideaMessage(i: Idea): string {
  return ["Hi GRADLY, I have a design idea:", "", ...who(i.who), `Class of: ${i.year}`, "", `Piece: ${i.piece}`, `Number of pieces: ${i.qty}`, `Colours: ${i.colors.join(", ")}`, `Style: ${i.vibes.join(", ")}`,
    ...(i.liked.length ? [`Designs I like: ${i.liked.join(", ")}`] : []), `Idea: ${i.text.trim()}`,
    ...(i.links?.length ? ["", "Pictures:", ...i.links] : i.photos ? ["", `I have ${i.photos} ${i.photos === 1 ? "picture" : "pictures"} to send here.`] : []), "", "Please send me the price and details."].join("\n");
}
/** Asks for size advice. Only what the visitor typed in the fitting room goes in, and only when they press the button. */
export const sizeMessage = (piece: string, size: string | null, p: { height: string; weight: string }, usual: string, fitName: string) =>
  ["Hi GRADLY, can you help me choose a size?", "", `Piece: ${piece}`, ...(size ? [`Size I picked: ${size}`] : []), ...(p.height ? [`Height: ${p.height} cm`] : []), ...(p.weight ? [`Weight: ${p.weight} kg`] : []), ...(usual ? [`My usual size: ${usual}`] : []), `I like it: ${fitName}`].join("\n");
