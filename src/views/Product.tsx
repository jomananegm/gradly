"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Ruler } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Panel } from "@/components/Dialog";
import { tossCaps } from "@/components/CapToss";
import { Garment } from "@/components/Garment";
import { Garment3D } from "@/components/Garment3D";
import { Img } from "@/components/Img";
import { PatchPicker } from "@/components/PatchPicker";
import { Price } from "@/components/Price";
import { ProductCard } from "@/components/ProductCard";
import { Rail } from "@/components/Rail";
import { SizePicker } from "@/components/SizePicker";
import { SizeTable } from "@/components/SizeGuide";
import { Swatches } from "@/components/Swatches";
import { FilmCard } from "@/components/Video";
import { commerce, defaultYear, years } from "@/data/config";
import { films } from "@/data/looks";
import { getColor, getProduct } from "@/data/products";
import { colors, faculties, getCategory } from "@/data/taxonomy";
import { cart, drawer } from "@/lib/cart";
import { formatPrice, isDemo, priceLines, skuFor, unitPrice } from "@/lib/pricing";
import { readMajor, saveMajor } from "@/lib/prefs";
import { track } from "@/lib/analytics";
import { cleanName, isValid, validate, type Errors } from "@/lib/validation";
import { orderMessage, waLink } from "@/lib/whatsapp";
import type { CartItem, Product, Selection } from "@/lib/types";

function Gallery({ product, sel }: { product: Product; sel: Selection }) {
  const c = getColor(product, sel.color);
  type Slide = { key: string; alt: string; thumb: string; body: React.ReactNode; contain?: boolean };
  const slides: Slide[] = useMemo(() => [
    { key: "3d", alt: "Turning in 3D", thumb: c.front, contain: true, body: <div className="relative h-full w-full bg-silver"><Garment3D product={product} sel={sel} view="spin" /></div> },
    { key: "front", alt: "Front", thumb: c.front, contain: true, body: <Garment product={product} sel={sel} view="front" /> },
    ...c.gallery.filter((g) => g.kind === "model").map((g) => ({ key: g.src, alt: g.alt, thumb: g.src, body: <ZoomImg src={g.src} alt={g.alt} /> })),
    { key: "back", alt: "Back, with your embroidery", thumb: c.back, contain: product.backKind !== "hoodie", body: <Garment product={product} sel={sel} view="back" /> },
    ...c.gallery.filter((g) => g.kind === "detail").map((g) => ({ key: g.src, alt: g.alt, thumb: g.src, body: <ZoomImg src={g.src} alt={g.alt} /> })),
  ], [product, c, sel]);
  const [i, setI] = useState(0);
  const r = useRef<HTMLDivElement>(null);
  const go = (n: number, smooth = true) => { const el = r.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); };
  useEffect(() => { setI(0); go(0, false); }, [c.id]);
  const backIndex = slides.findIndex((s) => s.key === "back");
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (i !== backIndex) go(0); }, [sel.major, sel.year]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-col lg:sticky lg:top-24 lg:grid lg:grid-cols-[76px_1fr] lg:gap-3">
      <div className="rail order-1 mt-2 gap-2 px-4 [scroll-padding-inline:1rem] lg:order-none lg:mt-0 lg:flex-col lg:px-0" role="group" aria-label="Choose a view">
        {slides.map((s, n) => <button key={s.key} type="button" onClick={() => go(n)} aria-label={`View ${n + 1}: ${s.alt}`} aria-current={n === i} className={`relative h-20 w-16 overflow-hidden bg-tile transition-shadow lg:h-[92px] lg:w-full ${n === i ? "shadow-[inset_0_0_0_2px_#101a30]" : ""}`}><Img src={s.thumb} alt="" sizes="76px" className={`h-full w-full p-[3px] ${s.contain ? "object-contain" : "object-cover"}`} />{s.key === "3d" && <span className="heading absolute inset-x-0 bottom-0 bg-navy py-0.5 text-center text-xs text-ivory">3D</span>}</button>)}
      </div>
      <div ref={r} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} tabIndex={0} role="region" aria-label={`${product.name} images`} onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(Math.min(i + 1, slides.length - 1)); } if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.max(i - 1, 0)); } }}
        className="rail relative -order-1 bg-tile lg:order-none">
        {slides.map((s) => <div key={s.key} className="relative aspect-[4/5] w-full lg:aspect-auto lg:h-[min(82vh,860px)]">{s.body}</div>)}
      </div>
    </div>
  );
}
/** Follows the pointer at 2x on desktop. Phones keep the native pinch. */
function ZoomImg({ src, alt }: { src: string; alt: string }) {
  const [o, setO] = useState<string | null>(null);
  return <div className="h-full w-full cursor-zoom-in overflow-hidden" onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const b = e.currentTarget.getBoundingClientRect(); setO(`${((e.clientX - b.left) / b.width) * 100}% ${((e.clientY - b.top) / b.height) * 100}%`); }} onPointerLeave={() => setO(null)}>
    <Img src={src} alt={alt} sizes="(min-width:1024px) 55vw, 100vw" className="h-full w-full object-cover transition-transform duration-300" style={{ transform: o ? "scale(1.9)" : undefined, transformOrigin: o ?? "50% 50%" }} /></div>;
}
function Fold({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return <details open={open} className="group border-b border-silver"><summary className="heading flex min-h-14 list-none items-center justify-between [&::-webkit-details-marker]:hidden">{title}<ChevronDown size={19} className="transition-transform group-open:rotate-180" /></summary><div className="pb-5 text-navy/85">{children}</div></details>;
}

export function ProductView({ slug }: { slug: string }) {
  const p = getProduct(slug)!;
  const q = useSearchParams();
  const fac = faculties[0];
  const [sel, setSel] = useState<Selection>({ slug, color: getColor(p, q.get("color")).id, size: null, qty: 1, faculty: fac.slug, major: null, year: defaultYear, design: p.customizable ? "crest" : null, name: "", patches: [] });
  const [err, setErr] = useState<Errors>({});
  const [guide, setGuide] = useState(false);
  const [bar, setBar] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const set = (v: Partial<Selection>) => { setSel((s) => ({ ...s, ...v })); setErr((e) => { const n = { ...e }; Object.keys(v).forEach((k) => delete n[k as keyof Errors]); return n; }); };
  useEffect(() => { const m = readMajor(); if (m && m[0] === fac.slug) setSel((s) => ({ ...s, major: fac.majors.some((x) => x.slug === m[1]) ? m[1] : s.major })); track("view_item", { item: slug }); }, [slug, fac]);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting)); if (buy.current) io.observe(buy.current); return () => io.disconnect(); }, []);
  const ready: Selection = sel.major ? sel : { ...sel, design: null };
  const total = unitPrice(sel) * sel.qty;
  const check = () => { const e = validate(ready, "product"); setErr(e); if (e.size) document.getElementById("size")?.scrollIntoView({ block: "center", behavior: "smooth" }); return isValid(e); };
  const add = () => { if (!check()) return; cart.add(ready); track("add_to_cart", { item: slug, value: total, currency: commerce.currency }); tossCaps(0.5, 1); drawer.set(true); };
  const wa = sel.size ? waLink(orderMessage([{ ...ready, key: "", color: sel.color!, size: sel.size } as CartItem])) : undefined;
  const film = films.find((f) => f.products.includes(slug));
  const related = p.pairs.map((s) => getProduct(s)!);
  const cat = getCategory(p.category)!;
  return (
    <div className="pb-24 pt-[68px] lg:pt-24">
      <div className="lg:gutter lg:grid lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div><Gallery product={p} sel={ready} /></div>
        <div className="gutter pt-6 lg:px-0 lg:pt-2">
          <nav aria-label="Breadcrumb" className="text-sm text-navy/75"><Link href="/shop" className="link inline-block py-1">Shop</Link> <span aria-hidden>/</span> <Link href={`/shop/${cat.slug}`} className="link inline-block py-1">{cat.name}</Link></nav>
          <h1 className="display-md mt-2">{p.name}</h1>
          <Price amount={p.price} className="heading mt-2 block text-xl" />
          <p className="mt-4 max-w-[54ch] text-navy/85">{p.description}</p>

          <div className="mt-6"><p className="heading">Colour: <span className="font-sans font-normal">{colors[sel.color!].name}</span></p><div className="-ms-1 mt-1"><Swatches name="Colour" options={p.colors.map((c) => c.id)} value={sel.color} onChange={(c) => set({ color: c })} /></div></div>
          <div className="mt-5"><div className="mb-2 flex items-center justify-between"><p className="heading">Size{sel.size && <>: <span className="font-sans font-normal">{sel.size}</span></>}</p><button type="button" onClick={() => setGuide(true)} className="link inline-flex min-h-11 items-center gap-1.5 text-sm"><Ruler size={16} />Size guide</button></div><SizePicker id="size" product={p} value={sel.size} onChange={(s) => set({ size: s })} error={err.size} /><p className="mt-2 text-sm text-navy/85">{p.fit}</p></div>

          <div className="mt-6 border-y border-silver py-5">
            <h2 className="heading">Make it yours</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1.5fr_1fr]">
              <div><label htmlFor="p-major" className="mb-1 block text-sm">Major for the back crest</label><select id="p-major" className="field" value={sel.major ?? ""} onChange={(e) => { const m = e.target.value || null; set({ major: m }); if (m) saveMajor(fac.slug, m); }}><option value="">No crest, keep the back plain</option>{fac.majors.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
              <div><label htmlFor="p-year" className="mb-1 block text-sm">Class of</label><select id="p-year" className="field" value={sel.year ?? ""} onChange={(e) => set({ year: e.target.value })}>{years.map((y) => <option key={y}>{y}</option>)}</select></div>
            </div>
            <div className="mt-3"><label htmlFor="p-name" className="mb-1 flex justify-between text-sm"><span>Name (optional, + {formatPrice(commerce.nameEmbroidery)})</span><span className="tabular-nums">{sel.name.length}/{commerce.nameMaxLength}</span></label><input id="p-name" dir="auto" autoComplete="off" className="field" maxLength={commerce.nameMaxLength} value={sel.name} aria-invalid={!!err.name} onChange={(e) => set({ name: cleanName(e.target.value) })} />{err.name && <p className="err mt-1" role="alert">{err.name}</p>}</div>
            <details className="group mt-3"><summary className="flex min-h-11 list-none items-center justify-between text-sm [&::-webkit-details-marker]:hidden">Patches (optional){sel.patches.length > 0 && `, ${sel.patches.length} chosen`}<ChevronDown size={18} className="transition-transform group-open:rotate-180" /></summary><div className="pt-1"><PatchPicker value={sel.patches} year={sel.year ?? defaultYear} onChange={(v) => set({ patches: v })} /></div></details>
            <Link href={`/customize?product=${slug}&color=${sel.color}${sel.major ? `&major=${sel.major}` : ""}`} className="link mt-2 inline-block py-2 text-sm">Open the full customizer</Link>
          </div>

          <div ref={buy} className="pt-5">
            {priceLines(sel).length > 1 && <ul className="mb-3 space-y-0.5 text-sm">{priceLines(sel).map((l) => <li key={l.label} className="flex justify-between"><span>{l.label}</span><span className="tabular-nums">{formatPrice(l.amount)}</span></li>)}</ul>}
            <div className="flex gap-2"><button type="button" onClick={add} className="btn btn-navy flex-1" data-testid="add">Add to order, {formatPrice(total)}</button></div>
            <a href={wa ?? "#size"} target={wa ? "_blank" : undefined} rel="noopener noreferrer" onClick={(e) => { if (!check()) e.preventDefault(); }} className="btn btn-line mt-2 w-full">Ask about this on WhatsApp</a>
            <p className="mt-3 text-sm text-navy/80">{isDemo && "Prices are demo prices. "}Nothing is confirmed or charged here. GRADLY confirms price, availability and delivery on WhatsApp.</p>
          </div>
          <div className="mt-5 border-t border-silver">
            <Fold title="Details and fit" open><ul className="list-disc space-y-1 ps-5">{p.details.map((d) => <li key={d}>{d}</li>)}</ul><p className="mt-3 text-sm">SKU {skuFor(slug, sel.color!, sel.size ?? "SIZE")}. Fabric composition and weight are added once the production sample is approved.</p>{p.backNote && <p className="mt-2 text-sm">{p.backNote}</p>}</Fold>
            <Fold title="Care"><ul className="list-disc space-y-1 ps-5">{p.care.map((d) => <li key={d}>{d}</li>)}</ul></Fold>
            <Fold title="Delivery and returns"><p>{commerce.deliveryEstimate ?? "Delivery time and cost are confirmed on WhatsApp before your order is accepted."}</p><p className="mt-2"><Link href="/shipping" className="link">Shipping</Link> and <Link href="/returns" className="link">returns</Link></p></Fold>
          </div>
        </div>
      </div>

      <section className="gutter mt-20"><h2 className="display-md">Complete the look</h2><div className={`mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 ${film ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>{related.map((r) => <ProductCard key={r.slug} product={r} />)}{film && <div className="col-span-2 sm:col-span-1"><FilmCard film={film} /></div>}</div></section>
      <section className="mt-20"><h2 className="display-md gutter">More from the first drop</h2><div className="mt-6"><Rail label="More products" className="gap-3 sm:gap-5">{["faculty-hoodie", "capital-hoodie", "finance-zip-hoodie", "business-crewneck", "faculty-varsity-jacket", "finance-sederi", "campus-sweat-set", "major-graphic-tee"].filter((s) => s !== slug && !p.pairs.includes(s)).map((s) => <div key={s} className="w-[44vw] sm:w-[30vw] lg:w-[22vw]"><ProductCard product={getProduct(s)!} /></div>)}</Rail></div></section>

      <AnimatePresence>{bar && (
        <motion.div initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "110%" }} transition={{ duration: 0.35, ease: [0.22, 0.8, 0.24, 1] }} className="fixed inset-x-0 bottom-0 z-30 border-t border-silver bg-mist pb-[env(safe-area-inset-bottom)]">
          <div className="gutter flex items-center gap-3 py-2.5"><span className="hidden h-14 w-12 bg-tile sm:block"><Img src={getColor(p, sel.color).front} alt="" sizes="48px" className="h-full w-full object-contain" /></span>
            <div className="min-w-0 flex-1"><p className="heading truncate text-[.95rem]">{p.name}</p><p className="truncate text-sm">{formatPrice(total)}{isDemo && " demo price"}{sel.size && `, size ${sel.size}`}</p></div>
            <button type="button" onClick={add} className="btn btn-navy !min-h-12 !px-5">{sel.size ? "Add to order" : "Choose size"}</button></div>
        </motion.div>)}</AnimatePresence>
      <Panel open={guide} onClose={() => setGuide(false)} title="Size guide"><SizeTable chart={p.sizeChart} /><p className="mt-5">{p.fit}</p><p className="mt-3">Measure a hoodie you already like, laid flat, and compare. <a className="link" target="_blank" rel="noopener noreferrer" href={waLink(`Hi GRADLY, can you help me choose a size for ${p.name}?`)}>Ask us on WhatsApp</a> if you are between two sizes.</p></Panel>
    </div>
  );
}
