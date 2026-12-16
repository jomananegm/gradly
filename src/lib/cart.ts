"use client";
import { useSyncExternalStore } from "react";
import { commerce } from "@/data/config";
import { getProduct } from "@/data/products";
import { colors } from "@/data/taxonomy";
import type { CartItem, Selection } from "./types";

/**
 * Local cart. Kept apart from the interface so a real backend can replace it:
 * swap load/save for API calls and leave the hook's shape alone.
 */
const KEY = "gradly.cart.v1";
const EMPTY: CartItem[] = [];
let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

export const itemKey = (s: Selection) =>
  [s.slug, s.color, s.size, s.faculty, s.major, s.design, s.year, s.name.trim(), s.phrase?.trim(), s.sleeve?.trim(), s.school?.trim(), [...s.patches].sort().join("+")].join("|");

/** Drops anything that no longer matches the catalogue, so an old saved cart never breaks the page. */
export function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((i): i is CartItem => {
    const p = i && typeof i === "object" ? getProduct(i.slug) : undefined;
    return !!p && i.color in colors && p.colors.some((c) => c.id === i.color) && !!p.sizes[i.size as keyof typeof p.sizes]
      && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= commerce.maxQty && typeof i.name === "string" && Array.isArray(i.patches);
  });
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { items = sanitize(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { items = []; }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    try { items = sanitize(JSON.parse(e.newValue || "[]")); } catch { items = []; }
    listeners.forEach((l) => l());
  });
}
function set(next: CartItem[]) {
  items = next;
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode: cart lasts for this visit */ }
  listeners.forEach((l) => l());
}
const clamp = (n: number) => Math.max(1, Math.min(commerce.maxQty, n));

export const cart = {
  add(s: Selection) {
    load();
    if (!s.color || !s.size) return;
    const key = itemKey(s);
    const hit = items.find((i) => i.key === key);
    set(hit ? items.map((i) => (i.key === key ? { ...i, qty: clamp(i.qty + s.qty) } : i))
      : [...items, { ...s, color: s.color, size: s.size, name: s.name.trim(), key }]);
  },
  setQty(key: string, qty: number) { set(items.map((i) => (i.key === key ? { ...i, qty: clamp(qty) } : i))); },
  remove(key: string) { set(items.filter((i) => i.key !== key)); },
  clear() { set([]); },
};
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useCart() {
  const list = useSyncExternalStore(subscribe, () => { load(); return items; }, () => EMPTY);
  return { items: list, count: list.reduce((t, i) => t + i.qty, 0) };
}

/** Cart drawer open state, shared without a provider. */
let open = false;
const ol = new Set<() => void>();
export const drawer = { set(v: boolean) { open = v; ol.forEach((l) => l()); } };
export const useDrawer = () => useSyncExternalStore((l) => { ol.add(l); return () => { ol.delete(l); }; }, () => open, () => false);
