"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { fitCheck, verdicts } from "@/data/play";
import { getProduct } from "@/data/products";
import { formatPrice, isDemo } from "@/lib/pricing";
import { tossCaps } from "./CapToss";
import { Img } from "./Img";
const faces = ["btn-navy", "btn-burgundy", "btn-ivory"];
export function FitCheck() {
  const [picks, setPicks] = useState<number[]>([]);
  const n = picks.length, done = n === fitCheck.length;
  const score: Record<string, number> = {}; picks.forEach((a, q) => fitCheck[q].a[a].s.forEach((s, k) => { score[s] = (score[s] ?? 0) + (k ? 1 : 1.2); }));
  const win = done ? Object.entries(score).sort((a, b) => b[1] - a[1])[0][0] : null; const p = win ? getProduct(win)! : null;
  const answer = (k: number) => { const next = [...picks, k]; setPicks(next); if (next.length === fitCheck.length) setTimeout(() => tossCaps(0.5, 1), 180); };
  return (
    <section className="overflow-hidden bg-ivory" aria-labelledby="fit-h"><div className="gutter grid min-h-[620px] content-center gap-8 py-14 lg:min-h-[560px] lg:grid-cols-[1fr_1.25fr] lg:items-center lg:gap-16 lg:py-20">
      <div><h2 id="fit-h" className="display-xl">Fit check</h2><p className="mt-3 max-w-[34ch] text-lg">Three questions. Brutally accurate. Tells you what to wear.</p><div className="mt-6 flex gap-2" aria-hidden>{fitCheck.map((_, k) => <span key={k} className="h-2.5 w-14 transition-colors duration-300" style={{ background: k < n ? "#642b3b" : "rgba(16,26,48,.18)" }} />)}</div></div>
      <div aria-live="polite" className="relative" style={{ perspective: 1100 }}><AnimatePresence mode="wait" initial={false}>
        <motion.div key={n} initial={{ rotateY: 70, opacity: 0, x: 60 }} animate={{ rotateY: 0, opacity: 1, x: 0 }} exit={{ rotateY: -70, opacity: 0, x: -60 }} transition={{ duration: 0.26 }}>
          {p && win ? (
            <div className="grid items-center gap-6 sm:grid-cols-[.8fr_1fr]"><motion.div initial={{ rotate: -14, scale: 0.6 }} animate={{ rotate: -4, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 13 }} className="aspect-[4/5] max-h-[22rem] bg-silver p-3"><Img src={p.colors[0].front} alt={p.name} sizes="360px" className="h-full w-full object-contain" /></motion.div>
              <div><p className="heading">You are</p><p className="display-lg">{verdicts[win].title}</p><p className="mt-3 text-lg">{verdicts[win].line}</p><p className="mt-3">{p.name}, {formatPrice(p.price)}{isDemo && " demo price"}</p><div className="mt-5 flex flex-wrap items-center gap-3"><Link href={`/product/${p.slug}`} className="btn btn-burgundy">See my piece</Link><button type="button" onClick={() => setPicks([])} className="inline-flex min-h-11 items-center gap-2 px-2"><RotateCcw size={17} />Again</button></div></div></div>
          ) : !done && <div><p className="display-md mb-6">{fitCheck[n].q}</p><div className="grid gap-4">{fitCheck[n].a.map((a, k) => <button key={a.t} type="button" onClick={() => answer(k)} className={`btn ${faces[k]} !justify-start text-start !text-lg`} style={k === 2 ? { ["--face" as string]: "#c6cbd2", ["--ink" as string]: "#101a30" } : undefined}>{a.t}</button>)}</div></div>}
        </motion.div></AnimatePresence></div>
    </div></section>
  );
}
