import manifest from "./images.json";
/** The preview ships one size per image to stay small. */
const m = manifest as unknown as Record<string, [number, number, number]>;
export const asset = (p: string) => `./${p}`;
export function image(src: string) { const [n, width, height] = m[src]; return { src: `./i/${n}.webp`, srcSet: undefined as string | undefined, width, height }; }
