"use client";
import { Dices } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { tossCaps } from "@/components/CapToss";
import { Garment } from "@/components/Garment";
import { Garment3D } from "@/components/Garment3D";
import { Img } from "@/components/Img";
import { PatchPicker } from "@/components/PatchPicker";
import { SizePicker } from "@/components/SizePicker";
import { Crest, MarkIcon } from "@/components/Stitch";
import { Swatches } from "@/components/Swatches";
import { Qty } from "@/components/Cart";
import { commerce, defaultYear, years } from "@/data/config";
import { getColor, getProduct, products } from "@/data/products";
import { colors, designs, faculties, getFaculty, getMajor } from "@/data/taxonomy";
import { cart, drawer } from "@/lib/cart";
import { formatPrice, isDemo, priceLines, unitPrice } from "@/lib/pricing";
import { readMajor, saveMajor } from "@/lib/prefs";
import { track } from "@/lib/analytics";
import { cleanName, isValid, validate, type Errors } from "@/lib/validation";
import type { Selection } from "@/lib/types";

const order = ["product", "faculty", "major", "design", "color", "size", "year", "name", "patches", "qty"] as const;
function Step({ id, title, error, children }: { id: string; title: string; error?: string; children: React.ReactNode }) {
  return <section id={`c-${id}`} tabIndex={-1} className="scroll-mt-[46vh] border-b border-silver py-6 outline-none first:pt-0 lg:scroll-mt-28"><h2 className="heading mb-3 text-lg">{title}</h2>{children}{error && <p className="err mt-2" role="alert">{error}</p>}</section>;
}
export function CustomizeView() {
  const q = useSearchParams();
  const start = getProduct(q.get("product")) ?? getProduct("capital-hoodie")!;
  const [sel, setSel] = useState<Selection>(() => ({
    slug: start.slug, color: getColor(start, q.get("color")).id, size: null, qty: 1,
    faculty: getFaculty(q.get("faculty"))?.slug ?? "business", major: getMajor(q.get("faculty") ?? "business", q.get("major"))?.slug ?? null,
    year: defaultYear, design: "crest", name: cleanName(q.get("name") ?? ""), patches: [],
  }));
  const [view, setView] = useState<"front" | "back" | "model">(q.get("name") ? "front" : "back");
  const [err, setErr] = useState<Errors>({});
  const p = getProduct(sel.slug)!;
  const f = getFaculty(sel.faculty);
  const m = getMajor(sel.faculty, sel.major);
  const set = (v: Partial<Selection>, show?: "front" | "back") => { setSel((s) => ({ ...s, ...v })); if (show) setView((v) => (v === "model" && show === "back" ? v : show)); setErr((e) => { const n = { ...e }; Object.keys(v).forEach((k) => delete n[(k === "slug" ? "product" : k) as keyof Errors]); return n; }); };
  useEffect(() => { if (q.get("major")) return; const r = readMajor(); if (r && getMajor(r[0], r[1])) setSel((s) => (s.major ? s : { ...s, faculty: r[0], major: r[1] })); }, [q]);
  useEffect(() => { if (view === "model" && p.backKind !== "hoodie") setView("back"); }, [view, p]);
  const total = unitPrice(sel) * sel.qty;
  const add = () => {
    const e = validate(sel, "customize"); setErr(e);
    if (!isValid(e)) { const k = order.find((x) => e[x]); const el = document.getElementById(`c-${k}`); el?.scrollIntoView({ block: "start", behavior: "smooth" }); el?.focus({ preventScroll: true }); return; }
    cart.add(sel); track("add_to_cart", { item: sel.slug, customized: true, value: total, currency: commerce.currency }); tossCaps(0.5, 1); drawer.set(true);
  };
  const surprise = () => {
    const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
    const x = any(products.filter((k) => k.slug !== sel.slug)), fac = faculties[0];
    set({ slug: x.slug, color: any(x.colors).id, faculty: fac.slug, major: any(fac.majors).slug, design: any(designs).id, size: sel.size && x.sizes[sel.size] !== "off" ? sel.size : null }, "back");
  };
  const choice = (on: boolean) => `chip border text-start ${on ? "border-navy bg-white shadow-[inset_0_0_0_1px_#101a30]" : "border-silver hover:border-navy"}`;
  return (
    <div className="pt-[68px] lg:grid lg:grid-cols-[1.25fr_1fr] lg:pt-20">
      <div className="sticky top-0 z-20 h-[44svh] bg-tile lg:top-0 lg:h-[100vh] lg:pt-0">
        {view === "model" ? <Garment product={p} sel={sel} view="back" /> : <Garment3D touch product={p} sel={sel} view={view} toggle="right-3 bottom-3 lg:bottom-8 lg:right-8" />}
        {view !== "front" && !m && <p className="absolute inset-x-4 bottom-20 mx-auto max-w-xs bg-navy px-4 py-3 text-center text-sm text-ivory">Choose your major to see the crest stitched here.</p>}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 bg-mist p-1 shadow-md lg:bottom-8" role="group" aria-label="Preview side">{([...(["back", "front"] as const), ...(p.backKind === "hoodie" ? (["model"] as const) : [])]).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="heading min-h-11 whitespace-nowrap px-3.5 text-sm transition-colors aria-pressed:bg-navy aria-pressed:text-ivory sm:px-6">{v === "model" ? "On body" : v === "back" ? "Back" : "Front"}</button>)}</div>
      </div>
      <div className="gutter pb-40 pt-7 lg:px-12 lg:pb-32 lg:pt-12">
        <h1 className="display-lg">Customize your Gradly</h1>
        <p className="mt-3 max-w-[50ch] text-navy/80">Build it piece by piece, or let fate dress you. You approve a final layout before anything is made.</p>
        <button type="button" onClick={surprise} className="btn btn-burgundy mb-8 mt-5"><Dices size={20} />Surprise me</button>
        <Step id="product" title="Piece" error={err.product}>
          <div className="grid grid-cols-4 gap-2">{products.filter((x) => x.customizable).map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === sel.slug} onClick={() => set({ slug: x.slug, color: x.colors.some((c) => c.id === sel.color) ? sel.color : x.colors[0].id, size: sel.size && x.sizes[sel.size] !== "off" ? sel.size : null })} className={`${choice(x.slug === sel.slug)} p-1.5`}><Img src={x.colors[0].front} alt="" sizes="120px" className="aspect-[4/5] w-full object-contain" /><span className="mt-1 block text-center text-[13px] leading-tight">{x.name.replace(/^The |^Faculty (?=Varsity)/, "")}</span></button>)}</div>
        </Step>
        <Step id="faculty" title="Faculty" error={err.faculty}>
          <label className="sr-only" htmlFor="c-fac">Faculty</label>
          <select id="c-fac" className="field" value={sel.faculty ?? ""} onChange={(e) => { const n = getFaculty(e.target.value)!; set({ faculty: n.slug, major: n.majors.length === 1 ? n.majors[0].slug : null }, "back"); }}>{faculties.map((x) => <option key={x.slug} value={x.slug}>{x.name}{x.status === "next" ? " (opens after Business)" : ""}</option>)}</select>
          {f?.status === "next" && <p className="mt-2 text-sm">{f.name} is not open yet. You can still design it and send it as an early request.</p>}
        </Step>
        <Step id="major" title="Major" error={err.major}>
          <div className="grid grid-cols-2 gap-2">{f?.majors.map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === sel.major} onClick={() => { set({ major: x.slug }, "back"); saveMajor(f.slug, x.slug); }} className={`${choice(x.slug === sel.major)} flex min-h-14 items-center gap-3 px-3 py-2`}><MarkIcon mark={x.mark} className="size-8 shrink-0" /><span className="text-[.95rem] leading-tight">{x.name}</span></button>)}</div>
        </Step>
        <Step id="design" title="Back design" error={err.design}>
          <div className="grid grid-cols-3 gap-2">{designs.map((d) => <button key={d.id} type="button" aria-pressed={sel.design === d.id} onClick={() => set({ design: d.id }, "back")} className={choice(sel.design === d.id)}><span className="block bg-navy p-3"><Crest animate={false} design={d.id} faculty={f?.name ?? "Business"} major={m?.name ?? "Finance"} mark={m?.mark ?? f?.mark ?? "finance"} year={sel.year ?? defaultYear} className="w-full" title={d.name} /></span><span className="block p-2.5"><span className="heading block text-sm">{d.name}</span><span className="mt-0.5 hidden text-[13px] leading-snug text-navy/75 sm:block">{d.line}</span></span></button>)}</div>
        </Step>
        <Step id="color" title={`Colour: ${colors[sel.color!].name}`} error={err.color}><div className="-ms-1"><Swatches name="Colour" size={38} options={p.colors.map((c) => c.id)} value={sel.color} onChange={(c) => set({ color: c })} /></div></Step>
        <Step id="size" title="Size"><SizePicker id="c-size-g" product={p} value={sel.size} onChange={(s) => set({ size: s })} error={err.size} /><Link href="/size-guide" className="link mt-1 inline-block py-2 text-sm">Open the size guide</Link></Step>
        <Step id="year" title="Graduation year" error={err.year}><div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Graduation year">{years.map((y) => <button key={y} type="button" role="radio" aria-checked={sel.year === y} onClick={() => set({ year: y }, "back")} className={`chip heading min-h-12 border px-4 ${sel.year === y ? "border-navy bg-navy text-ivory" : "border-[#8d95a3] hover:border-navy"}`}>{y}</button>)}</div></Step>
        <Step id="name" title="Name (optional)" error={err.name}><label htmlFor="c-nm" className="mb-1 flex justify-between text-sm"><span>English or Arabic, + {formatPrice(commerce.nameEmbroidery)}</span><span className="tabular-nums">{sel.name.length}/{commerce.nameMaxLength}</span></label><input id="c-nm" dir="auto" autoComplete="off" className="field" maxLength={commerce.nameMaxLength} value={sel.name} aria-invalid={!!err.name} onFocus={() => setView("front")} onChange={(e) => set({ name: cleanName(e.target.value) }, "front")} /></Step>
        <Step id="patches" title="Patches (optional)"><PatchPicker value={sel.patches} year={sel.year ?? defaultYear} error={err.patches} onChange={(v) => set({ patches: v }, "front")} /></Step>
        <Step id="qty" title="Quantity" error={err.qty}><div className="flex flex-wrap items-center gap-4"><Qty value={sel.qty} label="Quantity" onChange={(n) => set({ qty: n })} /><Link href="/batch" className="link py-2 text-sm">Ordering for a group?</Link></div></Step>
        <div className="pt-6" aria-live="polite"><h2 className="heading text-lg">Price</h2><ul className="mt-2 space-y-1">{priceLines(sel).map((l) => <li key={l.label} className="flex justify-between"><span>{l.label}</span><span className="tabular-nums">{formatPrice(l.amount)}</span></li>)}{sel.qty > 1 && <li className="flex justify-between"><span>Quantity</span><span>x {sel.qty}</span></li>}</ul></div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-silver bg-mist pb-[env(safe-area-inset-bottom)] lg:left-auto lg:w-[44.45%]"><div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-12"><p><span className="heading block text-xl tabular-nums" data-testid="custom-total">{formatPrice(total)}</span><span className="text-sm">{isDemo ? "Demo price" : "Total"}</span></p><button type="button" onClick={add} data-testid="custom-add" className="btn btn-navy">Add to order</button></div></div>
    </div>
  );
}
