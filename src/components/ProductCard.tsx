"use client";
import Link from "next/link";
import { useState } from "react";
import { colors } from "@/data/taxonomy";
import type { Product } from "@/lib/types";
import { Img } from "./Img";
import { Price } from "./Price";
import { Swatches } from "./Swatches";

export function ProductCard({ product: p, priority, sizes = "(min-width:1024px) 25vw, 50vw", tall }: { product: Product; priority?: boolean; sizes?: string; tall?: boolean }) {
  const [cid, setCid] = useState(p.colors[0].id);
  const c = p.colors.find((x) => x.id === cid)!;
  const model = c.gallery.find((g) => g.kind === "model");
  const href = `/product/${p.slug}${cid !== p.colors[0].id ? `?color=${cid}` : ""}`;
  return (
    <article className="group flex h-full flex-col">
      <Link href={href} className={`relative block overflow-hidden bg-tile ${tall ? "min-h-[26rem] flex-1" : "aspect-[4/5]"}`} aria-label={`${p.name}, ${colors[cid].name}`}>
        <Img key={c.front} src={c.front} alt={`${p.name} in ${colors[cid].name}`} sizes={sizes} priority={priority} className="absolute inset-0 h-full w-full object-contain p-[5%] transition-transform duration-700 ease-cloth group-hover:scale-[1.04]" />
        {model && <Img src={model.src} alt="" sizes={sizes} className="absolute inset-0 hidden h-full w-full object-cover transition-[clip-path] duration-700 ease-cloth [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0)] group-focus-within:[clip-path:inset(0)] [@media(hover:hover)]:block" />}
      </Link>
      <div className="pt-3">
        <h3 className="heading text-[.95rem] sm:text-base"><Link href={href} className="hover:underline underline-offset-4">{p.name}</Link></h3>
        <p className="mt-.5 hidden text-sm text-navy/75 sm:block">{p.short}</p>
        <Price amount={p.price} className="mt-1 block text-[.95rem]" />
        <div className="-ms-2 mt-0.5"><Swatches name={`${p.name} colours`} size={20} options={p.colors.map((x) => x.id)} value={cid} onChange={setCid} /></div>
      </div>
    </article>
  );
}
