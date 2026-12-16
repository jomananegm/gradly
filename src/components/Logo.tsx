import { asset } from "@/lib/assets";
/** The supplied GRADLY logo, separated from its background. Never redraw it. See docs/ASSETS.md. */
export function Emblem({ tone = "silver", className }: { tone?: "silver" | "navy"; className?: string }) {
  return <img src={asset(`brand/emblem-${tone}-s.webp`)} width={260} height={192} alt="" className={className} draggable={false} />;
}
export function Wordmark({ tone = "silver", className }: { tone?: "silver" | "navy"; className?: string }) {
  return <img src={asset(`brand/wordmark-${tone}-s.webp`)} width={400} height={66} alt="GRADLY" className={className} draggable={false} />;
}
export function FullLogo({ className }: { className?: string }) {
  return <img src={asset("brand/logo-silver.webp")} width={920} height={840} alt="GRADLY" className={className} loading="lazy" draggable={false} />;
}
