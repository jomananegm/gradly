"use client";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { useId } from "react";
import { markPaths, orbitPath, ringed } from "@/data/marks";
import type { DesignId, MarkId } from "@/lib/types";

export type Thread = "gold" | "navy";
const tones: Record<Thread, [string, string, string]> = { gold: ["#e3cda0", "#bb9c69", "#6d5533"], navy: ["#2a3657", "#121a31", "#0a1020"] };

function Defs({ id, thread }: { id: string; thread: Thread }) {
  const [hi, lo, edge] = tones[thread];
  return (
    <defs>
      <pattern id={`${id}-t`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="3" height="3" fill={hi} /><rect width="1.05" height="3" fill={lo} />
      </pattern>
      <filter id={`${id}-s`} x="-10%" y="-10%" width="120%" height="125%">
        <feDropShadow dx="0" dy="1.3" stdDeviation="0.9" floodColor={thread === "gold" ? "#000" : edge} floodOpacity={thread === "gold" ? 0.75 : 0.35} />
      </filter>
    </defs>
  );
}

/** One symbol per major or faculty, drawn on a 100 x 64 grid and centred on 0,0. */
const marks = Object.fromEntries(Object.entries(markPaths).map(([k, v]) => [k, v.map((d) => <path key={d} d={d} />)])) as unknown as Record<MarkId, React.ReactNode>;

function Orbit() { return <path d={orbitPath} strokeWidth="2.200" />; }
export function MarkShape({ mark, orbit = true }: { mark: MarkId; orbit?: boolean }) {
  return <g fill="none" strokeWidth="2.800" strokeLinejoin="round" strokeLinecap="round">{marks[mark]}{orbit && <Orbit />}</g>;
}
/** Flat line version, for lists and menus. */
export function MarkIcon({ mark, className }: { mark: MarkId; className?: string }) {
  return <svg viewBox="-28 -28 56 56" className={className} stroke="currentColor" aria-hidden="true"><MarkShape mark={mark} orbit={false} /></svg>;
}

function Laurel({ flip }: { flip?: boolean }) {
  const leaves = [[0, 0, -62], [-9, -15, -48], [-15, -32, -32], [-17, -50, -16], [-14, -68, 2]];
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <path d="M12 12C-10 0-22-30-12-76" fill="none" strokeWidth="2" strokeLinecap="round" />
      {leaves.map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
        <path d="M0 0C-7-5-7-14 0-20 7-14 7-5 0 0Z" strokeWidth="0" transform="translate(-6 0) rotate(-26)" />
        <path d="M0 0C-7-5-7-14 0-20 7-14 7-5 0 0Z" strokeWidth="0" transform="translate(8 2) rotate(34)" /></g>)}
    </g>
  );
}

interface CrestProps { design: DesignId; faculty: string; major: string; mark: MarkId; year: string; thread?: Thread; animate?: boolean; className?: string; title?: string }
const fit = (text: string, max: number, width: number) => Math.min(max, width / (Math.max(text.length, 1) * 0.68));

/**
 * The back embroidery. Parts are revealed left to right in short steps, the way a machine lays thread.
 * Change the key to stitch it again.
 */
export function Crest({ design, faculty, major, mark, year, thread = "gold", animate = true, className, title }: CrestProps) {
  const id = "c" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduce = useReducedMotion();
  const F = faculty.toUpperCase(), M = major.toUpperCase();
  const paint = `url(#${id}-t)`;
  const serif = { fontFamily: "var(--font-display)", fontWeight: 700 } as const;
  const parts: { y: number; h: number; el: React.ReactNode }[] =
    design === "crest" ? [
      { y: 0, h: 138, el: <>
        <path id={`${id}-a`} d="M50 118Q200 22 350 118" fill="none" stroke="none" /><path id={`${id}-b`} d="M70 158Q200 80 330 158" fill="none" stroke="none" />
        <text {...serif} fontSize={fit(F, 54, 300)} letterSpacing="2"><textPath href={`#${id}-a`} startOffset="50%" textAnchor="middle">{F}</textPath></text></> },
      { y: 80, h: 90, el: <text {...serif} fontSize="40" letterSpacing="3"><textPath href={`#${id}-b`} startOffset="50%" textAnchor="middle">FACULTY</textPath></text> },
      { y: 150, h: 130, el: <><g transform="translate(200 212) scale(2.350)"><g strokeWidth="2.600" fill="none" strokeLinejoin="round">{marks.business}</g></g><g transform="translate(92 258) scale(1.150)"><Laurel /></g><g transform="translate(308 258) scale(1.150)"><Laurel flip /></g></> },
      { y: 285, h: 50, el: <text {...serif} x="200" y="324" textAnchor="middle" fontSize={fit(M, 46, 300)} letterSpacing="3">{M}</text> },
      { y: 335, h: 94, el: <g transform="translate(200 380) scale(1.600)"><MarkShape mark={mark} orbit={ringed.has(mark)} /></g> },
      { y: 430, h: 40, el: <text {...serif} x="200" y="456" textAnchor="middle" fontSize="27" letterSpacing="3">CLASS OF {year}</text> },
    ] : design === "year" ? [
      { y: 40, h: 110, el: <><path id={`${id}-a`} d="M70 142Q200 62 330 142" fill="none" stroke="none" /><text {...serif} fontSize="50" letterSpacing="3"><textPath href={`#${id}-a`} startOffset="50%" textAnchor="middle">CLASS OF</textPath></text></> },
      { y: 150, h: 110, el: <text {...serif} x="200" y="236" textAnchor="middle" fontSize="118" letterSpacing="-2">{year}</text> },
      { y: 220, h: 150, el: <><g transform="translate(158 366) scale(1.450)"><Laurel /></g><g transform="translate(242 366) scale(1.450)"><Laurel flip /></g><g transform="translate(200 312) scale(1)"><MarkShape mark={mark} orbit={false} /></g></> },
      { y: 390, h: 50, el: <text {...serif} x="200" y="424" textAnchor="middle" fontSize={fit(M, 34, 280)} letterSpacing="3">{M}</text> },
    ] : [
      { y: 70, h: 210, el: <g transform="translate(200 172) scale(3.200)"><MarkShape mark={mark} orbit={ringed.has(mark)} /></g> },
      { y: 285, h: 70, el: <text {...serif} x="200" y="338" textAnchor="middle" fontSize={fit(M, 62, 340)} letterSpacing="3">{M}</text> },
      { y: 360, h: 40, el: <text {...serif} x="200" y="388" textAnchor="middle" fontSize="28" letterSpacing="3">CLASS OF {year}</text> },
    ];
  const run = animate && !reduce;
  let t = 0.1;
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={title ?? `${faculty} Faculty, ${major}, Class of ${year} embroidery`}>
      <Defs id={id} thread={thread} />
      <g filter={`url(#${id}-s)`} fill={paint} stroke={paint} strokeWidth="0">
        {parts.map((p, i) => {
          const d = 0.28 + p.h / 420, delay = t; t += d * 0.72;
          return (
            <g key={i} clipPath={run ? `url(#${id}-k${i})` : undefined}>
              {run && <clipPath id={`${id}-k${i}`}><motion.rect x="0" y={p.y - 14} height={p.h + 28} initial={{ width: 0 }} animate={{ width: 400 }} transition={{ duration: d, delay, ease: "linear" }} /></clipPath>}
              {p.el}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** A name in collegiate thread. Arabic falls back to a matching bold face. */
export function StitchedName({ text, thread = "gold", className }: { text: string; thread?: Thread; className?: string }) {
  const id = "n" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const arabic = /\p{Script=Arabic}/u.test(text);
  const size = arabic ? Math.min(58, 270 / (Math.max(text.length, 3) * 0.55)) : Math.min(46, 270 / (Math.max(text.length, 3) * 0.78));
  return (
    <svg viewBox="0 0 280 64" className={className} role="img" aria-label={`Name: ${text}`}>
      <Defs id={id} thread={thread} />
      <text x="140" y="34" dominantBaseline="middle" textAnchor="middle" fontFamily="var(--font-thread)" fontWeight="700" fontSize={size} letterSpacing=".5" fill={`url(#${id}-t)`} stroke={tones[thread][1]} strokeWidth=".7" paintOrder="stroke" filter={`url(#${id}-s)`}>{arabic ? text : text.toUpperCase()}</text>
    </svg>
  );
}

export function PatchArt({ id: kind, year, className }: { id: string; year: string; className?: string }) {
  const id = "p" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const paint = `url(#${id}-t)`;
  return (
    <svg viewBox="-34 -34 68 68" className={className} aria-hidden="true">
      <Defs id={id} thread="gold" />
      <circle r="31" fill="#0c1428" /><circle r="28.500" fill="none" stroke={paint} strokeWidth="2.200" />
      <g fill={paint} stroke={paint} strokeWidth="0">
        {kind === "cap" && <path d="M0-14 22-4 0 6-22-4ZM-12 3V11C-6 16 6 16 12 11V3L0 9ZM18-2V10" strokeWidth="1.200" />}
        {kind === "laurel" && <g transform="translate(0 15) scale(.42)"><g transform="translate(-14 0)"><Laurel /></g><g transform="translate(14 0)"><Laurel flip /></g></g>}
        {kind === "year" && <text y="8" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="24">{year}</text>}
        {kind === "columns" && <g transform="scale(.72)" fill="none" strokeWidth="3">{marks.business}</g>}
      </g>
    </svg>
  );
}
