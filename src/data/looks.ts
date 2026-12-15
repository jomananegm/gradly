import type { ColorId } from "@/lib/types";
/** Hotspots are percentages of the image. */
export interface Look { id: string; name: string; image: string; alt: string; spots: { slug: string; color: ColorId; x: number; y: number }[] }
export const looks: Look[] = [
  { id: "steps", name: "The steps, after the last lecture", image: "campaigns/couple", alt: "Two students on the faculty steps, one in a navy jacket and one in a burgundy hoodie", spots: [{ slug: "faculty-varsity-jacket", color: "navy-ivory", x: 30, y: 34 }, { slug: "faculty-hoodie", color: "burgundy", x: 76, y: 42 }] },
  { id: "walk", name: "Four people, one faculty", image: "lookbook/walk", alt: "Four students walking together in ivory, navy, black and burgundy GRADLY pieces", spots: [{ slug: "faculty-hoodie", color: "ivory", x: 18, y: 48 }, { slug: "finance-sederi", color: "black", x: 57, y: 52 }, { slug: "capital-hoodie", color: "burgundy", x: 81, y: 50 }] },
  { id: "interview", name: "Interview at ten, exam at one", image: "lookbook/sederi-shirt", alt: "Student in a black sederi over a white shirt and tie", spots: [{ slug: "finance-sederi", color: "black", x: 50, y: 62 }] },
];
export const rail: { image: string; alt: string; w: number; h: number; caption: string; slugs: string[]; offset?: number }[] = [
  { image: "lookbook/burgundy-portrait", alt: "Student in a burgundy Capital Hoodie, looking away from the camera", w: 1284, h: 1272, caption: "Before the results", slugs: ["capital-hoodie"] },
  { image: "lookbook/set-navy", alt: "Student leaning on a stone wall in a navy sweat set", w: 1012, h: 1576, caption: "Between two lectures", slugs: ["campus-sweat-set"], offset: 1 },
  { image: "campaigns/trio", alt: "Three students laughing in varsity, burgundy and ivory pieces", w: 1532, h: 740, caption: "The group chat, in person", slugs: ["faculty-varsity-jacket", "capital-hoodie"] },
  { image: "lookbook/sederi-portrait", alt: "Student in the Finance Sederi against a burgundy curtain", w: 1168, h: 1692, caption: "Dressed for the offer letter", slugs: ["finance-sederi"], offset: 1 },
  { image: "lookbook/ivory-back", alt: "Student from behind in an ivory striped hoodie and pleated skirt", w: 900, h: 1576, caption: "Two stripes out of the gate", slugs: ["faculty-hoodie"] },
  { image: "campaigns/collar", alt: "Close view of the striped varsity collar from behind", w: 824, h: 528, caption: "The collar", slugs: ["faculty-varsity-jacket"], offset: 1 },
  { image: "lookbook/set-burgundy", alt: "Student in a burgundy sweat set with a backpack", w: 1040, h: 1576, caption: "One colour, no decisions", slugs: ["campus-sweat-set"] },
  { image: "campaigns/class-2027", alt: "Student looking back in a varsity jacket with Class of 2027", w: 1048, h: 1544, caption: "Own your moment", slugs: ["faculty-varsity-jacket"], offset: 1 },
];
export const films = [
  { id: "the-steps", title: "The steps", poster: "campaigns/walk-poster", products: ["faculty-hoodie", "faculty-varsity-jacket"] },
  { id: "the-stitch", title: "The stitch", poster: "campaigns/stitch-poster", products: ["capital-hoodie", "finance-zip-hoodie"] },
  { id: "the-jacket", title: "The jacket", poster: "lookbook/varsity-skirt", products: ["faculty-varsity-jacket", "major-graphic-tee"] },
];
