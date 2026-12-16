/** Everything that is likely to change lives in this file. */
export const site = {
  name: "GRADLY",
  tagline: "Your Degree. Your Identity.",
  promise: "Wear Your Major. Own Your Moment.",
  description: "Collegiate streetwear from Egypt, embroidered with your faculty, your major and your name. First drop: Business, Class of 2027.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  instagram: { handle: "@gradly_official", url: "https://www.instagram.com/gradly_official" },
  /** Check this is your exact TikTok username. */
  tiktok: { handle: "@gradly_official", url: "https://www.tiktok.com/@gradly_official" },
  whatsapp: { international: "201013707265", display: "01013707265" },
};

export const commerce = {
  /** Set a sentence such as "Ships within 10 to 14 days" to show it on product pages. null hides it. */
  deliveryEstimate: null as string | null,
  nameMaxLength: 14,
  phraseMaxLength: 34,
  sleeveMaxLength: 6,
  maxPatches: 2,
  maxQty: 20,
  batchMinimum: 10,
};

export const patches = [
  { id: "cap", label: "Graduation cap" },
  { id: "laurel", label: "Laurel" },
  { id: "year", label: "Class year" },
  { id: "columns", label: "Faculty columns" },
] as const;

export const years = ["2026", "2027", "2028", "2029", "2030"];
export const defaultYear = "2027";

export const integrations = {
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  /** Turn on after connecting Vercel Blob. See docs/UPLOADS.md. */
  uploads: process.env.NEXT_PUBLIC_UPLOADS === "1",
  newsletterEndpoint: process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT || "",
};
