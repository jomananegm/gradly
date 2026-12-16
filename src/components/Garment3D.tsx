"use client";
import { useEffect, useRef } from "react";
import type { Product, Selection } from "@/lib/types";
import { usePhoto } from "@/lib/photo";
import type { ViewerApi } from "@/three/scenes";
import { Garment } from "./Garment";
import { MotionToggle } from "./Moving";
import { Scene } from "./Scene";
/** The chosen garment in 3D with its artwork. Falls back to the flat preview where WebGL is missing. */
export function Garment3D({ product, sel, view, touch, toggle = "right-3 top-3", viewer }: { product: Product; sel: Selection; view: "spin" | "front" | "back"; touch?: boolean; toggle?: string; viewer?: React.RefObject<ViewerApi | null> }) {
  const api = useRef<ViewerApi | null>(null), photo = usePhoto();
  const now = useRef({ product, sel, view, photo }); now.current = { product, sel, view, photo };
  useEffect(() => { api.current?.show(product, sel, view, photo); }, [product, sel, view, photo]);
  return (
    <>
      <Scene<ViewerApi> draggable={touch ? true : "mouse"} label={`${product.name} turning in 3D. Drag to look around it.`} className="h-full w-full" onApi={(a) => { api.current = a; if (viewer) viewer.current = a; const n = now.current; a?.show(n.product, n.sel, n.view, n.photo); }} build={(m, st) => m.viewerScene(st)}
        fallback={<Garment product={product} sel={sel} view={view === "back" ? "back" : "front"} priority />} />
      <MotionToggle className={`absolute ${toggle}`} />
    </>
  );
}
