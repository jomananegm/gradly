"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { getProduct } from "@/data/products";
import { colors, sizes } from "@/data/taxonomy";
import type { Look } from "@/data/looks";
import { cart, drawer } from "@/lib/cart";
import { formatPrice, isDemo } from "@/lib/pricing";
import { track } from "@/lib/analytics";
import type { Size } from "@/lib/types";
import { tossCaps } from "./CapToss";
import { Img } from "./Img";

/** A photo with tappable pieces and one button that adds them together. */
export function LookBuilder({ look, imageClass = "object-cover" }: { look: Look; imageClass?: string }) {
  const [pick, setPick] = useState<Record<string, Size | "">>({});
  const [skip, setSkip] = useState<Record<string, boolean>>({});
  const [hot, setHot] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const chosen = look.spots.filter((s) => !skip[s.slug]);
  const total = chosen.reduce((t, s) => t + getProduct(s.slug)!.price, 0);
  const missing = chosen.filter((s) => !pick[s.slug]);
  const add = () => {
    setTried(true);
    if (!chosen.length || missing.length) return;
    chosen.forEach((s) => cart.add({ slug: s.slug, color: s.color, size: pick[s.slug] as Size, qty: 1, faculty: "business", major: null, year: null, design: null, name: "", patches: [] }));
    track("add_to_cart", { look: look.id, value: total }); tossCaps(0.5, 1); drawer.set(true); setTried(false);
  };
  return (
    <div className="grid lg:grid-cols-[1.15fr_1fr]">
      <div className="relative aspect-[4/5] overflow-hidden bg-tile sm:aspect-square lg:aspect-auto lg:min-h-[44rem]">
        <Img src={look.image} alt={look.alt} sizes="(min-width:1024px) 55vw, 100vw" className={`absolute inset-0 h-full w-full ${imageClass}`} />
        {look.spots.map((s) => (
          <button key={s.slug} type="button" aria-label={`Show ${getProduct(s.slug)!.name}`} onClick={() => { setHot(s.slug); document.getElementById(`look-${look.id}-${s.slug}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }} onMouseEnter={() => setHot(s.slug)} onMouseLeave={() => setHot(null)}
            style={{ left: `${s.x}%`, top: `${s.y}%` }} className="absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center"><span className={`grid size-8 place-items-center rounded-full bg-ivory text-navy shadow-lg transition-transform duration-300 ${hot === s.slug ? "scale-125" : ""}`}><Plus size={16} /></span></button>
        ))}
      </div>
      <div className="gutter flex flex-col justify-center py-10 lg:py-16">
        <p className="display-md max-w-[16ch]">{look.name}</p>
        <ul className="mt-6">
          {look.spots.map((s) => {
            const p = getProduct(s.slug)!, c = p.colors.find((x) => x.id === s.color)!, off = !!skip[s.slug];
            return (
              <li key={s.slug} id={`look-${look.id}-${s.slug}`} className={`grid grid-cols-[5.2rem_1fr] gap-4 border-b border-silver py-4 transition-colors duration-300 ${hot === s.slug ? "bg-white" : ""} ${off ? "opacity-55" : ""}`}>
                <Link href={`/product/${p.slug}?color=${s.color}`} className="aspect-[4/5] bg-tile"><Img src={c.front} alt={p.name} sizes="90px" className="h-full w-full object-contain p-1" /></Link>
                <div><div className="flex justify-between gap-3"><h3 className="heading"><Link href={`/product/${p.slug}?color=${s.color}`} className="underline-offset-4 hover:underline">{p.name}</Link></h3><span className="tabular-nums">{formatPrice(p.price)}</span></div>
                  <p className="text-sm text-navy/75">{colors[s.color].name}</p>
                  <div className="mt-2 flex items-center gap-4"><label className="sr-only" htmlFor={`sz-${look.id}-${s.slug}`}>Size for {p.name}</label>
                    <select id={`sz-${look.id}-${s.slug}`} disabled={off} value={pick[s.slug] ?? ""} aria-invalid={tried && !off && !pick[s.slug]} onChange={(e) => setPick({ ...pick, [s.slug]: e.target.value as Size })} className="field !min-h-11 !w-32 !py-1.5"><option value="">Size</option>{sizes.filter((z) => p.sizes[z] && p.sizes[z] !== "off").map((z) => <option key={z}>{z}</option>)}</select>
                    {look.spots.length > 1 && <label className="inline-flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-navy" checked={!off} onChange={(e) => setSkip({ ...skip, [s.slug]: !e.target.checked })} />Include</label>}</div></div>
              </li>
            );
          })}
        </ul>
        {tried && missing.length > 0 && <p className="err mt-3" role="alert">Choose a size for {missing.map((m) => getProduct(m.slug)!.name).join(" and ")}.</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4"><p className="heading text-lg tabular-nums">{formatPrice(total)}{isDemo && <span className="ms-2 font-sans text-sm font-normal">demo price</span>}</p><button type="button" onClick={add} disabled={!chosen.length} className="btn btn-navy">Add {chosen.length > 1 ? "the look" : "to order"}</button></div>
      </div>
    </div>
  );
}
