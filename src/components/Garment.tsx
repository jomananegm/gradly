"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Img } from "./Img";
import { PrintArt } from "./PrintArt";
import { isPrint } from "@/three/prints";
import { Crest, PatchArt, StitchedName } from "./Stitch";
import { colors, getFaculty, getMajor } from "@/data/taxonomy";
import { defaultYear } from "@/data/config";
import { at, backSpot, frontSpots } from "@/lib/placement";
import { getColor } from "@/data/products";
import type { Product, Selection } from "@/lib/types";

/** Live preview: a real garment image with the chosen embroidery placed on top of it. */
export function Garment({ product, sel, view, priority, sizes = "(min-width:1024px) 55vw, 100vw" }: { product: Product; sel: Selection; view: "front" | "back"; priority?: boolean; sizes?: string }) {
  const color = getColor(product, sel.color);
  const thread = colors[color.id].thread;
  const onModel = view === "back" && product.backKind === "hoodie";
  const f = getFaculty(sel.faculty), m = getMajor(sel.faculty, sel.major);
  const spots = frontSpots(product);
  const src = view === "back" ? color.back : color.front;
  const label = `${product.name} in ${colors[color.id].name}, ${view}`;
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div key={src} className={`absolute inset-0 grid place-items-center ${onModel ? "" : "p-[3%]"}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <div className="relative h-full w-full" style={{ containerType: "size" }}>
            <div className={`absolute left-1/2 -translate-x-1/2 ${onModel ? "bottom-0" : "top-1/2 -translate-y-1/2"}`} style={onModel
              ? { aspectRatio: "1152/1534", width: "max(100cqw, calc(100cqh * 1152 / 1534))" }
              : { aspectRatio: "1000/1200", width: "min(100cqw, calc(100cqh * 1000 / 1200))" }}>
              <Img src={src} alt={label} sizes={sizes} priority={priority} className="h-full w-full object-contain" />
              {view === "back" && isPrint(sel.design) && <div style={at({ ...backSpot[product.backKind], w: backSpot[product.backKind].w * 1.18 })}><PrintArt sel={sel} dark={thread === "gold"} className="block w-full" /></div>}
              {view === "back" && sel.design && !isPrint(sel.design) && f && m && (
                <div style={at(backSpot[product.backKind])}>
                  <Crest key={[sel.design, f.slug, m.slug, sel.year, color.id].join()} design={sel.design} faculty={f.name} major={m.name} mark={m.mark} year={sel.year ?? defaultYear} thread={thread} className="block w-full" />
                </div>
              )}
              {view === "front" && sel.name.trim() && <div style={at(spots.name)}><StitchedName text={sel.name.trim()} thread={thread} className="block w-full" /></div>}
              {view === "front" && sel.patches.map((p, i) => spots.patches[i] && (
                <motion.div key={p} style={at(spots.patches[i])} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><PatchArt id={p} year={sel.year ?? defaultYear} className="block w-full drop-shadow" /></motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
