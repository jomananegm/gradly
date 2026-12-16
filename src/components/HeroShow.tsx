"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { acts, ACT_TIME } from "@/data/show";
import { getProduct } from "@/data/products";
import { setTone, usePaused } from "@/lib/motion";
import type { HeroApi } from "@/three/scenes";
import { Img } from "./Img";
import { MotionToggle } from "./Moving";
import { Scene } from "./Scene";

const cloth = [0.16, 0.9, 0.2, 1] as const;
export function HeroShow() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const api = useRef<HeroApi | null>(null);
  const paused = usePaused();
  const a = acts[i], p = getProduct(a.product)!, ink = a.tone === "light" ? "#f4ebdd" : "#101a30";
  useEffect(() => { setTone(a.tone); return () => setTone("light"); }, [a.tone]);
  const size = `min(${Math.round(198 / a.word.length)}vw, 50svh)`;
  return (
    <section className="relative h-[100svh] min-h-[560px] overflow-hidden transition-colors duration-150" style={{ color: ink, background: acts[0].field }} aria-label="GRADLY, your degree, your identity">
      {/* Colour field and giant word sit behind the 3D garment. */}
      <AnimatePresence initial={false}>
        <motion.div key={n} className="absolute inset-0" style={{ background: a.field }} initial={{ clipPath: `circle(0% at ${i % 2 ? 20 : 80}% 78%)` }} animate={{ clipPath: `circle(150% at ${i % 2 ? 20 : 80}% 78%)` }} exit={{ opacity: 1 }} transition={{ duration: 0.7, ease: cloth }}>
          <p aria-hidden className="absolute inset-x-0 top-[55%] flex -translate-y-1/2 justify-center whitespace-nowrap font-display font-semibold leading-none tracking-[-.055em] sm:top-[38%] lg:top-[42%]" style={{ fontSize: size, color: ink }}>
            {[...a.word].map((c, k) => <motion.span key={k} className="inline-block" initial={{ y: "70%", rotateX: -90, opacity: 0 }} animate={{ y: 0, rotateX: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.12 + k * 0.035, ease: cloth }}>{c}</motion.span>)}
          </p>
        </motion.div>
      </AnimatePresence>
      <Scene<HeroApi> draggable label="GRADLY garments turning in 3D while the crest of each major is stitched on the back" className="absolute inset-0" onApi={(x) => { api.current = x; }}
        fallback={<div className="grid h-full place-items-center pb-[18svh]"><Img src={acts[0].front} alt="Faculty Varsity Jacket in navy and ivory" priority sizes="60vh" className="h-[52svh] w-auto object-contain" /></div>}
        build={(m, st) => m.heroScene(st, { act: (k) => { setI(k); setN((v) => v + 1); }, ready: () => {} })} />
      <div className="gutter pointer-events-none absolute inset-x-0 bottom-0 grid gap-4 pb-5 sm:pb-8 lg:grid-cols-[1fr_auto] lg:items-end [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div><h1 className="font-display text-[clamp(2.1rem,4.4vw,4.2rem)] font-medium leading-[.92] tracking-[-.03em]">Your degree.<br />Your identity.</h1>
          <p dir="rtl" className="ar mt-2 text-start sm:mt-3 text-[clamp(1.15rem,2vw,1.6rem)] font-extrabold leading-snug" style={{ textAlign: "left" }}>تعبت فيها سنين. البسها بقى.</p>
          <p className="mt-2 text-[.9rem] [@media(max-width:640px)_and_(max-height:700px)]:hidden" aria-live="off"><Link href={`/product/${p.slug}?color=${a.color}`} className="heading underline-offset-4 hover:underline">{p.name}</Link></p></div>
        <div className="lg:text-end">
          <div className="flex gap-2 lg:justify-end"><Link href="/shop" className="btn max-sm:flex-1 max-sm:px-2 max-sm:text-[.86rem]" style={{ ["--face" as string]: ink, ["--ink" as string]: a.field }}>شوف الكولكشن</Link><Link href={`/customize?major=${a.slug}&product=${a.product}&color=${a.color}&design=crest`} className="btn btn-line max-sm:flex-1 max-sm:px-2 max-sm:text-[.86rem]">اعمل هوديك</Link></div>
          <div className="mt-3 flex items-center gap-3 lg:justify-end"><div className="flex flex-1 gap-1.5 lg:w-72 lg:flex-none" role="group" aria-label="Choose a major to show">{acts.map((x, k) => <button key={x.slug} type="button" aria-label={x.major} aria-current={k === i} onClick={() => api.current?.jump(k)} className="group flex h-11 flex-1 items-center"><span className="relative block h-[3px] w-full overflow-hidden bg-current/25">{k === i && <span key={n} className="absolute inset-0 origin-left bg-current" style={{ animation: `fill ${ACT_TIME}s linear both`, animationPlayState: paused ? "paused" : "running" }} />}</span></button>)}</div><MotionToggle /></div>
        </div>
      </div>
    </section>
  );
}
