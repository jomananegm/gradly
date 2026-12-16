"use client";
import { integrations } from "@/data/config";
/**
 * WhatsApp links can only carry text. Pictures reach the chat in one of two ways:
 * 1. Uploads switched on (docs/UPLOADS.md): pictures are stored and their links are written in the message.
 * 2. Uploads off: the chat opens with the text, then the visitor shares or attaches the pictures from the next step.
 */
export const canUpload = integrations.uploads;
export async function upload(files: File[]): Promise<string[]> {
  return Promise.all(files.map(async (f) => { const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": f.type }, body: f }); if (!r.ok) throw new Error(String(r.status)); return ((await r.json()) as { url: string }).url; }));
}
export const canShareFiles = (files: File[]) => { try { return !!navigator.canShare?.({ files }); } catch { return false; } };
type Saver = { save(o: { filename: string; data: Blob }): Promise<unknown> };
export async function saveFile(f: File) {
  const host = (window as unknown as { claude?: { use(n: string): Promise<Saver | null> } }).claude;
  if (host) { const d = await Promise.race([host.use("downloads"), new Promise<null>((r) => setTimeout(() => r(null), 2500))]); if (d) { await d.save({ filename: f.name, data: f }); return; } }
  const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
