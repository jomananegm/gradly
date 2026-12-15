import type { MetadataRoute } from "next";
import { site } from "@/data/config";
/** Required for `output: "export"`: emit this as a static file. */
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: "/order" }, sitemap: `${site.url}/sitemap.xml` }; }
