"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef } from "react";
import { motionPrefs, useAutoplay, usePaused } from "@/lib/motion";

/** Stops and starts everything that plays by itself. */
export function MotionToggle({ className = "" }: { className?: string }) {
  const p = usePaused();
  return <button type="button" onClick={motionPrefs.toggle} aria-pressed={p} aria-label={p ? "Play motion" : "Pause motion"} title={p ? "Play motion" : "Pause motion"} className={`grid size-11 shrink-0 place-items-center rounded-full bg-deep/55 text-ivory backdrop-blur-sm ${className}`}>{p ? <Play size={17} className="ms-0.5" /> : <Pause size={17} />}</button>;
}
/** Endless row. The second copy is hidden from screen readers and the keyboard. */
export function Marquee({ children, speed = 28, reverse, className = "" }: { children: React.ReactNode; speed?: number; reverse?: boolean; className?: string }) {
  const on = useAutoplay();
  const row = (hide: boolean) => <div className="flex shrink-0 items-center" aria-hidden={hide || undefined} inert={hide || undefined}>{children}</div>;
  return <div className={`flex overflow-hidden ${className}`}><div className="flex w-max will-change-transform" style={{ animation: `drift ${speed}s linear infinite ${reverse ? "reverse" : ""}`, animationPlayState: on ? "running" : "paused" }}>{row(false)}{row(true)}</div></div>;
}
/** A scroller that glides by itself. Touch, hover or keyboard focus hands control back to the visitor. */
export function useGlide(speed = 70) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useAutoplay();
  useEffect(() => {
    const el = ref.current; if (!el || !on) return;
    let raf = 0, last = performance.now(), x = el.scrollLeft, rest = 0, dir = 1, inside = false;
    const stop = () => { rest = performance.now() + 1800; };
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (t < rest || inside || el.contains(document.activeElement)) x = el.scrollLeft;
      else { x += speed * dt * dir; const m = el.scrollWidth - el.clientWidth; if (x >= m) { x = m; dir = -1; } else if (x <= 0) { x = 0; dir = 1; } el.scrollLeft = x; }
      raf = requestAnimationFrame(loop);
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") inside = true; }, leave = () => { inside = false; };
    el.style.scrollSnapType = "none"; el.addEventListener("touchstart", stop, { passive: true }); el.addEventListener("touchmove", stop, { passive: true }); el.addEventListener("wheel", stop, { passive: true }); el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); el.style.scrollSnapType = ""; el.removeEventListener("touchstart", stop); el.removeEventListener("touchmove", stop); el.removeEventListener("wheel", stop); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, [on, speed]);
  return ref;
}
/** Calls step on a timer while the element is on screen and motion is allowed. */
export function useTicker(step: () => void, ms: number, active = true) {
  const ref = useRef<HTMLElement>(null); const on = useAutoplay(); const s = useRef(step); s.current = step;
  useEffect(() => {
    const el = ref.current; if (!el || !on || !active) return; let id = 0;
    const io = new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) id = window.setInterval(() => { if (!document.hidden) s.current(); }, ms); }, { threshold: 0.2 });
    io.observe(el); return () => { io.disconnect(); clearInterval(id); };
  }, [on, ms, active]);
  return ref;
}
