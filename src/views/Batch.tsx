"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Img } from "@/components/Img";
import { commerce, defaultYear, years } from "@/data/config";
import { getProduct, products } from "@/data/products";
import { collections, colors, faculties, getFaculty, sizes } from "@/data/taxonomy";
import { cleanPhone } from "@/lib/details";
import { track } from "@/lib/analytics";
import { batchMessage, batchTotal, waLink, type BatchInquiry } from "@/lib/whatsapp";
import type { ColorId, Size } from "@/lib/types";

/** A typical oversized-fit spread, only used as a starting point the organiser edits. */
const spread: [Size, number][] = [["S", 0.18], ["M", 0.32], ["L", 0.28], ["XL", 0.15], ["2XL", 0.07]];
export function suggest(n: number): Partial<Record<Size, number>> {
  const out: Partial<Record<Size, number>> = {}; let left = n;
  spread.forEach(([s, r], i) => { const v = i === spread.length - 1 ? left : Math.min(left, Math.round(n * r)); out[s] = v; left -= v; });
  return out;
}
const how = [["Plan it here", "Choose the piece and fill in how many of each size."], ["Send the inquiry", "It opens in WhatsApp, already written."], ["Approve the layout", "We reply with a quote, a timeline and a crest layout."], ["Collect the names", "Once agreed, we gather everyone's names in one list."]];

export function BatchView() {
  const q = useSearchParams();
  const start = Math.min(500, Math.max(commerce.batchMinimum, Number(q.get("n")) || 40));
  const [s, setS] = useState({ contact: "", phone: "", university: "", faculty: "business", major: "", collection: "class-of-2027", product: "faculty-varsity-jacket", color: "navy-ivory" as ColorId, year: defaultYear, names: true, notes: "" });
  const [count, setCount] = useState(start);
  const [qty, setQty] = useState<Partial<Record<Size, number>>>(() => suggest(start));
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (v: Partial<typeof s>) => { setS({ ...s, ...v }); setErr((e) => { const n = { ...e }; Object.keys(v).forEach((k) => delete n[k]); return n; }); };
  const p = getProduct(s.product)!, total = batchTotal({ sizes: qty }), f = getFaculty(s.faculty)!;
  const list = products.filter((x) => x.collections.includes(s.collection as never));
  const inq: BatchInquiry = { ...s, faculty: f.name, major: f.majors.find((m) => m.slug === s.major)?.name ?? "", collection: collections.find((c) => c.slug === s.collection)!.name, product: p.name, color: colors[s.color].name, sizes: qty };
  const check = () => {
    const e: Record<string, string> = {};
    if (s.contact.trim().length < 2) e.contact = "Enter your name so we know who to reply to.";
    if (!/^(01[0125]\d{8}|(\+|00)\d{10,14})$/.test(cleanPhone(s.phone))) e.phone = "Enter a valid mobile number, like 01012345678.";
    if (s.university.trim().length < 2) e.university = "Enter your university.";
    if (total < commerce.batchMinimum) e.sizes = `Batch planning starts at ${commerce.batchMinimum} pieces. You have ${total}.`;
    setErr(e); const k = Object.keys(e)[0]; if (k) document.getElementById(`b-${k}`)?.focus(); return !k;
  };
  const In = ({ children, id, label }: { children: React.ReactNode; id: string; label: string }) => <div><label htmlFor={`b-${id}`} className="heading mb-1.5 block text-[.95rem]">{label}</label>{children}{err[id] && <p className="err mt-1" role="alert">{err[id]}</p>}</div>;
  return (
    <>
      <section className="relative flex h-[82svh] min-h-[500px] flex-col justify-end overflow-hidden bg-deep text-ivory"><Img src="campaigns/batch" priority alt="Three friends seen from behind in black, ivory and burgundy hoodies at sunset" className="absolute inset-0 hidden h-full w-full object-cover sm:block" /><Img src="campaigns/steps" alt="Five students together on the faculty steps in GRADLY pieces" className="absolute inset-0 h-full w-full object-cover object-[34%_0%] sm:hidden" /><div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/15 to-deep/40" /><div className="gutter relative pb-10"><h1 className="display-xl max-w-[9ch]">One batch, one crest</h1><a href="#plan" onClick={(e) => { e.preventDefault(); document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" }); }} className="btn btn-ivory mt-7">Plan your batch order</a></div></section>
      <section className="gutter band"><h2 className="display-md">How it works</h2><ol className="mt-7 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{how.map(([h, d], i) => <li key={h} className="border-t border-navy pt-4"><span className="font-display text-5xl font-medium leading-none">{i + 1}</span><h3 className="heading mt-4">{h}</h3><p className="mt-1 text-navy/80">{d}</p></li>)}</ol></section>
      <section id="plan" className="scroll-mt-16 bg-silver"><div className="gutter grid gap-10 py-16 lg:grid-cols-[1.35fr_1fr] lg:py-24">
        <form noValidate onSubmit={(e) => e.preventDefault()}><h2 className="display-lg">Plan your order</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {In({ id: "contact", label: "Your name", children: <input id="b-contact" autoComplete="name" className="field" aria-invalid={!!err.contact} value={s.contact} onChange={(e) => set({ contact: e.target.value })} /> })}
            {In({ id: "phone", label: "Mobile number", children: <input id="b-phone" type="tel" autoComplete="tel" placeholder="01012345678" className="field" aria-invalid={!!err.phone} value={s.phone} onChange={(e) => set({ phone: e.target.value })} /> })}
            {In({ id: "university", label: "University", children: <input id="b-university" className="field" aria-invalid={!!err.university} value={s.university} onChange={(e) => set({ university: e.target.value })} /> })}
            {In({ id: "faculty", label: "Faculty", children: <select id="b-faculty" className="field" value={s.faculty} onChange={(e) => set({ faculty: e.target.value, major: "" })}>{faculties.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select> })}
            {In({ id: "major", label: "Major", children: <select id="b-major" className="field" value={s.major} onChange={(e) => set({ major: e.target.value })}><option value="">Mixed majors</option>{f.majors.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select> })}
            {In({ id: "collection", label: "Collection", children: <select id="b-collection" className="field" value={s.collection} onChange={(e) => { const l = products.filter((x) => x.collections.includes(e.target.value as never)); const keep = l.some((x) => x.slug === s.product); set({ collection: e.target.value, ...(keep ? {} : { product: l[0].slug, color: l[0].colors[0].id }) }); }}>{collections.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select> })}
            {In({ id: "product", label: "Piece", children: <select id="b-product" className="field" value={s.product} onChange={(e) => set({ product: e.target.value, color: getProduct(e.target.value)!.colors[0].id })}>{list.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select> })}
            {In({ id: "color", label: "Colour", children: <select id="b-color" className="field" value={s.color} onChange={(e) => set({ color: e.target.value as ColorId })}>{p.colors.map((c) => <option key={c.id} value={c.id}>{colors[c.id].name}</option>)}</select> })}
            {In({ id: "year", label: "Class of", children: <select id="b-year" className="field" value={s.year} onChange={(e) => set({ year: e.target.value })}>{years.map((y) => <option key={y}>{y}</option>)}</select> })}
          </div>
          <fieldset className="mt-8"><legend className="heading text-lg">Sizes</legend>
            <div className="mt-2 flex flex-wrap items-end gap-3"><div><label htmlFor="b-count" className="mb-1 block text-sm">People in your group</label><input id="b-count" type="number" inputMode="numeric" min={commerce.batchMinimum} max={500} className="field !w-32" value={count || ""} onChange={(e) => setCount(Math.min(500, Math.max(0, Math.floor(+e.target.value) || 0)))} /></div><button type="button" onClick={() => { setQty(suggest(count)); setErr({ ...err, sizes: "" }); }} className="btn btn-line !min-h-[52px]">Suggest a size split</button></div>
            <div id="b-sizes" tabIndex={-1} className="mt-4 grid grid-cols-4 gap-2 outline-none sm:grid-cols-7">{sizes.map((z) => { const off = !p.sizes[z] || p.sizes[z] === "off"; return <div key={z}><label htmlFor={`b-q-${z}`} className="heading mb-1 block text-center text-sm">{z}</label><input id={`b-q-${z}`} type="number" inputMode="numeric" min={0} max={500} disabled={off} className="field !px-1 text-center tabular-nums disabled:opacity-40" value={off ? "" : (qty[z] ?? 0)} onChange={(e) => { setQty({ ...qty, [z]: Math.min(500, Math.max(0, Math.floor(+e.target.value) || 0)) }); setErr({ ...err, sizes: "" }); }} /></div>; })}</div>
            <p className="mt-2 text-sm">The split is a starting guess. Change any number.</p>{err.sizes && <p className="err" role="alert">{err.sizes}</p>}</fieldset>
          <label className="mt-6 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-navy" checked={s.names} onChange={(e) => set({ names: e.target.checked })} />Add each person's name</label>
          <div className="mt-4">{In({ id: "notes", label: "Notes", children: <textarea id="b-notes" rows={3} maxLength={400} className="field" value={s.notes} onChange={(e) => set({ notes: e.target.value })} /> })}</div>
        </form>
        <aside className="self-start bg-mist p-5 lg:sticky lg:top-24 lg:p-8"><Img src={(p.colors.find((c) => c.id === s.color) ?? p.colors[0]).front} alt={`${p.name} in ${colors[s.color].name}`} sizes="400px" className="mx-auto h-72 w-auto object-contain" />
          <p className="mt-4"><span className="font-display text-7xl font-medium leading-none lining-nums" data-testid="batch-total">{total}</span> <span className="heading">pieces</span></p><p className="mt-2">{p.name}, {colors[s.color].name}</p><p className="text-navy/80">{f.name}, Class of {s.year}</p><p className="mt-4 text-sm">We send the quote on WhatsApp.</p>
          <a data-testid="batch-send" href={waLink(batchMessage(inq))} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (!check()) e.preventDefault(); else track("generate_lead", { method: "batch", pieces: total }); }} className="btn btn-wa mt-5 w-full">Send inquiry on WhatsApp</a><p className="mt-2.5 text-sm">We confirm everything with you in the chat before we start.</p></aside>
      </div></section>
    </>
  );
}
