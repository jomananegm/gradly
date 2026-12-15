"use client";
import Link from "next/link";
import { useState } from "react";
import { useTicker } from "./Moving";
import { commerce } from "@/data/config";
import { formatPrice } from "@/lib/pricing";
import { cleanName } from "@/lib/validation";
import { Img } from "./Img";
import { StitchedName } from "./Stitch";
/** Type a name and see it on the sleeve of the campaign photo. */
const demo = ["Nour", "Omar", "ملك", "Youssef", "Salma", "كريم"];
export function NameTry() {
  const [name, setName] = useState("");
  const [own, setOwn] = useState(false);
  const [t, setT] = useState({ w: 0, c: 4 });
  /* Sample names type themselves until the visitor takes over. */
  const ref = useTicker(() => setT(({ w, c }) => (c >= [...demo[w]].length + 7 ? { w: (w + 1) % demo.length, c: 1 } : { w, c: c + 1 })), 110, !own);
  const typing = [...demo[t.w]].slice(0, t.c).join("");
  const shown = own ? name.trim() || "Your name" : typing;
  return (
    <section ref={ref} className="bg-burgundy text-ivory lg:grid lg:grid-cols-2">
      <div className="relative aspect-square overflow-hidden lg:aspect-auto lg:min-h-[46rem]">
        <div className="absolute left-1/2 top-1/2 aspect-[1552/1692] min-h-full min-w-full -translate-x-[58%] -translate-y-[56%] scale-[1.28]">
          <Img src="lookbook/burgundy-backpack" alt="Student in a burgundy hoodie with a name stitched on the sleeve" sizes="(min-width:1024px) 70vw, 130vw" className="h-full w-full object-cover" />
          <div className="absolute w-[15%]" style={{ left: "66.5%", top: "62%", transform: "translate(-50%,-50%) rotate(-3deg) skewX(-4deg)" }}><StitchedName text={shown} className="block w-full" /></div>
        </div>
      </div>
      <div className="gutter flex flex-col justify-center py-14 lg:py-24">
        <h2 className="display-lg max-w-[10ch]">Put your name on it</h2>
        <label htmlFor="try-name" className="heading mt-8">Name for the sleeve</label>
        <input id="try-name" value={name} maxLength={commerce.nameMaxLength} onFocus={() => setOwn(true)} onChange={(e) => setName(cleanName(e.target.value))} placeholder={own ? "Type in English or Arabic" : typing} autoComplete="off" dir="auto"
          className="mt-2 w-full border-b-2 border-ivory/60 bg-transparent py-2 font-display text-[clamp(2rem,4vw,3.2rem)] font-medium outline-none placeholder:text-ivory/55 focus:border-ivory" />
        <p className="mt-3 text-ivory/85">Up to {commerce.nameMaxLength} characters. Name embroidery adds {formatPrice(commerce.nameEmbroidery)} (demo price).</p>
        <div className="mt-8"><Link href={`/customize?name=${encodeURIComponent(name.trim())}&product=capital-hoodie&color=burgundy`} className="btn btn-ivory">Continue with this name</Link></div>
      </div>
    </section>
  );
}
