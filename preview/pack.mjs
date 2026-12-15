import { mkdir, writeFile, cp, readFile } from "node:fs/promises";
/** Copies one size of each image into preview/public under short names. */
const m = JSON.parse(await readFile("src/data/image-manifest.json", "utf8"));
await mkdir("preview/public/i", { recursive: true });
const out = {}; let n = 0;
for (const [id, e] of Object.entries(m)) {
  const want = id.startsWith("products/") && !id.includes("/back-") ? 1400 : id.startsWith("details/") || id.startsWith("3d/") ? 1400 : /hero|wide|stitch-/.test(id) ? 2200 : 1400;
  const w = e.widths.filter((x) => x <= want).pop();
  out[id] = [++n, e.w, e.h];
  await cp(`public/images/${id}-${w}.webp`, `preview/public/i/${n}.webp`);
}
await cp("public/brand", "preview/public/brand", { recursive: true });
await cp("public/video", "preview/public/video", { recursive: true });
await writeFile("preview/shims/images.json", JSON.stringify(out));
