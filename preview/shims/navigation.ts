import { useMemo, useSyncExternalStore } from "react";
/* "/product/x?color=navy" is kept as "#p--product--x" in the address, and the query stays in memory. */
const decode = () => { const h = location.hash.slice(1); return h.startsWith("p--") ? "/" + h.slice(3).split("--").join("/") : "/"; };
let state = { path: decode(), query: "" };
const subs = new Set<() => void>();
export const enc = (p: string) => (p === "/" ? "#home" : "#p--" + p.slice(1).split("/").join("--"));
const queries = new Map<string, string>();
export function push(href: string) {
  const [p, q = ""] = href.split("?"); const path = p || "/"; queries.set(path, q);
  if (enc(path) === location.hash || (path === state.path)) { state = { path, query: q }; subs.forEach((s) => s()); if (enc(path) !== location.hash) location.hash = enc(path); window.scrollTo(0, 0); } else location.hash = enc(path);
}
window.addEventListener("hashchange", () => { const path = decode(); if (path === state.path) return; state = { path, query: queries.get(path) ?? "" }; subs.forEach((s) => s()); window.scrollTo(0, 0); });
const use = () => useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, () => state);
export const usePathname = () => use().path;
export const useSearchParams = () => { const s = use(); return useMemo(() => new URLSearchParams(s.query), [s.query]); };
export const useRouter = () => ({ push, replace: push, back: () => history.back() });
export const notFound = () => { throw new Error("not found"); };
