import type { ColorId, MarkId } from "@/lib/types";
/** The opening show. Each act is one major, one garment and one colour field. */
export interface Act { slug: string; word: string; major: string; mark: MarkId; product: string; color: ColorId; front: string; field: string; tone: "light" | "dark"; rim: string }
export const acts: Act[] = [
  { slug: "finance", word: "Finance", major: "Finance", mark: "finance", product: "faculty-varsity-jacket", color: "navy-ivory", front: "products/varsity/varsity-navy", field: "#642b3b", tone: "light", rim: "#8a4a5c" },
  { slug: "marketing", word: "Marketing", major: "Marketing", mark: "marketing", product: "capital-hoodie", color: "burgundy", front: "products/hoodies/capital-burgundy", field: "#c6cbd2", tone: "dark", rim: "#b98a92" },
  { slug: "economics", word: "Economics", major: "Economics", mark: "economics", product: "faculty-hoodie", color: "ivory", front: "products/hoodies/faculty-ivory", field: "#101a30", tone: "light", rim: "#5a678c" },
  { slug: "accounting", word: "Accounting", major: "Accounting", mark: "accounting", product: "capital-hoodie", color: "navy", front: "products/hoodies/capital-navy", field: "#f4ebdd", tone: "dark", rim: "#4a5880" },
  { slug: "management", word: "Management", major: "Management", mark: "management", product: "faculty-varsity-jacket", color: "burgundy-ivory", front: "products/varsity/varsity-burgundy", field: "#101a30", tone: "light", rim: "#8a5560" },
];
export const ACT_TIME = 3.5;
