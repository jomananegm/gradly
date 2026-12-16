"use client";
import { Download, Shuffle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { commerce, years } from "@/data/config";
import { idMoods } from "@/data/play";
import { site } from "@/data/config";
import { faculties } from "@/data/taxonomy";
import { asset, image } from "@/lib/assets";
import { useAutoplay } from "@/lib/motion";
import { saveFile } from "@/lib/send";
import { cleanName } from "@/lib/validation";
import { tossCaps } from "./CapToss";
import { useTicker } from "./Moving";

const majors = faculties[0].majors, sample = ["Nour", "Omar", "ملك", "Youssef"];
const pics = new Map<string, Promise<HTMLImageElement>>();
const load = (u: string) => { let p = pics.get(u); if (!p) { p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); pics.set(u, p); } return p; };
/** A shareable card. Just for fun, and the card says so. */
export function GradlyId() {
  const cv = useRef<HTMLCanvasElement>(null);
  const on = useAutoplay();
  const [own, setOwn] = useState(false);
  const [s, setS] = useState({ name: "", major: 0, year: "2027", mood: 0, w: 0 });
  const [shot, setShot] = useState<string | null>(null);
  const ref = useTicker(() => setS((v) => ({ ...v, w: (v.w + 1) % sample.length, major: (v.major + 1) % majors.length, mood: (v.mood + 1) % idMoods.length })), 2200, !own);
  const name = own ? s.name.trim() || "Your name" : sample[s.w], m = majors[s.major], mood = idMoods[s.mood];
  const take = (v: Partial<typeof s>) => { setOwn(true); setS((o) => ({ ...o, ...v })); };
  useEffect(() => {
    let dead = false;
    void (async () => {
      const { drawCrest, fontsReady } = await import("@/three/embroidery");
      await fontsReady(); await document.fonts.load('600 40px "Montserrat Variable"').catch(() => []);
      const light = mood.ink === "#f4ebdd"; const [g, w] = await Promise.all([load(image(mood.front).src), load(asset(`brand/wordmark-${light ? "silver" : "navy"}.webp`))]).catch(() => [null, null] as const); const c = cv.current; if (dead || !c) return; const x = c.getContext("2d")!; const W = 1080, H = 1350; x.clearRect(0, 0, W, H);
      x.fillStyle = mood.face; x.fillRect(0, 0, W, H); x.fillStyle = mood.ink;
      /* the major, huge and cropped, behind the garment */
      x.save(); x.globalAlpha = 0.16; x.font = '700 420px "Cormorant Garamond Variable", serif'; x.textAlign = "center"; x.fillText(m.name.split(" ")[0], W / 2, 620); x.restore();
      if (w) x.drawImage(w, 70, 74, 380, 62); x.font = '600 34px "Montserrat Variable", sans-serif'; x.textAlign = "right"; x.fillText(`Class of ${s.year}`, W - 70, 120);
      if (g) { x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 60; x.shadowOffsetY = 30; x.drawImage(g, 235, 150, 780, 936); x.restore(); }
      x.save(); x.translate(64, 560); x.rotate(-0.1); x.fillStyle = "#0c1428"; x.beginPath(); x.arc(170, 180, 190, 0, 7); x.fill(); x.setLineDash([16, 12]); x.lineWidth = 4; x.strokeStyle = "#d6bf91"; x.beginPath(); x.arc(170, 180, 174, 0, 7); x.stroke(); x.setLineDash([]); x.drawImage(drawCrest({ design: "crest", faculty: "Business", major: m.name, mark: m.mark, year: s.year, thread: "gold" }, 500), 42, 24, 256, 307); x.restore();
      const ar = /\p{Script=Arabic}/u.test(name); let z = ar ? 170 : 132; const f = () => { x.font = `${ar ? 700 : 400} ${z}px "Graduate", "Geeza Pro", "Segoe UI", serif`; }; f(); const t = ar ? name : name.toUpperCase(); while (x.measureText(t).width > W - 140 && z > 40) { z -= 4; f(); } x.textAlign = ar ? "right" : "left"; x.fillStyle = mood.ink; x.fillText(t, ar ? W - 70 : 70, 1180);
      x.font = '600 36px "Montserrat Variable", sans-serif'; x.textAlign = "left"; x.fillText(`Business, ${m.name}`, 70, 1245); x.font = '500 24px "Montserrat Variable", sans-serif'; x.globalAlpha = 0.75; x.fillText("GRADLY card. Just for fun, not an official ID.", 70, 1296); x.textAlign = "right"; x.fillText(site.instagram.handle, W - 70, 1296); x.globalAlpha = 1;
    })(); return () => { dead = true; };
  }, [name, m, mood, s.year]);
  const save = () => {
    const c = cv.current; if (!c) return; setOwn(true); if (!own) setS((v) => ({ ...v, name: sample[v.w] })); tossCaps(0.5, 1);
    try { const u = c.toDataURL("image/jpeg", 0.92); setShot(u); c.toBlob((b) => { if (b) void saveFile(new File([b], "gradly-card.jpg", { type: "image/jpeg" })).catch(() => {}); }, "image/jpeg", 0.92); } catch { setShot(null); }
  };
  return (
    <section ref={ref} className="overflow-hidden bg-navy text-ivory" aria-labelledby="id-h"><div className="gutter grid items-center gap-10 py-16 lg:grid-cols-[1fr_1fr] lg:py-24">
      <div className="mx-auto w-[min(78vw,400px)]" style={{ perspective: 1200 }}><div className="relative [transform-style:preserve-3d]" style={{ animation: "sway 5s ease-in-out infinite", animationPlayState: on ? "running" : "paused" }}>
        <canvas ref={cv} width={1080} height={1350} role="img" aria-label={`GRADLY card for ${name}, ${m.name}, Class of ${s.year}`} className="block w-full rounded-[18px] shadow-[0_40px_70px_-20px_rgba(0,0,0,.7)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[18px] mix-blend-soft-light" style={{ background: "linear-gradient(115deg, transparent 30%, #fff 42%, #d6bf91 48%, #c6cbd2 55%, transparent 68%) 0 50% / 260% 100%", animation: "sheen 5s ease-in-out infinite", animationPlayState: on ? "running" : "paused" }} /></div></div>
      <div><h2 id="id-h" className="display-xl max-w-[8ch]">Make your card</h2><p dir="rtl" className="ar mt-4 max-w-[40ch] text-lg text-ivory/90">اعمل كارتك ونزله ستوري. خلي العيلة كلها تعرف إنك خلصت.</p>
        <label htmlFor="id-n" className="heading mt-7 block">Your name</label><input id="id-n" dir="auto" autoComplete="off" maxLength={commerce.nameMaxLength} value={s.name} placeholder={own ? "" : sample[s.w]} onFocus={() => setOwn(true)} onChange={(e) => take({ name: cleanName(e.target.value) })} className="field mt-2 max-w-md" />
        <div className="mt-4 grid max-w-md grid-cols-[1.6fr_1fr] gap-3"><div><label htmlFor="id-m" className="heading mb-2 block">Major</label><select id="id-m" className="field" value={s.major} onChange={(e) => take({ major: +e.target.value })}>{majors.map((x, i) => <option key={x.slug} value={i}>{x.name}</option>)}</select></div><div><label htmlFor="id-y" className="heading mb-2 block">Class of</label><select id="id-y" className="field" value={s.year} onChange={(e) => take({ year: e.target.value })}>{years.map((y) => <option key={y}>{y}</option>)}</select></div></div>
        <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={save} className="btn btn-ivory"><Download size={18} />نزّل الكارت</button><button type="button" onClick={() => take({ mood: (s.mood + 1) % idMoods.length })} className="btn btn-line"><Shuffle size={18} />غير الشكل</button></div></div>
    </div>
      {shot && <div role="dialog" aria-modal="true" aria-label="Your card" className="fixed inset-0 z-[80] grid place-items-center bg-deep/90 p-5" onClick={() => setShot(null)}><div className="text-center" onClick={(e) => e.stopPropagation()}><img src={shot} alt={`GRADLY card for ${name}`} className="mx-auto max-h-[74svh] w-auto rounded-xl" /><p className="mt-4">لو ما نزلش، دوس على الصورة ضغطة طويلة واحفظها.</p><button type="button" autoFocus onClick={() => setShot(null)} className="mt-2 inline-flex min-h-11 items-center gap-2 px-4"><X size={18} />Close</button></div></div>}
    </section>
  );
}
