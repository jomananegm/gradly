"use client";
import { asset } from "@/lib/assets";
import { photoProblems, toBody, type Body } from "./warp";
/** Finds the body in a photo, on the visitor's device. The detector downloads once, when the first photo is added. */
type Mark = { x: number; y: number; visibility?: number };
interface Detector { setOptions(o: object): void; onResults(f: (r: { poseLandmarks?: Mark[]; segmentationMask?: CanvasImageSource }) => void): void; send(i: { image: CanvasImageSource }): Promise<void>; initialize(): Promise<void> }
const names: Record<string, string> = { "pose_solution_packed_assets.data": "assets.wasm", "pose_web.binarypb": "graph.wasm", "pose_landmark_lite.tflite": "model.wasm" };
let ready: Promise<Detector> | null = null;
function detector() {
  return (ready ??= (async () => {
    const w = window as unknown as { Pose?: new (o: object) => Detector };
    if (!w.Pose) await new Promise<void>((ok, no) => { const s = document.createElement("script"); s.src = asset("pose/pose.js"); s.onload = () => ok(); s.onerror = () => no(new Error("load")); document.head.appendChild(s); });
    const p = new w.Pose!({ locateFile: (f: string) => new URL(asset(`pose/${names[f] ?? f}`), document.baseURI).href }); p.setOptions({ staticImageMode: true, modelComplexity: 0, enableSegmentation: true, smoothLandmarks: false, minDetectionConfidence: 0.5 }); await p.initialize(); return p;
  })().catch((e) => { ready = null; throw e; }));
}
/** Starts the download early, while the person is choosing a photo. */
export const warmUp = () => { void detector().catch(() => {}); };
export interface Found { body: Body; w: number; h: number; mask: Blob; tips: string[] }
export class PoseError extends Error { constructor(m: string, public kind: "photo" | "device") { super(m); } }
export async function findBody(file: Blob): Promise<Found> {
  const bm = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(bm.width, bm.height)), c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d")!.drawImage(bm, 0, 0, c.width, c.height); bm.close();
  let lm: Mark[] | undefined; const m = document.createElement("canvas"); m.width = c.width; m.height = c.height;
  try { const p = await Promise.race([detector(), new Promise<never>((_, no) => setTimeout(() => no(new Error("slow")), 90_000))]); p.onResults((r) => { lm = r.poseLandmarks; if (r.segmentationMask) m.getContext("2d")!.drawImage(r.segmentationMask, 0, 0, m.width, m.height); }); await p.send({ image: c }); } catch { throw new PoseError("This device could not place clothes on your photo. You can still use the figure.", "device"); }
  if (!lm) throw new PoseError("We could not find a person in this photo. Use a full body photo with good light.", "photo");
  const { stop, tips } = photoProblems(lm); if (stop) throw new PoseError(stop, "photo");
  const mask = await new Promise<Blob>((ok, no) => m.toBlob((b) => (b ? ok(b) : no(new Error("mask"))), "image/png"));
  return { body: toBody(lm, c.width, c.height), w: c.width, h: c.height, mask, tips };
}
