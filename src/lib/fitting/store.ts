"use client";
import { useSyncExternalStore } from "react";
import { limits } from "@/data/fitting";
import type { ColorId, Size } from "@/lib/types";
import { cleanOutfit, signature, type Outfit, type Slot } from "./catalog";
export interface Profile { height: string; weight: string; shape: string; tone: string; cut: string }
export interface Prefs { styles: string[]; likes: ColorId[]; avoids: ColorId[]; usual: string[]; fit: string; top: Size | ""; bottom: Size | "" }
export interface SavedLook { id: string; name: string; outfit: Outfit; at: number; result?: string; job?: string }
export interface Fit { profile: Profile; prefs: Prefs; outfit: Outfit; active: Slot; looks: SavedLook[]; done: boolean; /** AI job still running, kept so a refresh can pick it up. */ job: { id: string; outfit: Outfit } | null; /** Server copy of the photo. */ remote: string | null; /** AI pictures made on this device, newest first. */ results: { id: string; outfit: Outfit }[] }
const KEY = "gradly.fitting.v1";
export const blank: Fit = { profile: { height: "", weight: "", shape: "straight", tone: "wheat", cut: "any" }, prefs: { styles: [], likes: [], avoids: [], usual: [], fit: "regular", top: "", bottom: "" }, outfit: {}, active: "top", looks: [], done: false, job: null, remote: null, results: [] };
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 20) : []);
export function restore(v: unknown): Fit {
  if (!v || typeof v !== "object") return blank; const s = v as Partial<Fit>, p = (s.profile ?? {}) as Partial<Profile>, r = (s.prefs ?? {}) as Partial<Prefs>, str = (x: unknown, d: string) => (typeof x === "string" ? x.slice(0, 24) : d);
  return { profile: { height: str(p.height, ""), weight: str(p.weight, ""), shape: str(p.shape, "straight"), tone: str(p.tone, "wheat"), cut: str(p.cut, "any") }, prefs: { styles: strs(r.styles), likes: strs(r.likes) as ColorId[], avoids: strs(r.avoids) as ColorId[], usual: strs(r.usual), fit: str(r.fit, "regular"), top: str(r.top, "") as Size, bottom: str(r.bottom, "") as Size },
    outfit: cleanOutfit(s.outfit), active: (["outer", "top", "bottom", "set"] as const).find((x) => x === s.active) ?? "top", done: s.done === true, job: s.job && typeof s.job.id === "string" ? { id: s.job.id, outfit: cleanOutfit(s.job.outfit) } : null, remote: typeof s.remote === "string" ? s.remote : null, results: (Array.isArray(s.results) ? s.results : []).filter((r) => r && typeof r.id === "string").slice(0, 8).map((r) => ({ id: r.id, outfit: cleanOutfit(r.outfit) })),
    looks: (Array.isArray(s.looks) ? s.looks : []).filter((l) => l && typeof l.id === "string").slice(0, 24).map((l) => ({ id: l.id, name: str(l.name, "Look"), outfit: cleanOutfit(l.outfit), at: Number(l.at) || 0, result: typeof l.result === "string" ? l.result : undefined, job: typeof l.job === "string" ? l.job : undefined })).filter((l) => signature(l.outfit)) };
}
let state = blank, loaded = false; const subs = new Set<() => void>();
const load = () => { if (loaded || typeof window === "undefined") return; loaded = true; try { state = restore(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { /* private mode */ } };
export const fit = {
  get: () => { load(); return state; },
  set(v: Partial<Fit> | ((s: Fit) => Partial<Fit>)) { load(); state = { ...state, ...(typeof v === "function" ? v(state) : v) }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* lasts for this visit */ } subs.forEach((f) => f()); },
  reset() { state = blank; try { localStorage.removeItem(KEY); } catch { /* nothing stored */ } subs.forEach((f) => f()); },
};
export const useFit = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, fit.get, () => blank);
const digits = (v: string) => v.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[^\d]/g, "").slice(0, 3);
export const cleanNumber = digits;
export function profileErrors(p: Profile) {
  const e: Partial<Record<"height" | "weight", string>> = {}, [h0, h1] = limits.height, [w0, w1] = limits.weight, h = +p.height, w = +p.weight;
  if (!p.height || h < h0 || h > h1) e.height = `Enter your height in cm, from ${h0} to ${h1}.`;
  if (p.weight && (w < w0 || w > w1)) e.weight = `Enter a weight in kg, from ${w0} to ${w1}, or leave it empty.`;
  return e;
}
export const prefErrors = (p: Prefs) => { const e: Partial<Record<"styles" | "top" | "bottom", string>> = {}; if (!p.styles.length) e.styles = "Choose at least one style."; if (!p.top) e.top = "Choose your size in tops."; if (!p.bottom) e.bottom = "Choose your size in bottoms."; return e; };
