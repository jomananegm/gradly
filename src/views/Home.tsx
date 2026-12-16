"use client";
import { FacultyWave } from "@/components/FacultyWave";
import { HeroShow } from "@/components/HeroShow";
import { IdeaBox } from "@/components/IdeaBox";
import { later } from "@/components/Later";

const StudioTease = later(() => import("@/components/StudioTease").then((m) => ({ default: m.StudioTease })), "92svh");
const OrbitDrop = later(() => import("@/components/OrbitDrop").then((m) => ({ default: m.OrbitDrop })), "100svh");
const FitCheck = later(() => import("@/components/FitCheck").then((m) => ({ default: m.FitCheck })), "620px");
const Journey = later(() => import("@/components/Journey").then((m) => ({ default: m.Journey })), "90svh");
const CampusWall = later(() => import("@/components/CampusWall").then((m) => ({ default: m.CampusWall })), "96svh");
const GradlyId = later(() => import("@/components/GradlyId").then((m) => ({ default: m.GradlyId })), "760px");
const Look = later(() => import("@/components/LookSection").then((m) => ({ default: m.LookSection })), "800px");
const BatchTease = later(() => import("@/components/BatchTease").then((m) => ({ default: m.BatchTease })), "110svh");
const PatchPit = later(() => import("@/components/PatchPit").then((m) => ({ default: m.PatchPit })), "700px");
const Join = later(() => import("@/components/Join").then((m) => ({ default: m.Join })), "300px");

export function HomeView() {
  return <><HeroShow /><StudioTease /><section aria-labelledby="idea-h"><IdeaBox /></section><FacultyWave /><OrbitDrop /><FitCheck /><Journey /><CampusWall /><GradlyId /><Look /><BatchTease /><PatchPit /><Join /></>;
}
