"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Img } from "./Img";
import { useTicker } from "./Moving";
import { Scene } from "./Scene";
const auto = [12, 40, 75, 110, 150];
/** The batch grows by itself until someone takes the slider. */
export function BatchTease() {
  const [n, setN] = useState(40);
  const [own, setOwn] = useState(false);
  const api = useRef<{ count(n: number): void } | null>(null);
  const set = (v: number) => { setN(v); api.current?.count(v); };
  const ref = useTicker(() => { const k = auto.findIndex((x) => x > n); set(k === -1 ? auto[0] : auto[k]); }, 1900, !own);
  return (
    <section ref={ref} className="relative overflow-hidden bg-burgundy text-ivory" aria-labelledby="batch-h">
      <Scene<{ count(n: number): void }> label="A whole batch in matching GRADLY pieces, turning together" className="h-[62svh] min-h-[400px] lg:h-[82svh]" onApi={(a) => { api.current = a; a?.count(n); }} build={(m, st) => m.crowdScene(st, st.small ? 105 : 150)} fallback={<Img src="campaigns/batch" alt="Three friends from behind in GRADLY hoodies" className="h-full w-full object-cover" />} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-burgundy to-transparent" />
      <h2 id="batch-h" className="display-xl gutter absolute inset-x-0 top-10 lg:top-14">Bring the whole batch</h2>
      <div className="gutter relative -mt-16 grid gap-6 bg-gradient-to-t from-burgundy from-70% to-transparent pb-12 pt-16 lg:grid-cols-[1fr_1fr] lg:items-end lg:pb-16">
        <p dir="rtl" className="ar max-w-[40ch] text-xl font-bold leading-relaxed">لموا الجروب. تصميم واحد، وكل واحد اسمه. اللي ماسك الدفعة يبعتلنا العدد والباقي علينا.</p>
        <div><label htmlFor="batch-n" className="heading flex items-baseline gap-3"><span className="min-w-[1.6em] font-display text-7xl font-medium leading-none lining-nums lg:text-8xl">{n}</span>people in your group</label>
          <input id="batch-n" type="range" min={10} max={150} step={5} value={n} onChange={(e) => { setOwn(true); set(+e.target.value); }} className="mt-3 h-11 w-full accent-ivory" /><Link href={`/batch?n=${n}`} className="btn btn-ivory mt-2">Plan an order for {n}</Link></div>
      </div>
    </section>
  );
}
