import boxes from "@/data/tryon-boxes.json";
import { shapes, tones } from "@/data/fitting";
import { image } from "@/lib/assets";
import { worn, type Kind, type Outfit, type Slot } from "@/lib/fitting/catalog";
import type { Profile } from "@/lib/fitting/store";
const B = boxes as unknown as Record<string, [number, number, number, number]>;
/** Where each kind of garment hangs on the 400 x 900 figure: width, top edge, and the point people tap. */
const place: Record<Kind, { w: number; y: number; tap: [number, number] }> = {
  hoodie: { w: 318, y: 92, tap: [256, 300] }, crew: { w: 318, y: 152, tap: [256, 300] }, tee: { w: 270, y: 156, tap: [250, 290] }, jacket: { w: 334, y: 140, tap: [146, 330] }, vest: { w: 196, y: 162, tap: [200, 330] },
  trousers: { w: 250, y: 398, tap: [236, 640] }, joggers: { w: 262, y: 408, tap: [240, 640] }, skirt: { w: 230, y: 404, tap: [200, 520] },
};
const widen: Record<string, number> = { straight: 1, athletic: 1.03, curvy: 1, pear: 1, full: 1.12 };
/** Body outline from the chosen shape. It is a drawing, not a measurement. */
export function body([s, c, w, h]: [number, number, number, number]) {
  const side = (k: 1 | -1) => ({ p: (x: number) => 200 + k * x }), r = side(1).p, l = side(-1).p;
  return `M${l(17)} 150 C${l(22)} 170 ${l(s * 0.7)} 170 ${l(s)} 188 C${l(s + 2)} 220 ${l(c + 4)} 236 ${l(c)} 262 C${l(c)} 300 ${l(w)} 320 ${l(w)} 352 C${l(w)} 388 ${l(h)} 404 ${l(h)} 446 C${l(h + 2)} 520 ${l(47)} 600 ${l(43)} 664 C${l(48)} 720 ${l(34)} 790 ${l(31)} 846 L${l(38)} 872 L${l(10)} 872 C${l(8)} 800 ${l(16)} 740 ${l(12)} 664 C${l(12)} 600 ${l(3)} 540 200 478 C${r(3)} 540 ${r(12)} 600 ${r(12)} 664 C${r(16)} 740 ${r(8)} 800 ${r(10)} 872 L${r(38)} 872 L${r(31)} 846 C${r(34)} 790 ${r(48)} 720 ${r(43)} 664 C${r(47)} 600 ${r(h + 2)} 520 ${r(h)} 446 C${r(h)} 404 ${r(w)} 388 ${r(w)} 352 C${r(w)} 320 ${r(c)} 300 ${r(c)} 262 C${r(c + 4)} 236 ${r(s + 2)} 220 ${r(s)} 188 C${r(s * 0.7)} 170 ${r(22)} 170 ${r(17)} 150Z`;
}
export function Silhouette({ shape, tone, className }: { shape: string; tone: string; className?: string }) {
  const f = shapes.find((x) => x.id === shape) ?? shapes[0], skin = tones.find((t) => t[0] === tone)?.[2] ?? tones[2][2];
  return <svg viewBox="90 30 220 860" className={className} aria-hidden><Base w={f.w} skin={skin} /><Head skin={skin} /></svg>;
}
function Base({ w, skin }: { w: [number, number, number, number]; skin: string }) {
  const [s, , wa, h] = w, d = body(w);
  return <g><defs><clipPath id={`b${s}${wa}${h}`}><path d={d} /></clipPath></defs>
    {[-1, 1].map((k) => <g key={k} stroke={skin} strokeLinecap="round" fill="none"><path d={`M${200 + k * (s - 10)} 204 C${200 + k * (s + 18)} 280 ${200 + k * (s + 30)} 360 ${200 + k * (s + 44)} 468`} strokeWidth="25" /><path d={`M${200 + k * (s + 44)} 474 L${200 + k * (s + 46)} 500`} strokeWidth="20" /></g>)}
    <path d={d} fill={skin} /><g clipPath={`url(#b${s}${wa}${h})`}><path d="M60 190L158 190C164 236 236 236 242 190L340 190V420H60Z" fill="#8d95a3" /><path d="M60 416H340V590H60Z" fill="#747d8d" /></g></g>;
}
const Head = ({ skin }: { skin: string }) => <g><path d="M182 118H218V160C218 176 182 176 182 160Z" fill={skin} /><path d="M182 132C190 146 210 146 218 132V148C210 158 190 158 182 148Z" fill="rgba(0,0,0,.13)" /><ellipse cx="200" cy="92" rx="33" ry="43" fill={skin} /></g>;

/** Paper-doll sketch: the real product cut-outs on a figure. It shows the pieces together. It does not show fit. */
export function Figure({ outfit, profile, onPick, active, className }: { outfit: Outfit; profile: Profile; onPick?: (s: Slot) => void; active?: Slot; className?: string }) {
  const f = shapes.find((x) => x.id === profile.shape) ?? shapes[0], skin = tones.find((t) => t[0] === profile.tone)?.[2] ?? tones[2][2], items = worn(outfit);
  const rank: Record<Slot, number> = { bottom: 0, set: 1, top: 2, outer: 3 };
  const layers = [...items].sort((a, b) => rank[a.slot] - rank[b.slot]).flatMap((i) => i.piece.layers(i.color).map((l) => ({ ...l, i })));
  const tall = Math.min(1.04, Math.max(0.95, 0.95 + ((+profile.height || 170) - 150) * 0.0018));
  return (
    <svg viewBox="0 0 400 900" className={className} role="img" aria-label={items.length ? `Sketch of ${items.map((i) => i.piece.name).join(", ")} worn together` : "Empty figure, ready for an outfit"}>
      <ellipse cx="200" cy="878" rx="104" ry="11" fill="rgba(16,26,48,.14)" />
      <g transform={`translate(200 878) scale(${tall}) translate(-200 -878)`}>
        <Base w={f.w} skin={skin} />{[-1, 1].map((k) => <path key={k} transform={`translate(200 0) scale(${k} 1)`} d="M9 852C9 846 36 846 38 854C44 864 52 866 52 874C52 881 9 881 8 875Z" fill="#f4f1ea" stroke="#b9bec7" strokeWidth="1.500" />)}
        {layers.map((l) => { const b = B[l.src], im = image(l.src), p = place[l.kind], under = l.kind === "hoodie" && l.i.slot !== "outer" && !!outfit.outer, gw = p.w * (widen[f.id] ?? 1) * (under ? 0.95 : 1), full = gw / b[2], fh = full * (im.height / im.width);
          return <image key={l.src} href={im.src} x={200 - (b[0] + b[2] / 2) * full} y={p.y - b[1] * fh} width={full} height={fh} style={{ filter: "drop-shadow(0 5px 5px rgba(8,12,24,.28))" }} />; })}
        <Head skin={skin} />
        {onPick && items.map((i) => { const k = i.piece.layers(i.color).at(-1)!.kind, [x, y] = outfit.outer && i.slot !== "outer" && i.slot !== "bottom" ? [200, 190] : place[k].tap; return <g key={i.slot} role="button" tabIndex={0} aria-label={`Change ${i.piece.name}`} className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-[5]" onClick={() => onPick(i.slot)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(i.slot); } }}><circle cx={x} cy={y} r="24" fill="transparent" stroke="#101a30" strokeWidth="0" /><circle cx={x} cy={y} r={active === i.slot ? 12 : 9} fill="#f4ebdd" stroke="#101a30" strokeWidth="3" /></g>; })}
      </g>
    </svg>
  );
}
