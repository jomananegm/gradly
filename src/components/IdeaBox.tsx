"use client";
import Link from "next/link";
import { Heart, ImagePlus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { defaultYear, years } from "@/data/config";
import { inspo, swatches, vibes } from "@/data/inspo";
import { products } from "@/data/products";
import { track } from "@/lib/analytics";
import { detailErrors, useDetails } from "@/lib/details";
import { shrink } from "@/lib/photo";
import { ideaMessage, type Idea } from "@/lib/whatsapp";
import { DetailsForm, checkDetails } from "./DetailsForm";
import { Img } from "./Img";
import { Rail } from "./Rail";
import { SendFlow } from "./SendFlow";

const MAX = 6;
interface Pic { id: string; file: File; url: string }
const flip = <T,>(a: T[], v: T, max = 99) => (a.includes(v) ? a.filter((x) => x !== v) : a.length >= max ? a : [...a, v]);

/** Designs to like, a place for the visitor's own pictures, colours and words, and one button to WhatsApp. */
export function IdeaBox({ page }: { page?: boolean }) {
  const [liked, setLiked] = useState<string[]>([]);
  const [pics, setPics] = useState<Pic[]>([]);
  const [tint, setTint] = useState<string[]>([]);
  const [own, setOwn] = useState("#7f5af0");
  const [mood, setMood] = useState<string[]>([]);
  const [f, setF] = useState({ text: "", year: defaultYear, piece: "", qty: "" });
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false), { d } = useDetails();
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), all = useRef<Pic[]>([]); all.current = pics;
  const add = async (list: FileList | File[]) => {
    setNote(""); const room = MAX - all.current.length, files = [...list].slice(0, room); if (list.length > room) setNote(`You can add up to ${MAX} pictures.`); if (!files.length) return; setBusy(true);
    for (const x of files) { try { const s = await shrink(x); setPics((p) => [...p, { id: `${Date.now()}-${Math.random()}`, file: s, url: URL.createObjectURL(s) }]); } catch (e) { setNote((e as Error).message === "type" ? "That file is not a picture. Try a JPG or PNG." : "This picture did not open. Take a screenshot of it and try again."); } }
    setBusy(false);
  };
  useEffect(() => { const paste = (e: ClipboardEvent) => { const r = box.current?.getBoundingClientRect(); const im = [...(e.clipboardData?.files ?? [])].filter((x) => x.type.startsWith("image/")); if (im.length && r && r.top < innerHeight && r.bottom > 0) { e.preventDefault(); void add(im); } }; window.addEventListener("paste", paste); return () => { window.removeEventListener("paste", paste); all.current.forEach((p) => URL.revokeObjectURL(p.url)); }; }, []);
  const idea = (links?: string[]): Idea => ({ ...f, who: d, colors: tint, vibes: mood, liked: liked.map((id) => { const i = inspo.find((x) => x.id === id)!; return `${i.code} ${i.name}`; }), photos: pics.length, links });
  const err: Record<string, string> = !tried ? {} : missing();
  function missing() { const e: Record<string, string> = {}; if (!pics.length && !liked.length) e.files = "Upload a picture or like one of the designs above."; if (!tint.length) e.colors = "Choose at least one colour."; if (f.text.trim().length < 5) e.text = "Tell us what you want in a few words."; if (!mood.length) e.mood = "Choose a style."; if (!f.piece) e.piece = "Choose a piece."; if (!(+f.qty > 0)) e.qty = "Enter a number."; return e; }
  const bad = (k: string) => err[k] && <p className="err mt-1.5" role="alert">{err[k]}</p>;
  const ready = () => { setTried(true); const k = Object.keys(missing())[0], ok = checkDetails() && !k; if (k) requestAnimationFrame(() => { const el = document.getElementById(`i-${k}`); el?.scrollIntoView({ block: "center", behavior: "smooth" }); el?.focus({ preventScroll: true }); }); return ok; };
  return (
    <div className="bg-[#000] text-ivory">
      <div className={`gutter flex flex-wrap items-end justify-between gap-4 pb-6 ${page ? "pt-28 lg:pt-36" : "pt-14 lg:pt-20"}`}>
        <div>{page ? <h1 lang="ar" dir="rtl" className="ar-xl !text-left">ابعت فكرتك</h1> : <h2 id="idea-h" lang="ar" dir="rtl" className="ar-xl !text-left">ابعت فكرتك</h2>}<p className="mt-5 max-w-[46ch] text-lg text-ivory/85">Like a design, upload your own pictures, and we turn it into your hoodie.</p></div>
        {liked.length > 0 && <p className="heading" role="status">{liked.length} {liked.length === 1 ? "design" : "designs"} liked</p>}
      </div>
      <Rail dark glide={45} label="Design inspiration" className="gap-3 sm:gap-5">
        {inspo.map((i) => { const on = liked.includes(i.id); return (
          <article key={i.id} className="w-[66vw] max-w-[320px]">
            <div className="relative overflow-hidden"><Img src={i.image} alt={i.alt} sizes="(max-width: 640px) 160px, 320px" className="aspect-[4/5] w-full object-cover" />
              <button type="button" aria-pressed={on} aria-label={`Like ${i.name}`} onClick={() => setLiked(flip(liked, i.id))} className={`absolute bottom-2 left-2 grid size-12 place-items-center rounded-full transition-transform active:scale-75 ${on ? "scale-110 bg-burgundy text-ivory" : "bg-ivory text-navy"}`}><Heart size={21} fill={on ? "currentColor" : "none"} /></button></div>
            <h3 className="heading mt-3 text-xl">{i.name}</h3><p className="text-ivory/80">{i.line}</p>
            <Link href={`/customize?product=capital-hoodie&color=${i.start.color}${i.start.design ? `&design=${i.start.design}` : "&view=front"}`} className="link inline-block py-2">Try it with your name</Link>
          </article>); })}
      </Rail>
      <div ref={box} className="mt-12 bg-ivory text-navy">
        <div className="gutter grid gap-x-14 gap-y-9 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <h3 className="display-lg">Tell us your idea</h3><p className="mt-2 max-w-[44ch]">A Pinterest screenshot, a sketch or a photo of a hoodie you saw. Anything helps.</p>
            <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void add(e.dataTransfer.files); }} id="i-files" tabIndex={-1} className={`mt-6 border-[3px] border-dashed p-4 transition-colors duration-200 ${over ? "border-burgundy bg-burgundy/10" : "border-navy/45"}`}>
              <input ref={input} type="file" accept="image/*" multiple className="sr-only" aria-label="Upload pictures" data-testid="idea-files" onChange={(e) => { if (e.target.files) void add(e.target.files); e.target.value = ""; }} />
              {pics.length === 0 ? <button type="button" onClick={() => input.current?.click()} className="flex min-h-52 w-full flex-col items-center justify-center gap-3 text-center"><ImagePlus size={44} strokeWidth={1.5} /><span className="heading text-2xl">{busy ? "Getting them ready" : "Upload your pictures"}</span><span>Tap, drag or paste. Up to {MAX}.</span></button> : (
                <ul className="grid grid-cols-3 gap-2 sm:gap-3">{pics.map((p, k) => <li key={p.id} className="relative aspect-square bg-silver"><img src={p.url} alt={`Picture ${k + 1}`} className="h-full w-full object-cover" /><button type="button" onClick={() => { URL.revokeObjectURL(p.url); setPics(pics.filter((x) => x.id !== p.id)); }} aria-label={`Remove picture ${k + 1}`} className="absolute right-1 top-1 grid size-10 place-items-center rounded-full bg-navy text-ivory"><X size={17} /></button></li>)}
                  {pics.length < MAX && <li><button type="button" onClick={() => input.current?.click()} className="grid aspect-square w-full place-items-center border-2 border-navy/40" aria-label="Add a picture"><Plus size={30} /></button></li>}</ul>)}
            </div>{bad("files")}
            <fieldset id="i-colors" tabIndex={-1} className="mt-8 outline-none"><legend className="heading text-xl">Which colours do you want?</legend><div className="mt-3 flex flex-wrap gap-2.5">
              {swatches.map(([n, h]) => { const on = tint.includes(n); return <button key={n} type="button" aria-pressed={on} onClick={() => setTint(flip(tint, n, 5))} className="flex w-14 flex-col items-center gap-1 text-[13px]"><span className="block size-12 rounded-full border border-navy/25 transition-transform duration-200" style={{ background: h, transform: on ? "scale(.82)" : undefined, outline: on ? "3px solid #101a30" : undefined, outlineOffset: 3 }} />{n}</button>; })}
              <label className="flex w-14 cursor-pointer flex-col items-center gap-1 text-[13px]"><span className="relative grid size-12 place-items-center overflow-hidden rounded-full border-2 border-dashed border-navy"><Plus size={20} /><input type="color" value={own} onChange={(e) => { const v = e.target.value; setTint((t) => [...t.filter((x) => x !== own), v].slice(-5)); setOwn(v); }} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Your own colour" /></span>Custom</label></div>
              {tint.filter((t) => t.startsWith("#")).map((t) => <button key={t} type="button" onClick={() => setTint(tint.filter((x) => x !== t))} className="me-2 mt-3 inline-flex min-h-10 items-center gap-2 border border-navy/30 px-3"><span className="size-5 rounded-full" style={{ background: t }} />{t}<X size={14} /></button>)}{bad("colors")}</fieldset>
          </div>
          <div>
            <label htmlFor="i-text" className="heading text-xl">What should we make?</label><textarea id="i-text" rows={4} maxLength={500} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} placeholder="Cassettes across the back, with our class name big in Arabic" className="field mt-2" aria-invalid={!!err.text} />{bad("text")}
            <fieldset id="i-mood" tabIndex={-1} className="mt-6 outline-none"><legend className="heading text-xl">Pick a style</legend><div className="mt-2 flex flex-wrap gap-2">{vibes.map((v) => <button key={v} type="button" aria-pressed={mood.includes(v)} onClick={() => setMood(flip(mood, v, 4))} className="chip min-h-11 border border-navy/30 bg-white px-4 aria-pressed:bg-navy aria-pressed:text-ivory">{v}</button>)}</div>{bad("mood")}</fieldset>
            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4">
              <div className="col-span-2"><label htmlFor="i-piece" className="heading mb-1.5 block text-[.95rem]">Which piece?</label><select id="i-piece" className="field" aria-invalid={!!err.piece} value={f.piece} onChange={(e) => setF({ ...f, piece: e.target.value })}><option value="" disabled>Choose a piece</option>{products.map((p) => <option key={p.slug}>{p.name}</option>)}<option>Not sure yet</option></select>{bad("piece")}</div>
              <div><label htmlFor="i-qty" className="heading mb-1.5 block text-[.95rem]">How many pieces?</label><input id="i-qty" inputMode="numeric" maxLength={4} placeholder="1" className="field" aria-invalid={!!err.qty} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value.replace(/\D/g, "") })} />{bad("qty")}</div>
              <div><label htmlFor="i-year" className="heading mb-1.5 block text-[.95rem]">Class of</label><select id="i-year" className="field" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })}>{years.map((y) => <option key={y}>{y}</option>)}</select></div>
            </div>
            <h4 className="heading mb-3 mt-8 text-xl">Your details</h4><DetailsForm className="sm:grid-cols-2" />
            <div className="mt-7"><SendFlow testId="idea-send" label="Send on WhatsApp" className="w-full !text-lg" ready={ready} message={(l) => ideaMessage(idea(l))} files={async () => [...pics.map((p) => p.file)]} onSent={() => track("generate_lead", { method: "idea", photos: pics.length })} /></div>
            <p className="mt-3 min-h-6" role="alert">{note ? <span className="err">{note}</span> : tried && (Object.keys(err).length > 0 || Object.keys(detailErrors(d)).length > 0) && <span className="err">Some answers are missing. Fill them in to send.</span>}</p><p className="text-sm">Opens our chat on 01013707265 with your answers written in.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
