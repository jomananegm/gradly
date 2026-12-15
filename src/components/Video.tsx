"use client";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { asset, image } from "@/lib/assets";
import { getProduct } from "@/data/products";
import { useReducedMotion } from "@/lib/motion";
import { Img } from "./Img";

export interface Film { id: string; title: string; poster: string; products: string[] }
export function FilmCard({ film }: { film: Film }) {
  const v = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const wants = useRef(true);
  useEffect(() => {
    const el = v.current; if (!el || reduce) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && wants.current) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.6 });
    io.observe(el); return () => io.disconnect();
  }, [reduce]);
  const toggle = () => { const el = v.current!; if (el.paused) { wants.current = true; el.play().catch(() => {}); } else { wants.current = false; el.pause(); } };
  return (
    <article>
      <div className="group relative aspect-[4/5] overflow-hidden bg-deep">
        <video ref={v} muted loop playsInline preload="none" poster={image(film.poster).src} src={asset(`video/${film.id}.mp4`)} onPlay={() => setOn(true)} onPause={() => setOn(false)} className="h-full w-full object-cover" aria-label={film.title} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-deep/85 to-transparent" />
        <button type="button" onClick={toggle} aria-label={`${on ? "Pause" : "Play"} ${film.title}`} className="absolute bottom-4 right-4 grid size-12 place-items-center rounded-full bg-ivory text-navy transition-transform hover:scale-105">{on ? <Pause size={19} /> : <Play size={19} className="ms-0.5" />}</button>
        <h3 className="pointer-events-none absolute bottom-4 left-4 max-w-[9ch] font-display text-[2rem] font-medium leading-[.95] text-ivory [text-shadow:0_1px_14px_rgba(10,17,34,.6)]">{film.title}</h3>
      </div>
      <ul className="mt-2">{film.products.map((s) => { const p = getProduct(s)!; return <li key={s}><Link href={`/product/${s}`} className="flex items-center gap-3 py-1.5"><span className="h-14 w-12 bg-tile"><Img src={p.colors[0].front} alt="" sizes="48px" className="h-full w-full object-contain p-1" /></span><span className="heading text-[.95rem] underline-offset-4 hover:underline">{p.name}</span></Link></li>; })}</ul>
    </article>
  );
}
