"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Dices, ImagePlus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { tossCaps } from "@/components/CapToss";
import { Qty } from "@/components/Cart";
import { DetailsForm, checkDetails } from "@/components/DetailsForm";
import { Garment } from "@/components/Garment";
import { Garment3D } from "@/components/Garment3D";
import { Img } from "@/components/Img";
import { PatchPicker } from "@/components/PatchPicker";
import { PrintArt } from "@/components/PrintArt";
import { SendFlow } from "@/components/SendFlow";
import { SizePicker } from "@/components/SizePicker";
import { Crest, MarkIcon } from "@/components/Stitch";
import { Swatches } from "@/components/Swatches";
import { commerce, defaultYear, years } from "@/data/config";
import { phrases } from "@/data/inspo";
import { getColor, getProduct, products } from "@/data/products";
import { colors, designs, faculties, getFaculty, getMajor, needsMajor } from "@/data/taxonomy";
import { track } from "@/lib/analytics";
import { cart, drawer } from "@/lib/cart";
import { useDetails } from "@/lib/details";
import { photo, toFile, usePhoto } from "@/lib/photo";
import { readMajor, saveMajor } from "@/lib/prefs";
import { cleanName, isValid, validate, type Errors } from "@/lib/validation";
import { orderMessage } from "@/lib/whatsapp";
import type { CartItem, DesignId, Selection } from "@/lib/types";
import { isPrint } from "@/three/prints";
import type { ViewerApi } from "@/three/scenes";

const order = ["product", "color", "design", "faculty", "major", "name", "phrase", "sleeve", "year", "patches", "size", "qty"] as const;
const tidy = (v: string, n: number) => v.replace(/\s+/g, " ").slice(0, n);
function Step({ id, title, error, children }: { id: string; title: string; error?: string; children: React.ReactNode }) {
  return <section id={`c-${id}`} tabIndex={-1} className="scroll-mt-[46vh] border-b border-silver py-6 outline-none first:pt-0 lg:scroll-mt-28"><h2 className="heading mb-3 text-xl">{title}</h2>{children}{error && <p className="err mt-2" role="alert">{error}</p>}</section>;
}
export function CustomizeView() {
  const q = useSearchParams();
  const start = getProduct(q.get("product")) ?? getProduct("capital-hoodie")!;
  const wantMajor = getMajor(q.get("faculty") ?? "business", q.get("major"));
  const [sel, setSel] = useState<Selection>(() => ({
    slug: start.slug, color: getColor(start, q.get("color")).id, size: null, qty: 1, faculty: getFaculty(q.get("faculty"))?.slug ?? "business", major: wantMajor?.slug ?? null, year: defaultYear,
    design: (designs.find((d) => d.id === q.get("design"))?.id ?? (wantMajor || q.get("faculty") ? "crest" : "retro")) as DesignId, name: cleanName(q.get("name") ?? ""), patches: [], phrase: "", sleeve: "", school: "",
  }));
  const [view, setView] = useState<"front" | "back" | "model">(q.get("view") === "front" ? "front" : "back");
  const [err, setErr] = useState<Errors>({});
  const [pnote, setPnote] = useState("");
  const viewer = useRef<ViewerApi | null>(null), file = useRef<HTMLInputElement>(null);
  const pic = usePhoto(), { d } = useDetails();
  const p = getProduct(sel.slug)!, f = getFaculty(sel.faculty), m = getMajor(sel.faculty, sel.major), dark = colors[sel.color!].thread === "gold", majorish = needsMajor(sel.design);
  const set = (v: Partial<Selection>, show?: "front" | "back") => { setSel((s) => ({ ...s, ...v })); if (show) setView((o) => (o === "model" && show === "back" ? o : show)); setErr((e) => { const n = { ...e }; Object.keys(v).forEach((k) => delete n[(k === "slug" ? "product" : k) as keyof Errors]); if ("design" in v) { delete n.major; delete n.faculty; } return n; }); };
  useEffect(() => { if (q.get("major")) return; const r = readMajor(); if (r && getMajor(r[0], r[1])) setSel((s) => (s.major ? s : { ...s, faculty: r[0], major: r[1] })); }, [q]);
  useEffect(() => { if (view === "model" && p.backKind !== "hoodie") setView("back"); }, [view, p]);
  const shown = useMemo(() => (sel.name || !isPrint(sel.design) || view === "front" ? sel : { ...sel, name: "Your name" }), [sel, view]);
  const check = () => { const e = validate(sel, "customize"); setErr(e); if (isValid(e)) return true; const k = order.find((x) => e[x]); const el = document.getElementById(`c-${k}`); el?.scrollIntoView({ block: "start", behavior: "smooth" }); el?.focus({ preventScroll: true }); return false; };
  const clean = (): Selection => (majorish ? sel : { ...sel, faculty: null, major: null });
  const add = () => { if (!check()) return; cart.add(clean()); track("add_to_cart", { item: sel.slug, customized: true }); tossCaps(0.5, 1); drawer.set(true); };
  const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
  const surprise = () => { const x = Math.random() < 0.65 ? getProduct("capital-hoodie")! : any(products), d = any(designs.filter((k) => k.id !== sel.design)); set({ slug: x.slug, color: any(x.colors).id, design: d.id, faculty: "business", major: any(faculties[0].majors).slug, phrase: any(phrases), size: sel.size && x.sizes[sel.size] !== "off" ? sel.size : null }, "back"); tossCaps(Math.random(), 1); };
  const pick = async (l: FileList | null) => { if (!l?.[0]) return; setPnote(""); try { await photo.set(l[0]); set({ design: "photo" }, "back"); } catch { setPnote("This picture did not open. Try a JPG or a screenshot of it."); } };
  const shots = async () => { const s = viewer.current?.snap() ?? []; const out = await Promise.all(s.map(async (c, i) => { const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; const x = o.getContext("2d")!; x.fillStyle = "#d8dce2"; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0); return toFile(o, `gradly-${i ? "front" : "back"}.jpg`); })); const own = sel.design === "photo" ? photo.file() : null; return own ? [...out, own] : out; };
  const choice = (on: boolean) => `chip border ${on ? "border-navy bg-white shadow-[inset_0_0_0_1px_#101a30]" : "border-silver"}`;
  return (
    <div className="pt-[68px] lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:pt-20">
      <div className="sticky top-0 z-20 h-[46svh] bg-tile lg:h-[100vh]">
        <div className="absolute inset-0 bottom-14 lg:bottom-0">{view === "model" ? <Garment product={p} sel={shown} view="back" /> : <Garment3D touch product={p} sel={shown} view={view} viewer={viewer} toggle="left-3 -bottom-11 lg:bottom-8 lg:left-8" />}</div>
        {view !== "front" && majorish && !m && <p className="absolute inset-x-4 bottom-20 mx-auto max-w-xs bg-navy px-4 py-3 text-center text-sm text-ivory">Choose your major to see it stitched here.</p>}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 bg-mist p-1 shadow-md lg:bottom-8" role="group" aria-label="Preview side">{([...(["back", "front"] as const), ...(p.backKind === "hoodie" ? (["model"] as const) : [])]).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="heading min-h-11 whitespace-nowrap px-4 text-sm font-bold transition-colors aria-pressed:bg-navy aria-pressed:text-ivory sm:px-6">{v === "model" ? "On body" : v === "back" ? "Back" : "Front"}</button>)}</div>
      </div>
      <div className="min-w-0"><div className="gutter pb-8 pt-7 lg:px-12 lg:pt-12">
        <h1 className="display-lg">Make your hoodie</h1>
        <p className="mt-5 max-w-[46ch] text-navy/80">Pick the piece, the colour and the design. We send you the final layout to approve before we make it.</p>
        <button type="button" onClick={surprise} className="btn btn-burgundy mb-9 mt-5"><Dices size={20} />Surprise me</button>
        <Step id="product" title="Piece" error={err.product}>
          <div className="rail -mx-4 gap-2 px-4 [scroll-padding-inline:1rem] sm:mx-0 sm:px-0" dir="ltr">{[...products].sort((a, b) => Number(b.slug === "capital-hoodie") - Number(a.slug === "capital-hoodie") || a.order - b.order).map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === sel.slug} onClick={() => set({ slug: x.slug, color: x.colors.some((c) => c.id === sel.color) ? sel.color : x.colors[0].id, size: sel.size && x.sizes[sel.size] !== "off" ? sel.size : null })} className={`${choice(x.slug === sel.slug)} mb-1 w-24 p-1.5`}><Img src={x.colors[0].front} alt="" sizes="96px" className="aspect-[4/5] w-full object-contain" /><span className="mt-1 block text-center text-[13px] leading-tight">{x.name.replace(/^The |^Faculty (?=Varsity)/, "")}</span></button>)}</div>
        </Step>
        <Step id="color" title="Colour" error={err.color}><div className="-ms-1"><Swatches name="Colour" size={40} options={p.colors.map((c) => c.id)} value={sel.color} onChange={(c) => set({ color: c })} /></div><p className="mt-1 text-sm">{colors[sel.color!].name}</p></Step>
        <Step id="design" title="Back design" error={err.design}>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">{designs.map((d) => <button key={d.id} type="button" data-design={d.id} aria-pressed={sel.design === d.id} onClick={() => set({ design: d.id }, "back")} className={`${choice(sel.design === d.id)} text-start`}>
            <span className="block p-2.5" style={{ background: colors[sel.color!].hex }}>{isPrint(d.id) ? <PrintArt width={220} dark={dark} sel={{ ...sel, design: d.id, name: sel.name || "Your name", phrase: "" }} className="w-full" /> : <Crest animate={false} design={d.id} faculty={f?.name ?? "Business"} major={m?.name ?? "Finance"} mark={m?.mark ?? "finance"} year={sel.year ?? defaultYear} thread={colors[sel.color!].thread} className="w-full" title={d.name} />}</span>
            <span className="heading block px-2 pt-2 text-sm leading-snug">{d.name}</span><span className="block px-2 pb-2 text-[12.500px] leading-snug text-navy/75">{d.line}</span></button>)}</div>
          {sel.design === "photo" && <div className="mt-4 flex flex-wrap items-center gap-3"><input ref={file} type="file" accept="image/*" className="sr-only" aria-label="Your childhood photo" data-testid="photo-file" onChange={(e) => { void pick(e.target.files); e.target.value = ""; }} /><button type="button" onClick={() => file.current?.click()} className="btn btn-navy"><ImagePlus size={19} />{pic ? "Change photo" : "Upload your childhood photo"}</button>{pic && <button type="button" onClick={() => photo.clear()} className="inline-flex min-h-11 items-center gap-1.5 px-2"><X size={17} />Remove</button>}<p className="basis-full text-sm">Your photo stays on your device until you send it.</p>{pnote && <p className="err" role="alert">{pnote}</p>}</div>}
        </Step>
        {majorish && <><Step id="faculty" title="Faculty" error={err.faculty}><label className="sr-only" htmlFor="c-fac">Faculty</label><select id="c-fac" dir="ltr" className="field" value={sel.faculty ?? ""} onChange={(e) => { const n = getFaculty(e.target.value)!; set({ faculty: n.slug, major: n.majors.length === 1 ? n.majors[0].slug : null }, "back"); }}>{faculties.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></Step>
          <Step id="major" title="Major" error={err.major}><div className="grid grid-cols-2 gap-2" dir="ltr">{f?.majors.map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === sel.major} onClick={() => { set({ major: x.slug }, "back"); saveMajor(f.slug, x.slug); }} className={`${choice(x.slug === sel.major)} flex min-h-14 items-center gap-3 px-3 py-2 text-start`}><MarkIcon mark={x.mark} className="size-8 shrink-0" /><span className="text-[.95rem] leading-tight">{x.name}</span></button>)}</div></Step></>}
        <Step id="name" title="Name" error={err.name}>
          <label htmlFor="c-nm" className="mb-1 flex justify-between text-sm"><span>Arabic or English</span><span className="tabular-nums">{sel.name.length}/{commerce.nameMaxLength}</span></label>
          <input id="c-nm" dir="auto" autoComplete="off" className="field !min-h-16 !text-2xl font-bold" maxLength={commerce.nameMaxLength} value={sel.name} placeholder="Nour" aria-invalid={!!err.name} onChange={(e) => set({ name: cleanName(e.target.value) })} />
          <p className="mt-2 text-sm">Goes on the chest{isPrint(sel.design) && " and in the back design"}.</p>
        </Step>
        {isPrint(sel.design) && <Step id="phrase" title="Line on the back" error={err.phrase}><input id="c-ph" aria-label="Line on the back" dir="auto" autoComplete="off" className="field" maxLength={commerce.phraseMaxLength} value={sel.phrase} placeholder="Class dismissed" onChange={(e) => set({ phrase: tidy(e.target.value, commerce.phraseMaxLength) }, "back")} /><div className="mt-3 flex flex-wrap gap-2">{phrases.map((t) => <button key={t} type="button" aria-pressed={sel.phrase === t} onClick={() => set({ phrase: sel.phrase === t ? "" : t }, "back")} className="chip min-h-11 border border-silver bg-white px-3 text-sm aria-pressed:bg-navy aria-pressed:text-ivory">{t}</button>)}</div></Step>}
        <Step id="sleeve" title="Sleeve and school" error={err.sleeve}><div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="c-sl" className="mb-1 block text-sm">Number, class or initials</label><input id="c-sl" dir="auto" autoComplete="off" className="field" maxLength={commerce.sleeveMaxLength} value={sel.sleeve} placeholder="3B" onChange={(e) => set({ sleeve: tidy(e.target.value, commerce.sleeveMaxLength) }, "front")} /></div><div><label htmlFor="c-sc" className="mb-1 block text-sm">School or university on the print</label><input id="c-sc" dir="auto" className="field" maxLength={24} value={sel.school} onChange={(e) => set({ school: tidy(e.target.value, 24) }, "back")} /></div></div></Step>
        <Step id="year" title="Class of" error={err.year}><div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Class year">{years.map((y) => <button key={y} type="button" role="radio" aria-checked={sel.year === y} onClick={() => set({ year: y }, "back")} className={`chip heading min-h-12 border px-4 ${sel.year === y ? "border-navy bg-navy text-ivory" : "border-[#8d95a3]"}`}>{y}</button>)}</div></Step>
        <Step id="patches" title="Patches" error={err.patches}><PatchPicker value={sel.patches} year={sel.year ?? defaultYear} onChange={(v) => set({ patches: v }, "front")} /></Step>
        <Step id="size" title="Size"><div><SizePicker id="c-size-g" product={p} value={sel.size} onChange={(s) => set({ size: s })} error={err.size} /></div><Link href="/size-guide" className="link mt-1 inline-block py-2 text-sm">Find your size</Link></Step>
        <Step id="qty" title="Quantity" error={err.qty}><div className="flex flex-wrap items-center gap-4"><span dir="ltr"><Qty value={sel.qty} label="Quantity" onChange={(n) => set({ qty: n })} /></span><Link href="/batch" className="link py-2 text-sm">Ordering for the whole class?</Link></div></Step>
        <Step id="details" title="Your details"><DetailsForm className="sm:grid-cols-2" /></Step>
      </div>
      <div className="sticky bottom-0 z-30 border-t border-silver bg-mist pb-[env(safe-area-inset-bottom)]"><div className="grid grid-cols-2 gap-3 px-4 py-3 lg:px-12"><button type="button" onClick={add} data-testid="custom-add" className="btn btn-navy !px-2">Add to order</button><SendFlow testId="custom-send" label="Send on WhatsApp" className="!px-2 max-sm:!text-[.86rem]" ready={() => check() && checkDetails()} message={(l) => orderMessage([{ ...clean(), size: sel.size ?? "M", color: sel.color!, key: "" } as CartItem], d) + (l?.length ? `\n\nPreview:\n${l.join("\n")}` : "")} files={shots} onSent={() => track("begin_checkout", { custom: true })} /></div></div></div>
    </div>
  );
}
