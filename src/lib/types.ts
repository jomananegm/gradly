export type CategorySlug = "hoodies" | "varsity" | "sets" | "everyday" | "accessories";
export type CollectionSlug = "faculty-editions" | "gradly-essentials" | "class-of-2027";
export type Size = "XS" | "S" | "M" | "L" | "XL" | "2XL" | "3XL";
/** open: part of the pilot range. request: ask first. off: not offered in this style. None of these claim stock. */
export type SizeState = "open" | "request" | "off";
export type ColorId = "ivory" | "navy" | "burgundy" | "charcoal" | "black" | "sky" | "lilac" | "grey" | "navy-ivory" | "burgundy-ivory";
export type BackKind = "hoodie" | "varsity" | "crew" | "tee" | "sederi";

export interface GalleryImage { src: string; alt: string; kind: "front" | "back" | "detail" | "model"; fit?: "cover" | "contain" }
export interface ProductColor {
  id: ColorId;
  /** Transparent front cut-out. */
  front: string;
  /** Back view used by the gallery and the customizer. */
  back: string;
  /** Photos that show this exact colour on a person or close up. */
  gallery: GalleryImage[];
}
export interface Product {
  slug: string; sku: string; name: string; short: string; description: string;
  category: CategorySlug; type: string; collections: CollectionSlug[];
  colors: ProductColor[];
  sizes: Partial<Record<Size, SizeState>>;
  fit: string; details: string[]; care: string[];
  backKind: BackKind; customizable: boolean; backNote?: string;
  /** Majors this piece was drawn for. Empty means every major. */
  majors: string[];
  pairs: string[]; sizeChart: "tops" | "jackets" | "sederi" | "sets" | "tees";
  order: number;
}
export interface PreviewItem { slug: string; name: string; category: CategorySlug; image: string; note: string; fit?: "cover" | "contain" }
export interface Major { slug: string; name: string; mark: MarkId; line: string }
export interface Faculty { slug: string; name: string; status: "open" | "next"; mark: MarkId; line: string; majors: Major[] }
export type MarkId =
  | "finance" | "accounting" | "marketing" | "management" | "economics" | "bis" | "mis" | "statistics" | "international"
  | "business" | "engineering" | "medicine" | "pharmacy" | "law" | "computing" | "arts" | "media" | "dentistry";
export type DesignId = "crest" | "year" | "mark" | "retro" | "episode" | "pennants" | "doodle" | "roll" | "photo";

export interface Selection {
  slug: string; color: ColorId | null; size: Size | null; qty: number;
  faculty: string | null; major: string | null; year: string | null; design: DesignId | null;
  name: string; patches: string[];
  /** Line printed on the back, text on the sleeve and school name. All optional. */
  phrase?: string; sleeve?: string; school?: string;
}
export interface CartItem extends Selection { key: string; color: ColorId; size: Size }
