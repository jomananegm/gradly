"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGlide } from "./Moving";
/** Native scroller with buttons and arrow keys. */
export function Rail({ children, label, className = "", dark, glide = 0 }: { children: React.ReactNode; label: string; className?: string; dark?: boolean; glide?: number }) {
  const still = useRef<HTMLDivElement>(null), moving = useGlide(glide);
  const r = glide ? moving : still;
  const [ends, setEnds] = useState([true, false]);
  const check = useCallback(() => { const e = r.current; if (e) setEnds([e.scrollLeft < 8, e.scrollLeft + e.clientWidth > e.scrollWidth - 8]); }, []);
  useEffect(() => { check(); const ro = new ResizeObserver(check); if (r.current) ro.observe(r.current); return () => ro.disconnect(); }, [check, r]);
  const go = (d: number) => r.current?.scrollBy({ left: d * r.current.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const b = `grid size-12 place-items-center rounded-full border transition-opacity disabled:opacity-30 ${dark ? "border-ivory/50" : "border-navy/50"}`;
  return (
    <div>
      <div ref={r} role="region" aria-label={label} tabIndex={0} onScroll={check} onKeyDown={(e) => { if (e.target !== r.current) return; if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }} className={`rail gutter [scroll-padding-inline:clamp(1rem,4vw,3.5rem)] ${className}`}>{children}</div>
      {!(ends[0] && ends[1]) && <div className="gutter mt-5 flex gap-2"><button type="button" className={b} disabled={ends[0]} onClick={() => go(-1)} aria-label="Previous"><ArrowLeft size={19} /></button><button type="button" className={b} disabled={ends[1]} onClick={() => go(1)} aria-label="Next"><ArrowRight size={19} /></button></div>}
    </div>
  );
}
