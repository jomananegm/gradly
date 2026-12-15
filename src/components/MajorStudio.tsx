"use client";
import Link from "next/link";
import { useState } from "react";
import { useTicker } from "./Moving";
import { defaultYear } from "@/data/config";
import { getProduct } from "@/data/products";
import { faculties } from "@/data/taxonomy";
import { saveMajor } from "@/lib/prefs";
import type { ColorId, Selection } from "@/lib/types";
import { Garment } from "./Garment";
import { MarkIcon } from "./Stitch";
import { Swatches } from "./Swatches";

const business = faculties[0];
const hoodie = getProduct("capital-hoodie")!;
const opts: ColorId[] = ["navy", "burgundy", "ivory"];
/** Pick a major and watch the crest being stitched on the back. */
export function MajorStudio() {
  const [major, setMajor] = useState(business.majors[0]);
  const [color, setColor] = useState<ColorId>("navy");
  const [own, setOwn] = useState(false);
  const ref = useTicker(() => { const k = (business.majors.indexOf(major) + 1) % business.majors.length; setMajor(business.majors[k]); if (k % 2 === 0) setColor((c) => opts[(opts.indexOf(c) + 1) % opts.length]); }, 2400, !own);
  const sel: Selection = { slug: hoodie.slug, color, size: null, qty: 1, faculty: business.slug, major: major.slug, year: defaultYear, design: "crest", name: "", patches: [] };
  return (
    <section ref={ref} className="bg-navy text-ivory lg:grid lg:min-h-[100svh] lg:grid-cols-[1.05fr_1fr]">
      <div className="relative aspect-[4/5] lg:order-2 lg:aspect-auto"><div className="absolute inset-0"><Garment product={hoodie} sel={sel} view="back" /></div></div>
      <div className="gutter flex flex-col justify-center py-12 lg:py-20">
        <h2 className="display-lg max-w-[11ch]">Discover your major</h2>
        <p className="mt-4 max-w-[42ch] text-ivory/80">Every major in the Business Faculty has its own mark. Choose yours and it gets stitched on the spot.</p>
        <div className="mt-7" role="radiogroup" aria-label="Major">
          {business.majors.map((m) => {
            const on = m.slug === major.slug;
            return (
              <button key={m.slug} type="button" role="radio" aria-checked={on} onClick={() => { setOwn(true); setMajor(m); saveMajor(business.slug, m.slug); }}
                className={`group flex w-full items-center gap-4 border-b border-ivory/15 py-2.5 text-start transition-[padding,opacity] duration-400 ease-cloth ${on ? "ps-2 opacity-100" : "opacity-60 hover:opacity-100"}`}>
                <MarkIcon mark={m.mark} className="size-9 shrink-0" /><span className="font-display text-[1.7rem] font-medium leading-tight lg:text-[2.1rem]">{m.name}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-5 min-h-6 text-ivory/80">{major.line}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ "--ring": "#101a30" } as React.CSSProperties}>
          <Link href={`/customize?major=${major.slug}&color=${color}`} className="btn btn-ivory">Customize this crest</Link>
          <Link href={`/faculty/business/${major.slug}`} className="link py-2">See the {major.name} edit</Link>
          <div className="[&_span]:!shadow-none [&_[aria-checked=true]>span]:outline-2 [&_[aria-checked=true]>span]:outline-offset-3 [&_[aria-checked=true]>span]:outline-ivory [&_span]:border [&_span]:border-ivory/40"><Swatches name="Hoodie colour" options={opts} value={color} onChange={(c) => { setOwn(true); setColor(c); }} size={28} /></div>
        </div>
      </div>
    </section>
  );
}
