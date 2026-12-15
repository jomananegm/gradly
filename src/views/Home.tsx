"use client";
import { BatchTease } from "@/components/BatchTease";
import { CampusWall } from "@/components/CampusWall";
import { FacultyWave } from "@/components/FacultyWave";
import { HeroShow } from "@/components/HeroShow";
import { Journey } from "@/components/Journey";
import { LookBuilder } from "@/components/LookBuilder";
import { MajorStudio } from "@/components/MajorStudio";
import { NameTry } from "@/components/NameTry";
import { Newsletter } from "@/components/Newsletter";
import { OrbitDrop } from "@/components/OrbitDrop";
import { looks } from "@/data/looks";
import { site } from "@/data/config";

function Wall() {
  const slots = ["Finance", "Accounting", "Marketing", "Your batch"];
  return (
    <section className="band gutter">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-end">
        <div><h2 className="display-lg max-w-[9ch]">This wall is yours</h2><p className="mt-4 max-w-[44ch] text-navy/80">We have not shipped yet, so there are no reviews to show and we will not make any up. Tag {site.instagram.handle} once yours arrives and these frames fill with real batches.</p><a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-6">Follow {site.instagram.handle}</a></div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{slots.map((s, i) => <li key={s} className={`relative grid aspect-[3/4] place-items-center bg-tile p-4 text-center ${i % 2 ? "sm:translate-y-6" : ""}`}><span className="absolute inset-2.5 border border-dashed border-navy/40" /><span className="font-display text-2xl font-medium leading-tight">{s}</span></li>)}</ul>
      </div>
    </section>
  );
}

export function HomeView() {
  return (
    <>
      <HeroShow />
      <FacultyWave />
      <OrbitDrop />
      <MajorStudio />
      <Journey />
      <NameTry />
      <CampusWall />
      <section className="pt-[clamp(3.5rem,7vw,6rem)]"><h2 className="display-lg gutter mb-8">Complete your look</h2><LookBuilder look={looks[0]} imageClass="object-cover object-[50%_12%]" /></section>
      <BatchTease />
      <Wall />
      <section className="bg-silver"><div className="gutter grid gap-7 py-16 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:py-24"><div><h2 className="display-lg max-w-[14ch]">Know when the drop opens</h2><p className="mt-4 max-w-[48ch]">We message once when Business opens for orders, and once when your faculty does.</p></div><Newsletter /></div></section>
    </>
  );
}
