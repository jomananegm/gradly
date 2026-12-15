"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Panel } from "@/components/Dialog";
import { Img } from "@/components/Img";
import { ProductCard } from "@/components/ProductCard";
import { previewItems, products } from "@/data/products";
import { categories, colors, faculties, getCategory, sizes } from "@/data/taxonomy";
import { waLink } from "@/lib/whatsapp";
import type { CategorySlug, ColorId, Size } from "@/lib/types";

type Sort = "featured" | "low" | "high";
const base: Record<string, ColorId[]> = { Navy: ["navy", "navy-ivory"], Burgundy: ["burgundy", "burgundy-ivory"], Ivory: ["ivory"], Charcoal: ["charcoal"], Black: ["black"] };
const toggle = <T,>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

export function PreviewGrid({ category }: { category?: CategorySlug }) {
  const list = previewItems.filter((i) => !category || i.category === category);
  if (!list.length) return null;
  return (
    <section className="mt-16"><h2 className="display-md">In development</h2><p className="mt-2 max-w-[56ch] text-navy/80">Concepts with no price or date yet. If enough people ask for one, it gets made.</p>
      <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">{list.map((i) => (
        <li key={i.slug}><div className="relative aspect-[4/5] overflow-hidden bg-tile"><Img src={i.image} alt={`${i.name}, concept image`} sizes="(min-width:1024px) 25vw, 50vw" className={`absolute inset-0 h-full w-full ${i.fit === "contain" ? "object-contain p-[7%]" : "object-cover"}`} /></div>
          <h3 className="heading mt-3">{i.name}</h3><p className="text-sm text-navy/75">{i.note}</p><a className="link inline-block py-2 text-sm" href={waLink(`Hi GRADLY, I would like to see the ${i.name} made. Please let me know if it opens for orders.`)} target="_blank" rel="noopener noreferrer">Ask for this piece</a></li>))}</ul></section>
  );
}

export function ShopView({ category }: { category?: CategorySlug }) {
  const q = useSearchParams();
  const cat = getCategory(category);
  const [type, setType] = useState<string[]>([]);
  const [color, setColor] = useState<string[]>([]);
  const [size, setSize] = useState<Size[]>([]);
  const [major, setMajor] = useState<string>(q.get("major") ?? "");
  const [sort, setSort] = useState<Sort>("featured");
  const [open, setOpen] = useState(false);
  const pool = useMemo(() => products.filter((p) => !category || p.category === category), [category]);
  const list = useMemo(() => pool.filter((p) =>
    (!type.length || type.includes(p.type)) &&
    (!color.length || color.some((k) => p.colors.some((c) => base[k].includes(c.id)))) &&
    (!size.length || size.some((s) => p.sizes[s] && p.sizes[s] !== "off")) &&
    (!major || !p.majors.length || p.majors.includes(major)))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : a.order - b.order)), [pool, type, color, size, major, sort]);
  const types = [...new Set(pool.map((p) => p.type))];
  const colorKeys = Object.keys(base).filter((k) => pool.some((p) => p.colors.some((c) => base[k].includes(c.id))));
  const chips: [string, () => void][] = [
    ...type.map((t) => [t, () => setType(toggle(type, t))] as [string, () => void]), ...color.map((t) => [t, () => setColor(toggle(color, t))] as [string, () => void]),
    ...size.map((t) => [`Size ${t}`, () => setSize(toggle(size, t))] as [string, () => void]), ...(major ? [[faculties[0].majors.find((m) => m.slug === major)?.name ?? major, () => setMajor("")] as [string, () => void]] : [])];
  const clear = () => { setType([]); setColor([]); setSize([]); setMajor(""); };

  const filters = (
    <div className="space-y-8">
      <fieldset><legend className="heading mb-3">Size</legend><div className="flex flex-wrap gap-2">{sizes.map((s) => <button key={s} type="button" aria-pressed={size.includes(s)} onClick={() => setSize(toggle(size, s))} className="heading min-h-11 min-w-12 border border-[#8d95a3] px-2 text-sm transition-colors hover:border-navy aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-ivory">{s}</button>)}</div></fieldset>
      {types.length > 1 && <fieldset><legend className="heading mb-2">Type</legend>{types.map((t) => <label key={t} className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-navy" checked={type.includes(t)} onChange={() => setType(toggle(type, t))} />{t}</label>)}</fieldset>}
      <fieldset><legend className="heading mb-2">Colour</legend>{colorKeys.map((k) => <label key={k} className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-navy" checked={color.includes(k)} onChange={() => setColor(toggle(color, k))} /><span className="size-5 rounded-full ring-1 ring-navy/25" style={{ background: colors[base[k][0]].hex }} />{k}</label>)}</fieldset>
      <div><label htmlFor="f-major" className="heading mb-2 block">Major</label><select id="f-major" className="field" value={major} onChange={(e) => setMajor(e.target.value)}><option value="">All Business majors</option>{faculties[0].majors.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
    </div>
  );
  return (
    <div className="gutter pb-24 pt-28 lg:pt-36">
      <h1 className="display-lg">{cat?.name ?? "Shop all"}</h1>
      <p className="mt-3 max-w-[52ch] text-navy/80">{cat?.line ?? "The Business Faculty pilot. Eight pieces, ready for your crest, your major and your name."}</p>
      <nav aria-label="Categories" className="rail -mx-4 mt-7 gap-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ slug: "", name: "All" }, ...categories].map((c) => { const on = (category ?? "") === c.slug; return <Link key={c.slug} href={`/shop${c.slug && "/" + c.slug}`} aria-current={on ? "page" : undefined} className={`heading inline-flex min-h-11 items-center whitespace-nowrap border px-4 text-sm transition-colors ${on ? "border-navy bg-navy text-ivory" : "border-silver hover:border-navy"}`}>{c.name}</Link>; })}
      </nav>
      {pool.length > 0 && (
        <div className="mt-8 grid gap-10 lg:grid-cols-[230px_1fr]">
          <aside className="hidden lg:block" aria-label="Filters"><div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-4 pe-2">{filters}</div></aside>
          <div>
            <div className="flex items-center justify-between gap-3 border-y border-silver py-2.5">
              <button type="button" onClick={() => setOpen(true)} className="heading inline-flex min-h-11 items-center gap-2 lg:hidden"><SlidersHorizontal size={18} />Filter{chips.length > 0 && ` (${chips.length})`}</button>
              <p className="hidden sm:block" role="status">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
              <label className="flex items-center gap-2"><span className="text-sm">Sort</span><select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 bg-transparent font-medium"><option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label>
            </div>
            {chips.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2">{chips.map(([t, f]) => <button key={t} type="button" onClick={f} aria-label={`Remove filter ${t}`} className="inline-flex min-h-10 items-center gap-1.5 bg-navy px-3 text-sm text-ivory">{t}<X size={14} /></button>)}<button type="button" onClick={clear} className="link min-h-10 px-2 text-sm">Clear all</button></div>}
            {list.length ? (
              <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 xl:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>{list.map((p, i) => <motion.div key={p.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}><ProductCard product={p} priority={i < 4} sizes="(min-width:1280px) 27vw, (min-width:1024px) 36vw, 50vw" /></motion.div>)}</AnimatePresence>
              </div>
            ) : <div className="py-16"><p className="display-md">No pieces match all of that.</p><button type="button" onClick={clear} className="btn btn-navy mt-5">Clear filters</button></div>}
          </div>
        </div>
      )}
      {category && <PreviewGrid category={category} />}
      <Panel open={open} onClose={() => setOpen(false)} side="left" title="Filter" footer={<button type="button" onClick={() => setOpen(false)} className="btn btn-navy w-full">Show {list.length} {list.length === 1 ? "piece" : "pieces"}</button>}>{filters}</Panel>
    </div>
  );
}
