"use client";
/** Remembers the last major a visitor picked, on their device only. */
const K = "gradly.major.v1";
export function saveMajor(faculty: string, major: string) { try { localStorage.setItem(K, JSON.stringify([faculty, major])); } catch { /* private mode */ } }
export function readMajor(): [string, string] | null { try { const v = JSON.parse(localStorage.getItem(K) || "null"); return Array.isArray(v) && v.length === 2 ? (v as [string, string]) : null; } catch { return null; } }
