"use client";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
/** Uncovers an image from its lower edge once, the first time it scrolls into view. Content stays in the page for readers and search. */
export function Uncover({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ clipPath: "inset(12% 0% 0% 0%)" }} whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 1, delay, ease: [0.22, 0.8, 0.24, 1] }}>
      <motion.div className="h-full w-full" initial={{ scale: 1.07 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 1.3, delay, ease: [0.22, 0.8, 0.24, 1] }}>{children}</motion.div>
    </motion.div>
  );
}
