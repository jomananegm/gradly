"use client";
import { Check, Download, Loader2, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { site } from "@/data/config";
import { canShareFiles, canUpload, saveFile, upload } from "@/lib/send";
import { waLink } from "@/lib/whatsapp";
import { tossCaps } from "./CapToss";

interface Props { label: string; testId: string; className?: string; /** Return null to stop, for example when something is missing. */ ready: () => boolean; message: (links?: string[]) => string; files: () => Promise<File[]>; onSent?: () => void }
/** Opens the GRADLY chat with the text written, then walks the visitor through the pictures. */
export function SendFlow({ label, testId, className = "", ready, message, files, onSent }: Props) {
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<{ files: File[]; urls: string[]; note?: string } | null>(null);
  const [done, setDone] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!step) return; panel.current?.focus(); const k = (e: KeyboardEvent) => e.key === "Escape" && setStep(null); window.addEventListener("keydown", k); return () => { window.removeEventListener("keydown", k); step.urls.forEach((u) => URL.revokeObjectURL(u)); }; }, [step]);
  const open = (f: File[], note?: string) => setStep({ files: f, urls: f.map((x) => URL.createObjectURL(x)), note });
  const click = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (busy || !ready()) { e.preventDefault(); return; }
    onSent?.();
    if (canUpload) {
      e.preventDefault(); setBusy(true);
      try { const f = await files(); const links = f.length ? await upload(f) : []; window.location.assign(waLink(message(links))); }
      catch { open(await files().catch(() => []), "الصور مارضيتش ترفع. ابعت الكلام الأول، وبعدين ابعت الصور بإيدك."); }
      setBusy(false); return;
    }
    /* The link itself opens the chat. The pictures step waits here for when they come back. */
    const f = await files().catch(() => []); if (f.length) open(f);
  };
  const share = async () => { try { await navigator.share({ files: step!.files }); setDone("share"); tossCaps(0.5, 1); } catch { /* closed the share sheet */ } };
  const save = async () => { try { for (const f of step!.files) await saveFile(f); setDone("save"); tossCaps(0.5, 1); } catch { setDone("hold"); } };
  return (
    <>
      <a data-testid={testId} href={waLink(message())} target="_blank" rel="noopener noreferrer" onClick={click} aria-busy={busy} className={`btn btn-wa ${className}`}>{busy && <Loader2 size={19} className="animate-spin" />}{busy ? "ثواني بنرفع الصور" : label}</a>
      {step && createPortal(
        <div className="fixed inset-0 z-[90] grid place-items-end bg-deep/80 sm:place-items-center" onClick={() => setStep(null)}>
          <div ref={panel} dir="rtl" role="dialog" aria-modal="true" aria-label="ابعت الصور" tabIndex={-1} onClick={(e) => e.stopPropagation()} className="max-h-[92svh] w-full max-w-lg overflow-y-auto bg-ivory p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-navy outline-none sm:p-7">
            <div className="flex items-start justify-between gap-4"><h2 className="ar text-2xl font-extrabold leading-snug">فاضل الصور وتبقى كده خلصت</h2><button type="button" onClick={() => setStep(null)} aria-label="قفل" className="-me-2 -mt-1 grid size-11 shrink-0 place-items-center"><X size={22} /></button></div>
            <p className="mt-2">{step.note ?? "الكلام اتكتب في شات GRADLY. الواتساب مش بيسمح لأي موقع يحط صور لوحده، فالخطوة دي عليك:"}</p>
            <ol className="mt-4 space-y-2"><li><strong>1.</strong> {canShareFiles(step.files) ? "دوس «شير الصور» واختار واتساب، وبعدين شات GRADLY." : "نزّل الصور."}</li><li><strong>2.</strong> {canShareFiles(step.files) ? `مش لاقي الشات؟ الرقم ${site.whatsapp.display}.` : `ارجع لشات ${site.whatsapp.display} وابعتها هناك.`}</li></ol>
            <div className="mt-4 grid grid-cols-3 gap-2">{step.urls.map((u, i) => <img key={u} src={u} alt={`صورة ${i + 1}`} className="aspect-square w-full bg-silver object-cover" />)}</div>
            <div className="mt-6 flex flex-wrap gap-3">{canShareFiles(step.files) && <button type="button" onClick={share} className="btn btn-wa"><Share2 size={18} />شير الصور</button>}<button type="button" onClick={save} className="btn btn-navy"><Download size={18} />نزّل الصور</button></div>
            <p className="mt-4 min-h-6" role="status">{done === "share" ? <span className="inline-flex items-center gap-2"><Check size={18} />عاش. مستنيينك في الشات.</span> : done === "save" ? "لو مانزلتش، دوس على الصورة ضغطة طويلة واحفظها." : done === "hold" ? "دوس على الصورة ضغطة طويلة واحفظها." : ""}</p>
          </div>
        </div>, document.body)}
    </>
  );
}
