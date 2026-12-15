/**
 * Turns every PNG or JPG in assets/source into responsive WebP files in public/images
 * and refreshes src/data/image-manifest.json. Run: npm run images
 */
import { readdir, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const SRC = "assets/source", OUT = "public/images", WIDTHS = [160, 480, 900, 1400, 2200];
const walk = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])))).flat();
await rm(OUT, { recursive: true, force: true });
const manifest = {};
for (const file of (await walk(SRC)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort()) {
  const id = path.relative(SRC, file).replace(/\\/g, "/").replace(/\.\w+$/, "");
  const { width, height, hasAlpha } = await sharp(file).metadata();
  const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, 2200)])];
  await mkdir(path.dirname(path.join(OUT, id)), { recursive: true });
  for (const w of widths) await sharp(file).resize(w).webp({ quality: hasAlpha ? 84 : 78, alphaQuality: 90, effort: 5 }).toFile(path.join(OUT, `${id}-${w}.webp`));
  manifest[id] = { w: width, h: height, widths };
}
await writeFile("src/data/image-manifest.json", JSON.stringify(manifest, null, 1));
console.log(`${Object.keys(manifest).length} images ready`);
