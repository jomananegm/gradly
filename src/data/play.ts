import type { ColorId, MarkId } from "@/lib/types";
/** Patches for the playground. Text patches are round or pill shaped. Edit freely. */
export const toys: { id: string; text?: string; mark?: MarkId; art?: "cap" | "laurel" | "year" | "columns"; face: string; ink: string; big?: boolean }[] = [
  { id: "cap", art: "cap", face: "#0c1428", ink: "#e3cda0", big: true }, { id: "group", text: "I did the whole group project", face: "#f4ebdd", ink: "#101a30", big: true }, { id: "fin", mark: "finance", face: "#642b3b", ink: "#e3cda0" },
  { id: "8am", text: "8 am lecture survivor", face: "#c6cbd2", ink: "#101a30", big: true }, { id: "mkt", mark: "marketing", face: "#f4ebdd", ink: "#642b3b" }, { id: "year", art: "year", face: "#0c1428", ink: "#e3cda0" },
  { id: "dof3a", text: "دفعة 2027", face: "#642b3b", ink: "#f4ebdd", big: true }, { id: "eco", mark: "economics", face: "#c6cbd2", ink: "#101a30" }, { id: "slide", text: "دي هتيجي في الامتحان؟", face: "#101a30", ink: "#f4ebdd", big: true },
  { id: "laurel", art: "laurel", face: "#0c1428", ink: "#e3cda0" }, { id: "bis", mark: "bis", face: "#642b3b", ink: "#f4ebdd" }, { id: "ya", text: "خلاص اتخرجت", face: "#f4ebdd", ink: "#642b3b", big: true }, { id: "intl", mark: "international", face: "#0c1428", ink: "#e3cda0" }, { id: "late", text: "اترفع 11:59", face: "#c6cbd2", ink: "#642b3b", big: true },
];
/** Fit check: each answer adds a point to some pieces. The highest score wins. */
export const fitCheck: { q: string; a: { t: string; s: string[] }[] }[] = [
  { q: "الساعة 8 الصبح وإنت:", a: [{ t: "في أول صف، معرفش إزاي", s: ["finance-sederi", "business-crewneck"] }, { t: "حاضر بالروح بس", s: ["campus-sweat-set", "capital-hoodie"] }, { t: "داخل 9 ومعاك قهوة", s: ["faculty-varsity-jacket", "finance-zip-hoodie"] }] },
  { q: "دورك في مشروع الجروب:", a: [{ t: "أنا اللي عملته كله", s: ["finance-sederi", "finance-zip-hoodie"] }, { t: "ظبطت ألوان الـslides", s: ["faculty-varsity-jacket", "major-graphic-tee"] }, { t: "جبت الأكل", s: ["campus-sweat-set", "faculty-hoodie"] }] },
  { q: "في صورة التخرج عايز تبان:", a: [{ t: "البطل، والباقي كومبارس", s: ["faculty-varsity-jacket", "finance-sederi"] }, { t: "كأني ماجهزتش أصلاً", s: ["faculty-hoodie", "capital-hoodie"] }, { t: "مرتاح وبس", s: ["campus-sweat-set", "business-crewneck"] }] },
];
export const verdicts: Record<string, { title: string; line: string }> = {
  "finance-sederi": { title: "اللي ماشي بخطة", line: "شيك الصبح، وشيك لحد نص الليل." }, "faculty-varsity-jacket": { title: "بطل الفيلم", line: "الصورة كده كده عليك إنت." }, "campus-sweat-set": { title: "مرتاح باحتراف", line: "قرار واحد الصبح ومفيش ندم." },
  "capital-hoodie": { title: "تقيل من غير ما يتكلم", line: "هيسألوك جايبه منين، وهتعمل نفسك مش سامع." }, "faculty-hoodie": { title: "مش مهتم (قال يعني)", line: "خطين على الكم ومن غير شرح." }, "finance-zip-hoodie": { title: "رايح جاي طول اليوم", line: "افتحه، اقفله، واجري." }, "business-crewneck": { title: "الأول على الدفعة في السر", line: "هادي بره، وجايب امتياز جوه." }, "major-graphic-tee": { title: "المخرج الفني للجروب", line: "لبسك كان ماشي مع الـslides." },
};
export const idMoods: { name: string; face: string; ink: string; front: string; color: ColorId }[] = [
  { name: "Burgundy", face: "#642b3b", ink: "#f4ebdd", front: "products/varsity/varsity-navy", color: "navy-ivory" }, { name: "Navy", face: "#101a30", ink: "#f4ebdd", front: "products/hoodies/faculty-ivory", color: "ivory" }, { name: "Silver", face: "#c6cbd2", ink: "#101a30", front: "products/hoodies/capital-burgundy", color: "burgundy" },
];
