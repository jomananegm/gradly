"use client";
import { useEffect, useRef } from "react";
import { motionPrefs } from "@/lib/motion";
/** Throws graduation caps across the screen. Call tossCaps() from anywhere. */
export const tossCaps = (x = 0.5, y = 1) => { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("gradly:caps", { detail: { x, y } })); };
const COLORS = ["#101a30", "#642b3b", "#f4ebdd", "#c6cbd2"];
export function CapToss() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d"); if (!c) return; let raf = 0, last = 0;
    type P = { x: number; y: number; vx: number; vy: number; r: number; w: number; s: number; f: number; fv: number; k: string }; let ps: P[] = [];
    const cap = (p: P) => { // board, skull and tassel, flipping around its own axis
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.s, p.s * (0.35 + 0.65 * Math.abs(Math.cos(p.f)))); c.fillStyle = p.k; c.strokeStyle = p.k === "#f4ebdd" || p.k === "#c6cbd2" ? "#101a30" : "#d6bf91"; c.lineWidth = 1.4; c.lineJoin = "round";
      c.beginPath(); c.moveTo(-13, 3); c.lineTo(-13, 12); c.quadraticCurveTo(0, 19, 13, 12); c.lineTo(13, 3); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -11); c.lineTo(25, 0); c.lineTo(0, 11); c.lineTo(-25, 0); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "#d6bf91"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, 3, 18, 15); c.stroke(); c.fillStyle = "#d6bf91"; c.fillRect(15.500, 14, 5, 9); c.restore(); };
    const loop = (t: number) => { const d = Math.min(0.033, (t - last) / 1000 || 0.016); last = t; c.clearRect(0, 0, cv.width, cv.height); for (const p of ps) { p.vy += 1500 * d; p.vx *= 1 - 0.5 * d; p.x += p.vx * d; p.y += p.vy * d; p.r += p.w * d; p.f += p.fv * d; cap(p); } ps = ps.filter((p) => p.y < innerHeight + 60 || p.vy < 0); if (ps.length) raf = requestAnimationFrame(loop); else { raf = 0; cv.style.display = "none"; } };
    const go = (e: Event) => {
      if (motionPrefs.isPaused()) return; const { x, y } = (e as CustomEvent).detail, q = Math.min(devicePixelRatio || 1, 2); cv.style.display = "block"; cv.width = innerWidth * q; cv.height = innerHeight * q; c.setTransform(q, 0, 0, q, 0, 0);
      for (let i = 0; i < 34; i++) ps.push({ x: innerWidth * x + (Math.random() - 0.5) * 120, y: innerHeight * y + 20, vx: (Math.random() - 0.5) * innerWidth * 1.1, vy: -(0.75 + Math.random() * 0.75) * Math.sqrt(2 * 1500 * innerHeight * 0.72), r: Math.random() * 6, w: (Math.random() - 0.5) * 9, s: 0.7 + Math.random() * 0.9, f: Math.random() * 6, fv: 4 + Math.random() * 9, k: COLORS[i % 4] });
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    window.addEventListener("gradly:caps", go); return () => { window.removeEventListener("gradly:caps", go); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[95] hidden h-full w-full" />;
}
