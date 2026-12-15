"use client";
import { useEffect, useRef } from "react";
import type { Product, Selection } from "@/lib/types";
import { Garment } from "./Garment";
import { MotionToggle } from "./Moving";
import { Scene } from "./Scene";
type Api = { show(p: Product, s: Selection, view: "spin" | "front" | "back"): void };
/** The chosen garment in 3D with its embroidery. Falls back to the flat preview where WebGL is missing. */
export function Garment3D({ product, sel, view, touch, toggle = "right-3 top-3" }: { product: Product; sel: Selection; view: "spin" | "front" | "back"; touch?: boolean; toggle?: string }) {
  const api = useRef<Api | null>(null);
  const now = useRef({ product, sel, view }); now.current = { product, sel, view };
  useEffect(() => { api.current?.show(product, sel, view); }, [product, sel, view]);
  return (
    <>
      <Scene<Api> draggable={touch ? true : "mouse"} label={`${product.name} turning in 3D. Drag to look around it.`} className="h-full w-full" onApi={(a) => { api.current = a; a?.show(now.current.product, now.current.sel, now.current.view); }} build={(m, st) => m.viewerScene(st)}
        fallback={<Garment product={product} sel={sel} view={view === "back" ? "back" : "front"} priority />} />
      <MotionToggle className={`absolute ${toggle}`} />
    </>
  );
}
