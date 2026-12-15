"use client";
import { BatchTease } from "@/components/BatchTease";
import { CampusWall } from "@/components/CampusWall";
import { FacultyWave } from "@/components/FacultyWave";
import { FitCheck } from "@/components/FitCheck";
import { GradlyId } from "@/components/GradlyId";
import { HeroShow } from "@/components/HeroShow";
import { Journey } from "@/components/Journey";
import { LookBuilder } from "@/components/LookBuilder";
import { MajorStudio } from "@/components/MajorStudio";
import { NameTry } from "@/components/NameTry";
import { Newsletter } from "@/components/Newsletter";
import { OrbitDrop } from "@/components/OrbitDrop";
import { PatchPit } from "@/components/PatchPit";
import { looks } from "@/data/looks";

export function HomeView() {
  return (
    <>
      <HeroShow />
      <FacultyWave />
      <OrbitDrop />
      <FitCheck />
      <MajorStudio />
      <Journey />
      <NameTry />
      <CampusWall />
      <GradlyId />
      <section className="pt-[clamp(3.5rem,7vw,6rem)]"><h2 className="display-lg gutter mb-8">Complete your look</h2><LookBuilder look={looks[0]} imageClass="object-cover object-[50%_12%]" /></section>
      <BatchTease />
      <PatchPit />
      <section className="bg-ivory"><div className="gutter grid gap-7 py-16 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:py-24"><div><h2 className="display-lg max-w-[14ch]">Know when the drop opens</h2><p className="mt-4 max-w-[48ch]">We message once when Business opens for orders, and once when your faculty does.</p></div><Newsletter /></div></section>
    </>
  );
}
