"use client";
import Link from "next/link";
import { colors } from "@/data/taxonomy";
import { fits } from "@/data/fitting";
import { getPiece, suggest, worn, type Slot } from "@/lib/fitting/catalog";
import { fit, useFit } from "@/lib/fitting/store";
import { sizeMessage, waLink } from "@/lib/whatsapp";
import { Img } from "../Img";
import { putOn } from "./Pieces";
/** Right side of the room: facts about the selected piece, and what goes with it. */
export function Details() {
  const s = useFit(), w = s.outfit[s.active], piece = getPiece(w?.slug), p = piece?.product, all = worn(s.outfit);
  const free = (["outer", "top", "bottom"] as Slot[]).filter((x) => !s.outfit[x] && !(s.outfit.set && x !== "outer"));
  const ideas = free.flatMap((slot) => suggest(s.outfit, slot, s.prefs.likes, s.prefs.avoids).slice(0, 2)).slice(0, 4);
  return (
    <div>
      {piece && w ? <section aria-live="polite">
        <h2 className="display-md">{piece.name}</h2><p className="mt-1 text-sm">GRADLY{p ? `, ${p.type.toLowerCase()}` : ""}</p><p className="mt-3">{p?.description ?? piece.line}</p>
        <dl className="mt-4 grid grid-cols-[5.5rem_1fr] gap-y-1.5"><dt className="heading text-sm">Colour</dt><dd>{colors[w.color].name}</dd><dt className="heading text-sm">Size</dt><dd>{p ? w.size ?? "Not chosen" : "Not out yet"}</dd>{p && <><dt className="heading text-sm">Fit</dt><dd>{p.fit}</dd><dt className="heading text-sm">Price</dt><dd>We send it on WhatsApp</dd></>}</dl>
        {p && <><ul className="mt-4 list-disc space-y-1 ps-5 text-[.95rem]">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
          <div className="mt-4 flex flex-wrap gap-x-5"><Link href={`/product/${p.slug}?color=${w.color}`} className="link py-2 text-sm">All photos</Link>{p.customizable && <Link href={`/customize?product=${p.slug}&color=${w.color}`} className="link py-2 text-sm">Add your name or crest</Link>}<a href={waLink(sizeMessage(p.name, w.size, s.profile, s.active === "bottom" ? s.prefs.bottom : s.prefs.top, fits.find((f) => f[0] === s.prefs.fit)?.[1] ?? "Regular"))} target="_blank" rel="noopener noreferrer" className="link py-2 text-sm">Ask about my size</a></div></>}
      </section> : <section><h2 className="display-md">Pick a piece</h2><p className="mt-2">Choose something from your outfit to see its details.</p></section>}
      {all.length > 1 && <section className="mt-7 border-t border-silver pt-5"><h3 className="heading">In this outfit</h3><ul className="mt-2">{all.map((i) => <li key={i.slot}><button type="button" aria-pressed={s.active === i.slot} onClick={() => fit.set({ active: i.slot })} className="flex min-h-11 w-full items-center justify-between gap-3 text-start aria-pressed:font-bold"><span>{i.piece.name}</span><span className="text-sm">{i.size ?? (i.piece.product ? "No size" : "Not out yet")}</span></button></li>)}</ul></section>}
      {all.length > 0 && ideas.length > 0 && <section className="mt-7 border-t border-silver pt-5"><h3 className="heading">Goes well with it</h3><div className="mt-3 grid grid-cols-2 gap-2">{ideas.map(({ piece: x, color }) => <button key={x.slug} type="button" onClick={() => putOn(x.slug, x.slot, color)} className="chip border border-silver bg-white p-1.5 text-center"><Img src={x.image(color)} alt="" sizes="130px" className="aspect-square w-full object-contain" /><span className="block pb-1 text-[13px] leading-tight">{x.name}</span></button>)}</div></section>}
    </div>
  );
}
