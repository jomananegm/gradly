"use client";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

/** Traps focus, closes on Escape, stops the page behind from scrolling, returns focus. */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),input,select,textarea")].filter((x) => x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === ref.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = overflow; back?.focus?.({ preventScroll: true }); };
  }, [open]);
  return ref;
}

/** Accessible side panel: traps focus, closes on Escape, returns focus. */
export function Panel({ open, onClose, title, children, footer, side = "right" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; side?: "right" | "left" }) {
  const ref = useDialog(open, onClose);
  const x = side === "right" ? "100%" : "-100%";
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div className="absolute inset-0 bg-deep/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} />
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} initial={{ x }} animate={{ x: 0 }} exit={{ x }} transition={{ type: "tween", duration: 0.42, ease: [0.22, 0.8, 0.24, 1] }}
            className={`absolute inset-y-0 ${side === "right" ? "right-0" : "left-0"} flex w-full max-w-[460px] flex-col bg-mist text-navy outline-none`}>
            <div className="flex items-center justify-between border-b border-silver px-5 py-3">
              <h2 className="heading text-lg">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="-me-2 grid size-11 place-items-center"><X size={22} /></button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
            {footer && <div className="border-t border-silver bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
