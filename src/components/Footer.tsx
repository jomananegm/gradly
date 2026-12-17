import Link from "next/link";
import { categories } from "@/data/taxonomy";
import { site } from "@/data/config";
import { waLink } from "@/lib/whatsapp";
import { FullLogo } from "./Logo";

const cols: [string, [string, string][]][] = [
  ["Shop", [["/shop", "Shop all"], ...categories.map((c) => [`/shop/${c.slug}`, c.name] as [string, string])]],
  ["GRADLY", [["/faculty", "Faculties"], ["/customize", "Customize"], ["/fitting-room", "Fitting room"], ["/ideas", "Send your idea"], ["/batch", "Batch orders"], ["/lookbook", "Lookbook"], ["/about", "About"]]],
  ["Help", [["/size-guide", "Size guide"], ["/faq", "FAQ"], ["/contact", "Contact"], ["/shipping", "Shipping"], ["/returns", "Returns"], ["/privacy", "Privacy"]]],
];
export function Footer() {
  return (
    <footer className="bg-navy text-ivory">
      <div className="gutter grid gap-12 pb-10 pt-16 lg:grid-cols-[1.1fr_2fr] lg:pt-24">
        <div>
          <FullLogo className="w-52 lg:w-72" />
          <p className="mt-6 font-display text-2xl leading-tight">{site.promise}</p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {cols.map(([t, l]) => <nav key={t} aria-label={t}><h2 className="heading">{t}</h2><ul className="mt-3">{l.map(([h, n]) => <li key={h}><Link href={h} className="inline-block py-1.5 text-ivory/80 transition-colors hover:text-ivory">{n}</Link></li>)}</ul></nav>)}
          <div><h2 className="heading">Talk to us</h2><ul className="mt-3 text-ivory/80">
            <li><a className="inline-block py-1.5 hover:text-ivory" href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp {site.whatsapp.display}</a></li>
            <li><a className="inline-block py-1.5 hover:text-ivory" href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a className="inline-block py-1.5 hover:text-ivory" href={site.tiktok.url} target="_blank" rel="noopener noreferrer">TikTok</a></li></ul></div>
        </div>
      </div>
      <div className="gutter border-t border-ivory/15 py-5 text-sm text-ivory/75">
        <p>Photos are sample visuals, so the final piece can vary slightly. We confirm every order with you on WhatsApp.</p>
        <p className="mt-1">{new Date().getFullYear()} GRADLY, Egypt</p>
      </div>
    </footer>
  );
}
