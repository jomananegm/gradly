"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, ImagePlus, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cuts, fits, limits, palette, photoTips, shapes, styles, tones, usual } from "@/data/fitting";
import { colors, sizes } from "@/data/taxonomy";
import { aiReady, syncProfile } from "@/lib/fitting/api";
import { bodyStore } from "@/lib/fitting/dress";
import { PoseError, findBody, warmUp, type Found } from "@/lib/fitting/pose";
import { checkPhoto, pictures, usePicture } from "@/lib/fitting/photo";
import { cleanNumber, fit, prefErrors, profileErrors, useFit } from "@/lib/fitting/store";
import type { ColorId, Size } from "@/lib/types";
import { useDialog } from "../Dialog";
import { Silhouette } from "./Figure";
export type Step = "photo" | "body" | "style";
const steps: Step[] = ["photo", "body", "style"], names: Record<Step, string> = { photo: "Your photo", body: "Your body", style: "Your style" };
const chip = "chip min-h-11 border border-navy/30 bg-white px-4 aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-ivory aria-checked:border-navy aria-checked:bg-navy aria-checked:text-ivory disabled:opacity-35";
const flip = <T,>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
const Err = ({ children }: { children?: string }) => (children ? <p className="err mt-1.5" role="alert">{children}</p> : null);
function Dots({ list, value, off, onChange, label }: { list: ColorId[]; value: ColorId[]; off: ColorId[]; onChange: (c: ColorId) => void; label: string }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-x-2 gap-y-2.5">{list.map((c) => <button key={c} type="button" aria-pressed={value.includes(c)} disabled={off.includes(c)} onClick={() => onChange(c)} className="flex w-[3.6rem] flex-col items-center gap-1 text-[13px] disabled:opacity-30"><span className="grid size-11 place-items-center rounded-full border border-navy/25" style={{ background: colors[c].hex }}>{value.includes(c) && <Check size={20} className={colors[c].thread === "gold" ? "text-ivory" : "text-navy"} />}</span>{colors[c].name.replace(/ Blue| Melange|Midnight /, "")}</button>)}</div>;
}
/** Photo, body and style in one window. Opened at any step later, it keeps every earlier answer. */
export function Onboarding({ at, single, onClose, onDone, onReplaced }: { at: Step | null; single?: boolean; onClose: () => void; onDone: () => void; onReplaced: () => void }) {
  const s = useFit(), ref = useDialog(!!at, onClose), [step, setStep] = useState<Step>("photo"), [tried, setTried] = useState(false), [over, setOver] = useState(false), [busy, setBusy] = useState(false), [note, setNote] = useState(""), [warn, setWarn] = useState<string[]>([]), [draft, setDraft] = useState<File | null>(null), [gone, setGone] = useState(false), [ok, setOk] = useState(false), [draftUrl, setDraftUrl] = useState(""), [scan, setScan] = useState<"" | "on" | "ok">(""), found = useRef<Found | null>(null), job = useRef(0);
  const input = useRef<HTMLInputElement>(null), kept = usePicture(at ? "photo" : null), shown = draft ? draftUrl : gone ? null : kept;
  useEffect(() => { if (!at) return; setStep(at); setTried(false); setNote(""); setWarn([]); setDraft(null); setGone(false); setOk(false); setScan(""); found.current = null; job.current++; if (at === "photo") warmUp(); }, [at]);
  useEffect(() => { if (!draft) { setDraftUrl(""); return; } const u = URL.createObjectURL(draft); setDraftUrl(u); return () => URL.revokeObjectURL(u); }, [draft]);
  const pick = async (l: FileList | null | undefined) => { if (!l?.length) return; if (l.length > 1) { setNote("Choose one picture only."); return; } setBusy(true); setNote(""); setWarn([]); setOk(false); try { const r = await checkPhoto(l[0]); setDraft(r.file); setGone(false); setWarn(r.warnings); setBusy(false); const me = ++job.current; found.current = null; setScan("on");
    try { const f = await findBody(r.file); if (me !== job.current) return; found.current = f; setWarn([...r.warnings, ...f.tips]); setScan("ok"); } catch (e) { if (me !== job.current) return; setScan(""); if (e instanceof PoseError && e.kind === "device") { setWarn([...r.warnings, e.message]); setScan("ok"); } else { setDraft(null); setNote((e as Error).message); } } } catch (e) { setNote((e as Error).message); } setBusy(false); };
  const pe = tried ? profileErrors(s.profile) : {}, se = tried ? prefErrors(s.prefs) : {};
  const next = async () => {
    setTried(true); setNote("");
    if (step === "photo") { if (draft) { if (!ok || scan !== "ok") return; if (found.current) await bodyStore.set(found.current); else await bodyStore.clear(); await pictures.set("photo", draft); setDraft(null); onReplaced(); } else if (gone) { await pictures.remove("photo"); await bodyStore.clear(); onReplaced(); } }
    if (step === "body" && Object.keys(profileErrors(s.profile)).length) return requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
    if (step === "style" && Object.keys(prefErrors(s.prefs)).length) return requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("[role=alert]")?.scrollIntoView({ block: "center" }));
    setTried(false); const n = steps[steps.indexOf(step) + 1];
    if (n && !single) { setStep(n); ref.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0 }); return; }
    fit.set({ done: true }); void syncProfile(fit.get()); onDone();
  };
  const prof = (v: Partial<typeof s.profile>) => fit.set({ profile: { ...s.profile, ...v } }), pref = (v: Partial<typeof s.prefs>) => fit.set({ prefs: { ...s.prefs, ...v } });
  return (
    <AnimatePresence>{at && (
      <div className="fixed inset-0 z-[70] grid items-end sm:place-items-center sm:p-5">
        <motion.div className="absolute inset-0 bg-deep/55 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={names[step]} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} transition={{ duration: 0.28 }} className="relative flex max-h-[94svh] w-full flex-col bg-mist text-navy outline-none sm:max-w-4xl">
          <div className="flex items-center justify-between border-b border-silver px-4 py-2.5 sm:px-7">
            {step !== "photo" && !single ? <button type="button" onClick={() => { setTried(false); setStep(steps[steps.indexOf(step) - 1]); }} className="-ms-2 inline-flex min-h-11 items-center gap-1.5 px-2"><ArrowLeft size={18} />Back</button> : <span className="heading">{names[step]}</span>}
            {!single && <ol className="flex gap-1.5" aria-label={`Step ${steps.indexOf(step) + 1} of 3`}>{steps.map((x, i) => <li key={x} className={`h-1.5 w-9 ${i <= steps.indexOf(step) ? "bg-burgundy" : "bg-silver"}`} />)}</ol>}
            <button type="button" onClick={onClose} aria-label="Close" className="-me-2 grid size-11 place-items-center"><X size={22} /></button>
          </div>
          <div data-scroll className="flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-7">
            {step === "photo" && <div className="grid gap-7 sm:grid-cols-[1fr_1.05fr]">
              <div><h2 className="display-md">{shown ? "Is this the right photo?" : "Add a full body photo"}</h2><ul className="mt-4 space-y-2">{photoTips.map((t) => <li key={t} className="flex gap-2.5"><Check size={19} className="mt-0.5 shrink-0 text-burgundy" />{t}</li>)}</ul>
                <p className="mt-5 text-sm">{aiReady ? "The clothes go on your photo right here on your device. Only if you press Create my picture, your photo goes to our private storage and to FASHN, the AI service that puts the clothes on it. We delete it after 30 days, or right away when you ask." : "Your photo stays on this device. The clothes are placed on it right here, and nothing is uploaded."}</p></div>
              <div>
                <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className="sr-only" tabIndex={-1} aria-label="Choose a photo" data-testid="fit-photo" onChange={(e) => { void pick(e.target.files); e.target.value = ""; }} />
                <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void pick(e.dataTransfer.files); }} className={`border-[3px] border-dashed ${over ? "border-burgundy bg-white" : "border-navy/40"}`}>
                  {shown ? <div className="p-3"><span className="relative mx-auto block w-fit overflow-hidden"><img src={shown} alt="The photo you chose" className="max-h-[46svh] object-contain" />{scan === "on" && <span aria-hidden className="scan" />}</span><div className="mt-3 flex justify-center gap-2"><button type="button" onClick={() => input.current?.click()} className="inline-flex min-h-11 items-center gap-1.5 px-3"><ImagePlus size={18} />Replace</button><button type="button" onClick={() => { job.current++; setScan(""); setDraft(null); setGone(true); setWarn([]); }} className="inline-flex min-h-11 items-center gap-1.5 px-3"><Trash2 size={18} />Remove</button></div></div>
                    : <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex min-h-64 w-full flex-col items-center justify-center gap-3 p-5 text-center"><ImagePlus size={44} strokeWidth={1.5} /><span className="heading text-xl">{busy ? "Checking your photo" : "Upload a photo"}</span><span className="text-sm">Tap or drag it here. JPG, PNG or WebP, up to {limits.photo.maxMB} MB.</span></button>}
                </div>
                <p role="status" className="mt-2 min-h-6 text-sm font-semibold">{scan === "on" ? "Finding your shoulders, arms and legs. The first time takes a little longer." : scan === "ok" && found.current ? "Your photo works. We can put the clothes on you." : ""}</p><Err>{note}</Err>{warn.map((w) => <p key={w} className="mt-2 text-sm font-semibold">{w}</p>)}
                {draft && <><label className="mt-4 flex cursor-pointer gap-3"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} data-testid="fit-consent" className="mt-1 size-5 shrink-0 accent-[#101a30]" /><span className="text-[.95rem]">This is me, I am 18 or older, and {aiReady ? "I agree to my photo being used to create my try-on picture." : "I agree to my photo being kept on this device."}</span></label>{tried && !ok && <Err>Tick the box to use this photo.</Err>}</>}
              </div></div>}
            {step === "body" && <div className="grid gap-8 sm:grid-cols-[1fr_1.35fr]">
              <div><h2 className="display-md">A few measurements</h2><p className="mt-3">We use them to draw your figure and to help you choose a size. They do not change the AI picture.</p>
                <div className="mt-5 grid grid-cols-2 gap-3">{([["height", "Height", "cm", "165"], ["weight", "Weight", "kg", ""]] as const).map(([k, l, u, h]) => <div key={k}><label htmlFor={`f-${k}`} className="heading mb-1.5 block">{l}{k === "weight" && <span className="font-normal"> (if you like)</span>}</label><span className="relative block"><input id={`f-${k}`} inputMode="numeric" autoComplete="off" className="field !pe-11" placeholder={h} value={s.profile[k]} aria-invalid={!!pe[k]} onChange={(e) => prof({ [k]: cleanNumber(e.target.value) })} /><span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-sm">{u}</span></span><Err>{pe[k]}</Err></div>)}</div>
                <h3 className="heading mb-2 mt-6">I shop for</h3><div role="radiogroup" aria-label="I shop for" className="flex flex-wrap gap-2">{cuts.map(([id, n]) => <button key={id} type="button" role="radio" aria-checked={s.profile.cut === id} onClick={() => prof({ cut: id })} className={chip}>{n}</button>)}</div></div>
              <div><h3 className="heading mb-2">Body shape</h3><div role="radiogroup" aria-label="Body shape" className="grid grid-cols-5 gap-1.5">{shapes.map((x) => <button key={x.id} type="button" role="radio" aria-checked={s.profile.shape === x.id} onClick={() => prof({ shape: x.id })} className="chip flex flex-col items-center border border-navy/25 bg-white p-1 pb-2 aria-checked:border-navy aria-checked:shadow-[inset_0_0_0_2px_#101a30]"><Silhouette shape={x.id} tone={s.profile.tone} className="h-36 w-full sm:h-44" /><span className="text-center text-[13px] leading-tight">{x.name}</span></button>)}</div>
                <h3 className="heading mb-2 mt-6">Skin tone</h3><div role="radiogroup" aria-label="Skin tone" className="flex flex-wrap gap-3">{tones.map(([id, n, hex]) => <button key={id} type="button" role="radio" aria-checked={s.profile.tone === id} onClick={() => prof({ tone: id })} className="flex flex-col items-center gap-1 text-[13px]"><span className="grid size-12 place-items-center rounded-full" style={{ background: hex, boxShadow: s.profile.tone === id ? "0 0 0 3px #eceef1, 0 0 0 6px #101a30" : "inset 0 0 0 1px rgba(16,26,48,.25)" }} />{n}</button>)}</div></div></div>}
            {step === "style" && <div className="grid gap-8 sm:grid-cols-2">
              <div><h2 className="display-md">What do you wear?</h2><h3 className="heading mb-2 mt-5">Styles you like</h3><div className="flex flex-wrap gap-2">{styles.map((v) => <button key={v} type="button" aria-pressed={s.prefs.styles.includes(v)} onClick={() => pref({ styles: flip(s.prefs.styles, v) })} className={chip}>{v}</button>)}</div><Err>{se.styles}</Err>
                <h3 className="heading mb-2 mt-6">You usually wear</h3><div className="flex flex-wrap gap-2">{usual.map((v) => <button key={v} type="button" aria-pressed={s.prefs.usual.includes(v)} onClick={() => pref({ usual: flip(s.prefs.usual, v) })} className={chip}>{v}</button>)}</div>
                <h3 className="heading mb-2 mt-6">Fit</h3><div role="radiogroup" aria-label="Fit" className="flex flex-wrap gap-2">{fits.map(([id, n]) => <button key={id} type="button" role="radio" aria-checked={s.prefs.fit === id} onClick={() => pref({ fit: id })} className={chip}>{n}</button>)}</div></div>
              <div><div className="grid grid-cols-2 gap-3">{([["top", "Tops size"], ["bottom", "Bottoms size"]] as const).map(([k, l]) => <div key={k}><label htmlFor={`f-${k}`} className="heading mb-1.5 block">{l}</label><select id={`f-${k}`} className="field" value={s.prefs[k]} aria-invalid={!!se[k]} onChange={(e) => pref({ [k]: e.target.value as Size })}><option value="" disabled>Choose</option>{sizes.map((z) => <option key={z}>{z}</option>)}</select><Err>{se[k]}</Err></div>)}</div>
                <h3 className="heading mb-2 mt-6">Colours you like</h3><Dots label="Colours you like" list={palette} value={s.prefs.likes} off={s.prefs.avoids} onChange={(c) => pref({ likes: flip(s.prefs.likes, c) })} />
                <h3 className="heading mb-2 mt-6">Colours you avoid</h3><Dots label="Colours you avoid" list={palette} value={s.prefs.avoids} off={s.prefs.likes} onChange={(c) => pref({ avoids: flip(s.prefs.avoids, c) })} /></div></div>}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-silver bg-white px-4 pb-[max(.9rem,env(safe-area-inset-bottom))] pt-3 sm:px-7">
            {step === "photo" && !single && !shown && <button type="button" onClick={() => { setNote(""); if (gone) { void pictures.remove("photo"); void bodyStore.clear(); onReplaced(); } setStep("body"); }} className="link min-h-11 px-2">Continue without a photo</button>}
            <button type="button" data-testid="fit-next" onClick={() => void next()} disabled={step === "photo" && ((!shown && !(single && gone)) || scan === "on")} className="btn btn-navy disabled:opacity-40">{single ? "Save" : step === "photo" ? "Use this photo" : step === "body" ? "Continue" : "Open the fitting room"}</button>
          </div>
        </motion.div>
      </div>)}</AnimatePresence>
  );
}
