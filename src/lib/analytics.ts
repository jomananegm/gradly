"use client";
/** Sends events only when a real GA4 or Meta Pixel script is loaded. Silent otherwise. */
type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
const meta: Record<string, string> = { add_to_cart: "AddToCart", view_item: "ViewContent", begin_checkout: "InitiateCheckout", generate_lead: "Lead" };
export function track(event: "add_to_cart" | "view_item" | "begin_checkout" | "generate_lead" | "select_content", params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as W;
  w.gtag?.("event", event, params);
  if (meta[event]) w.fbq?.("track", meta[event], params);
}
