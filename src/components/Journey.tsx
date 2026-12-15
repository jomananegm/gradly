"use client";
import Link from "next/link";
import { useState } from "react";
import { useAutoplay } from "@/lib/motion";
import { Img } from "./Img";
import { useTicker } from "./Moving";

/** The supplied embroidery animation, recut as a fast film. from and to are horizontal focus in percent. */
const cuts = [
  { n: 1, from: 60, to: 86, say: 0, ms: 2, alt: "Navy hoodie beside a GRADLY box" }, { n: 2, from: 66, to: 80, say: 0, ms: 2, alt: "GRADLY emblem in raised gold thread" },
  { n: 3, from: 8, to: 46, say: 1, ms: 2, alt: "Machine tracing the outline of a name" }, { n: 4, from: 12, to: 32, say: 2, ms: 1, alt: "First letters filled with thread" }, { n: 5, from: 10, to: 50, say: 2, ms: 1, alt: "Half of the name stitched" }, { n: 6, from: 40, to: 92, say: 2, ms: 1, alt: "The last letter being stitched" },
  { n: 7, from: 12, to: 60, say: 3, ms: 2, alt: "Finished name in raised gold thread" }, { n: 8, from: 50, to: 50, say: 3, ms: 2, alt: "Student pulling up the hood, name across the back" }, { n: 9, from: 50, to: 50, say: 3, ms: 2, alt: "Student facing the faculty building" },
];
const says = ["First, the emblem.", "Then we trace your name.", "Letter by letter, it fills in.", "And it stops being merch."];
const beats = cuts.flatMap((c, i) => Array<number>(c.ms).fill(i));
export function Journey() {
  const on = useAutoplay();
  const [b, setB] = useState(0);
  const ref = useTicker(() => setB((v) => (v + 1) % beats.length), 620);
  const i = beats[b], say = cuts[i].say;
  return (
    <section ref={ref} className="relative h-[78svh] min-h-[460px] overflow-hidden bg-deep text-ivory lg:h-[92svh]" aria-label="How a GRADLY piece is embroidered">
      {cuts.map((c, k) => <div key={c.n} aria-hidden={k !== i} className={`absolute inset-x-0 top-0 h-[78%] overflow-hidden ${k === i ? "z-[1] opacity-100" : "opacity-0"}`} style={{ transition: k === i ? "opacity .18s" : "opacity .18s .16s" }}>
        <div className="h-full w-full [&>img]:h-full [&>img]:w-full [&>img]:object-cover" style={k === i && on ? { animation: `pan ${c.ms * 0.62 + 0.5}s cubic-bezier(.2,.7,.3,1) both`, ["--a" as string]: `${c.from}%`, ["--b" as string]: `${c.to}%` } : { ["--p" as string]: `${c.to}%` }}><Img src={`campaigns/stitch-${c.n}`} alt={k === i ? c.alt : ""} sizes="(max-width:700px) 260vw, 110vw" style={{ objectPosition: "var(--p,50%) 50%" }} /></div></div>)}
      <div className="absolute inset-x-0 bottom-0 z-[2] h-3/5 bg-gradient-to-t from-deep from-35% to-transparent" />
      <div className="gutter absolute inset-x-0 bottom-0 z-[3] grid items-end gap-5 pb-8 sm:grid-cols-[1fr_auto] lg:pb-12">
        <h2 className="relative min-h-[2.05em] font-display text-[clamp(2.7rem,8vw,7.4rem)] font-medium leading-[.93] tracking-[-.035em] sm:min-h-[1em]" style={{ perspective: 700 }}>{says.map((s, k) => <span key={s} aria-hidden={k !== say} className="absolute bottom-0 left-0 origin-bottom transition-[opacity,transform] duration-300 ease-cloth" style={{ opacity: k === say ? 1 : 0, transform: k === say ? "none" : k < say ? "translateY(-40%) rotateX(70deg)" : "translateY(40%) rotateX(-70deg)" }}>{s}</span>)}</h2>
        <Link href="/customize" className="btn btn-ivory">Make yours</Link>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-[3] flex h-[3px] gap-[5px]" aria-hidden>{beats.map((_, k) => <span key={k} className={`flex-1 transition-colors duration-200 ${k <= b ? "bg-gold" : "bg-ivory/15"}`} />)}</div>
    </section>
  );
}
