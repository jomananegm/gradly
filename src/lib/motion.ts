"use client";
import { useSyncExternalStore } from "react";
/** One switch for everything that moves by itself. Visitors can stop it, and the choice is remembered. */
const K = "gradly.motion.v1";
let paused = false, read = false;
const subs = new Set<() => void>();
const load = () => { if (!read && typeof window !== "undefined") { read = true; try { paused = localStorage.getItem(K) === "off"; } catch { /* private mode */ } } return paused; };
export const motionPrefs = {
  isPaused: () => load() || (typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches),
  toggle() { load(); paused = !paused; try { localStorage.setItem(K, paused ? "off" : "on"); } catch { /* private mode */ } subs.forEach((s) => s()); },
};
const sub = (l: () => void) => { subs.add(l); return () => { subs.delete(l); }; };
export const usePaused = () => useSyncExternalStore(sub, load, () => false);
const query = "(prefers-reduced-motion: reduce)";
/** Like framer's hook, but agrees with the server on the first render. */
export const useReducedMotion = () => useSyncExternalStore((l) => { const m = matchMedia(query); m.addEventListener("change", l); return () => m.removeEventListener("change", l); }, () => matchMedia(query).matches, () => false);
/** True when scenes may play by themselves. */
export function useAutoplay() { const reduce = useReducedMotion(); return !usePaused() && !reduce; }

/** The moving hero tells the navigation whether to use light or dark text. */
let tone: "light" | "dark" = "light";
const ts = new Set<() => void>();
export const setTone = (t: "light" | "dark") => { if (t !== tone) { tone = t; ts.forEach((s) => s()); } };
export const useTone = () => useSyncExternalStore((l) => { ts.add(l); return () => { ts.delete(l); }; }, () => tone, () => "light" as const);
