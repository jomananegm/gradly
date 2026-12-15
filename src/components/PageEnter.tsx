"use client";
import { motion } from "framer-motion";
import { Emblem } from "./Logo";
/** The new page is already there. A navy cloth lifts off it in under half a second and never catches clicks. */
export function PageEnter({ children, first }: { children: React.ReactNode; first?: boolean }) {
  return (
    <>
      {!first && <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-navy motion-reduce:hidden" initial={{ clipPath: "inset(0 0 0% 0)" }} animate={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.36, ease: [0.7, 0, 0.2, 1] }}><Emblem className="w-28" /></motion.div>}
      {children}
    </>
  );
}
