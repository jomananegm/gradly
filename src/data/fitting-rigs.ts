/**
 * Where each garment bends, in fractions of its cut-out (0 to 1 across and down). Only the left side is written, the right side mirrors it.
 * Add a picture to fitting-garments.json and it needs a line here too. How to measure: docs/FITTING-ROOM.md.
 */
export type Pt = [number, number];
export interface TopRig { type: "top"; /** Middle line, shoulder line and hem. */ cx: number; neck: number; hem: number; /** Left edge of the body at chest height. */ side: number; /** Neck opening: side, then the lowest point in front. */ collar: [Pt, Pt]; /** Outer edge where the sleeve starts, then the crease between sleeve and body. */ seam?: Pt[]; elbow?: Pt; cuff?: Pt; short?: boolean }
export interface LegRig { type: "legs"; crotch: number; hip: [number, number]; leg: [Pt, Pt, Pt] }
export interface SkirtRig { type: "skirt"; waist: [number, number] }
export type Rig = TopRig | LegRig | SkirtRig;
const capitalA: TopRig = { type: "top", cx: 0.5, neck: 0.115, hem: 0.94, side: 0.2, collar: [[0.42, 0.15], [0.497, 0.187]], seam: [[0.125, 0.25], [0.19, 0.3], [0.203, 0.45], [0.205, 0.65], [0.205, 0.88]], elbow: [0.105, 0.6], cuff: [0.09, 0.985] };
const capitalB: TopRig = { type: "top", cx: 0.505, neck: 0.125, hem: 0.95, side: 0.215, collar: [[0.44, 0.15], [0.505, 0.195]], seam: [[0.15, 0.25], [0.215, 0.34], [0.225, 0.5], [0.215, 0.7], [0.205, 0.87]], elbow: [0.115, 0.62], cuff: [0.125, 0.975] };
const crew: TopRig = { type: "top", cx: 0.5, neck: 0.03, hem: 0.935, side: 0.205, collar: [[0.4, 0.06], [0.5, 0.102]], seam: [[0.14, 0.2], [0.225, 0.25], [0.22, 0.45], [0.195, 0.65], [0.19, 0.85]], elbow: [0.1, 0.55], cuff: [0.09, 0.97] };
const zip: TopRig = { type: "top", cx: 0.503, neck: 0.105, hem: 0.97, side: 0.205, collar: [[0.44, 0.14], [0.505, 0.195]], seam: [[0.155, 0.22], [0.2, 0.3], [0.21, 0.45], [0.205, 0.65], [0.2, 0.87]], elbow: [0.11, 0.6], cuff: [0.075, 0.97] };
const varsity: TopRig = { type: "top", cx: 0.502, neck: 0.075, hem: 0.97, side: 0.225, collar: [[0.445, 0.12], [0.505, 0.168]], seam: [[0.165, 0.215], [0.235, 0.33], [0.24, 0.42], [0.225, 0.6], [0.2, 0.85]], elbow: [0.12, 0.55], cuff: [0.075, 0.96] };
const joggers: LegRig = { type: "legs", crotch: 0.585, hip: [0.4, 0.82], leg: [[0.27, 0.3], [0.215, 0.68], [0.185, 0.975]] };
export const rigs: Record<string, Rig> = {
  "products/hoodies/capital-burgundy": capitalA, "products/hoodies/capital-navy": capitalA,
  "products/hoodies/capital-ivory": capitalB, "products/hoodies/capital-black": capitalB, "products/hoodies/capital-sky": capitalB, "products/hoodies/capital-lilac": capitalB, "products/hoodies/capital-grey": capitalB,
  "products/hoodies/faculty-ivory": { type: "top", cx: 0.5, neck: 0.15, hem: 0.97, side: 0.23, collar: [[0.435, 0.18], [0.5, 0.222]], seam: [[0.155, 0.27], [0.25, 0.35], [0.235, 0.5], [0.22, 0.7], [0.215, 0.9]], elbow: [0.11, 0.65], cuff: [0.135, 0.98] },
  "products/hoodies/faculty-burgundy": { type: "top", cx: 0.498, neck: 0.15, hem: 0.975, side: 0.24, collar: [[0.44, 0.19], [0.5, 0.238]], seam: [[0.16, 0.28], [0.25, 0.36], [0.24, 0.5], [0.225, 0.65], [0.21, 0.84]], elbow: [0.1, 0.65], cuff: [0.11, 0.985] },
  "products/hoodies/faculty-charcoal": { type: "top", cx: 0.495, neck: 0.125, hem: 0.965, side: 0.2, collar: [[0.43, 0.15], [0.495, 0.195]], seam: [[0.15, 0.27], [0.21, 0.36], [0.205, 0.55], [0.195, 0.75], [0.19, 0.9]], elbow: [0.1, 0.62], cuff: [0.085, 0.98] },
  "products/hoodies/crew-burgundy": crew, "products/hoodies/crew-navy": crew, "products/hoodies/crew-charcoal": crew,
  "products/everyday/tee-ivory": { type: "top", cx: 0.5, neck: 0.03, hem: 0.99, side: 0.197, collar: [[0.405, 0.07], [0.5, 0.13]], seam: [[0.165, 0.14], [0.2, 0.22], [0.198, 0.35], [0.196, 0.52]], cuff: [0.085, 0.44], short: true },
  "products/everyday/tee-navy": { type: "top", cx: 0.5, neck: 0.03, hem: 0.98, side: 0.205, collar: [[0.4, 0.06], [0.5, 0.11]], seam: [[0.17, 0.14], [0.215, 0.25], [0.21, 0.4], [0.203, 0.52]], cuff: [0.1, 0.46], short: true },
  "products/varsity/varsity-navy": varsity, "products/varsity/varsity-burgundy": varsity,
  "products/hoodies/zip-navy": zip, "products/hoodies/zip-burgundy": zip, "products/hoodies/zip-charcoal": zip,
  "products/varsity/track": { type: "top", cx: 0.5, neck: 0.08, hem: 0.9, side: 0.205, collar: [[0.43, 0.055], [0.5, 0.092]], seam: [[0.155, 0.22], [0.205, 0.32], [0.205, 0.5], [0.2, 0.7], [0.2, 0.82]], elbow: [0.11, 0.55], cuff: [0.07, 0.95] },
  "products/sederi/sederi-black": { type: "top", cx: 0.5, neck: 0.02, hem: 0.89, side: 0.07, collar: [[0.35, 0.16], [0.505, 0.36]] },
  "products/sets/trousers": { type: "legs", crotch: 0.46, hip: [0.2, 0.67], leg: [[0.31, 0.25], [0.26, 0.62], [0.23, 0.985]] },
  "products/sets/joggers-navy": joggers, "products/sets/joggers-burgundy": joggers,
  "products/sets/skirt": { type: "skirt", waist: [0.205, 0.79] },
};
