import manifest from "./images.json";
const m = manifest as unknown as Record<string, [number, number, number, number[]]>;
export const asset = (p: string) => `./${p}`;
export function image(src: string) { const [n, width, height, ws] = m[src]; const u = (w: number) => `./i/${n}${ws.length > 1 && w === ws[0] ? "s" : ""}.webp`; return { src: u(ws[ws.length - 1]), srcSet: ws.map((w) => `${u(w)} ${w}w`).join(", "), width, height }; }
