import type { MetadataRoute } from "next";
import { site } from "@/data/config";
/** Required for `output: "export"`: emit this as a static file. */
export const dynamic = "force-static";
import { products } from "@/data/products";
import { categories, collections, faculties } from "@/data/taxonomy";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/shop", "/collections", "/faculty", "/customize", "/fitting-room", "/ideas", "/lookbook", "/batch", "/about", "/size-guide", "/faq", "/contact", "/shipping", "/returns", "/privacy",
    ...categories.map((c) => `/shop/${c.slug}`), ...collections.map((c) => `/collections/${c.slug}`), ...products.map((p) => `/product/${p.slug}`),
    ...faculties.flatMap((f) => [`/faculty/${f.slug}`, ...(f.status === "open" ? f.majors.map((m) => `/faculty/${f.slug}/${m.slug}`) : [])])];
  return paths.map((p) => ({ url: site.url + p, changeFrequency: "weekly", priority: p === "" ? 1 : p.startsWith("/product") ? 0.8 : 0.6 }));
}
