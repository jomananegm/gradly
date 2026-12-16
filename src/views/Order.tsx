"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { CartLine, SendOrder, Summary } from "@/components/Cart";
import { ProductCard } from "@/components/ProductCard";
import { getProduct } from "@/data/products";
import { cart, useCart } from "@/lib/cart";
import { useDetails } from "@/lib/details";
import { orderMessage } from "@/lib/whatsapp";
export function OrderView() {
  const { items, count } = useCart();
  const { d } = useDetails();
  const [ok, setOk] = useState(false);
  const [sure, setSure] = useState(false);
  const extra = [...new Set(items.flatMap((i) => getProduct(i.slug)!.pairs))].filter((s) => !items.some((i) => i.slug === s)).slice(0, 4);
  return (
    <div className="gutter pb-24 pt-28 lg:pt-36"><h1 className="display-lg">Your order</h1>
      {!items.length ? <div className="mt-6"><p className="max-w-[46ch] text-navy/85">There is nothing here yet. Pick a piece, or start with your major.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-navy">Shop all pieces</Link><Link href="/customize" className="btn btn-line">Customize a piece</Link></div></div> : (
        <><p className="mt-3 text-navy/85">{count} {count === 1 ? "piece" : "pieces"}. Fill in your details and send it to us on WhatsApp.</p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]"><div><ul className="border-t border-silver pt-5">{items.map((i) => <CartLine key={i.key} item={i} full />)}</ul><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><Link href="/shop" className="link py-2">Continue shopping</Link>{sure ? <span className="flex items-center gap-4">Remove everything?<button type="button" className="heading min-h-11 text-burgundy" onClick={() => { cart.clear(); setSure(false); }}>Remove all</button><button type="button" className="min-h-11" onClick={() => setSure(false)}>Keep</button></span> : <button type="button" className="min-h-11 text-sm" onClick={() => setSure(true)}>Clear order</button>}</div></div>
            <aside className="self-start bg-white p-5 lg:sticky lg:top-28 lg:p-7"><h2 className="heading mb-4 text-lg">Summary</h2><Summary items={items} /><div className="mt-5"><SendOrder items={items} /></div>
              <details className="mt-4 border-t border-silver pt-2"><summary className="min-h-11 py-2.5">See the message</summary><pre className="max-h-72 overflow-auto whitespace-pre-wrap bg-mist p-3 font-sans text-sm" data-testid="message">{orderMessage(items, d)}</pre><button type="button" className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm" onClick={async () => { try { await navigator.clipboard.writeText(orderMessage(items, d)); setOk(true); setTimeout(() => setOk(false), 1800); } catch { /* text stays selectable */ } }}>{ok ? <><Check size={16} />Copied</> : <><Copy size={16} />Copy message</>}</button></details></aside></div>
          {extra.length > 0 && <section className="mt-20"><h2 className="display-md">Goes with what you picked</h2><div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{extra.map((s) => <ProductCard key={s} product={getProduct(s)!} />)}</div></section>}</>)}
    </div>
  );
}
