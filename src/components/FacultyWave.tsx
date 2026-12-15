"use client";
import Link from "next/link";
import { faculties } from "@/data/taxonomy";
import { Img } from "./Img";
import { Marquee } from "./Moving";
import { MarkIcon } from "./Stitch";
const shots = ["campaigns/pair", "lookbook/burgundy-portrait", "campaigns/rack", "lookbook/ivory-steps", "lookbook/varsity-skirt", "details/emblem", "lookbook/set-navy", "campaigns/class-2027", "lookbook/sederi-portrait"];
/** Faculty names as moving type. Every name is a link. */
export function FacultyWave() {
  const rows = [faculties.slice(0, 3), faculties.slice(3, 6), faculties.slice(6)];
  return (
    <section className="overflow-hidden bg-silver py-14 lg:py-20" aria-labelledby="fac-h">
      <div className="gutter mb-5 flex flex-wrap items-end justify-between gap-3"><h2 id="fac-h" className="display-md">Choose your faculty</h2><p className="max-w-[40ch]">Business is open. Tap any other name and ask for it, and it moves up the list.</p></div>
      <div className="-rotate-2 scale-[1.04]">
        {rows.map((r, k) => (
          <Marquee key={k} speed={[22, 27, 24][k]} reverse={k % 2 === 1} className={k === 1 ? "bg-navy text-ivory" : k === 2 ? "bg-burgundy text-ivory" : "bg-mist"}>
            {r.map((f) => { const n = faculties.indexOf(f); return (
              <Link key={f.slug} href={`/faculty/${f.slug}`} className="group flex items-center gap-5 py-2 pe-5 sm:gap-8 sm:pe-8"><span className="font-display text-[clamp(3.4rem,10vw,9rem)] font-medium leading-[1.05] tracking-[-.04em]">{f.name}</span><span className="relative h-[clamp(3rem,7.5vw,6.6rem)] w-[clamp(5rem,13vw,12rem)] shrink-0 overflow-hidden"><Img src={shots[n]} alt="" sizes="200px" className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-110" /></span><MarkIcon mark={f.mark} className="size-[clamp(2.4rem,5vw,4.6rem)] shrink-0" /></Link>); })}
          </Marquee>
        ))}
      </div>
    </section>
  );
}
