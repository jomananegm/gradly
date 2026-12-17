"use client";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Bookmark, Camera, Ruler, Shirt, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Details } from "@/components/fitting/Details";
import { Onboarding, type Step } from "@/components/fitting/Onboarding";
import { Pieces, sizeFor } from "@/components/fitting/Pieces";
import { Rack } from "@/components/fitting/Rack";
import { SavedLooks } from "@/components/fitting/SavedLooks";
import { Stage, type View } from "@/components/fitting/Stage";
import { Figure } from "@/components/fitting/Figure";
import { track } from "@/lib/analytics";
import { cart, drawer } from "@/lib/cart";
import { ApiError, aiReady, cancel, dropRemotePhoto, explain, follow, forgetAll, forgetPhoto, generate, syncLook, type Phase } from "@/lib/fitting/api";
import { getPiece, signature, wear, worn, type Outfit } from "@/lib/fitting/catalog";
import { pictures, usePicture } from "@/lib/fitting/photo";
import { fit, useFit, type SavedLook } from "@/lib/fitting/store";
import type { Dressed } from "@/lib/fitting/dress";
import type { ColorId } from "@/lib/types";

export function FittingRoomView() {
  const s = useFit(), q = useSearchParams(), photo = usePicture("photo");
  const [room, setRoom] = useState(false), [step, setStep] = useState<Step | null>(null), [single, setSingle] = useState(false), [view, setView] = useState<View>("me"), [tab, setTab] = useState<"pieces" | "details">("pieces");
  const [phase, setPhase] = useState<Phase | null>(null), [error, setError] = useState<{ text: string; next: string } | null>(null), [result, setResult] = useState<string | null>(null), [compare, setCompare] = useState(false), [looks, setLooks] = useState(false), [missing, setMissing] = useState(false), [said, setSaid] = useState(""), [ask, setAsk] = useState(false);
  const dressed = useRef<Dressed | null>(null), wanted = useRef<{ id: string; sig: string } | null>(null), stop = useRef<AbortController | null>(null), top = useRef<HTMLDivElement>(null), items = worn(s.outfit), shown = s.results.find((r) => r.id === result) ?? s.results[0] ?? null;
  const say = (t: string) => { setSaid(t); setTimeout(() => setSaid((x) => (x === t ? "" : x)), 4000); };
  const enter = useCallback(() => { setRoom(true); requestAnimationFrame(() => { window.scrollTo({ top: 0 }); top.current?.focus({ preventScroll: true }); }); }, []);
  useEffect(() => { const p = getPiece(q.get("product")); if (!p) return; const c = q.get("color") as ColorId, color = p.colors.includes(c) ? c : p.colors[0]; fit.set((x) => ({ outfit: wear(x.outfit, { slug: p.slug, color, size: sizeFor(p.slug, p.slot, x.outfit[p.slot]?.size) }), active: p.slot })); if (fit.get().done) enter(); else setStep("photo"); }, [q, enter]);
  const finish = useCallback((id: string | null, o: Outfit) => { if (!id) return; fit.set((x) => ({ results: [{ id, outfit: o }, ...x.results.filter((r) => r.id !== id)].slice(0, 8) })); setResult(id); setView("ai"); track("select_content", { content_type: "fitting_result" }); }, []);
  const run = useCallback(async (f: (tell: (p: Phase) => void, sig: AbortSignal) => Promise<string | null>, o: Outfit) => {
    stop.current?.abort(); const a = (stop.current = new AbortController()); setError(null);
    try { finish(await f((p) => { if (!a.signal.aborted) setPhase(p); }, a.signal), o); } catch (e) { if (!a.signal.aborted) setError(explain(e instanceof ApiError ? e.code : "unknown")); } finally { if (stop.current === a) setPhase(null); }
  }, [finish]);
  // A picture that was still being made when the page closed is picked up again.
  useEffect(() => { const j = fit.get().job; if (j && aiReady) { setRoom(true); void run((t, g) => { t({ at: "working", step: 1, steps: 1 }); return follow(j.id, t, g); }, j.outfit); } return () => stop.current?.abort(); }, [run]);
  const start = () => { setSingle(false); if (s.done) enter(); else setStep("photo"); };
  const edit = (x: Step) => { setSingle(true); setStep(x); };
  const create = () => { if (!photo) { edit("photo"); return; } const o = s.outfit; track("select_content", { content_type: "fitting_create", pieces: items.length }); void run((t, g) => generate(o, t, g), o); };
  const save = () => { if (!items.length) { say("Put something on first."); return; } const match = s.results.find((r) => signature(r.outfit) === signature(s.outfit)), old = s.looks.find((l) => signature(l.outfit) === signature(s.outfit)); const id = old?.id ?? crypto.randomUUID(), d = dressed.current; if (d?.sig === signature(s.outfit)) void pictures.set(`look:${id}`, d.blob); else wanted.current = { id, sig: signature(s.outfit) }; const l: SavedLook = { id, name: old?.name ?? `Look ${s.looks.length + 1}`, outfit: s.outfit, at: Date.now(), result: match?.id ?? old?.result, job: match?.id ?? old?.job }; fit.set((x) => ({ looks: [l, ...x.looks.filter((k) => k.id !== l.id)].slice(0, 24) })); void syncLook(l); say(old ? "Look updated." : "Look saved."); };
  const order = () => { const ready = items.filter((i) => i.piece.product), need = ready.find((i) => !i.size); if (!ready.length) { say(items.length ? "These pieces are not out yet." : "Put something on first."); return; } if (need) { setMissing(true); fit.set({ active: need.slot }); setTab("pieces"); say(`Choose a size for ${need.piece.name}.`); return; } ready.forEach((i) => cart.add({ slug: i.slug, color: i.color, size: i.size, qty: 1, faculty: null, major: null, year: null, design: null, name: "", patches: [] })); track("add_to_cart", { look: true, items: ready.length }); drawer.set(true); if (ready.length < items.length) say("Pieces that are not out yet were left out."); };
  const tool = "inline-flex min-h-11 items-center gap-2 px-2.5 text-sm";
  return (
    <div className="pb-16 pt-[68px] lg:pt-20">
      {!room ? <>
        <div className="gutter flex flex-wrap items-end justify-between gap-5 pb-8 pt-9 lg:pt-14"><div><h1 className="display-xl">Fitting room</h1><p className="mt-5 max-w-[46ch] text-lg lg:mt-9">Take pieces off the rail, add your photo and see the outfit on yourself before you order.</p></div>
          <div className="flex flex-wrap items-center gap-2">{s.looks.length > 0 && <button type="button" onClick={() => setLooks(true)} className={tool}><Bookmark size={18} />Saved looks ({s.looks.length})</button>}</div></div>
        <Rack onTry={start} />
        {items.length > 0 && <div className="sticky bottom-0 z-30 mt-10 border-t border-silver bg-mist/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"><div className="gutter flex items-center justify-between gap-3 py-2.5"><div className="flex min-w-0 items-center gap-3"><Figure outfit={s.outfit} profile={s.profile} className="h-16 w-9 shrink-0" /><p className="min-w-0 truncate"><span className="heading block text-sm">{items.length} {items.length === 1 ? "piece" : "pieces"}</span><span className="text-sm">{items.map((i) => i.piece.name.replace(/^The /, "")).join(", ")}</span></p></div><button type="button" onClick={start} data-testid="open-room" className="btn btn-burgundy shrink-0 max-sm:!px-4">Try the outfit</button></div></div>}
      </> : <>
        <div ref={top} tabIndex={-1} className="gutter flex flex-wrap items-center justify-between gap-x-4 outline-none lg:border-b lg:border-silver lg:py-1.5"><button type="button" onClick={() => { setRoom(false); window.scrollTo({ top: 0 }); }} className={`${tool} -ms-2.5`}><ArrowLeft size={18} />Back to the rail</button><h1 className="sr-only">Your fitting room</h1>
          <div className="flex flex-wrap"><button type="button" onClick={() => edit("photo")} className={tool}><Camera size={18} /><span>Photo</span></button><button type="button" onClick={() => edit("body")} className={tool}><Ruler size={18} /><span>Body</span></button><button type="button" onClick={() => edit("style")} className={tool}><Shirt size={18} /><span>Style</span></button><button type="button" onClick={() => setLooks(true)} className={tool}><Bookmark size={18} /><span>Saved{s.looks.length ? ` (${s.looks.length})` : ""}</span></button></div></div>
        <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)_minmax(0,21rem)]">
          <div className="sticky top-[68px] z-20 h-[44svh] md:top-20 md:col-start-2 md:row-span-2 md:h-[calc(100svh-12.800rem)] md:min-h-[26rem] xl:row-span-1">
            <Stage view={view} setView={setView} phase={phase} result={shown} setResult={setResult} compare={compare} setCompare={setCompare} onDressed={(d) => { dressed.current = d; const w = wanted.current; if (d && w?.sig === d.sig) { wanted.current = null; void pictures.set(`look:${w.id}`, d.blob); } }} onPickSlot={() => setTab("pieces")} onPhoto={() => edit("photo")} />
          </div>
          <div className="gutter flex pt-2 md:hidden" role="group" aria-label="Outfit or details">{(["pieces", "details"] as const).map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className="heading min-h-11 flex-1 border-b-[3px] border-silver aria-pressed:border-burgundy">{t === "pieces" ? "Outfit" : "Details"}</button>)}</div>
          <aside aria-label="Outfit" className={`max-md:[&_button]:scroll-mt-[calc(44svh+84px)] [&_button]:scroll-mb-32 px-4 py-6 md:col-start-1 md:row-start-1 md:block lg:px-7 ${tab === "pieces" ? "" : "max-md:hidden"}`}><Pieces missing={missing} /></aside>
          <aside aria-label="Details" className={`max-md:[&_button]:scroll-mt-[calc(44svh+84px)] [&_button]:scroll-mb-32 px-4 py-6 md:col-start-1 md:row-start-2 md:block md:border-t md:border-silver lg:px-7 xl:col-start-3 xl:row-start-1 xl:border-t-0 ${tab === "details" ? "" : "max-md:hidden"}`}><Details /></aside>
        </div>
        <div className="sticky bottom-0 z-30 border-t border-silver bg-mist pb-[env(safe-area-inset-bottom)]"><div className="gutter py-2.5">
          {error && <div role="alert" className="mb-2.5 flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2"><p>{error.text}</p>{error.next === "photo" ? <button type="button" onClick={() => edit("photo")} className="link min-h-11">Change photo</button> : error.next === "retry" ? <button type="button" onClick={create} className="link min-h-11">Try again</button> : <button type="button" onClick={() => setError(null)} className="link min-h-11">Close</button>}</div>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className={`order-last w-full text-sm sm:order-none sm:w-auto ${said ? "" : "max-sm:hidden"}`}>{said}</p>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <button type="button" onClick={save} data-testid="save-look" className="btn btn-line max-sm:flex-1 max-sm:!px-2">Save look</button>
              <button type="button" onClick={order} data-testid="order-look" className={`btn max-sm:flex-1 max-sm:!px-2 ${aiReady ? "btn-line" : "btn-navy"}`}>Add to order</button>
              {aiReady && (phase ? <button type="button" onClick={() => { stop.current?.abort(); const j = fit.get().job; if (j) void cancel(j.id); setPhase(null); }} className="btn btn-navy max-sm:w-full">Stop</button> : <button type="button" data-testid="create" disabled={!items.length} onClick={create} className="btn btn-navy disabled:opacity-40 max-sm:w-full"><Sparkles size={18} />{s.results.length ? "Create a new picture" : "Create my picture"}</button>)}
            </div></div></div></div>
        <div className="gutter pt-8 text-sm">{ask ? <div role="group" aria-label="Delete my data" className="flex flex-wrap items-center gap-x-5"><button type="button" className="link min-h-11" onClick={async () => { try { await forgetPhoto(); say("Your photo and its pictures are deleted."); setAsk(false); setView("me"); } catch { say("We could not delete it yet. Check your connection and try again."); } }}>Delete my photo and AI pictures</button><button type="button" className="link min-h-11" onClick={async () => { stop.current?.abort(); try { await forgetAll(); setAsk(false); setRoom(false); setView("me"); window.scrollTo({ top: 0 }); } catch { say("We could not delete it yet. Check your connection and try again."); } }}>Delete everything in my fitting room</button><button type="button" className="min-h-11" onClick={() => setAsk(false)}>Keep it</button></div> : <button type="button" onClick={() => setAsk(true)} className="link min-h-11">Delete my data</button>}</div>
      </>}
      <Onboarding at={step} single={single} onClose={() => setStep(null)} onDone={() => { setStep(null); if (!room) enter(); }} onReplaced={() => { void dropRemotePhoto(); setError(null); setView("me"); }} />
      <SavedLooks open={looks} onClose={() => setLooks(false)} onWear={(l) => { fit.set({ outfit: l.outfit, active: worn(l.outfit)[0].slot }); if (l.result) { void pictures.get(`result:${l.result}`).then((b) => { if (!b) return; fit.set((x) => (x.results.some((r) => r.id === l.result) ? {} : { results: [{ id: l.result!, outfit: l.outfit }, ...x.results].slice(0, 8) })); setResult(l.result!); setView("ai"); }); } else setView("me"); setLooks(false); if (!room) start(); }} />
    </div>
  );
}
