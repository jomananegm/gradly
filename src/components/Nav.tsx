"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { categories, collections } from "@/data/taxonomy";
import { site } from "@/data/config";
import { useTone } from "@/lib/motion";
import { drawer, useCart } from "@/lib/cart";
import { Emblem, Wordmark } from "./Logo";
import { Img } from "./Img";

const main = [
  { href: "/shop", label: "Shop", image: "campaigns/rack" }, { href: "/collections", label: "Collections", image: "campaigns/back-crest" },
  { href: "/customize", label: "Customize", image: "details/emblem" }, { href: "/fitting-room", label: "Fitting room", image: "lookbook/set-navy" }, { href: "/ideas", label: "ابعت فكرتك", image: "inspo/cassette" }, { href: "/lookbook", label: "Lookbook", image: "lookbook/varsity-skirt" },
  { href: "/batch", label: "Batch orders", image: "campaigns/batch" }, { href: "/about", label: "About", image: "campaigns/plaque" },
];
/** Pages whose first screen is a dark photo or colour field. */
const overDark = (p: string) => p === "/" || p === "/lookbook" || p === "/ideas" || p === "/batch" || p.startsWith("/faculty/business") || p.startsWith("/collections/") || p === "/about";

export function Nav() {
  const path = usePathname() || "/";
  const { count } = useCart();
  const [top, setTop] = useState(true);
  const [hide, setHide] = useState(false);
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState<null | "Shop" | "Collections">(null);
  const last = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => { setMenu(false); setDrop(null); setHide(false); }, [path]);
  useEffect(() => {
    const on = () => { const y = window.scrollY; setTop(y < 24); if (Math.abs(y - last.current) > 8) { setHide(y > last.current && y > 400); last.current = y; } };
    on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = "hidden"; sheet.current?.querySelector("a")?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenu(false); btn.current?.focus(); }
      if (e.key === "Tab" && sheet.current && btn.current) {
        const f = [btn.current, ...sheet.current.querySelectorAll<HTMLElement>("a")]; const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    window.addEventListener("keydown", k); return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [menu]);
  useEffect(() => { if (!drop) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setDrop(null); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [drop]);

  const clear = top && overDark(path) && !drop;
  const tone = useTone();
  const light = (clear && !(path === "/" && tone === "dark")) || menu;
  const item = (l: string, href: string) => (
    <Link href={href} onMouseEnter={() => setDrop(l === "Shop" || l === "Collections" ? l : null)} aria-current={path.startsWith(href) ? "page" : undefined}
      className="heading relative py-3 text-[.92rem] after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100">{l}</Link>
  );
  return (
    <>
      <header onMouseLeave={() => setDrop(null)} className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color] duration-400 ease-cloth ${hide && !menu ? "-translate-y-full focus-within:translate-y-0" : ""} ${light ? "text-ivory" : "text-navy"} ${clear || menu ? "bg-transparent" : "bg-mist shadow-[0_1px_0_#c6cbd2]"}`}>
        <div className="gutter grid h-[68px] grid-cols-[1fr_auto_1fr] items-center lg:h-20">
          <div className="flex items-center gap-8">
            <button ref={btn} type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={menu ? "Close menu" : "Open menu"} className="-ms-2.5 grid size-11 place-items-center lg:hidden">{menu ? <X size={24} /> : <Menu size={24} />}</button>
            <nav aria-label="Main" className="hidden gap-8 lg:flex">{item("Shop", "/shop")}{item("Collections", "/collections")}{item("Batch orders", "/batch")}</nav>
          </div>
          <Link href="/" aria-label="GRADLY home" className="flex items-center gap-3"><Emblem tone={light ? "silver" : "navy"} className="h-11 w-auto lg:h-[3.4rem]" /><Wordmark tone={light ? "silver" : "navy"} className="hidden h-[18px] w-auto sm:block" /></Link>
          <div className="flex items-center justify-end gap-8">
            <nav aria-label="More" className="hidden gap-5 whitespace-nowrap lg:flex xl:gap-8">{item("Customize", "/customize")}{item("Fitting room", "/fitting-room")}{item("ابعت فكرتك", "/ideas")}{item("Lookbook", "/lookbook")}</nav>
            <button type="button" onClick={() => drawer.set(true)} aria-label={`Open your order, ${count} ${count === 1 ? "piece" : "pieces"}`} className="relative -me-2.5 grid size-11 place-items-center">
              <ShoppingBag size={22} />
              <AnimatePresence>{count > 0 && <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className={`heading absolute right-0 top-0.5 grid size-5 place-items-center rounded-full text-xs ${light ? "bg-ivory text-navy" : "bg-burgundy text-ivory"}`}>{count}</motion.span>}</AnimatePresence>
            </button>
          </div>
        </div>
        <AnimatePresence>
          {drop && (
            <motion.div key="drop" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.32, ease: [0.22, 0.8, 0.24, 1] }} className="absolute inset-x-0 top-full hidden overflow-hidden bg-mist text-navy shadow-[0_24px_40px_-24px_rgba(10,17,34,.35)] lg:block">
              <div className="gutter grid grid-cols-[1fr_auto] gap-12 pb-10 pt-4">
                <ul className="space-y-1">
                  {(drop === "Shop" ? [{ slug: "", name: "Shop all" }, ...categories] : collections).map((c) => <li key={c.slug}><Link href={drop === "Shop" ? `/shop${c.slug && "/" + c.slug}` : `/collections/${c.slug}`} className="display-md block py-1 transition-[padding] duration-300 hover:ps-4">{c.name}</Link></li>)}
                </ul>
                <Link href="/faculty/business" className="relative block h-72 w-[30rem] overflow-hidden"><Img src="campaigns/pair" alt="" sizes="480px" className="h-full w-full object-cover object-[50%_20%]" /><span className="absolute inset-0 bg-gradient-to-t from-deep/80 to-transparent" /><span className="heading absolute bottom-4 left-4 text-ivory">See the Business Faculty edition</span></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div ref={sheet} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-navy pt-[84px] text-ivory lg:hidden" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }}>
            <ul className="gutter flex-1">
              {main.map((m, i) => (
                <li key={m.href} className="overflow-hidden border-b border-ivory/15">
                  <motion.div initial={{ y: "70%" }} animate={{ y: 0 }} transition={{ delay: 0.08 + i * 0.035, duration: 0.45, ease: [0.22, 0.8, 0.24, 1] }}>
                    <Link href={m.href} onClick={() => setMenu(false)} className="flex items-center justify-between py-2.5"><span className="font-display text-[2.7rem] font-medium leading-none tracking-tight">{m.label}</span><span className="h-14 w-20 overflow-hidden"><Img src={m.image} alt="" sizes="80px" className="h-full w-full object-cover" /></span></Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <div className="gutter grid grid-cols-2 gap-x-6 py-7">
              {[["/size-guide", "Size guide"], ["/faq", "FAQ"], ["/contact", "Contact"], ["/shipping", "Shipping"]].map(([h, l]) => <Link key={h} href={h} onClick={() => setMenu(false)} className="py-2.5">{l}</Link>)}
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="py-2.5">Instagram</a><a href={site.tiktok.url} target="_blank" rel="noopener noreferrer" className="py-2.5">TikTok</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
