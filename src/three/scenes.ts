import * as THREE from "three";
import { acts, ACT_TIME } from "@/data/show";
import { colors, getFaculty, getMajor } from "@/data/taxonomy";
import type { Product, Selection } from "@/lib/types";
import { motionPrefs } from "@/lib/motion";
import { frontSpots } from "@/lib/placement";
import { drawCrest, drawName, drawPatch, fontsReady } from "./embroidery";
import { emblem, orbitRing, star } from "./emblem";
import { drawPrint, isPrint, printFonts } from "./prints";
import { crestRect, loadCrowd, loadGarment, type Garment3D } from "./garment";
import { clamp, ease, lerp, span, type Scene3D, type Stage } from "./stage";

const TAU = Math.PI * 2;
/** Thread tube that winds toward the garment while the crest is stitched. */
function threadLine() {
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * TAU * 1.9 + 0.5, r = lerp(1.25, 0.24, Math.pow(t, 1.3)); pts.push(new THREE.Vector3(Math.cos(a) * r, lerp(-0.75, 0.0, t) + Math.sin(a * 2) * 0.05, Math.sin(a) * r * 0.75 + 0.16)); }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 340, 0.0055, 5, false);
  return { mesh: new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd6bf91, roughness: 0.55, emissive: 0x6d5a35, emissiveIntensity: 0.5 })), total: geo.index!.count };
}

export interface HeroApi { jump(i: number): void }
/** Garments fly in, turn, get stitched and leave, one major after another. No input needed. */
export async function heroScene(st: Stage, on: { act(i: number): void; ready(): void }): Promise<{ scene: Scene3D; api: HeroApi }> {
  await fontsReady();
  const crest = (i: number, g: Garment3D) => g.setCrest(drawCrest({ design: "crest", faculty: "Business", major: acts[i].major, mark: acts[i].mark, year: "2027", thread: colors[acts[i].color].thread }, st.small ? 460 : 640), crestRect(g.key));
  const root = new THREE.Group(), world = new THREE.Group(); st.scene.add(root); root.add(world);
  const cast: (Garment3D | undefined)[] = []; const getting = new Set<number>(); let gone = false;
  const bring = async (i: number) => { i %= acts.length; if (cast[i] || getting.has(i)) return; getting.add(i); try { const g = await loadGarment(acts[i].front); if (gone) return; crest(i, g); g.rim.set(acts[i].rim); g.group.visible = false; cast[i] = g; world.add(g.group); st.renderer.compile(st.scene, st.camera); } catch { getting.delete(i); } };
  await bring(0);
  const env = st.env(), logo = emblem(env); logo.scale.setScalar(0.95); world.add(logo);
  const orbit = orbitRing(env, 0.88), orbit2 = orbitRing(env, 1.02); world.add(orbit.group, orbit2.group); orbit.group.rotation.set(0.5, 0, -0.24); orbit2.group.rotation.set(0.62, 0, 0.2);
  const spark = star(env, 0.075); world.add(spark); const th = threadLine(); world.add(th.mesh); th.mesh.visible = false;
  /* With motion off, show the finished garment from the back instead of the opening. */
  const start = (v: number) => (motionPrefs.isPaused() ? 3.2 : v); let act = 0, t = start(-1.15), yaw = 0, lastYaw = 0, spin = 0, scale = 1; const prev = { i: -1, t: 0 };
  on.act(0); on.ready(); void bring(1);
  const go = (i: number) => { prev.i = act; prev.t = 0; act = i; t = start(0); on.act(i); void bring(i); void bring(i + 1); };
  return {
    api: { jump(i) { if (i !== act) go(i); } },
    scene: {
      resize(w, h) { const a = w / h; scale = a < 0.8 ? clamp(a * 1.48, 0.55, 0.9) : 1.0; root.position.y = a < 0.8 ? 0.36 : 0.04; st.camera.position.z = a < 0.8 ? 4.1 : 3.25; },
      update(dt, clock) {
        t += dt; prev.t += dt;
        /* Opening: the emblem turns in, then bursts into the first garment. */
        const intro = span(t, -1.15, -0.3), burst = span(t, -0.3, 0.15); logo.visible = burst < 1; logo.rotation.y = lerp(-4.4, -0.34, ease.out(intro)) + ease.in(burst) * 2.4; logo.scale.setScalar(lerp(0.2, 0.86, ease.back(intro)) * (1 - ease.in(burst)));
        if (t > ACT_TIME && cast[(act + 1) % acts.length]) go((act + 1) % acts.length);
        yaw += st.drag.dx; spin = lerp(spin, st.drag.dx * 30, 0.2); st.drag.dx *= st.drag.active ? 0 : 0.9; if (!st.drag.active && clock - st.drag.last > 1.2) yaw *= 0.94;
        cast.forEach((g, i) => {
          if (!g) return; const me = i === act, out = i === prev.i && prev.t < 0.55; g.group.visible = (me && t > -0.15) || out; if (!g.group.visible) return;
          if (me) {
            const a = span(t, -0.15, 0.75), e = ease.back(a), dir = i % 2 ? -1 : 1;
            const turn = lerp(-dir * 7.2, -0.32, ease.out(a)) + span(t, 0.75, 1.45) * 0.5 + ease.io(span(t, 1.35, 2.05)) * (Math.PI - 0.36) + span(t, 2.05, 4.6) * 0.5;
            g.group.position.set(lerp(dir * 2.6, 0, ease.out(a)), lerp(-1.1, 0, e) + Math.sin(clock * 1.7) * 0.018, lerp(-1.6, 0, ease.out(a))); g.group.rotation.set(lerp(0.9, 0, ease.out(a)) + Math.sin(clock * 1.2) * 0.025, turn + yaw, lerp(dir * 1.1, 0, ease.out(a))); g.group.scale.setScalar(lerp(0.45, 1.06, e));
            g.twist = clamp(g.twist * 0.86 + (turn + yaw - lastYaw) * 1.5, -1.1, 1.1) * (dt ? 1 : 0); lastYaw = turn + yaw; g.stitch = span(t, 1.95, 2.95);
          } else {
            const e = ease.in(span(prev.t, 0, 0.5)), dir = i % 2 ? 1 : -1; g.group.position.set(dir * 3 * e, 0.9 * e, 1.1 * e); g.group.rotation.y += dt * 13; g.group.rotation.z = dir * e * 0.8; g.twist = 0.8 * e; g.stitch = 1;
          }
          g.tick(clock);
        });
        const beat = ease.out(span(t, 0, 0.8)); orbit.ring.rotation.z = clock * 1.5 + beat * 5; orbit2.ring.rotation.z = -clock * 1.05; orbit.group.rotation.z = -0.24 + Math.sin(clock * 0.5) * 0.12; orbit2.group.rotation.x = 0.62 + Math.sin(clock * 0.4) * 0.1;
        const k = 1 + Math.sin(Math.PI * span(t, 0, 0.5)) * 0.16; orbit.group.scale.setScalar(k); orbit2.group.scale.setScalar(lerp(0.6, k, ease.out(span(t, -1.15, 0.4))));
        const sa = clock * 1.25; spark.position.set(Math.cos(sa) * 1.12, 0.46 + Math.sin(sa * 2) * 0.12, Math.sin(sa) * 0.9); spark.rotation.y = clock * 4; spark.scale.setScalar(1 + 0.35 * Math.sin(clock * 7));
        const p = span(t, 1.5, 2.6), q = span(t, 2.7, 3.2); th.mesh.visible = p > 0 && q < 1; const a0 = Math.floor((ease.in(q) * th.total) / 3) * 3, a1 = Math.floor((ease.io(p) * th.total) / 3) * 3; th.mesh.geometry.setDrawRange(a0, Math.max(0, a1 - a0));
        world.scale.setScalar(scale); root.rotation.set(st.pointer.y * 0.12, st.pointer.x * 0.2, 0);
        st.camera.position.x = Math.sin(clock * 0.35) * 0.1; st.camera.lookAt(0, 0, 0);
      }, dispose() { gone = true; },
    },
  };
}

/** Eight pieces travelling on the GRADLY orbit. The front one does a full turn, then the ring moves on. */
export async function orbitScene(st: Stage, list: Product[], on: { front(i: number): void }): Promise<{ scene: Scene3D; api: { go(i: number): void } }> {
  await fontsReady(); const n = list.length, step = TAU / n, ring = new THREE.Group(); st.scene.add(ring);
  const items: Garment3D[] = []; let gone = false;
  const add = async (k: number) => { const p = list[k], c = p.colors[0], g = await loadGarment(c.front, 2, st.small ? 480 : 900); if (gone) return; const m = getFaculty("business")!.majors[k % 7]; g.setCrest(drawCrest({ design: "crest", faculty: "Business", major: m.name, mark: m.mark, year: "2027", thread: colors[c.id].thread }, 400), crestRect(g.key)); g.rim.set("#59658a"); items[k] = g; ring.add(g.group); };
  await add(0); void (async () => { for (const k of [1, n - 1, 2, n - 2, 3, n - 3, 4]) if (!items[k]) await add(k).catch(() => {}); })();
  const env = st.env(), hoop = orbitRing(env, 1.7), hoop2 = orbitRing(env, 1.86); hoop.ring.rotation.x = hoop2.ring.rotation.x = Math.PI / 2; ring.add(hoop.group, hoop2.group); hoop.group.position.y = hoop2.group.position.y = -0.62;
  const logo = emblem(env); ring.add(logo); let cur = 0, from = 0, to = 0, t = 0, R = 1.75, drag = 0; on.front(0);
  const go = (i: number) => { const now = lerp(from, to, ease.back(span(t, 0, 0.6))); let d = ((i - cur) % n + n) % n; if (d > n / 2) d -= n; from = now; to = to + d; cur = ((i % n) + n) % n; t = 0; on.front(cur); };
  return {
    api: { go }, scene: {
      resize(w, h) { const a = w / h; R = a < 0.8 ? 1.2 : 1.75; st.camera.position.set(0, a < 0.8 ? 0.6 : 0.46, a < 0.8 ? 4.9 : 4.2); st.camera.lookAt(0, a < 0.8 ? -0.12 : -0.06, 0); hoop.group.scale.setScalar(R / 1.7); hoop2.group.scale.setScalar(R / 1.7); },
      update(dt, clock) {
        t += dt; drag += st.drag.dx; st.drag.dx = 0; if (Math.abs(drag) > 0.45) { go(cur + (drag > 0 ? -1 : 1)); drag = 0; } if (!st.drag.active) drag *= 0.85;
        if (t > 2.1) go(cur + 1);
        const pos = lerp(from, to, ease.back(span(t, 0, 0.6)));
        items.forEach((g, k) => {
          if (!g) return; const a = (k - pos) * step + drag * 0.5, f = Math.cos(a), near = clamp((f - 0.72) / 0.28); const full = k === cur ? ease.io(span(t, 0.55, 1.75)) * TAU : 0;
          g.group.position.set(Math.sin(a) * R, Math.sin(clock * 1.5 + k) * 0.03 + near * 0.04, f * R); g.group.rotation.y = Math.sin(a) * 0.75 + full + Math.sin(clock + k) * 0.12; g.group.scale.setScalar(0.72 + near * 0.42); g.twist = k === cur ? Math.sin(Math.PI * span(t, 0.55, 1.75)) * 0.7 : Math.sin(Math.PI * span(t, 0, 0.6)) * 0.5; g.tick(clock + k * 2);
        });
        hoop.ring.rotation.z = clock * 1.7; hoop2.ring.rotation.z = -clock * 1.1; logo.scale.setScalar(0.62); logo.rotation.y = clock * 1.3; logo.position.y = 0.04; ring.rotation.set(0.04 + st.pointer.y * 0.06, st.pointer.x * 0.14, Math.sin(clock * 0.6) * 0.035);
      }, dispose() { gone = true; },
    },
  };
}

/** A batch in formation. The wave turns everyone around, and the group grows with the number. */
export async function crowdScene(st: Stage, max = 150): Promise<{ scene: Scene3D; api: { count(n: number): void } }> {
  await fontsReady(); const cols = 15, crest = drawCrest({ design: "year", faculty: "Business", major: "Business", mark: "business", year: "2027", thread: "gold" }, 300);
  const list = await Promise.all(["products/hoodies/capital-navy", "products/varsity/varsity-burgundy", "products/hoodies/capital-burgundy"].map((f) => loadCrowd(f, Math.ceil(max / 3) + 1))); list.forEach((c) => { c.setCrest(crest); c.meshes.forEach((m) => st.scene.add(m)); });
  const order = Array.from({ length: max }, (_, i) => { const r = Math.floor(i / cols), k = i % cols; const c = k % 2 ? (k + 1) / 2 : -k / 2; return { x: (c + (r % 2 ? 0.5 : 0)) * 0.98, r }; }); const pop = new Float32Array(max), o = new THREE.Object3D(); let want = 40;
  st.scene.fog = new THREE.Fog(0x642b3b, 6.5, 14.5);
  return {
    api: { count(n) { want = Math.min(max, n); } }, scene: {
      resize(w, h) { const a = w / h; st.camera.fov = a < 0.8 ? 40 : 30; st.camera.updateProjectionMatrix(); },
      update(dt, clock) {
        const used = [0, 0, 0]; const wave = (clock * 0.34) % 2;
        for (let i = 0; i < max; i++) {
          pop[i] = clamp(pop[i] + (i < want ? dt * 3.2 : -dt * 4) * (dt ? 1 : 0) + (dt ? 0 : i < want ? 1 : -1)); if (pop[i] <= 0.01) continue; const { x, r } = order[i], d = x * 0.05 + r * 0.05 + 0.5;
          const turn = (ease.io(span(wave, d * 0.55, d * 0.55 + 0.34)) + ease.io(span(wave, 1 + d * 0.55, 1.34 + d * 0.55))) * Math.PI, jump = Math.max(0, Math.sin(turn)) * 0.2; const e = ease.back(pop[i]);
          o.position.set(x, -0.55 + jump + Math.sin(clock * 2.6 + x * 1.3 + r) * 0.03 - (1 - e) * 1.2, -r * 1.05); o.rotation.set(0, Math.PI + turn + Math.sin(clock * 1.3 + i) * 0.08, Math.sin(clock * 2.6 + x) * 0.025); o.scale.setScalar(Math.max(0.001, e) * 1.12); o.updateMatrix();
          const g = i % 3, n = used[g]++; list[g].meshes.forEach((m) => m.setMatrixAt(n, o.matrix));
        }
        list.forEach((c, g) => c.meshes.forEach((m) => { m.count = used[g]; m.instanceMatrix.needsUpdate = true; }));
        st.camera.position.set(Math.sin(clock * 0.42) * 1.5 + st.pointer.x * 0.3, 1.25 + Math.sin(clock * 0.3) * 0.28, 4.7); st.camera.lookAt(0, -0.35, -2.4);
      },
    },
  };
}

export interface ViewerApi { show(p: Product, s: Selection, view: "spin" | "front" | "back", photo?: CanvasImageSource | null): void; snap(): HTMLCanvasElement[] }
/** One piece to inspect. Turns by itself, follows the hand when dragged, and shows live embroidery. */
export async function viewerScene(st: Stage): Promise<{ scene: Scene3D; api: ViewerApi }> {
  await fontsReady(); let g: Garment3D | null = null, wanted = "", yaw = -0.4, sx = 1, stitchAt = -9, clockNow = 0, mode: "spin" | "front" | "back" = "spin", last = 0, drop = 0, sig = "", swap = 0; let gone = false;
  const hold = new THREE.Group(); st.scene.add(hold); const env = st.env(), ring = orbitRing(env, 0.86); ring.group.rotation.set(0.26, 0, -0.2); hold.add(ring.group); ring.group.position.y = -0.1;
  const dress = (p: Product, s: Selection) => {
    if (!g) return; const tone = colors[s.color ?? p.colors[0].id].thread, f = getFaculty(s.faculty), m = getMajor(s.faculty, s.major), y = s.year ?? "2027"; const print = isPrint(s.design), same = [s.design, g.key].join(), a = (print ? [same, y, s.name.trim(), s.phrase, s.school, pic ? picN : 0] : [same, f?.slug, m?.slug, y]).join("|");
    if (a !== sig) {
      const typing = print && sig.startsWith(same + "|"); sig = a; const cv = print ? drawPrint({ design: s.design!, name: s.name, year: y, phrase: s.phrase ?? "", school: s.school ?? "", dark: tone === "gold", photo: pic }, st.small ? 560 : 760) : s.design && f && m ? drawCrest({ design: s.design, faculty: f.name, major: m.name, mark: m.mark, year: y, thread: tone }, st.small ? 480 : 720) : null;
      g.setCrest(cv, crestRect(g.key, print)); if (!typing) stitchAt = clockNow + 0.15;
    }
    const c = document.createElement("canvas"); c.width = 900; c.height = 1080; const x = c.getContext("2d")!, sp = frontSpots(p); if (s.name.trim()) drawName(x, s.name.trim(), sp.name.x * 9, sp.name.y * 10.8, sp.name.w * 9, tone); s.patches.forEach((id, i) => { const q = sp.patches[i]; if (q) drawPatch(x, id, y, q.x * 9, q.y * 10.8, q.w * 9, q.r); });
    if (s.sleeve?.trim()) { const q = sp.patches[0]; x.save(); x.translate((sp.mirror - q.x) * 9, q.y * 10.8 + 20); x.rotate((-(q.r ?? 0) * Math.PI) / 180); drawName(x, s.sleeve.trim(), 0, 0, q.w * 11, tone); x.restore(); } g.setFront(c);
  };
  let now: [Product, Selection] | null = null, pic: CanvasImageSource | null = null, picN = 0, fonts = false;
  return {
    api: { show(p, s, v, photo) {
      if (photo !== undefined && photo !== pic) { pic = photo; picN++; }
      if (!fonts && (isPrint(s.design) || s.sleeve)) { fonts = true; void printFonts().then(() => { sig = ""; if (now && !gone) dress(...now); }); }
      now = [p, s]; mode = v; const c = p.colors.find((k) => k.id === s.color) ?? p.colors[0];
      if (wanted !== c.front) { wanted = c.front; void loadGarment(c.front).then((n) => { if (gone || wanted !== c.front) return; if (g) hold.remove(g.group); g = n; n.rim.set(colors[c.id].thread === "navy" ? "#7d7461" : "#525d80"); sig = ""; hold.add(n.group); swap = 0; dress(...now!); }).catch(() => {}); } else dress(p, s);
    },
    /** Still pictures of the back and the front, for sending. */
    snap() {
      if (!g) return []; const keep = [g.group.rotation.x, g.group.rotation.y, g.twist, g.stitch] as const; ring.group.visible = false;
      const shots = [Math.PI, 0].map((r) => { g!.group.rotation.set(0, r, 0); g!.twist = 0; g!.stitch = 1; g!.tick(0); st.renderer.render(st.scene, st.camera); const c = document.createElement("canvas"), w = st.renderer.domElement; c.width = w.width; c.height = w.height; c.getContext("2d")!.drawImage(w, 0, 0); return c; });
      g.group.rotation.set(keep[0], keep[1], 0); g.twist = keep[2]; g.stitch = keep[3]; ring.group.visible = true; return shots;
    } },
    scene: {
      resize(w, h) { const a = w / h; sx = Math.min(1, a * 1.12); st.camera.position.set(0, 0.05, 2.95); st.camera.lookAt(0, 0, 0); },
      update(dt, clock) {
        clockNow = clock; swap = Math.min(1, swap + (dt ? dt * 1.7 : 1)); drop = st.drag.dx; st.drag.dx *= st.drag.active ? 0 : 0.92; yaw += drop;
        const idle = !st.drag.active && clock - st.drag.last > 1.6; if (idle) { if (mode === "spin") yaw += dt * (0.55 + 2.6 * Math.pow(Math.sin(yaw), 2)); else { const goal = (mode === "back" ? Math.PI : 0) + Math.sin(clock * 0.9) * 0.28; const d = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)); yaw += dt ? d * Math.min(1, dt * 5) : d; } }
        if (g) { const turn = yaw + (1 - ease.out(swap)) * -5; g.group.rotation.set(st.pointer.y * 0.08, turn, 0); g.group.scale.setScalar(lerp(0.7, 1.08, ease.back(swap))); g.twist = clamp(g.twist * 0.88 + (turn - last) * 0.7, -0.5, 0.5) * (dt ? 1 : 0); last = turn; g.stitch = dt ? span(clock, stitchAt, stitchAt + 0.8) : 1; g.group.position.y = Math.sin(clock * 1.4) * 0.012; g.tick(clock); }
        ring.ring.rotation.z = clock * 1.3; hold.scale.setScalar(sx);
      }, dispose() { gone = true; },
    },
  };
}
