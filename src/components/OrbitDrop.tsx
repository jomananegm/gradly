"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { products } from "@/data/products";
import { Img } from "./Img";
import { Scene } from "./Scene";
/** The first drop, travelling around the logo like the orbit in it. */
export function OrbitDrop() {
  const list = useMemo(() => [...products].sort((a, b) => a.order - b.order), []);
  const [i, setI] = useState(0);
  const api = useRef<{ go(i: number): void } | null>(null);
  const p = list[i];
  return (
    <section className="relative overflow-hidden bg-navy text-ivory" aria-labelledby="drop-h">
      <div className="gutter relative z-10 flex items-end justify-between gap-4 pt-14 lg:pt-20"><h2 id="drop-h" className="display-lg">New drop <span dir="rtl" className="ar mt-2 block text-lg font-bold lg:text-2xl">اللي هيتخانقوا عليه في الجروب</span></h2><Link href="/shop" className="link heading py-2">Shop all</Link></div>
      <div className="relative">
        <Scene<{ go(i: number): void }> draggable label="Eight GRADLY pieces moving around the emblem on an orbit" className="h-[58svh] min-h-[380px] lg:h-[70svh]" onApi={(a) => { api.current = a; }} build={(m, st) => m.orbitScene(st, list, { front: setI })}
          fallback={<div className="grid h-full place-items-center"><Img src={p.colors[0].front} alt={p.name} sizes="50vh" className="h-[80%] w-auto object-contain" /></div>} />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={p.slug} className="gutter relative z-10 grid items-end gap-4 pb-6 sm:grid-cols-[1fr_auto]" initial={{ y: 36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.28 }}>
            <div><p className="font-display text-[clamp(2.2rem,6vw,5.4rem)] font-medium leading-[.92] tracking-[-.03em]">{p.name}</p><p className="mt-2">{p.short}</p></div>
            <Link href={`/product/${p.slug}`} className="btn btn-ivory">Open {p.name.replace(/^The /, "")}</Link>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="rail gutter relative z-10 gap-2 pb-10 lg:pb-14" role="group" aria-label="All pieces in the drop">
        {list.map((x, k) => <button key={x.slug} type="button" onClick={() => api.current ? api.current.go(k) : setI(k)} aria-current={k === i} className={`flex items-center gap-3 border py-1.5 pe-4 ps-2 text-start transition-colors duration-300 ${k === i ? "border-ivory bg-ivory text-navy" : "border-ivory/25 hover:border-ivory"}`}><Img src={x.colors[0].front} alt="" sizes="44px" className="h-12 w-10 object-contain" /><span className="heading whitespace-nowrap text-sm">{x.name}</span></button>)}
      </div>
    </section>
  );
}
