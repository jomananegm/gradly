import type { Metadata } from "next";
import { site } from "@/data/config";
/** Title, description, canonical and social tags for one page. */
export function meta(title: string, description: string, path: string, image = "/og.jpg"): Metadata {
  const absolute = (p: string) => `${site.url}${p}`;
  return { title, description, alternates: { canonical: absolute(path) }, openGraph: { title: `${title} | GRADLY`, description, url: absolute(path), siteName: site.name, type: "website", locale: "en_EG", images: [{ url: absolute(image), width: 1200, height: 630, alt: "GRADLY" }] }, twitter: { card: "summary_large_image", title: `${title} | GRADLY`, description, images: [absolute(image)] } };
}
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
