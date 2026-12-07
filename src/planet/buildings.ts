import * as THREE from 'three';
import type { SectionId } from '../ui/sections';

/** Paleta do café (mesma do CSS). */
export const C = {
  cream: 0xfff3dc,
  sand: 0xe9c48a,
  wood: 0x8b5a3c,
  woodDark: 0x4a2e1f,
  woodLight: 0xc98b5b,
  honey: 0xe9a23b,
  sage: 0x5e8c61,
  wine: 0x9e3b4b,
  blue: 0x4fb7ff,
  navy: 0x2e3460,
  steel: 0xd9d4cc,
};

let gradient: THREE.DataTexture | null = null;
/** Mapa de 3 tons para o visual "desenho" (toon). */
export function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([110, 110, 110, 255, 185, 185, 185, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

const mats = new Map<number, THREE.MeshToonMaterial>();
export const toon = (color: number) => {
  let m = mats.get(color);
  if (!m) mats.set(color, (m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() })));
  return m;
};

/** Janelas acesas: brilham mais no modo noite. */
export const windowMat = new THREE.MeshToonMaterial({
  color: 0xffd48a,
  emissive: 0xffb347,
  emissiveIntensity: 0.25,
  gradientMap: toonGradient(),
});

export const outlineMat = new THREE.MeshBasicMaterial({ color: C.woodDark, side: THREE.BackSide });

/** Peça com contorno escuro (casco invertido), como nas ilustrações SVG. */
export function part(
  geo: THREE.BufferGeometry,
  mat: THREE.Material | number,
  pos: [number, number, number] = [0, 0, 0],
  outline = 0.011,
) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, typeof mat === 'number' ? toon(mat) : mat);
  g.add(m);
  if (outline > 0) {
    geo.computeBoundingSphere();
    const r = geo.boundingSphere!.radius || 1;
    const o = new THREE.Mesh(geo, outlineMat);
    o.position.copy(geo.boundingSphere!.center).multiplyScalar(-(1 + outline / r) + 1);
    o.scale.setScalar(1 + outline / r);
    g.add(o);
  }
  g.position.set(...pos);
  return g;
}

const cyl = (rt: number, rb: number, h: number, seg = 14) => new THREE.CylinderGeometry(rt, rb, h, seg);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const sph = (r: number, ws = 16, hs = 12) => new THREE.SphereGeometry(r, ws, hs);
const dome = (r: number) => new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);

/** Plataforma redonda onde cada prédio fica. */
function pad(r = 0.2) {
  return part(cyl(r, r * 1.08, 0.03, 20), C.woodLight, [0, 0.015, 0], 0.012);
}

/** Naveguinha (usada no hangar e na órbita). */
export function ship(scale = 1) {
  const g = new THREE.Group();
  const body = part(new THREE.ConeGeometry(0.05, 0.2, 10), C.cream, [0, 0, 0], 0.012);
  body.rotation.z = -Math.PI / 2;
  g.add(body);
  g.add(part(box(0.06, 0.012, 0.2), C.wine, [-0.03, 0, 0], 0.008));
  g.add(part(sph(0.026, 10, 8), C.blue, [0.03, 0.03, 0], 0.008));
  const glow = new THREE.Mesh(sph(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9fe1ff }));
  glow.position.set(-0.105, 0, 0);
  g.add(glow);
  g.scale.setScalar(scale);
  return g;
}

/** Robozinho barista (como na ilustração do topo). */
function droid() {
  const g = new THREE.Group();
  g.add(part(cyl(0.035, 0.04, 0.07), C.cream, [0, 0.035, 0], 0.01));
  g.add(part(dome(0.036), C.blue, [0, 0.07, 0], 0.01));
  g.add(part(sph(0.01, 8, 6), C.navy, [0, 0.085, 0.03], 0));
  return g;
}

const builders: Record<SectionId, () => THREE.Group> = {
  // Porto estelar: torre com antena e pista
  experience() {
    const g = new THREE.Group();
    g.add(pad(0.22));
    g.add(part(cyl(0.05, 0.07, 0.34), C.cream, [-0.06, 0.2, -0.02]));
    g.add(part(cyl(0.085, 0.06, 0.06), C.navy, [-0.06, 0.39, -0.02]));
    g.add(part(new THREE.SphereGeometry(0.035, 12, 8), windowMat, [-0.06, 0.39, 0.03], 0));
    g.add(part(cyl(0.006, 0.006, 0.1, 6), C.woodDark, [-0.06, 0.47, -0.02], 0));
    g.add(part(sph(0.018, 10, 8), C.wine, [-0.06, 0.53, -0.02], 0.006));
    g.add(part(box(0.14, 0.08, 0.1), C.sand, [0.09, 0.07, 0.02]));
    g.add(part(box(0.04, 0.03, 0.005), windowMat, [0.09, 0.08, 0.072], 0));
    return g;
  },
  // Hangar: cúpula com portão e uma nave estacionada
  projects() {
    const g = new THREE.Group();
    g.add(pad(0.24));
    g.add(part(dome(0.16), C.cream, [0, 0.03, -0.03]));
    g.add(part(box(0.12, 0.09, 0.02), C.navy, [0, 0.075, 0.12], 0.01));
    g.add(part(box(0.1, 0.012, 0.022), C.honey, [0, 0.125, 0.122], 0));
    const s = ship(0.9);
    s.position.set(0.14, 0.08, 0.12);
    s.rotation.y = -0.6;
    g.add(s);
    return g;
  },
  // Templo de treinamento: pirâmide em degraus
  education() {
    const g = new THREE.Group();
    g.add(pad(0.22));
    g.add(part(box(0.3, 0.07, 0.3), C.sand, [0, 0.065, 0]));
    g.add(part(box(0.22, 0.07, 0.22), C.woodLight, [0, 0.135, 0]));
    g.add(part(box(0.14, 0.07, 0.14), C.sand, [0, 0.205, 0]));
    g.add(part(box(0.06, 0.06, 0.005), windowMat, [0, 0.2, 0.072], 0));
    g.add(part(box(0.06, 0.04, 0.06), C.sage, [0, 0.26, 0]));
    return g;
  },
  // Salão das medalhas: colunas e estrela dourada
  certifications() {
    const g = new THREE.Group();
    g.add(pad(0.22));
    g.add(part(box(0.3, 0.03, 0.2), C.cream, [0, 0.045, 0]));
    for (const x of [-0.11, -0.037, 0.037, 0.11]) g.add(part(cyl(0.017, 0.017, 0.14, 10), C.cream, [x, 0.13, 0.07], 0.008));
    g.add(part(box(0.2, 0.12, 0.1), C.sand, [0, 0.12, -0.03]));
    g.add(part(box(0.05, 0.07, 0.005), windowMat, [0, 0.1, 0.022], 0));
    g.add(part(new THREE.ConeGeometry(0.19, 0.08, 4), C.wine, [0, 0.24, 0]));
    const star = part(new THREE.OctahedronGeometry(0.045), C.honey, [0, 0.33, 0], 0.01);
    star.name = 'spin';
    g.add(star);
    return g;
  },
  // Cantina: prédio redondo com toldo
  curiosities() {
    const g = new THREE.Group();
    g.add(pad(0.22));
    g.add(part(cyl(0.13, 0.14, 0.14, 18), C.sand, [0, 0.1, 0]));
    g.add(part(new THREE.ConeGeometry(0.17, 0.09, 18), C.wine, [0, 0.21, 0]));
    g.add(part(box(0.06, 0.08, 0.005), windowMat, [0, 0.08, 0.138], 0));
    g.add(part(cyl(0.004, 0.004, 0.08, 6), C.woodDark, [0.08, 0.29, 0], 0));
    g.add(part(sph(0.016, 10, 8), windowMat, [0.08, 0.33, 0], 0));
    g.add(part(cyl(0.07, 0.07, 0.015, 12), C.wood, [0.17, 0.08, 0.06], 0.008));
    g.add(part(cyl(0.012, 0.012, 0.07, 8), C.wood, [0.17, 0.045, 0.06], 0));
    return g;
  },
  // O café: telhado em forma de xícara e o robô barista
  contact() {
    const g = new THREE.Group();
    g.add(pad(0.24));
    g.add(part(cyl(0.12, 0.1, 0.18, 18), C.cream, [0, 0.12, 0]));
    g.add(part(cyl(0.115, 0.115, 0.02, 18), C.wood, [0, 0.21, 0], 0));
    g.add(part(new THREE.TorusGeometry(0.05, 0.014, 8, 16), C.cream, [0.125, 0.13, 0], 0.008));
    g.add(part(box(0.09, 0.03, 0.006), C.wine, [0, 0.16, 0.112], 0));
    g.add(part(box(0.05, 0.06, 0.005), windowMat, [0, 0.09, 0.115], 0));
    for (const [x, d] of [[-0.03, 0], [0.03, 0.4]] as const) {
      const steam = part(new THREE.TorusGeometry(0.02, 0.006, 6, 12, Math.PI), C.cream, [x, 0.25 + d * 0.02, 0], 0);
      steam.name = 'steam';
      g.add(steam);
    }
    const d = droid();
    d.position.set(-0.17, 0.03, 0.08);
    g.add(d);
    return g;
  },
};

export function buildLocation(id: SectionId) {
  const g = builders[id]();
  g.traverse((o) => (o.userData.id = id));
  return g;
}
