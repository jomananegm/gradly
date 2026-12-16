"use client";
import { detailErrors, detailFields, details, useDetails } from "@/lib/details";
/** Required contact details. The same answers fill every form on the site. */
export function DetailsForm({ className = "" }: { className?: string }) {
  const { d, tried } = useDetails(), err = tried ? detailErrors(d) : {};
  return (
    <div className={`grid gap-4 ${className}`} data-details>
      {detailFields.map((f) => <div key={f.id} className={f.id === "city" ? "sm:col-span-full" : ""}>
        <label htmlFor={`d-${f.id}`} className="heading mb-1.5 block text-[.95rem]">{f.label}</label>
        <input id={`d-${f.id}`} type={f.type ?? "text"} inputMode={f.type} dir="auto" required autoComplete={f.auto} maxLength={f.max} placeholder={f.hint} className="field" value={d[f.id]} aria-invalid={!!err[f.id]} aria-describedby={err[f.id] ? `d-${f.id}-e` : undefined} onChange={(e) => details.set({ [f.id]: e.target.value })} />
        {err[f.id] && <p id={`d-${f.id}-e`} className="err mt-1" role="alert">{err[f.id]}</p>}</div>)}
    </div>
  );
}
/** Runs the check and takes people to the first empty field. */
export function checkDetails() { const ok = details.check(); if (!ok) requestAnimationFrame(() => document.querySelector<HTMLInputElement>("[data-details] [aria-invalid=true]")?.focus()); return ok; }
