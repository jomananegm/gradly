"use client";
import { colors } from "@/data/taxonomy";
import type { ColorId } from "@/lib/types";
export function Swatches({ options, value, onChange, size = 36, name }: { options: ColorId[]; value: ColorId | null; onChange: (c: ColorId) => void; size?: number; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1">
      {options.map((c) => {
        const k = colors[c], on = c === value;
        return (
          <button key={c} type="button" role="radio" aria-checked={on} aria-label={k.name} title={k.name} onClick={() => onChange(c)} className="grid size-11 place-items-center">
            <span className="block rounded-full transition-shadow duration-200" style={{ width: size, height: size, background: k.hex2 ? `linear-gradient(90deg, ${k.hex} 50%, ${k.hex2} 50%)` : k.hex, boxShadow: on ? "0 0 0 3px var(--ring,#eceef1), 0 0 0 5px #101a30" : "inset 0 0 0 1px rgba(16,26,48,.25)" }} />
          </button>
        );
      })}
    </div>
  );
}
