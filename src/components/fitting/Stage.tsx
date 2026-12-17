"use client";
import { Check, ChevronLeft, ChevronRight, Columns2, Download, Minus, Move, Plus, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Phase } from "@/lib/fitting/api";
import { colors } from "@/data/taxonomy";
import { getPiece, pieces, signature, worn, type Outfit } from "@/lib/fitting/catalog";
import { bodyStore, useBody, useDressed, type Dressed } from "@/lib/fitting/dress";
import { pictures, usePicture } from "@/lib/fitting/photo";
import { PoseError, findBody } from "@/lib/fitting/pose";
import { fit, useFit } from "@/lib/fitting/store";
import type { Pt } from "@/data/fitting-rigs";
import type { Body } from "@/lib/fitting/warp";
import { saveFile } from "@/lib/send";
import { Figure } from "./Figure";
import { putOn } from "./Pieces";
export type View = "me" | "figure" | "ai";
const round = "grid size-12 shrink-0 place-items-center rounded-full bg-white text-navy shadow-md disabled:opacity-40 aria-pressed:bg-navy aria-pressed:text-ivory";
const joints = ["shoulder", "elbow", "wrist", "hip", "knee", "ankle"] as const;
/** Before and after, with a real slider so keyboards and screen readers can use it. */
function Compare({ before, after }: { before: string; after: string }) {
  const [v, setV] = useState(50);
  return <div className="absolute inset-x-0 bottom-0 top-16"><img src={after} alt="You in this outfit" className="absolute inset-0 h-full w-full object-contain" /><img src={before} alt="Your own photo" className="absolute inset-0 h-full w-full object-contain" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} /><div aria-hidden className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${v}%` }} /><input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-label="Compare with your own photo" className="absolute inset-x-6 bottom-20 accent-[#642b3b]" /></div>;
}
/** Dots on the shoulders, arms, hips and legs. Moving one moves the clothes with it. */
function Points({ body, w, h, onMove }: { body: Body; w: number; h: number; onMove: (b: Body) => void }) {
  const svg = useRef<SVGSVGElement>(null), [b, setB] = useState(body), held = useRef<[(typeof joints)[number], 0 | 1] | null>(null); useEffect(() => setB(body), [body]);
  const put = (j: (typeof joints)[number], i: 0 | 1, p: Pt) => { const pair = [...b[j]] as [Pt, Pt]; pair[i] = [Math.max(0, Math.min(w, p[0])), Math.max(0, Math.min(h * 1.1, p[1]))]; const n = { ...b, [j]: pair }; if (j === "wrist") { const d: Pt = [p[0] - b.wrist[i][0], p[1] - b.wrist[i][1]], hand = [...b.hand] as [Pt, Pt]; hand[i] = [hand[i][0] + d[0], hand[i][1] + d[1]]; n.hand = hand; } setB(n); return n; };
  const at = (e: React.PointerEvent): Pt => { const m = svg.current!.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; }, r = w * 0.028;
  return <svg ref={svg} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full touch-none pt-16" onPointerMove={(e) => { if (held.current) put(...held.current, at(e)); }} onPointerUp={() => { if (held.current) { held.current = null; onMove(b); } }}>
    {joints.flatMap((j) => ([0, 1] as const).map((i) => <g key={`${j}${i}`} role="button" tabIndex={0} aria-label={`${i ? "Right" : "Left"} ${j} in the picture. Use the arrow keys to move it.`} className="cursor-grab outline-none [&:focus-visible>circle]:stroke-[#642b3b]" onPointerDown={(e) => { e.preventDefault(); held.current = [j, i]; svg.current!.setPointerCapture(e.pointerId); }} onKeyDown={(e) => { const d = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, Pt>)[e.key]; if (!d) return; e.preventDefault(); onMove(put(j, i, [b[j][i][0] + d[0] * w * 0.01, b[j][i][1] + d[1] * w * 0.01])); }}><circle cx={b[j][i][0]} cy={b[j][i][1]} r={r * 2.2} fill="transparent" stroke="transparent" strokeWidth={r * 0.5} /><circle cx={b[j][i][0]} cy={b[j][i][1]} r={r} fill="#f4ebdd" stroke="#101a30" strokeWidth={r * 0.35} /></g>))}</svg>;
}
export function Stage({ view, setView, phase, result, setResult, compare, setCompare, onPickSlot, onPhoto, onDressed }: { setCompare: (v: boolean) => void; view: View; setView: (v: View) => void; phase: Phase | null; result: { id: string; outfit: Outfit } | null; setResult: (id: string) => void; compare: boolean; onPickSlot: () => void; onPhoto: () => void; onDressed: (d: Dressed | null) => void }) {
  const s = useFit(), photo = usePicture("photo"), ai = usePicture(result ? `result:${result.id}` : null), [body, reread] = useBody(photo), { out, busy, failed } = useDressed(s.outfit, s.prefs, body, photo), [zoom, setZoom] = useState(1), [adjust, setAdjust] = useState(false), [trouble, setTrouble] = useState<PoseError | null>(null), box = useRef<HTMLDivElement>(null), looked = useRef("");
  const tell = useRef(onDressed); tell.current = onDressed; useEffect(() => tell.current(out), [out]);
  useEffect(() => { setZoom(1); setAdjust(false); }, [view]);
  useEffect(() => { const e = box.current; if (e) e.scrollTo({ left: (e.scrollWidth - e.clientWidth) / 2, top: zoom === 1 ? 0 : (e.scrollHeight - e.clientHeight) * 0.25 }); }, [zoom]);
  // A photo that was added before its body was found is looked at now.
  useEffect(() => { if (!photo || body !== null || looked.current === photo) return; looked.current = photo; setTrouble(null); void pictures.get("photo").then((b) => b && findBody(b)).then(async (f) => { if (f) { await bodyStore.set(f); reread(); } }).catch((e) => setTrouble(e instanceof PoseError ? e : new PoseError("We could not place clothes on this photo.", "device"))); }, [photo, body, reread]);
  const options = pieces.filter((p) => p.slot === s.active).flatMap((p) => p.colors.map((c) => [p, c] as const)), w = s.outfit[s.active], at = options.findIndex(([p, c]) => p.slug === w?.slug && c === w?.color);
  const ri = result ? s.results.findIndex((r) => r.id === result.id) : -1;
  const step = (d: number) => { if (view === "ai") { const n = s.results[ri + d]; if (n) setResult(n.id); return; } const [p, c] = options[(at + d + options.length) % options.length]; putOn(p.slug, p.slot, c); };
  const tabs: [View, string][] = [["me", "On me"], ["figure", "Figure"], ...(s.results.length ? [["ai", "AI picture"] as [View, string]] : [])];
  const old = view === "ai" && result && signature(result.outfit) !== signature(s.outfit), name = getPiece(w?.slug)?.name, shown = view === "ai" ? ai : view === "me" ? out?.url : null, names = worn(s.outfit).map((i) => i.piece.name).join(", ");
  const fitImg = "h-full w-full object-contain pt-16";
  return (
    <div className="relative h-full bg-gradient-to-b from-[#e4e7eb] to-[#cdd2d9]">
      <div className="absolute inset-x-0 top-3 z-10 flex justify-center" role="group" aria-label="What to show"><div className="flex bg-mist p-1 shadow-md">{tabs.map(([id, n]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="heading min-h-11 whitespace-nowrap px-3.5 text-sm aria-pressed:bg-navy aria-pressed:text-ivory">{n}</button>)}</div></div>
      <div ref={box} className="h-full overflow-auto overscroll-contain" tabIndex={zoom > 1 ? 0 : -1} aria-label={zoom > 1 ? "Zoomed picture. Scroll to move around." : undefined}>
        <div className="relative mx-auto" style={{ height: `${zoom * 100}%`, width: `${zoom * 100}%` }}>
          {view === "figure" && <Figure outfit={s.outfit} profile={s.profile} active={s.active} onPick={(x) => { fit.set({ active: x }); onPickSlot(); }} className="h-full w-full pb-3 pt-14" />}
          {view === "me" && (photo === null || trouble ? <div className="grid h-full place-items-center p-8 text-center"><div><p className="display-md">{trouble ? "Let us try another photo" : "See it on yourself"}</p><p className="mx-auto mt-2 max-w-[34ch]">{trouble ? trouble.message : "Add a full body photo and the clothes go on it."}</p><button type="button" onClick={onPhoto} className="btn btn-navy mt-5">{trouble ? "Change photo" : "Add a photo"}</button></div></div>
            : photo && (compare && out ? <Compare before={photo} after={out.url} /> : <><img src={out?.url ?? photo} alt={out && names ? `You wearing ${names}` : "Your photo"} data-dressed={out?.sig} className={fitImg} />{adjust && body && <Points body={body.body} w={body.w} h={body.h} onMove={(b) => { void bodyStore.move(b).then(reread); }} />}</>))}
          {view === "ai" && (ai ? (compare && photo ? <Compare before={photo} after={ai} /> : <img src={ai} alt="AI picture of you in this outfit" className={fitImg} />) : ai === null && <div className="grid h-full place-items-center p-8 text-center"><p>This picture is no longer on this device.</p></div>)}
        </div>
      </div>
      {!adjust && !(view === "me" && (!photo || trouble)) && <><button type="button" disabled={view === "ai" ? ri <= 0 : !options.length} onClick={() => step(-1)} aria-label={view === "ai" ? "Newer picture" : "Previous piece or colour"} className={`${round} absolute left-3 top-[32%] -translate-y-1/2 sm:top-1/2`}><ChevronLeft /></button><button type="button" disabled={view === "ai" ? ri < 0 || ri >= s.results.length - 1 : !options.length} onClick={() => step(1)} aria-label={view === "ai" ? "Older picture" : "Next piece or colour"} className={`${round} absolute right-3 top-[32%] -translate-y-1/2 sm:top-1/2`}><ChevronRight /></button></>}
      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-2 sm:flex-row">
        {view === "me" && out && body && <button type="button" className={round} aria-pressed={adjust} title={adjust ? "Done" : "Fix the fit"} aria-label={adjust ? "Done" : "Fix the fit by moving points"} onClick={() => { setAdjust(!adjust); setCompare(false); setZoom(1); }}>{adjust ? <Check size={19} /> : <Move size={19} />}</button>}
        {!adjust && shown && photo && <button type="button" className={round} aria-pressed={compare} title="Compare with my photo" aria-label="Compare with my photo" onClick={() => setCompare(!compare)}><Columns2 size={19} /></button>}
        {!adjust && shown && <button type="button" className={round} title="Save picture" aria-label="Save picture" onClick={async () => { const b = view === "ai" ? await pictures.get(`result:${result!.id}`) : out!.blob; if (b) await saveFile(new File([b], "gradly-fitting-room.jpg", { type: "image/jpeg" })).catch(() => {}); }}><Download size={19} /></button>}
        {!adjust && <><button type="button" className={`${round} max-sm:hidden`} disabled={zoom <= 1} onClick={() => setZoom(Math.max(1, zoom - 0.5))} aria-label="Zoom out"><Minus size={19} /></button><button type="button" className={`${round} max-sm:hidden`} disabled={zoom >= 3} onClick={() => setZoom(Math.min(3, zoom + 0.5))} aria-label="Zoom in"><Plus size={19} /></button></>}
      </div>
      <p className="pointer-events-none absolute bottom-3 left-3 max-w-[40%] bg-mist/85 px-2 py-1 text-[13px] leading-snug empty:hidden sm:max-w-[42%]" aria-live="polite">{view === "figure" ? <>{name && w && <span className="heading hidden sm:block">{name}, {colors[w.color].name}</span>}Sketch only. It does not show fit.</> : view === "ai" ? (old ? "This picture shows an earlier outfit." : "Made by AI. Colours and fit can differ from the real piece.") : adjust ? "Drag a point to where it belongs." : failed ? "This change did not load. Pick the piece again." : out ? (body?.tips[0] ?? "Placed on your photo. The real fit can differ.") : ""}</p>
      {view === "me" && photo && !trouble && (busy || !out) && <div role="status" className="pointer-events-none absolute inset-x-0 top-[4.6rem] z-10 flex justify-center"><span className="flex items-center gap-2 bg-navy px-3 py-1.5 text-sm text-ivory"><RotateCw size={15} className="animate-spin motion-reduce:animate-none" />{out ? "Changing" : "Dressing you"}</span></div>}
      {phase && <div className="absolute inset-0 z-20 grid place-items-center bg-mist/80 p-6 text-center backdrop-blur-sm" role="status"><div><RotateCw size={34} className="mx-auto animate-spin [animation-duration:1.6s] motion-reduce:animate-none" /><p className="display-md mt-4">{phase.at === "sending" ? "Sending your photo" : "Making your picture"}</p><p className="mt-2">{phase.at === "working" && phase.steps > 1 ? `Piece ${phase.step} of ${phase.steps}. ` : ""}It usually takes under a minute. You can leave this page and come back.</p></div></div>}
    </div>
  );
}
