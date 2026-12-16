"use client";
import { Suspense, lazy, useEffect, useRef, useState, type ComponentType } from "react";
/** Downloads a section's code only when the visitor gets close to it. */
export function later(load: () => Promise<{ default: ComponentType }>, height: string) {
  const C = lazy(load);
  return function Later() {
    const ref = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
    useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "900px 0px" }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, []);
    return <div ref={ref} style={near ? undefined : { minHeight: height }}>{near && <Suspense fallback={<div style={{ minHeight: height }} />}><C /></Suspense>}</div>;
  };
}
