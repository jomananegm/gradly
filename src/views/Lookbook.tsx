"use client";
import Link from "next/link";
import { Img } from "@/components/Img";
import { LookBuilder } from "@/components/LookBuilder";
import { MotionToggle } from "@/components/Moving";
import { Rail } from "@/components/Rail";
import { looks, rail } from "@/data/looks";
import { getProduct } from "@/data/products";

function Plate({ r, tall }: { r: (typeof rail)[number]; tall: string }) {
  return (
    <figure className={`shrink-0 ${r.offset ? "self-end" : "self-start"}`} style={{ width: `calc(${tall} * ${r.w / r.h > 1.6 ? 0.62 : 0.82} * ${r.w / r.h})` }}>
      <div className="overflow-hidden bg-deep" style={{ aspectRatio: `${r.w}/${r.h}` }}><Img src={r.image} alt={r.alt} sizes="(min-width:1024px) 50vw, 90vw" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-cloth hover:scale-[1.05]" /></div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-5 pt-3"><span className="font-display text-2xl font-medium">{r.caption}</span><span className="flex flex-wrap gap-x-4">{r.slugs.map((s) => <Link key={s} href={`/product/${s}`} className="link py-1.5 text-sm">{getProduct(s)!.name}</Link>)}</span></figcaption>
    </figure>
  );
}
export function LookbookView() {
  return (
    <>
      <section className="flex min-h-[100svh] flex-col justify-center overflow-hidden bg-navy pb-8 pt-20 text-ivory">
        <div className="gutter flex flex-wrap items-end justify-between gap-4 pb-6"><h1 className="display-lg">Class in session</h1><div className="flex items-center gap-4"><p className="max-w-[34ch] text-ivory/85">It moves by itself. Touch it to take over, and open any piece from its photo.</p><MotionToggle className="!bg-ivory/15" /></div></div>
        <Rail dark glide={95} label="Lookbook" className="h-[min(112vw,66svh)] items-stretch gap-4 sm:gap-8">{rail.map((r) => <Plate key={r.image} r={r} tall="min(112vw, 66svh)" />)}</Rail>
      </section>
      <section className="pt-[clamp(4rem,8vw,7rem)]"><h2 className="display-lg gutter mb-8">Shop the looks</h2>{looks.slice(1).map((l) => <div key={l.id} className="mb-4"><LookBuilder look={l} imageClass={l.id === "interview" ? "object-cover object-[50%_20%]" : "object-cover"} /></div>)}</section>
    </>
  );
}
