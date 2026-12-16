import type { ColorId, MarkId } from "@/lib/types";
/** Patches for the playground. Text patches are round or pill shaped. Edit freely. */
export const toys: { id: string; text?: string; mark?: MarkId; art?: "cap" | "laurel" | "year" | "columns"; face: string; ink: string; big?: boolean }[] = [
  { id: "cap", art: "cap", face: "#0c1428", ink: "#e3cda0", big: true }, { id: "group", text: "I did the whole group project", face: "#f4ebdd", ink: "#101a30", big: true }, { id: "fin", mark: "finance", face: "#642b3b", ink: "#e3cda0" },
  { id: "8am", text: "8 am lecture survivor", face: "#c6cbd2", ink: "#101a30", big: true }, { id: "mkt", mark: "marketing", face: "#f4ebdd", ink: "#642b3b" }, { id: "year", art: "year", face: "#0c1428", ink: "#e3cda0" },
  { id: "dof3a", text: "دفعة 2027", face: "#642b3b", ink: "#f4ebdd", big: true }, { id: "eco", mark: "economics", face: "#c6cbd2", ink: "#101a30" }, { id: "slide", text: "Will this be on the exam?", face: "#101a30", ink: "#f4ebdd", big: true },
  { id: "laurel", art: "laurel", face: "#0c1428", ink: "#e3cda0" }, { id: "bis", mark: "bis", face: "#642b3b", ink: "#f4ebdd" }, { id: "ya", text: "خلاص اتخرجت", face: "#f4ebdd", ink: "#642b3b", big: true }, { id: "stat", mark: "statistics", face: "#f4ebdd", ink: "#101a30" }, { id: "mis", mark: "mis", face: "#c6cbd2", ink: "#642b3b" }, { id: "intl", mark: "international", face: "#0c1428", ink: "#e3cda0" }, { id: "late", text: "Submitted at 11:59", face: "#c6cbd2", ink: "#642b3b", big: true },
];
/** Fit check: each answer adds a point to some pieces. The highest score wins. */
export const fitCheck: { q: string; a: { t: string; s: string[] }[] }[] = [
  { q: "It is 8 am. You are:", a: [{ t: "In the front row, notes open", s: ["finance-sederi", "business-crewneck"] }, { t: "There, but not really there", s: ["campus-sweat-set", "capital-hoodie"] }, { t: "Walking in at 9 with coffee", s: ["faculty-varsity-jacket", "finance-zip-hoodie"] }] },
  { q: "Your role in the group project:", a: [{ t: "I did most of it", s: ["finance-sederi", "finance-zip-hoodie"] }, { t: "I made the slides look good", s: ["faculty-varsity-jacket", "major-graphic-tee"] }, { t: "I brought the snacks", s: ["campus-sweat-set", "faculty-hoodie"] }] },
  { q: "In the graduation photo you want to look:", a: [{ t: "Like the main character", s: ["faculty-varsity-jacket", "finance-sederi"] }, { t: "Like I did not try", s: ["faculty-hoodie", "capital-hoodie"] }, { t: "Comfortable", s: ["campus-sweat-set", "business-crewneck"] }] },
];
export const verdicts: Record<string, { title: string; line: string }> = {
  "finance-sederi": { title: "The one with the plan", line: "Sharp at ten, still sharp at midnight." }, "faculty-varsity-jacket": { title: "Main character", line: "The photo was going to be about you anyway." }, "campus-sweat-set": { title: "Comfort first", line: "One decision in the morning and you are out." },
  "capital-hoodie": { title: "Quiet confidence", line: "Plain from far, all detail up close." }, "faculty-hoodie": { title: "Effortless", line: "Two stripes on the sleeve, done." }, "finance-zip-hoodie": { title: "Always on the move", line: "Zip it up and go." }, "business-crewneck": { title: "Low-key top of the class", line: "Calm on the outside, straight As inside." }, "major-graphic-tee": { title: "The creative one", line: "Your outfit matched the slides." },
};
export const idMoods: { name: string; face: string; ink: string; front: string; color: ColorId }[] = [
  { name: "Burgundy", face: "#642b3b", ink: "#f4ebdd", front: "products/varsity/varsity-navy", color: "navy-ivory" }, { name: "Navy", face: "#101a30", ink: "#f4ebdd", front: "products/hoodies/faculty-ivory", color: "ivory" }, { name: "Silver", face: "#c6cbd2", ink: "#101a30", front: "products/hoodies/capital-burgundy", color: "burgundy" },
];
