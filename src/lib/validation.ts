import { commerce } from "@/data/config";
import { getMajor, needsMajor } from "@/data/taxonomy";
import { getProduct } from "@/data/products";
import type { Selection } from "./types";

export type Errors = Partial<Record<"product" | "faculty" | "major" | "design" | "color" | "size" | "year" | "name" | "patches" | "qty" | "phrase" | "sleeve" | "school", string>>;

/** Latin and Arabic letters, numbers, spaces, dots, hyphens and apostrophes. */
const NAME = /^[\p{Script=Latin}\p{Script=Arabic}\d .'’-]*$/u;
export const cleanName = (v: string) => v.replace(/\s+/g, " ").slice(0, commerce.nameMaxLength);

export function validate(s: Selection, mode: "product" | "customize"): Errors {
  const e: Errors = {};
  const p = getProduct(s.slug);
  if (!p) return { product: "Choose a piece to start with." };
  if (!s.color || !p.colors.some((c) => c.id === s.color)) e.color = "Choose a colour.";
  if (!s.size) e.size = "Choose a size.";
  else if (!p.sizes[s.size] || p.sizes[s.size] === "off") e.size = `${s.size} is not offered in this style.`;
  if (mode === "customize") {
    if (needsMajor(s.design) && !s.faculty) e.faculty = "Choose your faculty.";
    if (needsMajor(s.design) && !getMajor(s.faculty, s.major)) e.major = "This design needs your major. Choose it here.";
    if (!s.design) e.design = "Choose a back design.";
    if (!s.year) e.year = "Choose your class year.";
  }
  if (s.name.trim().length > commerce.nameMaxLength) e.name = `Keep the name to ${commerce.nameMaxLength} characters.`;
  else if (!NAME.test(s.name)) e.name = "Use letters, numbers, spaces, dots or hyphens.";
  if ((s.phrase ?? "").length > commerce.phraseMaxLength) e.phrase = `Keep it to ${commerce.phraseMaxLength} characters.`;
  if ((s.sleeve ?? "").length > commerce.sleeveMaxLength) e.sleeve = `Keep it to ${commerce.sleeveMaxLength} characters.`;
  if (s.patches.length > commerce.maxPatches) e.patches = `Choose up to ${commerce.maxPatches} patches.`;
  if (!Number.isInteger(s.qty) || s.qty < 1 || s.qty > commerce.maxQty) e.qty = `Choose between 1 and ${commerce.maxQty}.`;
  return e;
}
export const isValid = (e: Errors) => Object.keys(e).length === 0;
