import { notFound } from "next/navigation";
import { Suspense } from "react";
import { commerce, site } from "@/data/config";
import { getProduct, products } from "@/data/products";
import { image } from "@/lib/assets";
import { jsonLd, meta } from "@/lib/seo";
import { ProductView } from "@/views/Product";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: P) { const p = getProduct((await params).slug); return p ? meta(p.name, `${p.short}. ${p.description}`.slice(0, 158), `/product/${p.slug}`) : {}; }
export default async function Page({ params }: P) {
  const p = getProduct((await params).slug); if (!p) notFound();
  /* The offer is published only once prices are live, so search engines never index demo prices. */
  const offers = commerce.priceStatus === "live" ? { offers: { "@type": "Offer", priceCurrency: commerce.currency, price: p.price, url: `${site.url}/product/${p.slug}` } } : {};
  return <><Suspense><ProductView key={p.slug} slug={p.slug} /></Suspense><script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, description: p.description, brand: { "@type": "Brand", name: site.name }, image: p.colors.map((c) => site.url + image(c.front).src), ...offers })} /></>;
}
