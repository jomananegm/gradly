"use client";
import { useEffect, useRef, useState } from "react";
import type { Scene3D, Stage } from "@/three/stage";

type Mod = typeof import("@/three/scenes");
interface Props<A> { build: (m: Mod, st: Stage) => Promise<{ scene: Scene3D; api: A }>; onApi?: (api: A | null) => void; draggable?: boolean | "mouse"; className?: string; label: string; fallback?: React.ReactNode; fov?: number }
/** Mounts a WebGL scene when it comes near the screen and frees the graphics memory when it is far away. */
export function Scene<A>({ build, onApi, draggable, className = "", label, fallback, fov }: Props<A>) {
  const box = useRef<HTMLDivElement>(null);
  const b = useRef(build); b.current = build; const cb = useRef(onApi); cb.current = onApi;
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const el = box.current!; let stop: (() => void) | null = null;
    const start = () => {
      let dead = false, st: Stage | null = null; const cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", label); el.appendChild(cv);
      void (async () => {
        try {
          const [{ createStage }, scenes] = await Promise.all([import("@/three/stage"), import("@/three/scenes")]); if (dead) return;
          st = createStage(cv, { draggable, fov }); const { scene, api } = await b.current(scenes, st); if (dead) return; st.run(scene); cb.current?.(api); setOk(true);
        } catch (e) { if (process.env.NODE_ENV !== "production") console.warn("3D scene unavailable", e); cv.remove(); }
      })();
      return () => { dead = true; st?.dispose(); cv.remove(); cb.current?.(null); setOk(false); };
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !stop) stop = start(); else if (!e.isIntersecting && stop) { stop(); stop = null; } }, { rootMargin: "70% 0px" });
    io.observe(el); return () => { io.disconnect(); stop?.(); };
  }, [draggable, label, fov]);
  return <div ref={box} className={`${className.includes("absolute") ? "" : "relative"} ${className}`} data-ready={ok}>{fallback && <div className={`absolute inset-0 transition-opacity duration-200 ${ok ? "opacity-0" : ""}`} aria-hidden={ok}>{fallback}</div>}</div>;
}
