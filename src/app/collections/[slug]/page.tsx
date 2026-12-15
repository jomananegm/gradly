import { notFound } from "next/navigation";
import { collections, getCollection } from "@/data/taxonomy";
import { meta } from "@/lib/seo";
import { CollectionView } from "@/views/Collections";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => collections.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P) { const c = getCollection((await params).slug); return c ? meta(c.name, c.body, `/collections/${c.slug}`) : {}; }
export default async function Page({ params }: P) { const { slug } = await params; if (!getCollection(slug)) notFound(); return <CollectionView slug={slug} />; }
