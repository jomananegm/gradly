"use client";
import { useEffect, useRef } from "react";
import { defaultYear } from "@/data/config";
import { usePhoto } from "@/lib/photo";
import { drawPrint, printFonts } from "@/three/prints";
import type { Selection } from "@/lib/types";
/** Flat picture of a back print, for buttons and for phones without WebGL. */
export function PrintArt({ sel, dark, width = 420, className }: { sel: Selection; dark: boolean; width?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null), photo = usePhoto();
  useEffect(() => {
    let dead = false; const draw = () => { if (dead || !box.current) return; const c = drawPrint({ design: sel.design!, name: sel.name, year: sel.year ?? defaultYear, phrase: sel.phrase ?? "", school: sel.school ?? "", dark, photo }, width); c.style.cssText = "display:block;width:100%;height:auto"; box.current.replaceChildren(c); };
    void printFonts().then(draw); return () => { dead = true; };
  }, [sel.design, sel.name, sel.year, sel.phrase, sel.school, dark, photo, width]);
  return <div ref={box} aria-hidden className={className} style={{ aspectRatio: "400/480" }} />;
}
