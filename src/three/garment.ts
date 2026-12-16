import * as THREE from "three";
import shapes from "@/data/garment-shapes.json";
import { image } from "@/lib/assets";
import type { CrestSpec } from "./embroidery";

const S = shapes as { w: number; h: number; z: Record<string, string> };
const DEPTH = 0.2, W = 1, H = 1.2;
const heights = new Map<string, Uint8Array>();
function height(key: string) { let a = heights.get(key); if (!a) { const b = atob(S.z[key]); a = Uint8Array.from(b, (c) => c.charCodeAt(0)); heights.set(key, a); } return a; }

/** An inflated sheet. Front and back share the outline and meet at the edge. */
function sheet(key: string, back: boolean, step: number) {
  const src = height(key), gw = Math.floor((S.w - 1) / step) + 1, gh = Math.floor((S.h - 1) / step) + 1;
  const raw = (i: number, j: number) => i < 0 || j < 0 || i >= gw || j >= gh ? 0 : src[Math.min(S.h - 1, Math.round((j * (S.h - 1)) / (gh - 1))) * S.w + Math.min(S.w - 1, Math.round((i * (S.w - 1)) / (gw - 1)))] / 255;
  /* Coarse meshes drop their edge points to zero so the two sheets still meet. */
  const at = (i: number, j: number) => (step === 1 || (raw(i - 1, j) && raw(i + 1, j) && raw(i, j - 1) && raw(i, j + 1)) ? raw(i, j) : 0);
  const pos = new Float32Array(gw * gh * 3), uv = new Float32Array(gw * gh * 2), idx: number[] = [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const n = j * gw + i, u = i / (gw - 1), v = j / (gh - 1), z = at(i, j) * DEPTH;
    pos.set([(u - 0.5) * W, (0.5 - v) * H, back ? -z * 0.82 - 0.0015 : z + 0.0015], n * 3); uv.set([back ? 1 - u : u, 1 - v], n * 2);
    if (i && j) { let any = false; for (let b = -2; b <= 1 && !any; b++) for (let a = -2; a <= 1 && !any; a++) { const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < gw && jj < gh && raw(ii, jj) > 0) any = true; } if (any) { const a = n - gw - 1, b = n - gw, c = n - 1; if (back) idx.push(a, b, c, b, n, c); else idx.push(a, c, b, b, c, n); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Loaded through a blob so the texture is never blocked by cross-origin rules. */
const pictures = new Map<string, Promise<HTMLImageElement>>();
export function picture(src: string, max = 900): Promise<HTMLImageElement> {
  const id = src + max; let p = pictures.get(id);
  if (!p) {
    p = (async () => {
      const e = image(src), cand = e.srcSet?.split(", ").map((x) => x.split(" ")).filter(([, w]) => parseInt(w) <= max).pop()?.[0] ?? e.src;
      const load = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
      try { const r = await fetch(cand); if (!r.ok) throw 0; return await load(URL.createObjectURL(await r.blob())); } catch { return load(cand); }
    })(); p.catch(() => pictures.delete(id)); pictures.set(id, p);
  } return p;
}
export async function texture(src: string, max?: number) { const t = new THREE.Texture(await picture(src, max)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }
export const keyOf = (front: string) => front.split("/").pop()!;

const blank = () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };
type U = { uTime: { value: number }; uTwist: { value: number }; uRim: { value: THREE.Color }; uArt: { value: THREE.Texture }; uStitch: { value: number }; uRect: { value: THREE.Vector4 }; uOutline: { value: THREE.Texture } };
const VERT = /* glsl */ `
  #include <begin_vertex>
  float tw = uTwist * (position.y + .1);
  float cs = cos(tw), sn = sin(tw);
  transformed.xz = mat2(cs, -sn, sn, cs) * transformed.xz;
  float loose = .35 + abs(position.x) * 1.8;
  transformed.z += sin(uTime * 2.3 + position.x * 6. + position.y * 5.) * .012 * loose;
  transformed.x += sin(uTime * 1.6 + position.y * 4.) * .008;`;
function cloth(map: THREE.Texture, outline: THREE.Texture, back: boolean, u: U) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); u.uOutline.value = outline;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime, uTwist;").replace("#include <begin_vertex>", VERT);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      uniform vec3 uRim; uniform sampler2D uArt, uOutline; uniform float uStitch; uniform vec4 uRect;`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      ${back ? "diffuseColor.a = texture2D(uOutline, vec2(1. - vMapUv.x, vMapUv.y)).a;" : ""}
      vec2 q = (vMapUv - uRect.xy) / uRect.zw + .5;
      float spark = 0.;
      if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
        vec4 art = texture2D(uArt, q); float rows = 6.; float at = (floor((1. - q.y) * rows) + q.x) / rows;
        float on = step(at, uStitch); spark = smoothstep(.028, .0, abs(at - uStitch)) * step(.001, uStitch) * step(uStitch, .999) * art.a;
        diffuseColor.rgb = mix(diffuseColor.rgb, art.rgb / max(art.a, .001), art.a * on);
      }`)
      .replace("#include <opaque_fragment>", `
      float rim = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), 3.4);
      outgoingLight += uRim * rim + vec3(1., .86, .6) * spark * 1.6;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (back ? "cloth-back" : "cloth-front");
  return m;
}

export interface Garment3D { group: THREE.Group; key: string; twist: number; rim: THREE.Color; stitch: number; tick(t: number): void; setCrest(c: HTMLCanvasElement | null, rect: [number, number, number, number]): void; setFront(c: HTMLCanvasElement | null): void }
/** front: image path of the cut-out, for example "products/varsity/varsity-navy". */
export async function loadGarment(front: string, step = 1, max = 900): Promise<Garment3D> {
  const key = keyOf(front);
  const [f, b] = await Promise.all([texture(front, max), texture(`3d/${key}`, max)]);
  const shared = { uTime: { value: 0 }, uTwist: { value: 0 }, uRim: { value: new THREE.Color(0.2, 0.22, 0.3) } };
  const mk = (): U => ({ ...shared, uArt: { value: blank() }, uStitch: { value: 1 }, uRect: { value: new THREE.Vector4(0.5, 0.5, 1, 1) }, uOutline: { value: f } });
  const uf = mk(), ub = mk(), group = new THREE.Group();
  group.add(new THREE.Mesh(sheet(key, false, step), cloth(f, f, false, uf)), new THREE.Mesh(sheet(key, true, step), cloth(b, f, true, ub)));
  const put = (u: U, c: HTMLCanvasElement | null) => { u.uArt.value.dispose(); if (!c) { u.uArt.value = blank(); return; } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; u.uArt.value = t; };
  const out: Garment3D = {
    group, key, twist: 0, rim: shared.uRim.value, stitch: 1,
    tick(t) { shared.uTime.value = t; shared.uTwist.value = out.twist; ub.uStitch.value = out.stitch; },
    setCrest(c, r) { put(ub, c); ub.uRect.value.set(...r); }, setFront(c) { put(uf, c); },
  };
  return out;
}
/** Where the crest sits on each flat back, as [x, y, width] in percent. */
export const backArt: Record<string, [number, number, number]> = { varsity: [50, 51, 37], capital: [50, 57, 38], faculty: [50, 58, 38], zip: [50, 59, 36], crew: [50, 49, 39], tee: [50, 45, 37], sederi: [50, 36, 34], set: [64, 43, 22] };
/** Prints are larger than the embroidered crest. */
const printArt: Record<string, [number, number, number]> = { varsity: [50, 52, 45], capital: [50, 59, 51], faculty: [50, 60, 50], zip: [50, 61, 50], crew: [50, 51, 52], tee: [50, 49, 50], sederi: [50, 39, 40], set: [64, 45, 29] };
export function crestRect(key: string, print = false): [number, number, number, number] { const [x, y, w] = (print ? printArt : backArt)[key.split("-")[0]]; return [x / 100, 1 - y / 100, w / 100, (w / 100) * 1.2 * (W / H)]; }
export type { CrestSpec };

/** Many copies for the batch scene, cheap enough for phones. */
export async function loadCrowd(front: string, max: number) {
  const key = keyOf(front), [f, b] = await Promise.all([texture(front, 480), texture(`3d/${key}`, 480)]);
  const u = (o: THREE.Texture): U => ({ uTime: { value: 0 }, uTwist: { value: 0 }, uRim: { value: new THREE.Color(0.25, 0.16, 0.16) }, uArt: { value: blank() }, uStitch: { value: 1 }, uRect: { value: new THREE.Vector4(0.5, 0.5, 1, 1) }, uOutline: { value: o } });
  const ub = u(f), uf = u(f);
  const fr = new THREE.InstancedMesh(sheet(key, false, 3), cloth(f, f, false, uf), max), bk = new THREE.InstancedMesh(sheet(key, true, 3), cloth(b, f, true, ub), max);
  fr.frustumCulled = bk.frustumCulled = false; fr.count = bk.count = 0;
  return { meshes: [fr, bk], setCrest(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; ub.uArt.value = t; ub.uRect.value.set(...crestRect(key)); } };
}
