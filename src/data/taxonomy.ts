import type { CategorySlug, CollectionSlug, ColorId, DesignId, Faculty, Size } from "@/lib/types";

export const colors: Record<ColorId, { name: string; hex: string; hex2?: string; thread: "gold" | "navy" }> = {
  navy: { name: "Midnight Navy", hex: "#17213b", thread: "gold" },
  burgundy: { name: "Burgundy", hex: "#642B3B", thread: "gold" },
  ivory: { name: "Ivory", hex: "#e9dcc3", thread: "navy" },
  charcoal: { name: "Charcoal", hex: "#3b3b3e", thread: "gold" },
  black: { name: "Black", hex: "#17161a", thread: "gold" },
  sky: { name: "Sky Blue", hex: "#a9c1ea", thread: "navy" },
  lilac: { name: "Lilac", hex: "#a99bc6", thread: "navy" },
  grey: { name: "Grey Melange", hex: "#c9c9ce", thread: "navy" },
  "navy-ivory": { name: "Navy and Ivory", hex: "#17213b", hex2: "#e9dcc3", thread: "gold" },
  "burgundy-ivory": { name: "Burgundy and Ivory", hex: "#642B3B", hex2: "#e9dcc3", thread: "gold" },
};
export const sizes: Size[] = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

export const categories: { slug: CategorySlug; name: string; line: string; types: string[] }[] = [
  { slug: "hoodies", name: "Hoodies & Sweatshirts", line: "Heavy, oversized and stitched with where you study.", types: ["Oversized hoodies", "Zip hoodies", "Crewnecks", "Cropped hoodies"] },
  { slug: "varsity", name: "Varsity & Jackets", line: "The jacket you keep long after the degree.", types: ["Varsity jackets", "Baseball jackets", "Coach jackets"] },
  { slug: "sets", name: "Sets & Sederi", line: "Tailored sleeveless vests and sets that arrive already matched.", types: ["Tailored sederi", "Matching trousers", "Campus sweat sets", "Casual co-ords"] },
  { slug: "everyday", name: "Everyday Campus", line: "For the 8 am lecture and everything after it.", types: ["Oversized tees", "Graphic tees", "Long sleeves"] },
  { slug: "accessories", name: "Accessories", line: "Small pieces that finish the look.", types: ["Caps", "Totes", "Socks", "Patches", "Graduation kits"] },
];

export const collections: { slug: CollectionSlug; name: string; line: string; body: string; image: string; alt: string }[] = [
  { slug: "faculty-editions", name: "Faculty Editions", line: "Built around one faculty at a time.", body: "Each edition starts with a faculty crest and gives every major inside it its own mark. Business opens the series.", image: "campaigns/back-crest", alt: "Student seen from behind in a navy hoodie with the Business Faculty Finance crest on the back" },
  { slug: "gradly-essentials", name: "Gradly Essentials", line: "The quiet ones. Just the emblem.", body: "Clean pieces that carry only the small GRADLY emblem, in the four colours everything else is built on.", image: "campaigns/rack", alt: "Ivory, burgundy and charcoal hoodies on a rail, each with a small GRADLY emblem" },
  { slug: "class-of-2027", name: "Class of 2027", line: "Your year, on your back.", body: "The launch collection for the class finishing in 2027: varsity jackets, sets and crests that carry the year.", image: "campaigns/class-2027", alt: "Student looking over her shoulder in a navy and ivory varsity jacket with Class of 2027 on the back" },
];

export const designs: { id: DesignId; name: string; line: string; needsMajor?: boolean }[] = [
  { id: "retro", name: "90s Tape", line: "Cassettes, campus, class of" },
  { id: "episode", name: "The Last Episode", line: "Clapperboard, popcorn, the end" },
  { id: "pennants", name: "Pennants", line: "Your name on a flag" },
  { id: "doodle", name: "Desk Doodles", line: "Like the last page of your notebook" },
  { id: "roll", name: "Roll Call", line: "Your name, line after line" },
  { id: "photo", name: "Little Me", line: "Your childhood photo with a cap" },
  { id: "crest", name: "Faculty Crest", line: "Faculty, major and class", needsMajor: true },
  { id: "year", name: "Class Year", line: "The year, front and centre", needsMajor: true },
  { id: "mark", name: "Major Symbol", line: "One symbol, nothing else", needsMajor: true },
];
export const needsMajor = (d?: DesignId | null) => !!designs.find((x) => x.id === d)?.needsMajor;

export const faculties: Faculty[] = [
  {
    slug: "business", name: "Business", status: "open", mark: "business",
    line: "The first GRADLY edition. Nine majors, one crest.",
    majors: [
      { slug: "finance", name: "Finance", mark: "finance", line: "For the ones who read the chart before the caption." },
      { slug: "accounting", name: "Accounting", mark: "accounting", line: "Everything balances. Including the outfit." },
      { slug: "marketing", name: "Marketing", mark: "marketing", line: "You already know the jacket is the message." },
      { slug: "management", name: "Management", mark: "management", line: "Somebody has to run the group project." },
      { slug: "economics", name: "Economics", mark: "economics", line: "Where the curves meet." },
      { slug: "business-information-systems", name: "BIS", mark: "bis", line: "Business Information Systems. Half business, half logic, fully connected." },
      { slug: "mis", name: "MIS", mark: "mis", line: "Management Information Systems. You run the system and the people using it." },
      { slug: "statistics", name: "Statistics", mark: "statistics", line: "Every number has a story. You can prove yours." },
      { slug: "international-business", name: "International Business", mark: "international", line: "One campus, every market." },
    ],
  },
  { slug: "engineering", name: "Engineering", status: "next", mark: "engineering", line: "Five years deserves a jacket.", majors: [
    { slug: "civil", name: "Civil", mark: "engineering", line: "" }, { slug: "mechanical", name: "Mechanical", mark: "engineering", line: "" }, { slug: "electrical", name: "Electrical", mark: "engineering", line: "" }, { slug: "architecture", name: "Architecture", mark: "engineering", line: "" } ] },
  { slug: "medicine", name: "Medicine", status: "next", mark: "medicine", line: "The long road, worn well.", majors: [{ slug: "medicine", name: "Medicine", mark: "medicine", line: "" }] },
  { slug: "pharmacy", name: "Pharmacy", status: "next", mark: "pharmacy", line: "Precision, off the bench.", majors: [{ slug: "pharmacy", name: "Pharmacy", mark: "pharmacy", line: "" }, { slug: "clinical-pharmacy", name: "Clinical Pharmacy", mark: "pharmacy", line: "" }] },
  { slug: "law", name: "Law", status: "next", mark: "law", line: "Dress like the closing argument.", majors: [{ slug: "law", name: "Law", mark: "law", line: "" }] },
  { slug: "computer-science", name: "Computer Science", status: "next", mark: "computing", line: "It compiles, and it fits.", majors: [{ slug: "computer-science", name: "Computer Science", mark: "computing", line: "" }, { slug: "artificial-intelligence", name: "Artificial Intelligence", mark: "computing", line: "" }] },
  { slug: "mass-communication", name: "Mass Communication", status: "next", mark: "media", line: "Camera ready since first year.", majors: [{ slug: "journalism", name: "Journalism", mark: "media", line: "" }, { slug: "broadcasting", name: "Broadcasting", mark: "media", line: "" }, { slug: "public-relations", name: "Public Relations", mark: "media", line: "" }] },
  { slug: "arts", name: "Arts", status: "next", mark: "arts", line: "Read everything. Wear one thing.", majors: [{ slug: "languages", name: "Languages", mark: "arts", line: "" }, { slug: "psychology", name: "Psychology", mark: "arts", line: "" }] },
  { slug: "dentistry", name: "Dentistry", status: "next", mark: "dentistry", line: "Good posture, better jacket.", majors: [{ slug: "dentistry", name: "Dentistry", mark: "dentistry", line: "" }] },
];

export const getFaculty = (slug?: string | null) => faculties.find((f) => f.slug === slug);
export const getMajor = (faculty?: string | null, major?: string | null) => getFaculty(faculty)?.majors.find((m) => m.slug === major);
export const getCategory = (slug?: string | null) => categories.find((c) => c.slug === slug);
export const getCollection = (slug?: string | null) => collections.find((c) => c.slug === slug);
