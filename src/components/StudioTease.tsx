"use client";
import Link from "next/link";
import { useState } from "react";
import { commerce, defaultYear } from "@/data/config";
import { phrases } from "@/data/inspo";
import { getProduct } from "@/data/products";
import { colors } from "@/data/taxonomy";
import { cleanName } from "@/lib/validation";
import type { ColorId, DesignId, Selection } from "@/lib/types";
import { Garment3D } from "./Garment3D";
import { useTicker } from "./Moving";
const hoodie = getProduct("capital-hoodie")!;
const acts: [DesignId, ColorId, string][] = [["retro", "ivory", "Nour"], ["episode", "black", "كريم"], ["pennants", "sky", "Omar"], ["doodle", "burgundy", "ملك"], ["photo", "lilac", "Salma"], ["roll", "navy", "Youssef"]];
const tones: ColorId[] = ["ivory", "black", "sky", "burgundy", "lilac", "navy", "grey"];
/** The hoodie changes outfit by itself until someone types a name or taps a colour. */
export function StudioTease() {
  const [i, setI] = useState(0);
  const [own, setOwn] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState<ColorId>(acts[0][1]);
  const ref = useTicker(() => { const n = (i + 1) % acts.length; setI(n); setColor(acts[n][1]); }, 3000, !own);
  const [design, , sample] = acts[i];
  const sel: Selection = { slug: hoodie.slug, color, size: null, qty: 1, faculty: null, major: null, year: defaultYear, design, name: own ? name || "Your name" : sample, patches: [], phrase: phrases[i], sleeve: "", school: "" };
  return (
    <section ref={ref} className="bg-silver lg:grid lg:grid-cols-[1.15fr_1fr]" aria-labelledby="st-h">
      <div className="relative h-[68svh] min-h-[400px] lg:h-[92svh]"><Garment3D product={hoodie} sel={sel} view="back" /></div>
      <div className="gutter flex flex-col justify-center pb-14 pt-6 lg:py-20">
        <h2 id="st-h" dir="rtl" lang="ar" className="ar-xl !text-left">اسمك على ضهرك</h2><p className="mt-4 max-w-[38ch] text-lg">Type your name, pick a colour and see it on the hoodie.</p>
        <label htmlFor="st-n" className="heading mt-7">Your name</label>
        <input id="st-n" dir="auto" autoComplete="off" maxLength={commerce.nameMaxLength} value={name} placeholder={own ? "" : sample} onFocus={() => setOwn(true)} onChange={(e) => { setOwn(true); setName(cleanName(e.target.value)); }} className="field mt-2 !min-h-16 !text-2xl font-bold" />
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Hoodie colour">{tones.map((c) => <button key={c} type="button" aria-pressed={c === color} aria-label={colors[c].name} onClick={() => { setOwn(true); setColor(c); }} className="chip size-12 rounded-full border border-navy/25" style={{ background: colors[c].hex, outline: c === color ? "3px solid #101a30" : undefined, outlineOffset: 3 }} />)}</div>
        <div className="mt-8 flex flex-wrap gap-3"><Link href={`/customize?design=${design}&color=${color}${name ? `&name=${encodeURIComponent(name)}` : ""}`} className="btn btn-burgundy !text-lg">Finish this one</Link><button type="button" onClick={() => { setOwn(true); setI((i + 1) % acts.length); }} className="btn btn-navy">Next design</button></div>
      </div>
    </section>
  );
}
