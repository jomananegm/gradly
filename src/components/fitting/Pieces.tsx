"use client";
import { Plus, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { combos } from "@/data/fitting";
import { colors } from "@/data/taxonomy";
import { getPiece, slots, suggest, wear, without, worn, type Outfit, type Slot } from "@/lib/fitting/catalog";
import { fit, useFit } from "@/lib/fitting/store";
import type { ColorId, Size } from "@/lib/types";
import { Img } from "../Img";
import { Swatches } from "../Swatches";
import { Sizes } from "./Rack";
/** The preferred size when this piece comes in it, so people do not choose it again for every piece. */
export function sizeFor(slug: string, slot: Slot, keep?: Size | null): Size | null { const p = getPiece(slug)?.product, want = keep ?? (slot === "bottom" ? fit.get().prefs.bottom : fit.get().prefs.top); return p && want && p.sizes[want] && p.sizes[want] !== "off" ? want : null; }
export const putOn = (slug: string, slot: Slot, color: ColorId) => fit.set((s) => ({ outfit: wear(s.outfit, { slug, color, size: sizeFor(slug, slot, s.outfit[slot]?.size) }), active: slot }));
/** Left side of the room: what is on, what it can change to, and ready outfits. */
export function Pieces({ missing }: { missing: boolean }) {
  const s = useFit(), [pick, setPick] = useState<Slot | null>(null), items = worn(s.outfit), cur = s.outfit[s.active], piece = getPiece(cur?.slug);
  const open = pick ?? (cur ? null : s.active);
  return (
    <div>
      <h2 className="heading text-lg">Your outfit</h2>
      <ul className="mt-3 grid gap-2">{slots.filter((x) => (x.id === "set" ? !!s.outfit.set : x.id === "outer" || !s.outfit.set)).map(({ id, name }) => { const w = items.find((i) => i.slot === id), on = s.active === id; return (
        <li key={id} className={`flex items-center border bg-white ${on ? "border-navy shadow-[inset_0_0_0_1px_#101a30]" : "border-silver"}`}>
          <button type="button" data-slot={id} aria-pressed={on} onClick={() => { fit.set({ active: id }); setPick(w ? null : id); }} className="flex min-h-[4.6rem] min-w-0 flex-1 items-center gap-3 p-1.5 text-start"><span className="grid size-16 shrink-0 place-items-center bg-tile">{w ? <Img src={w.piece.image(w.color)} alt="" sizes="64px" className="h-full w-full object-contain p-0.5" /> : <Plus size={22} />}</span><span className="min-w-0 leading-snug"><span className="heading block text-sm">{w ? w.piece.name : `Add a ${name.toLowerCase()}`}</span>{w && <span className="block text-sm text-navy/75">{colors[w.color].name}{w.size ? `, ${w.size}` : ""}</span>}</span></button>
          {w && <><button type="button" aria-label={`Change ${w.piece.name}`} onClick={() => { fit.set({ active: id }); setPick(pick === id ? null : id); }} className="grid size-11 place-items-center"><RefreshCw size={18} /></button><button type="button" aria-label={`Take off ${w.piece.name}`} onClick={() => { fit.set((x) => ({ outfit: without(x.outfit, id) })); setPick(null); }} className="me-1 grid size-11 place-items-center"><X size={19} /></button></>}
        </li>); })}
        {!s.outfit.set && <li><button type="button" onClick={() => { fit.set({ active: "set" }); setPick("set"); }} className="link min-h-11 py-2 text-sm">Wear a matching set instead</button></li>}
        {s.outfit.set && <li><button type="button" onClick={() => { fit.set({ active: "top" }); setPick("top"); }} className="link min-h-11 py-2 text-sm">Choose a separate top and bottom</button></li>}
      </ul>
      {open && <section className="mt-5" aria-label="Choose a piece"><h3 className="heading">Choose a {open === "outer" ? "layer" : open}</h3><div className="mt-2 grid grid-cols-3 gap-2">{suggest(s.outfit, open, s.prefs.likes, s.prefs.avoids).map(({ piece: p, color }) => <button key={p.slug} type="button" data-piece={p.slug} onClick={() => { putOn(p.slug, p.slot, color); setPick(null); }} className="chip border border-silver bg-white p-1 text-center hover:border-navy"><Img src={p.image(color)} alt="" sizes="110px" className="aspect-[4/5] w-full object-contain" /><span className="block pb-1 text-[13px] leading-tight">{p.name.replace(/^The |^Faculty (?=Varsity)/, "")}{!p.product && <span className="block text-navy/70">Not out yet</span>}</span></button>)}</div></section>}
      {piece && cur && !open && <section className="mt-6" aria-label={`Options for ${piece.name}`}>
        <h3 className="heading">Colour</h3><div className="-ms-1 mt-1"><Swatches name="Colour" size={32} options={piece.colors} value={cur.color} onChange={(color) => fit.set((x) => ({ outfit: { ...x.outfit, [piece.slot]: { ...cur, color } } }))} /></div>
        <h3 className="heading mb-2 mt-4">Size</h3><Sizes piece={piece} value={cur.size} onChange={(size) => fit.set((x) => ({ outfit: { ...x.outfit, [piece.slot]: { ...cur, size } } }))} />{missing && piece.product && !cur.size && <p className="err mt-2" role="alert">Choose a size for {piece.name}.</p>}
      </section>}
      <h3 className="heading mt-7">Ready outfits</h3><div className="mt-2 grid grid-cols-2 gap-2">{combos.map((c) => <button key={c.id} type="button" onClick={() => { fit.set((x) => ({ outfit: c.pieces.reduce<Outfit>((o, [slug, color]) => { const sl = getPiece(slug)!.slot; return wear(o, { slug, color, size: sizeFor(slug, sl, x.outfit[sl]?.size) }); }, {}), active: getPiece(c.pieces[0][0])!.slot })); setPick(null); }} className="chip border border-silver bg-white p-1.5 text-start hover:border-navy"><span className="flex h-16 bg-tile">{c.pieces.map(([slug, color]) => <Img key={slug} src={getPiece(slug)!.image(color)} alt="" sizes="60px" className="h-full min-w-0 flex-1 object-contain" />)}</span><span className="heading block px-1 pt-1.5 text-sm">{c.name}</span></button>)}</div>
    </div>
  );
}
