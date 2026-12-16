import { looks } from "@/data/looks";
import { LookBuilder } from "./LookBuilder";
export function LookSection() {
  return <section className="pt-[clamp(3.5rem,7vw,6rem)]"><div className="gutter mb-8 flex flex-wrap items-end justify-between gap-3"><h2 className="display-lg">Complete your look</h2><p dir="rtl" className="ar text-lg">خد الطقم على بعضه وريح دماغك.</p></div><LookBuilder look={looks[0]} imageClass="object-cover object-[50%_12%]" /></section>;
}
