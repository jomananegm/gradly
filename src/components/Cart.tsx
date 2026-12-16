"use client";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { commerce } from "@/data/config";
import { getColor, getProduct } from "@/data/products";
import { colors, getFaculty, getMajor } from "@/data/taxonomy";
import { cart, drawer, useCart, useDrawer } from "@/lib/cart";
import { describeItem, orderMessage, waLink } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import type { CartItem } from "@/lib/types";
import { useDetails } from "@/lib/details";
import { DetailsForm, checkDetails } from "./DetailsForm";
import { Panel } from "./Dialog";
import { Img } from "./Img";

export function Qty({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center border border-[#8d95a3] bg-white" role="group" aria-label={label}>
      <button type="button" className="grid size-11 place-items-center disabled:opacity-35" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="One less"><Minus size={16} /></button>
      <span className="heading min-w-8 text-center tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="grid size-11 place-items-center disabled:opacity-35" disabled={value >= commerce.maxQty} onClick={() => onChange(value + 1)} aria-label="One more"><Plus size={16} /></button>
    </div>
  );
}

export function CartLine({ item, full }: { item: CartItem; full?: boolean }) {
  const p = getProduct(item.slug)!;
  const c = getColor(p, item.color);
  const short = [colors[item.color].name, `Size ${item.size}`, getMajor(item.faculty, item.major)?.name ?? (getFaculty(item.faculty) ? `${getFaculty(item.faculty)!.name} Faculty` : null), item.name && `“${item.name}”`].filter(Boolean).join(", ");
  return (
    <li className="flex gap-4 border-b border-silver py-5 first:pt-0" data-testid="cart-line">
      <Link href={`/product/${p.slug}?color=${item.color}`} onClick={() => drawer.set(false)} className={`relative shrink-0 bg-tile ${full ? "h-40 w-32" : "h-28 w-[5.6rem]"}`}><Img src={c.front} alt={p.name} sizes="130px" className="h-full w-full object-contain p-1.5" /></Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3"><h3 className="heading">{p.name}</h3></div>
        {full ? <dl className="mt-2 grid gap-x-6 gap-y-0.5 text-sm sm:grid-cols-2">{describeItem(item).map(([k, v]) => <div key={k} className="flex gap-1.5"><dt className="text-navy/70">{k}:</dt><dd>{v}</dd></div>)}</dl> : <p className="mt-0.5 text-sm text-navy/80">{short}</p>}
        <div className="mt-3 flex items-center justify-between"><Qty value={item.qty} label={`Quantity of ${p.name}`} onChange={(n) => cart.setQty(item.key, n)} />
          <button type="button" onClick={() => cart.remove(item.key)} aria-label={`Remove ${p.name}`} className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm hover:text-burgundy"><Trash2 size={16} />Remove</button></div>
      </div>
    </li>
  );
}

export function Summary({ items }: { items: CartItem[] }) {
  const n = items.reduce((t, i) => t + i.qty, 0);
  return <p><span className="heading text-lg" data-testid="total">{n} {n === 1 ? "piece" : "pieces"}</span><span className="mt-1 block text-sm text-navy/80">Price and delivery are agreed with you on WhatsApp.</span></p>;
}

export function SendOrder({ items }: { items: CartItem[] }) {
  const { d } = useDetails();
  return (
    <div>
      <h3 className="heading mb-3 text-lg">Your details</h3><DetailsForm className="mb-5" />
      <a href={waLink(orderMessage(items, d))} target="_blank" rel="noopener noreferrer" data-testid="send-order" onClick={(e) => { if (!checkDetails()) { e.preventDefault(); return; } track("begin_checkout", { items: items.length }); }} className="btn btn-wa w-full">Send request on WhatsApp</a>
      <p className="mt-2.5 text-sm text-navy/80">Your order starts once we confirm it with you in the chat.</p>
    </div>
  );
}

export function CartDrawer() {
  const open = useDrawer();
  const { items, count } = useCart();
  const close = () => drawer.set(false);
  return (
    <Panel open={open} onClose={close} title={count ? `Your order (${count})` : "Your order"} footer={items.length ? (
      <div className="space-y-4"><Summary items={items} /><Link href="/order" onClick={close} className="btn btn-navy w-full">Review your order</Link></div>) : undefined}>
      {items.length ? <ul>{items.map((i) => <CartLine key={i.key} item={i} />)}</ul> : (
        <div className="py-10"><p className="display-md">Nothing in here yet.</p><p className="mt-3 text-navy/80">Start with your major and we will show you the pieces that go with it.</p>
          <div className="mt-6 grid gap-3"><Link href="/shop" onClick={close} className="btn btn-navy">Shop all pieces</Link><Link href="/faculty/business" onClick={close} className="btn btn-line">Find your major</Link></div></div>)}
    </Panel>
  );
}
