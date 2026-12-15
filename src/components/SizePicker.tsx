"use client";
import { sizes } from "@/data/taxonomy";
import type { Product, Size } from "@/lib/types";
export function SizePicker({ product, value, onChange, error, id }: { product: Product; value: Size | null; onChange: (s: Size) => void; error?: string; id: string }) {
  const hasRequest = Object.values(product.sizes).includes("request");
  return (
    <div>
      <div role="radiogroup" aria-label="Size" aria-describedby={`${id}-note`} id={id} tabIndex={-1} className="flex flex-wrap gap-2 outline-none">
        {sizes.map((s) => {
          const st = product.sizes[s] ?? "off", on = s === value;
          return (
            <button key={s} type="button" role="radio" aria-checked={on} disabled={st === "off"} onClick={() => onChange(s)}
              aria-label={st === "request" ? `${s}, on request` : st === "off" ? `${s}, not offered` : s}
              className={`chip heading min-h-12 min-w-14 border px-3 text-[.95rem] transition-colors duration-200 ${on ? "border-navy bg-navy text-ivory" : st === "off" ? "border-silver text-navy/40 line-through" : `border-[#8d95a3] hover:border-navy hover:bg-white ${st === "request" ? "border-dashed" : ""}`}`}>{s}</button>
          );
        })}
      </div>
      <p id={`${id}-note`} className="mt-2 text-sm text-navy/75">{hasRequest && "Dashed sizes are on request. "}Availability is confirmed on WhatsApp.</p>
      {error && <p className="err mt-1" role="alert">{error}</p>}
    </div>
  );
}
