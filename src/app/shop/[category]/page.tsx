import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categories, getCategory } from "@/data/taxonomy";
import { meta } from "@/lib/seo";
import { ShopView } from "@/views/Shop";
type P = { params: Promise<{ category: string }> };
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));
export async function generateMetadata({ params }: P) { const c = getCategory((await params).category); return c ? meta(c.name, c.line, `/shop/${c.slug}`) : {}; }
export default async function Page({ params }: P) { const c = getCategory((await params).category); if (!c) notFound(); return <Suspense><ShopView key={c.slug} category={c.slug} /></Suspense>; }
