/**
 * Prepares the garment pictures the fitting room needs:
 *  public/tryon/<slug>-<color>.jpg   white background, for the AI provider
 *  src/data/tryon-boxes.json         where the garment sits inside its cut-out, for the sketch figure
 *  supabase/functions/tryon/garments.json   the only garments the server accepts
 * Run `npm run tryon:assets` after changing a product picture or src/data/fitting-garments.json.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
const read = async (p) => JSON.parse(await readFile(p, "utf8"));
const manifest = await read("src/data/image-manifest.json"), list = await read("src/data/fitting-garments.json");
await mkdir("public/tryon", { recursive: true });
const boxes = {}, server = {};
const r = (n) => Math.round(n * 1e4) / 1e4;
async function prepare(src) {
  const name = `tryon/${src.split("/").pop()}.jpg`; if (boxes[src]) return name;
  const e = manifest[src]; if (!e) throw new Error(`Missing image ${src}`);
  const { data, info: { width: w, height: h } } = await sharp(`public/images/${src}-${e.widths.at(-1)}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const gw = x1 - x0 + 1, gh = y1 - y0 + 1;
  boxes[src] = [r(x0 / w), r(y0 / h), r(gw / w), r(gh / h)];
  const cut = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: gw, height: gh }).flatten({ background: "#fff" }).png().toBuffer();
  await sharp(cut).resize({ width: 880, height: 1140, fit: "contain", background: "#fff" }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#fff" }).jpeg({ quality: 88 }).toFile(`public/${name}`);
  return name;
}
for (const g of list) for (const [color, layers] of Object.entries(g.layers)) {
  const steps = []; for (const l of layers) steps.push({ category: l.category, image: await prepare(l.src) });
  server[`${g.slug}:${color}`] = { slot: g.slot, steps };
}
await writeFile("src/data/tryon-boxes.json", JSON.stringify(boxes));
await writeFile("supabase/functions/tryon/garments.json", JSON.stringify(server, null, 1));
console.log(Object.keys(server).length, "garments");
