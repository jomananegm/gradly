"use client";
import { Check } from "lucide-react";
import { commerce, patches } from "@/data/config";
import { formatPrice } from "@/lib/pricing";
import { PatchArt } from "./Stitch";
export function PatchPicker({ value, onChange, year, error }: { value: string[]; onChange: (v: string[]) => void; year: string; error?: string }) {
  return (
    <div><div className="grid grid-cols-2 gap-2">{patches.map((p) => { const on = value.includes(p.id), full = !on && value.length >= commerce.maxPatches; return (
      <button key={p.id} type="button" aria-pressed={on} disabled={full} onClick={() => onChange(on ? value.filter((x) => x !== p.id) : [...value, p.id])} className={`flex items-center gap-3 border p-2 text-start transition-colors disabled:opacity-40 ${on ? "border-navy bg-white" : "border-silver hover:border-navy"}`}>
        <PatchArt id={p.id} year={year} className="size-12 shrink-0" /><span className="min-w-0 flex-1 text-sm leading-snug"><span className="heading block text-sm">{p.label}</span>+ {formatPrice(p.price)}</span>{on && <Check size={17} className="shrink-0" />}</button>); })}</div>
      <p className="mt-2 text-sm text-navy/75">Up to {commerce.maxPatches}, placed on the sleeve or front panel. Demo prices.</p>{error && <p className="err" role="alert">{error}</p>}</div>
  );
}
