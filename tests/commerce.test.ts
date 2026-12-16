import { getMajor } from "@/data/taxonomy";
import { describe, expect, it } from "vitest";
import { previewItems, products } from "@/data/products";
import { categories, faculties } from "@/data/taxonomy";
import { detailErrors } from "@/lib/details";
import { inspo } from "@/data/inspo";
import { image } from "@/lib/assets";
import { itemKey, sanitize } from "@/lib/cart";
import { skuFor } from "@/lib/sku";
import { validate } from "@/lib/validation";
import { batchMessage, ideaMessage, orderMessage, waLink } from "@/lib/whatsapp";
import type { CartItem, Selection } from "@/lib/types";

const base: Selection = { slug: "capital-hoodie", color: "navy", size: "M", qty: 2, faculty: "business", major: "finance", year: "2027", design: "crest", name: "Nour & Ali", patches: ["cap"] };
const item = (o: Partial<Selection> = {}): CartItem => { const s = { ...base, name: "Nour", ...o }; return { ...s, key: itemKey(s) } as CartItem; };

describe("no prices", () => {
  it("keeps prices out of the catalogue and the messages", () => {
    expect(JSON.stringify(products)).not.toMatch(/price|EGP/i);
    expect(orderMessage([item()])).not.toMatch(/EGP|demo|subtotal/i);
  });
});
describe("validation", () => {
  it("requires every customizer field", () => {
    const e = validate({ ...base, name: "", faculty: null, major: null, design: null, size: null, year: null }, "customize");
    expect(Object.keys(e).sort()).toEqual(["design", "size", "year"]);
    expect(Object.keys(validate({ ...base, name: "", faculty: null, major: null }, "customize")).sort()).toEqual(["faculty", "major"]);
    expect(validate({ ...base, name: "", faculty: null, major: null, design: "retro" }, "customize")).toEqual({});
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
    for (const t of ["The Capital Hoodie", skuFor("capital-hoodie", "navy", "M"), "Business", "Finance", "Midnight Navy", "Size: M", "Nour", "2027", "Quantity: 2", "Graduation cap", "Please confirm"]) expect(msg).toContain(t);
  });
  it("writes a batch inquiry", () => expect(batchMessage({ phone: "01012345678", contact: "Nour", university: "Cairo", faculty: "Business", major: "", collection: "Class of 2027", product: "Faculty Varsity Jacket", color: "Navy", year: "2027", sizes: { M: 10, L: 5, XS: 0 }, names: true, notes: "" })).toContain("Total pieces: 15\nSizes: M x 10, L x 5"));
});
describe("details", () => {
  it("requires every answer and a real mobile number", () => {
    expect(Object.keys(detailErrors({ name: "", phone: "", university: "", major: "", city: "" }))).toHaveLength(5);
    const ok = { name: "Nour Hassan", phone: "010 1234 5678", university: "AUC", major: "Business, Statistics", city: "Giza" };
    expect(detailErrors(ok)).toEqual({}); expect(detailErrors({ ...ok, phone: "12345" })).toHaveProperty("phone");
    expect(orderMessage([item()], ok)).toContain("Mobile: 01012345678");
  });
  it("has Statistics and MIS", () => { for (const m of ["statistics", "mis"]) expect(getMajor("business", m)).toBeTruthy(); });
});
describe("ideas", () => {
  const who = { name: "Nour Hassan", phone: "٠١٠ ١٢٣٤ ٥٦٧٨", university: "Cairo University", major: "Business, MIS", city: "Giza" };
  const idea = { who, year: "2027", piece: "Not sure yet", colors: ["Burgundy", "#7f5af0"], vibes: ["Retro"], liked: ["G-01 90s Tape"], text: "كاسيتات & نجوم", qty: "2", photos: 2 };
  it("writes the brief and says pictures follow", () => { const m = ideaMessage(idea); for (const t of ["Nour Hassan", "01012345678", "Cairo University", "Business, MIS", "Giza", "#7f5af0", "G-01", "كاسيتات & نجوم", "2 pictures"]) expect(m).toContain(t); expect(new URL(waLink(m)).searchParams.get("text")).toBe(m); });
  it("puts links in the message when uploads are on", () => expect(ideaMessage({ ...idea, links: ["https://x.test/1.jpg"] })).toContain("https://x.test/1.jpg"));
});
describe("cart", () => {
  it("keeps different personalisation apart", () => expect(item().key).not.toBe(item({ name: "Ali" }).key));
  it("drops broken saved items", () => expect(sanitize([item(), { slug: "gone" }, null, { ...item(), qty: -1 }, { ...item(), color: "pink" }])).toHaveLength(1));
});
describe("catalogue", () => {
  it("has an image file for every reference", () => {
    const all = [...products.flatMap((p) => p.colors.flatMap((c) => [c.front, c.back, ...c.gallery.map((g) => g.src)])), ...previewItems.map((i) => i.image), ...inspo.map((i) => i.image)];
    expect(all.filter((s) => !image(s).srcSet)).toEqual([]);
  });
  it("links only to things that exist", () => {
    for (const p of products) { expect(categories.some((c) => c.slug === p.category)).toBe(true); for (const s of p.pairs) expect(products.some((x) => x.slug === s)).toBe(true); for (const m of p.majors) expect(faculties[0].majors.some((x) => x.slug === m)).toBe(true); }
    expect(new Set(products.map((p) => p.sku)).size).toBe(products.length);
  });
});
