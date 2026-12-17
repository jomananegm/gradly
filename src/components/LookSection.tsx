import Link from "next/link";
import { looks } from "@/data/looks";
import { LookBuilder } from "./LookBuilder";
export function LookSection() {
  return <section className="pt-[clamp(3.5rem,7vw,6rem)]"><div className="gutter mb-8 flex flex-wrap items-end justify-between gap-3"><h2 className="display-lg">Complete your look</h2><p className="text-lg">Take the full outfit or just one piece. <Link href="/fitting-room" className="link inline-block py-1.5">Build your own in the fitting room</Link></p></div><LookBuilder look={looks[0]} imageClass="object-cover object-[50%_12%]" /></section>;
}
