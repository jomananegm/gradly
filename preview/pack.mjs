import { mkdir, writeFile, cp, readFile, stat } from "node:fs/promises";
/** Copies a small and a large size of each image into preview/public under short names. */
const m = JSON.parse(await readFile("src/data/image-manifest.json", "utf8"));
await mkdir("preview/public/i", { recursive: true });
const out = {}; let n = 0;
for (const [id, e] of Object.entries(m)) {
  const big = /hero|wide|stitch-|batch/.test(id) ? 1400 : 900, pick = (w) => e.widths.filter((x) => x <= w).pop();
  const b = pick(big), heavy = (await stat(`public/images/${id}-${b}.webp`)).size > 70_000;
  const ws = [...new Set(heavy ? [pick(480), b] : [b])]; n++; out[id] = [n, e.w, e.h, ws];
  for (const w of ws) await cp(`public/images/${id}-${w}.webp`, `preview/public/i/${n}${ws.length > 1 && w === ws[0] ? "s" : ""}.webp`);
}
await cp("public/brand", "preview/public/brand", { recursive: true });
await cp("public/pose", "preview/public/pose", { recursive: true });
await cp("public/video", "preview/public/video", { recursive: true });
await writeFile("preview/shims/images.json", JSON.stringify(out));
console.log(n, "images");
