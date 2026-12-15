"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { faculties } from "@/data/taxonomy";
import { Img } from "./Img";
import { MarkIcon } from "./Stitch";
/** Large type list. Business opens into its photo; the rest lead to a request page. */
export function FacultyList() {
  const [open, ...rest] = faculties;
  return (
    <div>
      <Link href="/faculty/business" className="group relative block overflow-hidden bg-navy text-ivory">
        <Img src="campaigns/wide" alt="Five students in GRADLY pieces on the faculty steps at sunset" className="h-[62vw] max-h-[38rem] min-h-80 w-full object-cover object-[38%_30%] transition-transform duration-[1.2s] ease-cloth group-hover:scale-[1.03]" />
        <span className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/10 to-transparent" />
        <span className="gutter absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 pb-6 lg:pb-9"><span><span className="display-lg block">Business</span><span className="mt-2 block text-ivory/90">Open now with {open.majors.length} majors</span></span><span className="grid size-14 shrink-0 place-items-center rounded-full bg-ivory text-navy transition-transform duration-500 ease-cloth group-hover:rotate-45"><ArrowUpRight size={22} /></span></span>
      </Link>
      <div className="gutter pt-8"><p className="heading">Opening after Business. Ask for yours and it moves up the list.</p>
        <ul className="mt-3 grid grid-cols-2 gap-x-5 sm:gap-x-12 lg:grid-cols-4">
          {rest.map((f) => <li key={f.slug}><Link href={`/faculty/${f.slug}`} className="group flex min-h-16 items-center gap-3 border-b border-silver py-3 sm:gap-4"><MarkIcon mark={f.mark} className="size-7 shrink-0 transition-transform sm:size-8 duration-500 ease-cloth group-hover:rotate-[-12deg] group-hover:scale-110" /><span className="font-display text-[1.12rem] min-[390px]:text-[1.3rem] font-medium leading-none sm:text-[1.6rem]">{f.name}</span></Link></li>)}
        </ul></div>
    </div>
  );
}
