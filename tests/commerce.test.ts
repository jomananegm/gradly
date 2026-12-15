import { describe, expect, it } from "vitest";
import { commerce } from "@/data/config";
import { previewItems, products } from "@/data/products";
import { categories, faculties } from "@/data/taxonomy";
import { image } from "@/lib/assets";
import { itemKey, sanitize } from "@/lib/cart";
import { priceLines, skuFor, totals, unitPrice } from "@/lib/pricing";
import { validate } from "@/lib/validation";
import { batchMessage, orderMessage, waLink } from "@/lib/whatsapp";
import type { CartItem, Selection } from "@/lib/types";

const base: Selection = { slug: "capital-hoodie", color: "navy", size: "M", qty: 2, faculty: "business", major: "finance", year: "2027", design: "crest", name: "Nour & Ali", patches: ["cap"] };
const item = (o: Partial<Selection> = {}): CartItem => { const s = { ...base, name: "Nour", ...o }; return { ...s, key: itemKey(s) } as CartItem; };

describe("pricing", () => {
  it("lists every paid option", () => {
    expect(priceLines(item()).map((l) => l.amount)).toEqual([1149, commerce.nameEmbroidery, 60]);
    expect(unitPrice(item({ name: "", patches: [] }))).toBe(1149);
  });
  it("totals by quantity and leaves shipping open when not configured", () => {
    expect(totals([item()])).toEqual({ subtotal: 2 * (1149 + 120 + 60), shipping: null, total: 2 * (1149 + 120 + 60) });
  });
  it("matches the brief's demo prices", () => {
    expect(Object.fromEntries(products.map((p) => [p.slug, p.price]))).toEqual({ "faculty-hoodie": 999, "capital-hoodie": 1149, "finance-zip-hoodie": 1099, "business-crewneck": 849, "faculty-varsity-jacket": 1699, "finance-sederi": 1299, "campus-sweat-set": 1899, "major-graphic-tee": 499 });
  });
});
describe("validation", () => {
  it("requires every customizer field", () => {
    const e = validate({ ...base, name: "", faculty: null, major: null, design: null, size: null, year: null }, "customize");
    expect(Object.keys(e).sort()).toEqual(["design", "faculty", "major", "size", "year"]);
  });
  it("accepts Arabic names and rejects symbols", () => {
    expect(validate({ ...base, name: "نور" }, "customize")).toEqual({});
    expect(validate(base, "customize").name).toBeTruthy();
  });
  it("rejects a size that is not offered", () => expect(validate({ ...base, name: "", slug: "finance-sederi", color: "black", size: "3XL" }, "product").size).toBeTruthy());
});
describe("whatsapp", () => {
  it("survives URL encoding with Arabic, ampersands and new lines", () => {
    const msg = orderMessage([item({ name: "نور & 100%" })]);
    const u = new URL(waLink(msg));
    expect(u.origin + u.pathname).toBe("https://wa.me/201013707265");
    expect(u.searchParams.get("text")).toBe(msg);
  });
  it("carries every required detail", () => {
    const msg = orderMessage([item()]);
    for (const t of ["The Capital Hoodie", skuFor("capital-hoodie", "navy", "M"), "Business", "Finance", "Midnight Navy", "Size: M", "Nour", "2027", "Quantity: 2", "Graduation cap", "demo price", "pending until GRADLY confirms"]) expect(msg).toContain(t);
  });
  it("writes a batch inquiry", () => expect(batchMessage({ contact: "Nour", university: "Cairo", faculty: "Business", major: "", collection: "Class of 2027", product: "Faculty Varsity Jacket", color: "Navy", year: "2027", sizes: { M: 10, L: 5, XS: 0 }, names: true, notes: "" })).toContain("Total pieces: 15\nSizes: M x 10, L x 5"));
});
describe("cart", () => {
  it("keeps different personalisation apart", () => expect(item().key).not.toBe(item({ name: "Ali" }).key));
  it("drops broken saved items", () => expect(sanitize([item(), { slug: "gone" }, null, { ...item(), qty: -1 }, { ...item(), color: "pink" }])).toHaveLength(1));
});
describe("catalogue", () => {
  it("has an image file for every reference", () => {
    const all = [...products.flatMap((p) => p.colors.flatMap((c) => [c.front, c.back, ...c.gallery.map((g) => g.src)])), ...previewItems.map((i) => i.image)];
    expect(all.filter((s) => !image(s).srcSet)).toEqual([]);
  });
  it("links only to things that exist", () => {
    for (const p of products) { expect(categories.some((c) => c.slug === p.category)).toBe(true); for (const s of p.pairs) expect(products.some((x) => x.slug === s)).toBe(true); for (const m of p.majors) expect(faculties[0].majors.some((x) => x.slug === m)).toBe(true); }
    expect(new Set(products.map((p) => p.sku)).size).toBe(products.length);
  });
});
