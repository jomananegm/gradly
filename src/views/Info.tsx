"use client";
import Link from "next/link";
import { useState } from "react";
import { Copy, Check, ChevronDown } from "lucide-react";
import { Img } from "@/components/Img";
import { SizeTable } from "@/components/SizeGuide";
import { Uncover } from "@/components/Reveal";
import { charts, faq, policies, type ChartId } from "@/data/content";
import { site } from "@/data/config";
import { waLink } from "@/lib/whatsapp";

const Page = ({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) => <div className="gutter pb-24 pt-28 lg:pt-36"><h1 className="display-lg max-w-[16ch]">{title}</h1>{intro && <p className="mt-4 max-w-[56ch] text-lg text-navy/85">{intro}</p>}<div className="mt-10">{children}</div></div>;

export function AboutView() {
  return (
    <>
      <section className="relative flex h-[86svh] min-h-[500px] flex-col justify-end overflow-hidden bg-deep text-ivory"><Img src="campaigns/pair" priority alt="Two students in front of the faculty, one in a varsity jacket and one in a burgundy hoodie" className="absolute inset-0 h-full w-full object-cover object-[50%_15%]" /><div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/10 to-deep/40" /><div className="gutter relative pb-10"><h1 className="display-xl"><span className="block">Wear your major.</span> <span className="block">Own your moment.</span></h1></div></section>
      <section className="gutter band grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20"><div><p className="display-md max-w-[20ch]">You spend years becoming something. It should show.</p><div className="mt-6 max-w-[54ch] space-y-4 text-navy/85"><p>Most graduation clothing is ordered in a hurry, worn once for a photo and forgotten in a drawer. GRADLY starts from the opposite idea: a piece you would choose anyway, that happens to carry your faculty, your major and your name.</p><p>We borrow from two places. From the academy, its crests, laurels and columns. From streetwear, its cuts, weight and attitude. The embroidery is where they meet.</p></div></div><Uncover className="aspect-[4/3] overflow-hidden"><Img src="details/emblem" alt="GRADLY emblem embroidered on navy fleece" sizes="(min-width:1024px) 50vw, 100vw" className="h-full w-full object-cover" /></Uncover></section>
      <section className="bg-burgundy text-ivory lg:grid lg:grid-cols-2"><Uncover className="aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[36rem]"><Img src="campaigns/plaque" alt="GRADLY name and emblem in gold thread on navy" sizes="(min-width:1024px) 50vw, 100vw" className="h-full w-full object-cover" /></Uncover><div className="gutter flex flex-col justify-center py-14"><h2 className="display-lg">What the emblem says</h2><dl className="mt-7 space-y-5 text-lg">{[["The cap", "The moment you are working toward."], ["The G", "Cut like a varsity letter, because you earned it."], ["The orbit", "Everything that keeps moving after campus."]].map(([a, b]) => <div key={a}><dt className="heading">{a}</dt><dd className="text-ivory/90">{b}</dd></div>)}</dl></div></section>
      <section className="gutter band"><h2 className="display-lg max-w-[16ch]">Business first, then every faculty</h2><p className="mt-5 max-w-[56ch] text-navy/85">We are starting with the Business Faculty and the Class of 2027, on purpose. One faculty done properly teaches us how to do the next. You decide which that is.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/faculty" className="btn btn-navy">See the faculties</Link><Link href="/batch" className="btn btn-line">Order for your batch</Link></div></section>
    </>
  );
}
export function SizeGuideView() {
  const [c, setC] = useState<ChartId>("tops");
  return (
    <Page title="Size guide" intro="Lay a piece you already like flat, measure it, and compare."><div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]"><div><div role="tablist" aria-label="Garment" className="mb-6 flex flex-wrap gap-2">{(Object.keys(charts) as ChartId[]).map((k) => <button key={k} role="tab" type="button" aria-selected={c === k} onClick={() => setC(k)} className="heading min-h-11 border border-silver px-4 text-sm transition-colors hover:border-navy aria-selected:border-navy aria-selected:bg-navy aria-selected:text-ivory">{charts[k].name}</button>)}</div><div role="tabpanel"><SizeTable chart={c} /></div></div>
      <div className="prose-g"><h2 className="!mt-0">How to measure</h2><p><strong>Chest width.</strong> Straight across, from armpit to armpit.</p><p><strong>Length.</strong> From the highest point of the shoulder, beside the neck, down to the hem.</p><p><strong>Sleeve.</strong> From the shoulder seam to the end of the cuff. On oversized pieces the seam sits lower on the arm.</p><h2>Between two sizes</h2><p>Go up for the oversized look, down for a regular fit. For the sederi, go up.</p><a href={waLink("Hi GRADLY, I need help choosing a size.\nPiece: \nMy height: \nMy usual size: ")} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-6">Ask about sizing on WhatsApp</a></div></div></Page>
  );
}
export function FaqView() {
  return <Page title="Questions"><div className="grid gap-12 lg:max-w-5xl">{faq.map((g) => <section key={g.group} className="lg:grid lg:grid-cols-[1fr_2.2fr] lg:gap-10"><h2 className="display-md mb-2">{g.group}</h2><div className="border-t border-navy">{g.items.map((i) => <details key={i.q} className="group border-b border-silver"><summary className="heading flex min-h-16 list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">{i.q}<ChevronDown size={20} className="shrink-0 transition-transform group-open:rotate-180" /></summary><p className="max-w-[62ch] pb-5 text-navy/85">{i.a}</p></details>)}</div></section>)}</div></Page>;
}
export function ContactView() {
  const [ok, setOk] = useState(false);
  const topics: [string, string, string][] = [["An order or a size", "Ask about a piece, a size or a request you already sent.", "Hi GRADLY, I have a question about "], ["A batch order", "Send your faculty, group size and class year.", "Hi GRADLY, I want to talk about a batch order.\nFaculty: \nNumber of people: \nClass of: "], ["Your faculty", "Ask for an edition that is not open yet.", "Hi GRADLY, I want an edition for my faculty.\nFaculty: \nUniversity: "]];
  return (
    <Page title="Talk to us" intro="WhatsApp is the fastest way to reach GRADLY. Choose a topic and the message starts itself."><div className="grid gap-3 lg:grid-cols-3">{topics.map(([t, d, m]) => <a key={t} href={waLink(m)} target="_blank" rel="noopener noreferrer" className="group flex min-h-56 flex-col justify-between bg-navy p-6 text-ivory transition-colors duration-500 hover:bg-burgundy"><span className="display-md">{t}</span><span className="mt-6"><span className="block text-ivory/85">{d}</span><span className="link mt-3 inline-block py-1">Open WhatsApp</span></span></a>)}</div>
      <dl className="mt-12 grid gap-8 sm:grid-cols-2 lg:max-w-3xl"><div><dt className="heading">WhatsApp number</dt><dd className="mt-1 flex items-center gap-3"><span className="font-display text-3xl font-medium lining-nums">{site.whatsapp.display}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(site.whatsapp.display); setOk(true); setTimeout(() => setOk(false), 1800); } catch { /* number is visible to copy by hand */ } }} className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm">{ok ? <><Check size={16} />Copied</> : <><Copy size={16} />Copy</>}</button></dd></div><div><dt className="heading">Instagram</dt><dd className="mt-1"><a className="link font-display text-3xl font-medium" href={site.instagram.url} target="_blank" rel="noopener noreferrer">{site.instagram.handle}</a></dd></div><div><dt className="heading">TikTok</dt><dd className="mt-1"><a className="link font-display text-3xl font-medium" href={site.tiktok.url} target="_blank" rel="noopener noreferrer">{site.tiktok.handle}</a></dd></div></dl></Page>
  );
}
export function PolicyView({ id }: { id: keyof typeof policies }) {
  const p = policies[id];
  return <Page title={p.title} intro={p.intro}>{p.draft && <p className="mb-2 inline-block border border-navy px-4 py-2.5">Draft policy. GRADLY reviews and finalises this text before launch.</p>}<div className="prose-g">{p.sections.map((s) => <section key={s.h}><h2>{s.h}</h2>{s.p.map((t) => <p key={t}>{t}</p>)}</section>)}</div><p className="mt-10"><a className="link" href={waLink(`Hi GRADLY, I have a question about ${p.title.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">Ask a question on WhatsApp</a></p></Page>;
}
export function NotFoundView() {
  return <Page title="This page skipped class"><p className="max-w-[50ch]">The link may be old or mistyped. The collection is still where you left it.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-navy">Shop all pieces</Link><Link href="/" className="btn btn-line">Go to the home page</Link></div></Page>;
}
