/** Everything commercial that is likely to change lives in this file. */
export const site = {
  name: "GRADLY",
  tagline: "Your Degree. Your Identity.",
  promise: "Wear Your Major. Own Your Moment.",
  description: "Collegiate streetwear from Egypt, embroidered with your faculty, your major and your name. First drop: Business, Class of 2027.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  instagram: { handle: "@gradly_official", url: "https://www.instagram.com/gradly_official" },
  whatsapp: { international: "201013707265", display: "01013707265" },
};

export const commerce = {
  currency: "EGP",
  /** Set to "live" when prices are final. Every demo label on the site and in WhatsApp messages follows this switch. */
  priceStatus: "demo" as "demo" | "live",
  /** Set a number (EGP) to show a shipping estimate. null hides it and says it is confirmed on WhatsApp. */
  shippingFlatRate: null as number | null,
  /** Set a sentence such as "Ships within 10 to 14 days" to show it on product pages. null hides it. */
  deliveryEstimate: null as string | null,
  nameEmbroidery: 120,
  nameMaxLength: 14,
  maxPatches: 2,
  maxQty: 20,
  batchMinimum: 10,
};

export const patches = [
  { id: "cap", label: "Graduation cap", price: 60 },
  { id: "laurel", label: "Laurel", price: 60 },
  { id: "year", label: "Class year", price: 60 },
  { id: "columns", label: "Faculty columns", price: 60 },
] as const;

export const years = ["2026", "2027", "2028", "2029", "2030"];
export const defaultYear = "2027";

export const integrations = {
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  newsletterEndpoint: process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT || "",
};
