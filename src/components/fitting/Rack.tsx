"use client";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { colors, sizes } from "@/data/taxonomy";
import { pieces, wear, type Piece } from "@/lib/fitting/catalog";
import { fit, useFit } from "@/lib/fitting/store";
import type { ColorId, Size } from "@/lib/types";
import { Img } from "../Img";
import { Swatches } from "../Swatches";
const tabs = [["all", "Everything"], ["top", "Tops"], ["outer", "Layers"], ["bottom", "Bottoms"], ["set", "Sets"]] as const;
const Hanger = () => <svg viewBox="0 0 120 62" className="mx-auto block w-[46%]" aria-hidden><path d="M60 28V18C60 14 67 15 67 8C67 0 54 0 54 8" fill="none" stroke="#747d8d" strokeWidth="3" strokeLinecap="round" /><path d="M60 27L112 54C118 58 116 61 110 61H10C4 61 2 58 8 54Z" fill="none" stroke="#101a30" strokeWidth="5" strokeLinejoin="round" /></svg>;
/** Size buttons for one piece. Sizes the shop does not offer are disabled. */
export function Sizes({ piece, value, onChange }: { piece: Piece; value: Size | null; onChange: (s: Size) => void }) {
  if (!piece.product) return <p className="text-sm">Sizes are set when this piece comes out.</p>;
  return <div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-1.5">{sizes.map((s) => { const st = piece.product!.sizes[s] ?? "off"; return <button key={s} type="button" role="radio" aria-checked={value === s} aria-label={st === "request" ? `${s}, on request` : st === "off" ? `${s}, not offered` : s} disabled={st === "off"} onClick={() => onChange(s)} className={`chip heading min-h-11 min-w-12 border px-2 text-sm ${value === s ? "border-navy bg-navy text-ivory" : st === "off" ? "border-silver text-navy/35 line-through" : `border-[#8d95a3] bg-white ${st === "request" ? "border-dashed" : ""}`}`}>{s}</button>; })}</div>;
}
export function Rack({ onTry }: { onTry: () => void }) {
  const s = useFit(), [tab, setTab] = useState<(typeof tabs)[number][0]>("all"), [open, setOpen] = useState<{ slug: string; color: ColorId; size: Size | null } | null>(null), [ends, setEnds] = useState([true, false]), [tried, setTried] = useState(false);
  const rail = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null);
  const list = pieces.filter((p) => tab === "all" || p.slot === tab), cur = open && pieces.find((p) => p.slug === open.slug);
  const check = () => { const e = rail.current; if (e) setEnds([e.scrollLeft < 8, e.scrollLeft + e.clientWidth > e.scrollWidth - 8]); };
  useEffect(() => { rail.current?.scrollTo({ left: 0 }); check(); const r = new ResizeObserver(check); if (rail.current) r.observe(rail.current); return () => r.disconnect(); }, [tab]);
  const go = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.75, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const show = (p: Piece, el: HTMLElement) => { from.current = el; setTried(false); const w = s.outfit[p.slot]; const want = p.slot === "bottom" ? s.prefs.bottom : s.prefs.top, size = want && p.product?.sizes[want] && p.product.sizes[want] !== "off" ? want : null; setOpen(w?.slug === p.slug ? { slug: p.slug, color: w.color, size: w.size } : { slug: p.slug, color: p.colors[0], size }); setTimeout(() => { panel.current?.focus({ preventScroll: true }); panel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 40); };
  const close = () => { setOpen(null); from.current?.focus({ preventScroll: true }); };
  const add = () => { if (!cur || !open) return false; if (cur.product && !open.size) { setTried(true); return false; } fit.set((x) => ({ outfit: wear(x.outfit, open), active: cur.slot })); return true; };
  return (
    <div onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
      <div className="gutter flex flex-wrap gap-2" role="group" aria-label="Kind of piece">{tabs.map(([id, n]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setOpen(null); }} className="chip heading min-h-11 border border-navy/30 bg-white px-4 text-sm aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-ivory">{n}</button>)}</div>
      <div className="relative mt-8">
        <div aria-hidden className="absolute inset-x-0 top-[7px] z-[1] h-[7px] bg-gradient-to-b from-[#f5f6f8] via-[#9aa2ae] to-[#5c6473] shadow-[0_6px_10px_rgba(16,26,48,.2)]" />
        <div ref={rail} onScroll={check} role="list" aria-label="Clothes on the rail" className="rail gutter relative z-[2] gap-0 pb-6 [scroll-padding-inline:clamp(1rem,4vw,3.5rem)]">
          {list.map((p, i) => { const on = open?.slug === p.slug, w = s.outfit[p.slot]?.slug === p.slug, c = on ? open!.color : w ? s.outfit[p.slot]!.color : p.colors[0]; return (
            <div key={p.slug} role="listitem" className="w-[58vw] shrink-0 sm:w-[17rem]">
              <button type="button" aria-expanded={on} aria-label={`Open ${p.name}`} onClick={(e) => (on ? close() : show(p, e.currentTarget))} className="group block w-full text-center">
                <span className="block origin-[50%_10px] transition-transform duration-500 ease-out group-hover:rotate-[-2.5deg] group-focus-visible:rotate-[-2.5deg]"><Hanger /><Img src={p.image(c)} alt="" sizes="(max-width:640px) 60vw, 280px" priority={i < 3} className={`-mt-[7%] aspect-[4/4.6] w-full object-contain object-top drop-shadow-[0_16px_14px_rgba(16,26,48,.22)] ${p.slot === "bottom" ? "scale-90" : ""}`} /></span>
                <span className={`heading mt-1 inline-block border-b-2 pb-0.5 ${on ? "border-burgundy" : "border-transparent"}`}>{p.name}</span><span className="block text-sm text-navy/75">{w ? "In your outfit" : p.product ? `${p.colors.length} ${p.colors.length === 1 ? "colour" : "colours"}` : "Not out yet"}</span>
              </button>
            </div>); })}
        </div>
        {!(ends[0] && ends[1]) && <div className="gutter flex gap-2"><button type="button" className="grid size-12 place-items-center rounded-full border border-navy/50 disabled:opacity-30" disabled={ends[0]} onClick={() => go(-1)} aria-label="Previous clothes"><ArrowLeft size={19} /></button><button type="button" className="grid size-12 place-items-center rounded-full border border-navy/50 disabled:opacity-30" disabled={ends[1]} onClick={() => go(1)} aria-label="More clothes"><ArrowRight size={19} /></button></div>}
      </div>
      {cur && open && (
        <motion.div key={cur.slug} ref={panel} tabIndex={-1} role="region" aria-label={cur.name} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="gutter mt-8 scroll-mt-24 outline-none">
          <div className="relative grid bg-white md:grid-cols-[1fr_1.05fr]">
            <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 z-10 grid size-12 place-items-center"><X size={24} /></button>
            <div className="bg-tile p-6 lg:p-10"><Img key={open.color} src={cur.image(open.color)} alt={`${cur.name} in ${colors[open.color].name}`} sizes="(min-width:768px) 45vw, 90vw" className="mx-auto aspect-square max-h-[32rem] w-full object-contain" /></div>
            <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-12">
              <h2 className="display-md max-w-[14ch]">{cur.name}</h2><p className="mt-3 max-w-[48ch]">{cur.product?.description ?? cur.line}</p>
              <h3 className="heading mt-6">Colour: {colors[open.color].name}</h3><div className="-ms-1 mt-1"><Swatches name="Colour" options={cur.colors} value={open.color} onChange={(color) => setOpen({ ...open, color })} /></div>
              <h3 className="heading mb-2 mt-5">Size</h3><Sizes piece={cur} value={open.size} onChange={(size) => setOpen({ ...open, size })} />
              {tried && cur.product && !open.size && <p className="err mt-2" role="alert">Choose a size first.</p>}
              <div className="mt-8 flex flex-wrap gap-3"><button type="button" data-testid="try-piece" onClick={() => { if (add()) onTry(); }} className="btn btn-navy">Try it on</button><button type="button" data-testid="add-piece" onClick={() => { if (add()) close(); }} className="btn btn-line">Add to outfit</button></div>
              {cur.product && <Link href={`/product/${cur.slug}?color=${open.color}`} className="link mt-4 self-start py-2 text-sm">See all photos and details</Link>}
            </div>
          </div>
        </motion.div>)}
    </div>
  );
}
