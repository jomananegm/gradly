import type { PreviewItem, Product, Size, SizeState } from "@/lib/types";

/**
 * The whole catalogue. Change a name, colour or size here and every page,
 * the customizer, the order summary and the WhatsApp message follow.
 * Image paths point to public/images. See docs/ASSETS.md to replace them.
 */
const unisex: Partial<Record<Size, SizeState>> = { XS: "request", S: "open", M: "open", L: "open", XL: "open", "2XL": "open", "3XL": "request" };
const fleeceCare = ["Wash cold, inside out, with similar colours", "Do not tumble dry", "Iron inside out, never directly on the embroidery", "Do not bleach"];

export const products: Product[] = [
  {
    slug: "faculty-hoodie", sku: "GRD-FH", name: "The Faculty Hoodie", type: "Oversized hoodies", category: "hoodies", order: 1,
    short: "Oversized hoodie with a double sleeve stripe",
    description: "The one that started it. An oversized hoodie with a contrast stripe running from shoulder to cuff, a small emblem on the chest and an empty back waiting for your crest.",
    collections: ["faculty-editions", "class-of-2027"],
    colors: [
      { id: "ivory", front: "products/hoodies/faculty-ivory", back: "products/hoodies/back-ivory", gallery: [
        { src: "lookbook/ivory-steps", alt: "Student on campus wearing the ivory Faculty Hoodie with headphones", kind: "model" },
        { src: "lookbook/ivory-back", alt: "Ivory hoodie from behind, navy stripes over the shoulder", kind: "model" },
        { src: "details/ivory-cords", alt: "Close view of ivory drawcords and metal eyelets", kind: "detail" } ] },
      { id: "burgundy", front: "products/hoodies/faculty-burgundy", back: "products/hoodies/back-burgundy", gallery: [
        { src: "lookbook/burgundy-reading", alt: "Student reading on the steps in a burgundy striped hoodie", kind: "model" },
        { src: "details/piping", alt: "Ivory and burgundy piping on navy fleece", kind: "detail" } ] },
      { id: "charcoal", front: "products/hoodies/faculty-charcoal", back: "products/hoodies/back-charcoal", gallery: [
        { src: "campaigns/rack", alt: "Charcoal hoodie on a rail beside ivory and burgundy", kind: "detail" } ] },
    ],
    sizes: unisex, fit: "Oversized with a dropped shoulder. Take your usual size for the intended shape, or one down for a closer fit.",
    details: ["Contrast stripe from shoulder to cuff", "Embroidered emblem on the chest", "Kangaroo pocket", "Ribbed cuffs and hem"], care: fleeceCare,
    backKind: "hoodie", customizable: true, backNote: "The back preview shows crest size and position. The sleeve stripe is not drawn in this view.",
    majors: [], pairs: ["campus-sweat-set", "faculty-varsity-jacket", "major-graphic-tee"], sizeChart: "tops",
  },
  {
    slug: "capital-hoodie", sku: "GRD-CH", name: "The Capital Hoodie", type: "Oversized hoodies", category: "hoodies", order: 2,
    short: "Solid heavyweight look, emblem only",
    description: "No stripe, no noise. One deep colour, metal-tipped cords and the emblem in raised thread. The piece you wear until somebody asks to borrow it.",
    collections: ["faculty-editions", "gradly-essentials"],
    colors: [
      { id: "burgundy", front: "products/hoodies/capital-burgundy", back: "products/hoodies/back-burgundy", gallery: [
        { src: "lookbook/burgundy-backpack", alt: "Student in the burgundy Capital Hoodie with a backpack and headphones", kind: "model" },
        { src: "lookbook/burgundy-portrait", alt: "Student in the burgundy Capital Hoodie, hand in the front pocket", kind: "model" },
        { src: "details/lining", alt: "GRADLY Class of 2027 label sewn inside the burgundy collar", kind: "detail" } ] },
      { id: "navy", front: "products/hoodies/capital-navy", back: "products/hoodies/back-navy", gallery: [
        { src: "campaigns/back-crest", alt: "Navy hoodie from behind with the Business Faculty Finance crest", kind: "model" },
        { src: "details/emblem", alt: "GRADLY emblem embroidered in raised thread on navy fleece", kind: "detail" },
        { src: "details/cords", alt: "Metal cord tips engraved with the GRADLY emblem", kind: "detail" } ] },
      { id: "ivory", front: "products/hoodies/capital-ivory", back: "products/hoodies/back-ivory", gallery: [
        { src: "details/fabric", alt: "Soft folds of ivory fleece", kind: "detail" } ] },
      ...(["black", "sky", "lilac", "grey"] as const).map((id) => ({ id, front: `products/hoodies/capital-${id}`, back: `products/hoodies/back-${id}`, gallery: [] })),
    ],
    sizes: unisex, fit: "Relaxed through the body with a full-length sleeve. True to size.",
    details: ["Raised thread emblem", "Metal-tipped drawcords", "Kangaroo pocket", "Woven label inside the collar"], care: fleeceCare,
    backKind: "hoodie", customizable: true, majors: [], pairs: ["finance-sederi", "campus-sweat-set", "faculty-varsity-jacket"], sizeChart: "tops",
  },
  {
    slug: "finance-zip-hoodie", sku: "GRD-FZ", name: "Finance Zip Hoodie", type: "Zip hoodies", category: "hoodies", order: 5,
    short: "Full zip, metal pull, Finance crest ready",
    description: "A full zip for people who move between the library, the trading simulation and the group photo. Layer it open over the tee or close it up for the 8 am.",
    collections: ["faculty-editions"],
    colors: [
      { id: "navy", front: "products/hoodies/zip-navy", back: "products/hoodies/back-navy", gallery: [
        { src: "campaigns/back-crest", alt: "Navy hoodie from behind with the Business Faculty Finance crest", kind: "model" },
        { src: "details/zipper", alt: "Metal zip pull on navy fleece", kind: "detail" },
        { src: "details/cords", alt: "Metal cord tips engraved with the GRADLY emblem", kind: "detail" } ] },
      { id: "burgundy", front: "products/hoodies/zip-burgundy", back: "products/hoodies/back-burgundy", gallery: [] },
      { id: "charcoal", front: "products/hoodies/zip-charcoal", back: "products/hoodies/back-charcoal", gallery: [] },
    ],
    sizes: unisex, fit: "Relaxed with room for a layer underneath. True to size.",
    details: ["Full-length metal zip", "Emblem on the chest", "Split front pocket", "Ribbed cuffs and hem"], care: ["Close the zip before washing", ...fleeceCare],
    backKind: "hoodie", customizable: true, majors: ["finance", "accounting", "economics"], pairs: ["major-graphic-tee", "finance-sederi", "campus-sweat-set"], sizeChart: "tops",
  },
  {
    slug: "business-crewneck", sku: "GRD-BC", name: "Business Crewneck", type: "Crewnecks", category: "hoodies", order: 6,
    short: "Clean crewneck that layers over a shirt",
    description: "A crewneck that behaves. Wear it over a collar for the presentation and on its own for the rest of the week.",
    collections: ["faculty-editions", "gradly-essentials"],
    colors: [
      { id: "burgundy", front: "products/hoodies/crew-burgundy", back: "products/hoodies/crew-back-burgundy", gallery: [{ src: "details/stack", alt: "Folded ivory, navy and burgundy fleece", kind: "detail" }] },
      { id: "navy", front: "products/hoodies/crew-navy", back: "products/hoodies/crew-back-navy", gallery: [{ src: "details/stack", alt: "Folded ivory, navy and burgundy fleece", kind: "detail" }] },
      { id: "charcoal", front: "products/hoodies/crew-charcoal", back: "products/hoodies/crew-back-charcoal", gallery: [] },
    ],
    sizes: unisex, fit: "Regular through the chest with a slightly dropped shoulder. True to size.",
    details: ["Ribbed crew collar", "Emblem on the chest", "Ribbed cuffs and hem"], care: fleeceCare,
    backKind: "crew", customizable: true, majors: [], pairs: ["finance-sederi", "campus-sweat-set", "major-graphic-tee"], sizeChart: "tops",
  },
  {
    slug: "faculty-varsity-jacket", sku: "GRD-VJ", name: "Faculty Varsity Jacket", type: "Varsity jackets", category: "varsity", order: 3,
    short: "Contrast sleeves, engraved snaps, your year",
    description: "The graduation photo jacket. Contrast sleeves, striped rib, engraved snaps and a back panel made for your crest and class year.",
    collections: ["faculty-editions", "class-of-2027"],
    colors: [
      { id: "navy-ivory", front: "products/varsity/varsity-navy", back: "products/varsity/varsity-back-navy", gallery: [
        { src: "campaigns/class-2027", alt: "Student in the varsity jacket with Class of 2027 across the back", kind: "model" },
        { src: "lookbook/varsity-skirt", alt: "Student wearing the navy and ivory varsity jacket with a pleated skirt", kind: "model" },
        { src: "details/button", alt: "Engraved metal snap with the GRADLY emblem", kind: "detail" },
        { src: "details/cuff", alt: "Navy and ivory striped rib cuff", kind: "detail" } ] },
      { id: "burgundy-ivory", front: "products/varsity/varsity-burgundy", back: "products/varsity/varsity-back-burgundy", gallery: [] },
    ],
    sizes: unisex, fit: "Boxy, hits at the hip. Go one size up if you plan to wear a hoodie underneath.",
    details: ["Contrast sleeves", "Engraved metal snaps", "Striped collar, cuffs and hem", "Piped side pockets"],
    care: ["Dry clean or spot clean", "Hang to dry on a wide hanger", "Do not iron the embroidery"],
    backKind: "varsity", customizable: true, majors: [], pairs: ["major-graphic-tee", "capital-hoodie", "campus-sweat-set"], sizeChart: "jackets",
  },
  {
    slug: "finance-sederi", sku: "GRD-FS", name: "Finance Sederi", type: "Tailored sederi", category: "sets", order: 4,
    short: "Tailored sleeveless vest with engraved buttons",
    description: "A sharp sleeveless vest with engraved buttons and a burgundy lining. Over a shirt for the internship interview, on its own for the night after it.",
    collections: ["faculty-editions", "class-of-2027"],
    colors: [
      { id: "black", front: "products/sederi/sederi-black", back: "products/sederi/sederi-back-black", gallery: [
        { src: "lookbook/sederi-portrait", alt: "Student in the black Finance Sederi against a burgundy backdrop", kind: "model" },
        { src: "lookbook/sederi-shirt", alt: "Student wearing the sederi over a white shirt and tie", kind: "model" },
        { src: "details/button-dark", alt: "Engraved metal button on dark cloth", kind: "detail" } ] },
    ],
    sizes: { XS: "open", S: "open", M: "open", L: "open", XL: "open", "2XL": "request", "3XL": "off" },
    fit: "Tailored and close at the waist, with an adjuster at the back. Between sizes, take the larger one.",
    details: ["Four engraved buttons", "Burgundy lining", "Adjustable back strap", "Two welt pockets"],
    care: ["Dry clean only", "Steam from the inside", "Store on a shaped hanger"],
    backKind: "sederi", customizable: true, backNote: "On the sederi, the design sits small between the shoulders.",
    majors: ["finance", "accounting", "management"], pairs: ["capital-hoodie", "major-graphic-tee", "faculty-varsity-jacket"], sizeChart: "sederi",
  },
  {
    slug: "campus-sweat-set", sku: "GRD-CS", name: "Campus Sweat Set", type: "Campus sweat sets", category: "sets", order: 7,
    short: "Hoodie and side-stripe joggers, matched",
    description: "Two pieces, zero thinking. A hoodie and joggers with a fine side stripe, matched in one colour so getting dressed takes a minute.",
    collections: ["gradly-essentials", "class-of-2027"],
    colors: [
      { id: "navy", front: "products/sets/set-navy", back: "products/hoodies/back-navy", gallery: [
        { src: "lookbook/set-navy", alt: "Student leaning on a stone wall in the navy sweat set", kind: "model" },
        { src: "details/emblem", alt: "GRADLY emblem embroidered on navy fleece", kind: "detail" } ] },
      { id: "burgundy", front: "products/sets/set-burgundy", back: "products/hoodies/back-burgundy", gallery: [
        { src: "lookbook/set-burgundy", alt: "Student in the burgundy sweat set with a backpack", kind: "model" } ] },
    ],
    sizes: unisex, fit: "Relaxed hoodie, tapered jogger. One size covers both pieces. Ask on WhatsApp if you need two different sizes.",
    details: ["Hoodie and joggers sold together", "Fine contrast side stripe", "Elastic waist with drawcord", "Emblem on both pieces"], care: fleeceCare,
    backKind: "hoodie", customizable: true, majors: [], pairs: ["faculty-varsity-jacket", "major-graphic-tee", "business-crewneck"], sizeChart: "sets",
  },
  {
    slug: "major-graphic-tee", sku: "GRD-MT", name: "Major Graphic Tee", type: "Graphic tees", category: "everyday", order: 8,
    short: "Oversized tee with the GRADLY wordmark",
    description: "The everyday entry point. An oversized tee with the wordmark on the front and room on the back for your major.",
    collections: ["gradly-essentials"],
    colors: [
      { id: "ivory", front: "products/everyday/tee-ivory", back: "products/everyday/tee-back-ivory", gallery: [{ src: "details/tag", alt: "Ivory GRADLY swing tag on burgundy fleece", kind: "detail" }] },
      { id: "navy", front: "products/everyday/tee-navy", back: "products/everyday/tee-back-navy", gallery: [] },
    ],
    sizes: unisex, fit: "Oversized with a wide sleeve. Take one size down for a regular fit.",
    details: ["Wordmark on the chest", "Ribbed collar", "Dropped shoulder"], care: ["Wash cold, inside out", "Do not tumble dry", "Do not iron on the print"],
    backKind: "tee", customizable: true, majors: [], pairs: ["faculty-varsity-jacket", "finance-zip-hoodie", "finance-sederi"], sizeChart: "tees",
  },
];

/** Concept pieces with no price yet. They can be asked about, not ordered. */
export const previewItems: PreviewItem[] = [
  { slug: "campus-cap", name: "Campus Cap", category: "accessories", image: "products/accessories/cap", note: "Navy, embroidered emblem" },
  { slug: "campus-tote", name: "Campus Tote", category: "accessories", image: "products/accessories/tote", note: "Ivory canvas, navy handles" },
  { slug: "varsity-socks", name: "Varsity Socks", category: "accessories", image: "products/accessories/socks", note: "Ribbed, burgundy stripe" },
  { slug: "campus-scarf", name: "Striped Scarf", category: "accessories", image: "products/accessories/scarf", note: "Burgundy with ivory bands" },
  { slug: "weekend-bag", name: "Weekend Bag", category: "accessories", image: "products/accessories/bag", note: "Navy with striped handles" },
  { slug: "graduation-kit", name: "Graduation Kit", category: "accessories", image: "products/accessories/box", note: "Gift box for the big day" },
  { slug: "track-jacket", name: "Track Jacket", category: "varsity", image: "products/varsity/track", note: "High collar, side stripe", fit: "contain" },
  { slug: "tailored-trousers", name: "Side-stripe Trousers", category: "sets", image: "products/sets/trousers", note: "Wide leg, pairs with the sederi", fit: "contain" },
  { slug: "campus-skirt", name: "Campus Skirt", category: "sets", image: "products/sets/skirt", note: "Pleated, navy", fit: "contain" },
];

export const getProduct = (slug?: string | null) => products.find((p) => p.slug === slug);
export const getColor = (p: Product, id?: string | null) => p.colors.find((c) => c.id === id) ?? p.colors[0];
