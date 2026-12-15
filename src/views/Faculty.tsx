"use client";
import Link from "next/link";
import { FacultyList } from "@/components/FacultyList";
import { Garment } from "@/components/Garment";
import { Img } from "@/components/Img";
import { ProductCard } from "@/components/ProductCard";
import { Crest, MarkIcon } from "@/components/Stitch";
import { defaultYear } from "@/data/config";
import { getProduct, products } from "@/data/products";
import { faculties, getFaculty, getMajor } from "@/data/taxonomy";
import { waLink } from "@/lib/whatsapp";

export function FacultiesView() {
  return <div className="pb-24 pt-28 lg:pt-36"><div className="gutter mb-9"><h1 className="display-lg">Faculties</h1><p className="mt-3 max-w-[52ch] text-navy/80">Business opens first. The order after that depends on who asks.</p></div><FacultyList /></div>;
}
export function FacultyView({ slug }: { slug: string }) {
  const f = getFaculty(slug)!;
  if (f.status === "next") return (
    <div className="lg:grid lg:min-h-[100svh] lg:grid-cols-2">
      <div className="grid place-items-center bg-navy px-10 pb-12 pt-28 lg:pt-24"><Crest design="crest" faculty={f.name} major={f.majors[0].name} mark={f.mark} year={defaultYear} className="w-full max-w-[26rem]" /></div>
      <div className="gutter flex flex-col justify-center py-14"><h1 className="display-lg">{f.name}</h1><p className="mt-3 font-display text-2xl">{f.line}</p><p className="mt-5 max-w-[46ch] text-navy/80">This edition is not open yet. The crest here is a concept. Tell us you want it and which major you are in, and it counts toward what opens next.</p>
        <div className="mt-7 flex flex-wrap gap-3"><a className="btn btn-navy" target="_blank" rel="noopener noreferrer" href={waLink(`Hi GRADLY, I study ${f.name} and I want a GRADLY edition for my faculty.\nMajor: \nUniversity: \nGraduation year: `)}>Ask for {f.name}</a><Link href={`/customize?faculty=${f.slug}`} className="btn btn-line">Try the crest on a hoodie</Link></div><Link href="/faculty" className="link mt-6 inline-block py-2">All faculties</Link></div>
    </div>
  );
  return (
    <>
      <section className="relative flex h-[78svh] min-h-[480px] flex-col justify-end overflow-hidden bg-deep text-ivory"><Img src="campaigns/wide" priority alt="Students in GRADLY pieces on the faculty steps at sunset" className="absolute inset-0 h-full w-full object-cover object-[36%_30%]" /><div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/15 to-deep/40" /><div className="gutter relative pb-10"><h1 className="display-xl">{f.name}</h1><p className="mt-3 text-lg">{f.line}</p></div></section>
      <section className="gutter band"><h2 className="display-md">Choose your major</h2>
        <ul className="mt-6 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">{f.majors.map((m) => <li key={m.slug} className={m.slug === "finance" ? "col-span-2" : ""}><Link href={`/faculty/${f.slug}/${m.slug}`} className="group flex h-full min-h-44 flex-col justify-between bg-navy p-4 text-ivory transition-colors duration-500 hover:bg-burgundy sm:min-h-56 sm:p-6"><MarkIcon mark={m.mark} className="size-16 transition-transform duration-700 ease-cloth group-hover:scale-110 sm:size-24" /><span className="font-display text-[1.5rem] font-medium leading-[1.02] sm:text-[2rem]">{m.name}</span></Link></li>)}</ul></section>
      <section className="gutter pb-24"><h2 className="display-md">The Business edition</h2><div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">{products.filter((p) => p.collections.includes("faculty-editions")).map((p) => <ProductCard key={p.slug} product={p} />)}</div></section>
    </>
  );
}
export function MajorView({ faculty, major }: { faculty: string; major: string }) {
  const f = getFaculty(faculty)!, m = getMajor(faculty, major)!;
  const list = products.filter((p) => !p.majors.length || p.majors.includes(major)).sort((a, b) => Number(b.majors.includes(major)) - Number(a.majors.includes(major)) || a.order - b.order);
  const hoodie = getProduct("capital-hoodie")!;
  return (
    <>
      <section className="bg-navy text-ivory lg:grid lg:min-h-[92svh] lg:grid-cols-2">
        <div className="relative aspect-[4/5] lg:order-2 lg:aspect-auto"><div className="absolute inset-0"><Garment priority product={hoodie} view="back" sel={{ slug: hoodie.slug, color: "navy", size: null, qty: 1, faculty, major, year: defaultYear, design: "crest", name: "", patches: [] }} /></div></div>
        <div className="gutter flex flex-col justify-center py-12 lg:pt-24"><nav aria-label="Breadcrumb" className="text-sm"><Link href={`/faculty/${f.slug}`} className="link py-2">{f.name} Faculty</Link></nav><h1 className="display-lg mt-4">{m.name}</h1><p className="mt-4 max-w-[34ch] font-display text-2xl leading-snug">{m.line}</p><div className="mt-8 flex flex-wrap gap-3"><Link href={`/customize?faculty=${faculty}&major=${major}`} className="btn btn-ivory">Customize for {m.name}</Link></div></div>
      </section>
      <section className="gutter band"><h2 className="display-md">Pieces for {m.name}</h2><div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        <div className="mt-16 flex flex-wrap gap-x-6 gap-y-1"><span className="heading py-2">Other majors</span>{faculties.find((x) => x.slug === faculty)!.majors.filter((x) => x.slug !== major).map((x) => <Link key={x.slug} href={`/faculty/${faculty}/${x.slug}`} className="link py-2">{x.name}</Link>)}</div></section>
    </>
  );
}
