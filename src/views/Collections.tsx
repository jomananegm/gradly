"use client";
import Link from "next/link";
import { Img } from "@/components/Img";
import { ProductCard } from "@/components/ProductCard";
import { Uncover } from "@/components/Reveal";
import { products } from "@/data/products";
import { collections, getCollection } from "@/data/taxonomy";
export function CollectionsView() {
  return (
    <div className="pb-24 pt-28 lg:pt-36"><h1 className="display-lg gutter">Collections</h1>
      <div className="mt-9 flex flex-col gap-3 lg:h-[76vh] lg:min-h-[34rem] lg:flex-row lg:px-[clamp(1rem,4vw,3.5rem)]">{collections.map((c) => (
        <Link key={c.slug} href={`/collections/${c.slug}`} className="group relative h-[58vh] overflow-hidden bg-deep text-ivory transition-[flex-grow] duration-700 ease-cloth lg:h-auto lg:flex-1 lg:hover:flex-[1.7] lg:focus-visible:flex-[1.7]"><Img src={c.image} alt={c.alt} sizes="(min-width:1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" /><span className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/10 to-transparent" /><span className="absolute inset-x-5 bottom-6 lg:inset-x-7"><span className="display-md block">{c.name}</span><span className="mt-2 block max-w-[34ch] text-ivory/90">{c.line}</span></span></Link>))}</div></div>
  );
}
export function CollectionView({ slug }: { slug: string }) {
  const c = getCollection(slug)!;
  const list = products.filter((p) => p.collections.includes(c.slug)).sort((a, b) => a.order - b.order);
  return (
    <>
      <section className="bg-navy text-ivory lg:grid lg:min-h-[86svh] lg:grid-cols-[1fr_1.1fr]"><div className="relative aspect-[4/5] overflow-hidden lg:order-2 lg:aspect-auto"><Uncover className="absolute inset-0"><Img src={c.image} priority alt={c.alt} sizes="(min-width:1024px) 55vw, 100vw" className="h-full w-full object-cover object-[50%_25%]" /></Uncover></div><div className="gutter flex flex-col justify-center py-12 lg:pt-28"><h1 className="display-lg">{c.name}</h1><p className="mt-4 font-display text-2xl leading-snug">{c.line}</p><p className="mt-4 max-w-[46ch] text-ivory/85">{c.body}</p></div></section>
      <section className="gutter band"><h2 className="heading text-xl">{list.length} pieces</h2><div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div><div className="mt-14 flex flex-wrap gap-x-6"><span className="heading py-2">Other collections</span>{collections.filter((x) => x.slug !== slug).map((x) => <Link key={x.slug} href={`/collections/${x.slug}`} className="link py-2">{x.name}</Link>)}</div></section>
    </>
  );
}
