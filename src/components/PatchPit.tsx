"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { toys } from "@/data/play";
import { site } from "@/data/config";
import { motionPrefs, useAutoplay } from "@/lib/motion";
import { MarkShape, PatchArt } from "./Stitch";
import { tossCaps } from "./CapToss";

type B = { el: HTMLElement; x: number; y: number; vx: number; vy: number; r: number; a: number; w: number; held: boolean };
/** Patches fall in, bump into each other and can be thrown. They get shaken every few seconds. */
export function PatchPit() {
  const box = useRef<HTMLDivElement>(null);
  const shake = useRef<() => void>(() => {});
  const auto = useAutoplay();
  useEffect(() => {
    const el = box.current!; let W = el.clientWidth, H = el.clientHeight, raf = 0, last = 0, seen = false, dropped = false, held: B | null = null, px = 0, py = 0, pt = 0, timer = 0;
    const bs: B[] = [...el.querySelectorAll<HTMLElement>("[data-toy]")].map((n, i) => ({ el: n, r: n.offsetWidth / 2, x: 0, y: 0, vx: 0, vy: 0, a: ((i * 37) % 50) - 25, w: 0, held: false }));
    const put = (b: B) => { b.el.style.transform = `translate3d(${b.x - b.r}px,${b.y - b.r}px,0) rotate(${b.a}deg)`; };
    const drop = () => bs.forEach((b, i) => { b.x = b.r + ((i * 0.618) % 1) * Math.max(1, W - 2 * b.r); b.y = -b.r - i * 78; b.vx = 0; b.vy = 0; put(b); });
    const rest = () => { let x = 0, y = H; bs.forEach((b) => { if (x + b.r * 2 > W) { x = 0; y -= 110; } b.x = x + b.r; b.y = y - b.r; x += b.r * 2 + 4; put(b); }); };
    const step = (d: number) => {
      for (const b of bs) { if (b.held) continue; b.vy += 2300 * d; b.x += b.vx * d; b.y += b.vy * d; b.a += b.w * d;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.62; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.62; }
        if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 60) b.vy *= -0.48; else b.vy = 0; b.vx *= 0.97; b.w = b.w * 0.8 + (b.vx / b.r) * 57 * 0.2; } }
      for (let k = 0; k < 3; k++) for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx, dy) || 1, m = (a.r + b.r) * 0.96 - q; if (m <= 0) continue; const nx = dx / q, ny = dy / q, sa = a.held ? 0 : b.held ? 1 : 0.5; a.x -= nx * m * sa; a.y -= ny * m * sa; b.x += nx * m * (1 - sa); b.y += ny * m * (1 - sa); const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const im = -v * 0.72; if (!a.held) { a.vx -= nx * im; a.vy -= ny * im; a.w -= im * nx * 0.3; } if (!b.held) { b.vx += nx * im; b.vy += ny * im; b.w += im * nx * 0.3; } } }
    };
    const loop = (t: number) => { raf = 0; if (!seen) return; const d = Math.min(0.032, (t - last) / 1000); last = t; step(d / 2); step(d / 2); bs.forEach(put); if (!motionPrefs.isPaused() || held) raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    shake.current = () => { bs.forEach((b) => { b.vy = -900 - Math.random() * 900; b.vx = (Math.random() - 0.5) * 1500; b.w = (Math.random() - 0.5) * 500; }); kick(); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; clearInterval(timer); if (seen) { if (motionPrefs.isPaused()) { rest(); return; } if (!dropped) { dropped = true; drop(); } kick(); timer = window.setInterval(() => { if (!held && !motionPrefs.isPaused()) shake.current(); }, 6500); } }, { threshold: 0.15 }); io.observe(el);
    const ro = new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; bs.forEach((b) => { b.r = b.el.offsetWidth / 2; }); }); ro.observe(el);
    const pos = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = (e: PointerEvent) => { const n = (e.target as HTMLElement).closest<HTMLElement>("[data-toy]"); const b = bs.find((x) => x.el === n); if (!b) return; e.preventDefault(); held = b; b.held = true; n!.setPointerCapture(e.pointerId); n!.style.zIndex = "5"; [px, py] = pos(e); pt = performance.now(); kick(); };
    const move = (e: PointerEvent) => { if (!held) return; const [x, y] = pos(e), t = performance.now(), d = Math.max(8, t - pt) / 1000; held.vx = held.vx * 0.5 + ((x - px) / d) * 0.5; held.vy = held.vy * 0.5 + ((y - py) / d) * 0.5; held.x += x - px; held.y += y - py; held.a += (x - px) * 0.3; px = x; py = y; pt = t; };
    const up = () => { if (!held) return; held.held = false; held.el.style.zIndex = ""; held.vx = Math.max(-2600, Math.min(2600, held.vx)); held.vy = Math.max(-2600, Math.min(2600, held.vy)); held = null; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(raf); clearInterval(timer); io.disconnect(); ro.disconnect(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, [auto]);
  return (
    <section className="relative overflow-hidden bg-silver" aria-labelledby="pit-h">
      <div className="gutter relative z-[6] flex flex-wrap items-end justify-between gap-5 pt-14 lg:pt-20"><div><h2 id="pit-h" className="display-xl max-w-[9ch]">Throw the patches</h2><p dir="rtl" className="ar mt-4 max-w-[42ch] text-lg">امسك واحدة وارميها. بريك خمس دقايق من المذاكرة، ماحدش شايفك.</p></div><div className="flex flex-wrap gap-3"><button type="button" className="btn btn-burgundy" onClick={(e) => { shake.current(); tossCaps(e.clientX / innerWidth || 0.5, 1); }}>هزهم كلهم</button><Link href="/customize" className="btn btn-navy">حطهم على بتاعي</Link></div></div>
      <div ref={box} className="relative h-[min(96vw,560px)] select-none sm:h-[460px]">
        {toys.map((t) => (
          <div key={t.id} data-toy className={`absolute left-0 top-0 grid cursor-grab touch-none place-items-center rounded-full will-change-transform active:cursor-grabbing ${t.big ? "size-[clamp(92px,23vw,158px)]" : "size-[clamp(70px,17vw,112px)]"}`} style={{ background: t.face, color: t.ink, boxShadow: `inset 0 0 0 5px ${t.face}, inset 0 0 0 7px ${t.ink}66, 0 5px 0 rgba(10,17,34,.35)`, transform: "translateY(-400px)" }}>
            <span className="pointer-events-none absolute inset-[9%] rounded-full border-2 border-dashed" style={{ borderColor: t.ink, opacity: 0.75 }} />
            {t.text ? <span dir="auto" className="heading pointer-events-none px-[17%] text-center text-[clamp(.74rem,2.3vw,1.06rem)] font-extrabold leading-[1.1]">{t.text}</span> : t.art ? <PatchArt id={t.art} year="2027" className="pointer-events-none w-[88%]" /> : <svg viewBox="-34 -34 68 68" className="pointer-events-none w-[64%]" stroke="currentColor" aria-hidden><MarkShape mark={t.mark!} orbit={false} /></svg>}
          </div>))}
      </div>
      <p className="gutter bg-navy py-4 text-sm text-ivory"><span dir="rtl" className="ar">لسه ماشحناش حاجة، فمفيش ريفيوهات ومش هنألف. كن أول واحد ننزله ريبوست:</span> <a className="link" href={site.instagram.url} target="_blank" rel="noopener noreferrer">{site.instagram.handle}</a></p>
    </section>
  );
}
