"use client";
import Link from "next/link";
import { useState } from "react";
import { useAutoplay } from "@/lib/motion";
import { colors } from "@/data/taxonomy";
import type { Product } from "@/lib/types";
import { Img } from "./Img";
import { Price } from "./Price";
import { Swatches } from "./Swatches";

const fields = ["#d3d8df", "#e8dccb", "#d9c3c8", "#c9d0e0"];
export function ProductCard({ product: p, priority, sizes = "(min-width:1024px) 25vw, 50vw", tall }: { product: Product; priority?: boolean; sizes?: string; tall?: boolean }) {
  const [cid, setCid] = useState(p.colors[0].id);
  const c = p.colors.find((x) => x.id === cid)!;
  const model = c.gallery.find((g) => g.kind === "model");
  const on = useAutoplay();
  const href = `/product/${p.slug}${cid !== p.colors[0].id ? `?color=${cid}` : ""}`;
  return (
    <article className="group flex h-full flex-col">
      <Link href={href} className={`relative block overflow-hidden ${tall ? "min-h-[26rem] flex-1" : "aspect-[4/5]"}`} style={{ background: fields[p.order % 4], perspective: 1000 }} aria-label={`${p.name}, ${colors[cid].name}`}>
        {/* Turns over by itself to show the piece on a person, each card at its own time. */}
        <span key={c.front} className="absolute inset-0 block [transform-style:preserve-3d] group-hover:[animation-play-state:paused]!" style={model && on ? { animation: `peek 9s ${p.order * 1.1 - 4}s cubic-bezier(.6,0,.2,1) infinite` } : undefined}>
          <Img src={c.front} alt={`${p.name} in ${colors[cid].name}`} sizes={sizes} priority={priority} className="absolute inset-0 h-full w-full object-contain p-[4%] transition-transform duration-300 [backface-visibility:hidden] group-hover:scale-[1.05]" />
          {model && <Img src={model.src} alt="" sizes={sizes} className="absolute inset-0 h-full w-full object-cover [backface-visibility:hidden] [transform:rotateY(180deg)]" />}
        </span>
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
