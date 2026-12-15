import * as THREE from "three";
import shape from "@/data/emblem-shape.json";
type Part = { p: number[]; h: number[][]; b: number[] };
/** The supplied emblem, traced from the logo file and given depth. Outlines are untouched. */
export function emblem(env: THREE.Texture) {
  const g = new THREE.Group(), k = 1 / shape.h, ox = shape.w / 2, oy = shape.h / 2;
  const mat = new THREE.MeshStandardMaterial({ color: 0xb4b3b6, metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 0.75 });
  const trace = (path: THREE.Path, a: number[]) => { for (let i = 0; i < a.length; i += 2) { const x = (a[i] - ox) * k, y = (oy - a[i + 1]) * k; if (i) path.lineTo(x, y); else path.moveTo(x, y); } path.closePath(); };
  (shape.parts as Part[]).forEach((part) => {
    const s = new THREE.Shape(); trace(s, part.p); for (const h of part.h) { const q = new THREE.Path(); trace(q, h); s.holes.push(q); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 1 }), mat); m.position.z = -0.035; g.add(m);
  });
  return g;
}
/** The orbit from the logo as a tapered ring. Spinning it sends the thick part around like a comet. */
export function orbitRing(env: THREE.Texture, radius = 1, color = 0xaeb3c0) {
  const geo = new THREE.TorusGeometry(radius, 0.011, 10, 220), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), cx = Math.cos(a) * radius, cy = Math.sin(a) * radius, s = 0.1 + 1.5 * Math.pow(0.5 + 0.5 * Math.cos(a), 2.2); p.setXYZ(i, cx + (x - cx) * s, cy + (y - cy) * s, z * s * 0.6); }
  geo.computeVertexNormals();
  const ring = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.25, envMap: env, envMapIntensity: 0.85 })); const g = new THREE.Group(); ring.rotation.x = Math.PI / 2; g.add(ring);
  return { group: g, ring };
}
export function star(env: THREE.Texture, size = 0.1) {
  const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? size * 0.2 : size; const x = Math.sin(a) * r * (i % 4 === 2 ? 0.8 : 1), y = Math.cos(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath();
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: size * 0.1, bevelEnabled: true, bevelSize: size * 0.03, bevelThickness: size * 0.12, bevelSegments: 1 }), new THREE.MeshStandardMaterial({ color: 0xd9dbe2, metalness: 1, roughness: 0.2, envMap: env, envMapIntensity: 1.1 }));
}
