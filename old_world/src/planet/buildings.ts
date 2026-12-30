import * as THREE from 'three';
import type { SectionId } from '../ui/sections';

/** Paleta do mundo (mesma do CSS). */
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

/** Naveguinha (em órbita do planeta). */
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

/** Tela de notebook: azulada, acende mais no modo noite. */
export const screenMat = new THREE.MeshToonMaterial({
  color: 0x7fd0ff,
  emissive: 0x4fb7ff,
  emissiveIntensity: 0.3,
  gradientMap: toonGradient(),
});

/** Sabre de energia genérico: cabo metálico e lâmina brilhante com halo. */
function saber(color: number, glow: number) {
  const g = new THREE.Group();
  g.add(part(cyl(0.013, 0.013, 0.07, 10), C.steel, [0, -0.035, 0], 0.008));
  g.add(part(box(0.03, 0.012, 0.012), C.navy, [0, 0, 0], 0.006));
  g.add(part(box(0.008, 0.02, 0.016), C.wine, [0, -0.05, 0.012], 0));
  const blade = new THREE.Group();
  blade.name = 'pulse';
  blade.add(new THREE.Mesh(cyl(0.008, 0.008, 0.26, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })));
  blade.add(
    new THREE.Mesh(
      cyl(0.017, 0.017, 0.27, 12),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false }),
    ),
  );
  blade.add(
    new THREE.Mesh(
      cyl(0.03, 0.03, 0.28, 12),
      new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }),
    ),
  );
  blade.position.y = 0.14;
  g.add(blade);
  return g;
}

/** Gatinho preto sentado (os gatos da casa). */
function cat() {
  const g = new THREE.Group();
  const fur = 0x2f2a33;
  g.add(part(sph(0.032, 12, 10), fur, [0, 0.03, 0], 0.008));
  g.add(part(sph(0.024, 12, 10), fur, [0, 0.075, 0.006], 0.008));
  for (const x of [-0.013, 0.013]) g.add(part(new THREE.ConeGeometry(0.009, 0.02, 4), fur, [x, 0.1, 0.004], 0.005));
  for (const x of [-0.009, 0.009]) g.add(part(sph(0.0045, 6, 5), C.honey, [x, 0.079, 0.027], 0));
  const tail = part(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), fur, [-0.03, 0.02, -0.01], 0.004);
  tail.rotation.y = Math.PI / 2;
  g.add(tail);
  return g;
}

const builders: Record<SectionId, () => THREE.Group> = {
  // Montanha da carreira: trilha com 4 lanternas (estágio → sênior) e bandeira no topo
  experience() {
    const g = new THREE.Group();
    g.add(pad(0.24));
    g.add(part(new THREE.ConeGeometry(0.12, 0.2, 7), C.sage, [0.13, 0.13, -0.08]));
    g.add(part(new THREE.ConeGeometry(0.2, 0.34, 8), C.wood, [0, 0.2, 0]));
    g.add(part(new THREE.ConeGeometry(0.063, 0.106, 8), C.cream, [0, 0.318, 0], 0.008));
    // lanternas da trilha, subindo em espiral pela frente
    const steps: [number, number][] = [[0.07, -0.9], [0.14, 0.5], [0.21, -0.4], [0.28, 0.45]];
    for (const [y, a] of steps) {
      const r = (0.2 * (0.37 - y)) / 0.34 + 0.012;
      g.add(part(sph(0.011, 10, 8), windowMat, [Math.sin(a) * r, y, Math.cos(a) * r], 0.005));
    }
    // bandeira
    g.add(part(cyl(0.005, 0.005, 0.13, 6), C.woodDark, [0, 0.43, 0], 0));
    const flag = new THREE.Group();
    flag.name = 'flag';
    flag.position.set(0, 0.47, 0);
    flag.add(part(box(0.08, 0.045, 0.006), C.wine, [0.042, 0, 0], 0.006));
    flag.add(part(new THREE.OctahedronGeometry(0.012), C.honey, [0.042, 0, 0.006], 0));
    g.add(flag);
    return g;
  },
  // Castelo de RPG: torre central, quatro torrezinhas e um cristal girando
  projects() {
    const g = new THREE.Group();
    g.add(pad(0.25));
    g.add(part(box(0.17, 0.18, 0.15), C.cream, [0, 0.12, 0]));
    for (const x of [-0.06, -0.02, 0.02, 0.06])
      for (const z of [-0.07, 0.07]) g.add(part(box(0.025, 0.03, 0.02), C.cream, [x, 0.225, z], 0.006));
    for (const [x, z] of [[-0.1, -0.085], [0.1, -0.085], [-0.1, 0.085], [0.1, 0.085]] as const) {
      g.add(part(cyl(0.042, 0.046, 0.24, 12), C.sand, [x, 0.15, z]));
      g.add(part(new THREE.ConeGeometry(0.058, 0.1, 12), C.wine, [x, 0.32, z]));
    }
    g.add(part(box(0.06, 0.08, 0.008), C.navy, [0, 0.07, 0.078], 0.008));
    g.add(part(cyl(0.03, 0.03, 0.008, 12), C.navy, [0, 0.11, 0.078], 0).rotateX(Math.PI / 2));
    g.add(part(box(0.022, 0.035, 0.005), windowMat, [0, 0.165, 0.077], 0));
    for (const x of [-0.1, 0.1]) g.add(part(box(0.016, 0.03, 0.005), windowMat, [x, 0.2, 0.13], 0));
    const gem = part(new THREE.OctahedronGeometry(0.04), C.blue, [0, 0.33, 0], 0.01);
    gem.scale.set(0.8, 1.3, 0.8);
    gem.name = 'spin';
    g.add(gem);
    return g;
  },
  // Ginásio: telhado em arco e três insígnias girando em roda
  education() {
    const g = new THREE.Group();
    g.add(pad(0.24));
    g.add(part(box(0.3, 0.12, 0.2), C.cream, [0, 0.09, 0]));
    const roof = part(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 18, 1, false, 0, Math.PI), C.sage, [0, 0.15, 0]);
    roof.rotation.z = Math.PI / 2;
    g.add(roof);
    g.add(part(box(0.32, 0.02, 0.22), C.woodLight, [0, 0.15, 0], 0.008));
    g.add(part(box(0.07, 0.08, 0.006), windowMat, [0, 0.07, 0.102], 0));
    for (const x of [-0.1, 0.1]) g.add(part(box(0.04, 0.04, 0.005), windowMat, [x, 0.1, 0.102], 0));
    // placa com estrela na fachada
    g.add(part(cyl(0.035, 0.035, 0.008, 16), C.honey, [0, 0.2, 0.1], 0.006).rotateX(Math.PI / 2));
    // insígnias
    const ring = new THREE.Group();
    ring.name = 'spin';
    ring.position.y = 0.33;
    const shapes: [THREE.BufferGeometry, number][] = [
      [new THREE.OctahedronGeometry(0.03), C.honey],
      [new THREE.TetrahedronGeometry(0.032), C.wine],
      [new THREE.DodecahedronGeometry(0.026), C.blue],
    ];
    shapes.forEach(([geo, color], i) => {
      const a = (i / shapes.length) * Math.PI * 2;
      ring.add(part(geo, color, [Math.sin(a) * 0.07, 0, Math.cos(a) * 0.07], 0.008));
    });
    g.add(ring);
    return g;
  },
  // Salão dos sabres: colunas e dois sabres de energia cruzados no alto
  certifications() {
    const g = new THREE.Group();
    g.add(pad(0.22));
    g.add(part(box(0.3, 0.03, 0.2), C.cream, [0, 0.045, 0]));
    for (const x of [-0.11, -0.037, 0.037, 0.11]) g.add(part(cyl(0.017, 0.017, 0.14, 10), C.cream, [x, 0.13, 0.07], 0.008));
    g.add(part(box(0.2, 0.12, 0.1), C.sand, [0, 0.12, -0.03]));
    g.add(part(box(0.05, 0.07, 0.005), windowMat, [0, 0.1, 0.022], 0));
    g.add(part(box(0.32, 0.03, 0.22), C.sand, [0, 0.215, 0]));
    g.add(part(box(0.24, 0.025, 0.16), C.sand, [0, 0.24, 0]));
    const a = saber(0x4fb7ff, 0x9fe1ff);
    a.position.set(0, 0.32, 0.02);
    a.rotation.z = -0.55;
    const b = saber(0x6fe08a, 0xb8ffc6);
    b.position.set(0, 0.32, 0);
    b.rotation.z = 0.55;
    g.add(a, b);
    return g;
  },
  // Notebook gigante com código na tela e um gatinho do lado
  curiosities() {
    const g = new THREE.Group();
    g.add(pad(0.23));
    g.add(part(box(0.3, 0.03, 0.2), C.steel, [0, 0.045, 0.02]));
    g.add(part(box(0.25, 0.005, 0.09), C.navy, [0, 0.062, 0], 0));
    g.add(part(box(0.08, 0.004, 0.045), C.cream, [0, 0.062, 0.08], 0));
    const lid = new THREE.Group();
    lid.position.set(0, 0.06, -0.08);
    lid.rotation.x = -0.22;
    lid.add(part(box(0.3, 0.21, 0.016), C.steel, [0, 0.105, 0]));
    lid.add(part(box(0.27, 0.18, 0.004), screenMat, [0, 0.108, 0.009], 0));
    const lines: [number, number, number][] = [
      [-0.07, 0.17, C.honey], [-0.04, 0.145, C.cream], [-0.02, 0.12, C.sage], [-0.05, 0.095, C.wine], [-0.03, 0.07, C.cream],
    ];
    lines.forEach(([x, y, c], i) => lid.add(part(box(0.08 + (i % 3) * 0.04, 0.012, 0.003), c, [x + 0.04, y, 0.012], 0)));
    g.add(lid);
    // balão de conversa flutuando
    const bubble = new THREE.Group();
    bubble.name = 'bob';
    bubble.position.set(0.1, 0.36, -0.06);
    bubble.add(part(box(0.1, 0.06, 0.02), C.cream, [0, 0, 0], 0.008));
    bubble.add(part(new THREE.ConeGeometry(0.014, 0.03, 4), C.cream, [-0.025, -0.038, 0], 0.006).rotateZ(Math.PI));
    for (const x of [-0.025, 0, 0.025]) bubble.add(part(sph(0.007, 8, 6), C.woodDark, [x, 0, 0.011], 0));
    g.add(bubble);
    const c = cat();
    c.position.set(-0.19, 0.03, 0.08);
    c.rotation.y = 0.5;
    g.add(c);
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
