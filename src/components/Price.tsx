import { formatPrice, isDemo } from "@/lib/pricing";
export function Price({ amount, className = "" }: { amount: number; className?: string }) {
  return <span className={`whitespace-nowrap tabular-nums ${className}`}>{formatPrice(amount)}{isDemo && <span className="ms-1.5 text-[.8em] opacity-70">demo price</span>}</span>;
}
