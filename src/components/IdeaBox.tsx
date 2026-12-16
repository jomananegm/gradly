"use client";
import Link from "next/link";
import { Heart, ImagePlus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { defaultYear, years } from "@/data/config";
import { inspo, swatches, vibes } from "@/data/inspo";
import { products } from "@/data/products";
import { track } from "@/lib/analytics";
import { shrink } from "@/lib/photo";
import { ideaMessage, type Idea } from "@/lib/whatsapp";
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
  const [f, setF] = useState({ text: "", name: "", school: "", year: defaultYear, piece: "", qty: "" });
  const [note, setNote] = useState("");
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), all = useRef<Pic[]>([]); all.current = pics;
  const add = async (list: FileList | File[]) => {
    setNote(""); const room = MAX - all.current.length, files = [...list].slice(0, room); if (list.length > room) setNote(`آخرنا ${MAX} صور في المرة.`); if (!files.length) return; setBusy(true);
    for (const x of files) { try { const s = await shrink(x); setPics((p) => [...p, { id: `${Date.now()}-${Math.random()}`, file: s, url: URL.createObjectURL(s) }]); } catch (e) { setNote((e as Error).message === "type" ? "ده مش صورة. جرب JPG أو PNG." : "الصورة دي مش راضية تفتح. خد لها سكرين شوت وجرب تاني."); } }
    setBusy(false);
  };
  useEffect(() => { const paste = (e: ClipboardEvent) => { const r = box.current?.getBoundingClientRect(); const im = [...(e.clipboardData?.files ?? [])].filter((x) => x.type.startsWith("image/")); if (im.length && r && r.top < innerHeight && r.bottom > 0) { e.preventDefault(); void add(im); } }; window.addEventListener("paste", paste); return () => { window.removeEventListener("paste", paste); all.current.forEach((p) => URL.revokeObjectURL(p.url)); }; }, []);
  const idea = (links?: string[]): Idea => ({ ...f, colors: tint, vibes: mood, liked: liked.map((id) => { const i = inspo.find((x) => x.id === id)!; return `${i.code} ${i.name}`; }), photos: pics.length, links });
  const ready = () => { const ok = pics.length > 0 || liked.length > 0 || f.text.trim().length > 2 || tint.length > 0; setNote(ok ? "" : "ادينا أي حاجة نبدأ منها: صورة، لون، تصميم عجبك، أو جملة."); return ok; };
  return (
    <div className="bg-[#000] text-ivory">
      <div className={`gutter flex flex-wrap items-end justify-between gap-4 pb-6 ${page ? "pt-28 lg:pt-36" : "pt-14 lg:pt-20"}`} dir="rtl">
        <div>{page ? <h1 className="ar-xl">إيه اللي في دماغك؟</h1> : <h2 id="idea-h" className="ar-xl">إيه اللي في دماغك؟</h2>}<p className="mt-5 max-w-[46ch] text-lg text-ivory/85">دوس قلب على اللي يعجبك، وارفع أي صورة عندك، واحنا نعملهولك.</p></div>
        {liked.length > 0 && <p className="ar font-bold" role="status">{liked.length === 1 ? "عجبك تصميم" : `عجبك ${liked.length} تصميمات`}</p>}
      </div>
      <Rail dark glide={45} label="Design inspiration" className="gap-3 sm:gap-5">
        {inspo.map((i) => { const on = liked.includes(i.id); return (
          <article key={i.id} dir="rtl" className="w-[66vw] max-w-[320px]">
            <div className="relative overflow-hidden"><Img src={i.image} alt={i.alt} sizes="(max-width: 640px) 160px, 320px" className="aspect-[4/5] w-full object-cover" />
              <button type="button" aria-pressed={on} aria-label={`عاجبني ${i.name}`} onClick={() => setLiked(flip(liked, i.id))} className={`absolute bottom-2 left-2 grid size-12 place-items-center rounded-full transition-transform active:scale-75 ${on ? "scale-110 bg-burgundy text-ivory" : "bg-ivory text-navy"}`}><Heart size={21} fill={on ? "currentColor" : "none"} /></button></div>
            <h3 className="ar mt-3 text-xl font-extrabold">{i.name}</h3><p className="text-ivory/80">{i.line}</p>
            <Link href={`/customize?product=capital-hoodie&color=${i.start.color}${i.start.design ? `&design=${i.start.design}` : "&view=front"}`} className="link inline-block py-2">جربه باسمك</Link>
          </article>); })}
      </Rail>
      <div ref={box} dir="rtl" className="mt-12 bg-ivory text-navy">
        <div className="gutter grid gap-x-14 gap-y-9 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <h3 className="ar-lg">ابعتلنا فكرتك</h3><p className="mt-2 max-w-[44ch]">سكرين من بينترست، رسمة على منديل، صورة هودي شفته في الشارع. كله ينفع.</p>
            <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void add(e.dataTransfer.files); }} className={`mt-6 border-[3px] border-dashed p-4 transition-colors duration-200 ${over ? "border-burgundy bg-burgundy/10" : "border-navy/45"}`}>
              <input ref={input} type="file" accept="image/*" multiple className="sr-only" aria-label="ارفع صور" data-testid="idea-files" onChange={(e) => { if (e.target.files) void add(e.target.files); e.target.value = ""; }} />
              {pics.length === 0 ? <button type="button" onClick={() => input.current?.click()} className="flex min-h-52 w-full flex-col items-center justify-center gap-3 text-center"><ImagePlus size={44} strokeWidth={1.5} /><span className="ar text-2xl font-extrabold">{busy ? "بنجهز الصور" : "ارفع صورك هنا"}</span><span>دوس، أو اسحبها، أو اعمل Paste. لحد {MAX} صور.</span></button> : (
                <ul className="grid grid-cols-3 gap-2 sm:gap-3">{pics.map((p, k) => <li key={p.id} className="relative aspect-square bg-silver"><img src={p.url} alt={`صورة ${k + 1}`} className="h-full w-full object-cover" /><button type="button" onClick={() => { URL.revokeObjectURL(p.url); setPics(pics.filter((x) => x.id !== p.id)); }} aria-label={`شيل صورة ${k + 1}`} className="absolute right-1 top-1 grid size-10 place-items-center rounded-full bg-navy text-ivory"><X size={17} /></button></li>)}
                  {pics.length < MAX && <li><button type="button" onClick={() => input.current?.click()} className="grid aspect-square w-full place-items-center border-2 border-navy/40" aria-label="زود صورة"><Plus size={30} /></button></li>}</ul>)}
            </div>
            <fieldset className="mt-8"><legend className="ar text-xl font-extrabold">الألوان اللي عايزها</legend><div className="mt-3 flex flex-wrap gap-2.5">
              {swatches.map(([n, h]) => { const on = tint.includes(n); return <button key={n} type="button" aria-pressed={on} onClick={() => setTint(flip(tint, n, 5))} className="flex w-14 flex-col items-center gap-1 text-[13px]"><span className="block size-12 rounded-full border border-navy/25 transition-transform duration-200" style={{ background: h, transform: on ? "scale(.82)" : undefined, outline: on ? "3px solid #101a30" : undefined, outlineOffset: 3 }} />{n}</button>; })}
              <label className="flex w-14 cursor-pointer flex-col items-center gap-1 text-[13px]"><span className="relative grid size-12 place-items-center overflow-hidden rounded-full border-2 border-dashed border-navy"><Plus size={20} /><input type="color" value={own} onChange={(e) => { const v = e.target.value; setTint((t) => [...t.filter((x) => x !== own), v].slice(-5)); setOwn(v); }} className="absolute inset-0 cursor-pointer opacity-0" aria-label="لون من عندك" /></span>لونك</label></div>
              {tint.filter((t) => t.startsWith("#")).map((t) => <button key={t} type="button" onClick={() => setTint(tint.filter((x) => x !== t))} className="me-2 mt-3 inline-flex min-h-10 items-center gap-2 border border-navy/30 px-3" dir="ltr"><span className="size-5 rounded-full" style={{ background: t }} />{t}<X size={14} /></button>)}</fieldset>
          </div>
          <div>
            <label htmlFor="i-text" className="ar text-xl font-extrabold">احكيلنا</label><textarea id="i-text" rows={4} maxLength={500} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} placeholder="مثلاً: عايز ضهر الهودي كله كاسيتات، واسم الدفعة بالعربي كبير" className="field mt-2" />
            <fieldset className="mt-6"><legend className="ar text-xl font-extrabold">المود</legend><div className="mt-2 flex flex-wrap gap-2">{vibes.map((v) => <button key={v} type="button" aria-pressed={mood.includes(v)} onClick={() => setMood(flip(mood, v, 4))} className="chip min-h-11 border border-navy/30 bg-white px-4 aria-pressed:bg-navy aria-pressed:text-ivory">{v}</button>)}</div></fieldset>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div><label htmlFor="i-name" className="mb-1 block font-semibold">اسمك</label><input id="i-name" autoComplete="given-name" maxLength={40} className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
              <div><label htmlFor="i-school" className="mb-1 block font-semibold">مدرستك أو كليتك</label><input id="i-school" maxLength={60} className="field" value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} /></div>
              <div><label htmlFor="i-piece" className="mb-1 block font-semibold">القطعة</label><select id="i-piece" className="field" value={f.piece} onChange={(e) => setF({ ...f, piece: e.target.value })}><option value="">لسه بفكر</option>{products.map((p) => <option key={p.slug}>{p.name}</option>)}</select></div>
              <div><label htmlFor="i-year" className="mb-1 block font-semibold">دفعة</label><select id="i-year" className="field" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })}>{years.map((y) => <option key={y}>{y}</option>)}</select></div>
              <div className="col-span-2"><label htmlFor="i-qty" className="mb-1 block font-semibold">لكام واحد تقريباً؟</label><input id="i-qty" inputMode="numeric" maxLength={4} className="field" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value.replace(/\D/g, "") })} /></div>
            </div>
            <div className="mt-7"><SendFlow testId="idea-send" label="ابعت الفكرة على الواتساب" className="w-full !text-lg" ready={ready} message={(l) => ideaMessage(idea(l))} files={async () => [...pics.map((p) => p.file)]} onSent={() => track("generate_lead", { method: "idea", photos: pics.length })} /></div>
            <p className="mt-3 min-h-6" role="alert">{note && <span className="err">{note}</span>}</p><p className="text-sm">الشات بيفتح على 01013707265 والكلام مكتوب. صورك بتفضل على جهازك لحد ما تبعتها.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
