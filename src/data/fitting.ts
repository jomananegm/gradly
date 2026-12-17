import type { ColorId } from "@/lib/types";
/** Every choice in the fitting room. Add, rename or remove options here and the forms follow. */
export const limits = { height: [120, 220], weight: [30, 250], photo: { maxMB: 15, minW: 480, minH: 720 } } as const;
export const CONSENT = "2026-12-v1";
export interface Frame { id: string; name: string; /** Half widths of the sketch figure: shoulder, chest, waist, hip. */ w: [number, number, number, number] }
export const shapes: Frame[] = [
  { id: "straight", name: "Straight", w: [80, 58, 53, 57] }, { id: "athletic", name: "Athletic", w: [88, 64, 52, 56] }, { id: "curvy", name: "Curvy", w: [79, 60, 49, 66] }, { id: "pear", name: "Wider hips", w: [76, 56, 53, 69] }, { id: "full", name: "Full", w: [88, 69, 70, 72] },
];
export const tones = [["porcelain", "Porcelain", "#f3d9c6"], ["light", "Light", "#e8c1a0"], ["wheat", "Wheat", "#d3a27a"], ["tan", "Tan", "#b97f55"], ["brown", "Brown", "#8d5a3a"], ["deep", "Deep", "#553523"]] as const;
export const cuts = [["women", "Women"], ["men", "Men"], ["any", "No preference"]] as const;
export const styles = ["Streetwear", "Varsity", "Minimal", "Smart casual", "Sporty", "Vintage", "Formal", "Modest"];
export const usual = ["Hoodies", "Tees", "Shirts", "Jackets", "Jeans", "Wide trousers", "Skirts", "Joggers"];
export const fits = [["close", "Close fit"], ["regular", "Regular"], ["oversized", "Oversized"]] as const;
export const palette: ColorId[] = ["navy", "burgundy", "ivory", "black", "charcoal", "grey", "sky", "lilac"];
export const photoTips = ["Full body, head to shoes", "Facing the camera, arms a little away from your body", "Close-fitting clothes, not a big jacket", "Good light, plain background", "Only you in the picture"];
/** Ready outfits. Each line is slug and colour. */
export const combos: { id: string; name: string; pieces: [string, ColorId][] }[] = [
  { id: "photo-day", name: "Photo day", pieces: [["faculty-varsity-jacket", "navy-ivory"], ["major-graphic-tee", "ivory"], ["campus-skirt", "navy"]] },
  { id: "last-lecture", name: "Last lecture", pieces: [["capital-hoodie", "burgundy"], ["tailored-trousers", "navy"]] },
  { id: "presentation", name: "Presentation", pieces: [["finance-sederi", "black"], ["business-crewneck", "burgundy"], ["tailored-trousers", "navy"]] },
  { id: "exam-week", name: "Exam week", pieces: [["campus-sweat-set", "navy"], ["faculty-varsity-jacket", "navy-ivory"]] },
];
