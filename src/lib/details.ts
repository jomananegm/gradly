"use client";
import { useSyncExternalStore } from "react";
/** Who is ordering. Every field is required before WhatsApp opens. Kept on this device so people fill it once. */
export interface Details { name: string; phone: string; university: string; major: string; city: string }
export const detailFields: { id: keyof Details; label: string; hint: string; auto: string; type?: "tel"; max: number }[] = [
  { id: "name", label: "Full name", hint: "Nour Hassan", auto: "name", max: 50 },
  { id: "phone", label: "Mobile number", hint: "01012345678", auto: "tel", type: "tel", max: 18 },
  { id: "university", label: "University or school", hint: "Cairo University", auto: "organization", max: 60 },
  { id: "major", label: "Faculty and major", hint: "Business, Finance", auto: "off", max: 60 },
  { id: "city", label: "City and area", hint: "Giza, Dokki", auto: "address-level2", max: 60 },
];
const K = "gradly.details.v1", empty: Details = { name: "", phone: "", university: "", major: "", city: "" };
let state: { d: Details; tried: boolean } = { d: empty, tried: false }, read = false;
const start = state, subs = new Set<() => void>();
const put = (s: typeof state) => { state = s; subs.forEach((f) => f()); };
const load = () => { if (read) return; read = true; try { const v = JSON.parse(localStorage.getItem(K) || "null"); if (v && typeof v === "object") { const d = { ...empty }; for (const f of detailFields) if (typeof v[f.id] === "string") d[f.id] = v[f.id].slice(0, f.max); put({ ...state, d }); } } catch { /* private mode */ } };
/** Arabic digits become Latin ones, spaces and dashes go. */
export const cleanPhone = (v: string) => v.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[^\d+]/g, "");
export function detailErrors(d: Details): Partial<Record<keyof Details, string>> {
  const e: Partial<Record<keyof Details, string>> = {};
  if (d.name.trim().length < 3) e.name = "Enter your full name.";
  if (!/^(01[0125]\d{8}|(\+|00)\d{10,14})$/.test(cleanPhone(d.phone))) e.phone = "Enter a valid mobile number, like 01012345678.";
  if (d.university.trim().length < 2) e.university = "Enter your university or school.";
  if (d.major.trim().length < 2) e.major = "Enter your faculty and major.";
  if (d.city.trim().length < 2) e.city = "Enter your city and area.";
  return e;
}
export const details = {
  set(v: Partial<Details>) { const d = { ...state.d, ...v }; put({ ...state, d }); try { localStorage.setItem(K, JSON.stringify(d)); } catch { /* private mode */ } },
  /** Shows what is missing and returns false until every field is right. */
  check() { const bad = Object.keys(detailErrors(state.d)); put({ ...state, tried: true }); return !bad.length; },
};
export const useDetails = () => useSyncExternalStore((f) => { subs.add(f); load(); return () => { subs.delete(f); }; }, () => state, () => start);
