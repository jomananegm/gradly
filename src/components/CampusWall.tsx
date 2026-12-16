"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { films } from "@/data/looks";
import { getProduct } from "@/data/products";
import { asset, image } from "@/lib/assets";
import { useAutoplay } from "@/lib/motion";
import { Img } from "./Img";

type Tile = { img?: string; film?: string; slug: string; alt: string };
const cols: Tile[][] = [
  [{ img: "lookbook/set-navy", slug: "campus-sweat-set", alt: "Navy sweat set" }, { film: "the-steps", slug: "faculty-hoodie", alt: "The steps film" }, { img: "details/button", slug: "faculty-varsity-jacket", alt: "Engraved snap" }, { img: "lookbook/burgundy-portrait", slug: "capital-hoodie", alt: "Burgundy Capital Hoodie" }],
  [{ img: "campaigns/class-2027", slug: "faculty-varsity-jacket", alt: "Varsity jacket, Class of 2027" }, { img: "lookbook/ivory-steps", slug: "faculty-hoodie", alt: "Ivory Faculty Hoodie" }, { film: "the-stitch", slug: "capital-hoodie", alt: "The stitch film" }, { img: "details/cords", slug: "capital-hoodie", alt: "Engraved cord tips" }],
  [{ img: "lookbook/sederi-portrait", slug: "finance-sederi", alt: "Finance Sederi" }, { img: "details/emblem", slug: "capital-hoodie", alt: "Raised emblem" }, { img: "lookbook/set-burgundy", slug: "campus-sweat-set", alt: "Burgundy sweat set" }, { film: "the-jacket", slug: "faculty-varsity-jacket", alt: "The jacket film" }],
  [{ img: "lookbook/ivory-back", slug: "faculty-hoodie", alt: "Ivory hoodie from behind" }, { img: "campaigns/pair", slug: "faculty-varsity-jacket", alt: "Varsity jacket and burgundy hoodie" }, { img: "details/cuff", slug: "faculty-varsity-jacket", alt: "Striped cuff" }, { img: "lookbook/sederi-shirt", slug: "finance-sederi", alt: "Sederi over a shirt" }],
];
function Film({ id }: { id: string }) {
  const v = useRef<HTMLVideoElement>(null), on = useAutoplay();
  useEffect(() => { const el = v.current!; if (!on) { el.pause(); return; } const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }); io.observe(el); return () => io.disconnect(); }, [on]);
  return <video ref={v} muted loop playsInline preload="none" poster={image(films.find((f) => f.id === id)!.poster).src} src={asset(`video/${id}.mp4`)} className="h-full w-full object-cover" aria-hidden />;
}
/** Photos and films on a tilted plane that keeps moving toward you. Each one opens its piece. */
export function CampusWall() {
  const on = useAutoplay();
  return (
    <section className="relative h-[96svh] min-h-[600px] overflow-hidden bg-deep text-ivory" aria-labelledby="wall-h">
      <div className="absolute inset-0" style={{ perspective: "1300px" }}>
        <div className="absolute left-1/2 top-1/2 flex w-[190vw] gap-3 sm:w-[124vw] sm:gap-5" style={{ transform: "translate(-50%,-50%) rotateX(38deg) rotateZ(-17deg) scale(1.08)", transformStyle: "preserve-3d" }}>
          {cols.map((c, k) => (
            <div key={k} className="flex-1" style={{ transform: `translateZ(${[0, 60, 20, 80][k]}px)` }}><div className="will-change-transform" style={{ animation: `rise ${[26, 21, 30, 23][k]}s linear infinite ${k % 2 ? "reverse" : ""}`, animationPlayState: on ? "running" : "paused" }}>
              {[0, 1].map((copy) => <div key={copy} inert={copy === 1 || undefined} aria-hidden={copy === 1 || undefined}>{c.map((t) => <Link key={t.alt} href={`/product/${t.slug}`} aria-label={`${t.alt}, open ${getProduct(t.slug)!.name}`} className="group relative mb-3 block aspect-[4/5] overflow-hidden bg-navy sm:mb-5">{t.film ? (copy ? <Img src={films.find((f) => f.id === t.film)!.poster} alt="" sizes="40vw" className="h-full w-full object-cover" /> : <Film id={t.film} />) : <Img src={t.img!} alt="" sizes="(min-width:700px) 32vw, 48vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}</Link>)}</div>)}
            </div></div>))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_100%,rgba(10,17,34,.92)_0%,rgba(10,17,34,.35)_45%,transparent_70%)]" />
      <div className="gutter pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 pb-9 lg:pb-14"><div><h2 id="wall-h" className="display-xl max-w-[8ch]">Campus, in motion</h2><p dir="rtl" className="ar mt-3 max-w-[38ch]">صور تجريبية للكولكشن. عجبتك قطعة؟ دوس عليها وهي بتجري.</p></div><Link href="/lookbook" className="btn btn-ivory pointer-events-auto">Open the lookbook</Link></div>
    </section>
  );
}
