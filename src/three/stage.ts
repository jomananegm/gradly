import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motionPrefs } from "@/lib/motion";

export interface Scene3D { update(dt: number, t: number): void; resize?(w: number, h: number): void; dispose?(): void }
export interface Stage {
  renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; pointer: { x: number; y: number };
  /** Drag velocity in radians, shared by scenes that can be spun by hand. */
  drag: { active: boolean; dx: number; last: number };
  small: boolean; env(): THREE.Texture; run(s: Scene3D): void; dispose(): void;
}

/** Renderer, lights and loop shared by every scene. Stops when off screen and lowers resolution on slow devices. */
export function createStage(canvas: HTMLCanvasElement, opts: { draggable?: boolean | "mouse"; fov?: number } = {}): Stage {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.6);
  renderer.setPixelRatio(dpr); renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 28, 1, 0.1, 60); camera.position.set(0, 0, 6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8d93a8, 2.1));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.3); key.position.set(2.5, 3, 5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xe6e8f2, 0.8); fill.position.set(-4, 1, 3); scene.add(fill);
  let envTex: THREE.Texture | null = null, s: Scene3D | null = null, raf = 0, last = 0, clock = 0, seen = false, dead = false, slow = 0, frames = 0;
  const pointer = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, drag = { active: false, dx: 0, last: -9 };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); s?.resize?.(w, h); if (!raf) draw(0);
  };
  const draw = (dt: number) => { if (!s || dead) return; s.update(dt, clock); renderer.render(scene, camera); };
  const loop = (now: number) => {
    raf = 0; if (dead || !seen || document.hidden) return;
    const raw = (now - last) / 1000; last = now; const dt = (window as unknown as { __gradlyDt?: number }).__gradlyDt ?? Math.min(raw, 0.05); // __gradlyDt: fixed step for automated tests
    const still = motionPrefs.isPaused();
    if (!still) clock += dt;
    if (!still) { pointer.x += (aim.x - pointer.x) * 0.06; pointer.y += (aim.y - pointer.y) * 0.06; }
    draw(still ? 0 : dt);
    if (raw < 0.2 && ++frames > 30) { slow = slow * 0.95 + raw * 0.05; if (slow > 0.027 && dpr > 0.9) { dpr = Math.max(0.9, dpr - 0.25); renderer.setPixelRatio(dpr); size(); frames = 0; slow = 0; } }
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && seen && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }); io.observe(canvas);
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const vis = () => kick(); document.addEventListener("visibilitychange", vis);
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { aim.x = (e.clientX / window.innerWidth) * 2 - 1; aim.y = (e.clientY / window.innerHeight) * 2 - 1; } };
  window.addEventListener("pointermove", move, { passive: true });
  let px = 0;
  const down = (e: PointerEvent) => { if (opts.draggable === "mouse" && e.pointerType !== "mouse") return; drag.active = true; px = e.clientX; if (e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId); };
  const pan = (e: PointerEvent) => { if (!drag.active) return; drag.dx += (e.clientX - px) * 0.011; px = e.clientX; drag.last = clock; };
  const up = () => { drag.active = false; };
  if (opts.draggable) { if (opts.draggable === true) canvas.style.touchAction = "pan-y"; canvas.style.cursor = "grab"; canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", pan); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); }
  return {
    renderer, scene, camera, pointer, drag, small,
    env() { if (!envTex) { const g = new THREE.PMREMGenerator(renderer); envTex = g.fromScene(new RoomEnvironment(), 0.03).texture; g.dispose(); } return envTex; },
    run(x) { s = x; size(); draw(0); kick(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", pan); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
      s?.dispose?.(); envTex?.dispose();
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mt = m.material; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { const y = x as THREE.MeshStandardMaterial; y.map?.dispose(); y.dispose(); }); });
      renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = {
  out: (t: number) => 1 - Math.pow(1 - t, 4), in: (t: number) => t * t * t, io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2),
};
