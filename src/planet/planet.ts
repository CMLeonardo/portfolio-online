import * as THREE from 'three';
import { SECTION_ORDER, type SectionId } from '../ui/sections';
import { C, buildLocation, outlineMat, part, screenMat, ship, toonGradient, windowMat } from './buildings';

const R = 2;
const FOV = 35;
const DESKTOP = 860;

/** Onde cada lugar fica no planeta (latitude/longitude em graus). */
const SITES: Record<SectionId, [number, number]> = {
  experience: [18, 0],
  projects: [-12, 60],
  education: [26, 122],
  certifications: [-16, 180],
  curiosities: [20, 240],
  contact: [-8, 300],
};

const rad = THREE.MathUtils.degToRad;
const dirOf = ([lat, lon]: [number, number]) =>
  new THREE.Vector3(Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon)));

const qX = (a: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
const qY = (a: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Ruído suave e barato para as dunas. */
const wave = (v: THREE.Vector3, f: number) =>
  Math.sin(v.x * f * 1.7 + Math.sin(v.y * f * 2.3 + v.z * f * 1.1) * 1.3) *
  Math.cos(v.y * f * 1.9 - v.z * f * 2.1 + Math.sin(v.x * f * 1.3));

export interface LabelText {
  title: string;
  place: string;
  icon: string;
}

export interface PlanetOptions {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  dark: boolean;
  onSelect(id: SectionId): void;
  onBackground(): void;
  onInteract(): void;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createPlanet(o: PlanetOptions) {
  const { canvas } = o;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);

  // ---------- luzes: dois sóis ----------
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x8b5a3c, 1.4);
  const sun1 = new THREE.DirectionalLight(0xfff0d0, 2.4);
  sun1.position.set(-5, 4, 6);
  const sun2 = new THREE.DirectionalLight(0xffa860, 1.1);
  sun2.position.set(6, 1.5, 3);
  scene.add(hemi, sun1, sun2);

  // ---------- céu ----------
  const starGeo = new THREE.BufferGeometry();
  const starPos: number[] = [];
  for (let i = 0; i < 700; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 30);
    if (v.z > 20) v.z = -v.z; // estrelas atrás do planeta
    starPos.push(v.x, v.y, v.z);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfff6dc, size: 2, sizeAttenuation: false, transparent: true });
  scene.add(new THREE.Points(starGeo, starMat));

  const sunTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,253,240,1)');
    grd.addColorStop(0.32, 'rgba(255,226,150,1)');
    grd.addColorStop(0.42, 'rgba(255,190,110,0.55)');
    grd.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const sunMat = new THREE.SpriteMaterial({ map: sunTex, depthWrite: false, transparent: true });
  const bigSun = new THREE.Sprite(sunMat);
  bigSun.position.set(-9, 6, -18);
  bigSun.scale.setScalar(5.5);
  const smallSun = new THREE.Sprite(sunMat);
  smallSun.position.set(-5.2, 7.6, -18);
  smallSun.scale.setScalar(3.2);
  scene.add(bigSun, smallSun);

  // ---------- planeta ----------
  const planet = new THREE.Group();
  scene.add(planet);
  const siteDirs = Object.fromEntries(SECTION_ORDER.map((id) => [id, dirOf(SITES[id])])) as Record<SectionId, THREE.Vector3>;
  const nearSite = (v: THREE.Vector3, ang: number) =>
    SECTION_ORDER.some((id) => v.angleTo(siteDirs[id]) < ang);

  const geo = new THREE.IcosahedronGeometry(R, 9);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let h = 0.06 * wave(v, 2.1) + 0.018 * wave(v, 5.2);
    // terreno plano em volta de cada lugar
    let flat = 1;
    for (const id of SECTION_ORDER) {
      const a = v.angleTo(siteDirs[id]);
      flat = Math.min(flat, THREE.MathUtils.smoothstep(a, 0.12, 0.3));
    }
    h = h * flat + 0.01 * (1 - flat);
    pos.setXYZ(i, v.x * (R + h), v.y * (R + h), v.z * (R + h));
  }
  // cor por face (visual low-poly)
  const colors = new Float32Array(pos.count * 3);
  const sandDark = new THREE.Color(0xe7b277);
  const sand = new THREE.Color(0xf0c993);
  const sandLight = new THREE.Color(0xf7deb3);
  const rock = new THREE.Color(0xd09468);
  const tmp = new THREE.Color();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    const mid = a.add(b).add(c).divideScalar(3);
    const h = mid.length() - R;
    mid.normalize();
    if (h > 0.05 && wave(mid, 3.3) > 0.55 && !nearSite(mid, 0.3)) tmp.copy(rock);
    else if (h > 0.04) tmp.copy(sandLight);
    else if (h < -0.04) tmp.copy(sandDark);
    else tmp.copy(sand);
    for (let k = 0; k < 3; k++) tmp.toArray(colors, (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(
    geo,
    new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }),
  );
  planet.add(ground);

  // brilho da atmosfera nas bordas
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(0xffe2c4) }, k: { value: 0.55 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 4.0); gl_FragColor = vec4(c, f*k); }`,
    transparent: true,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 48, 32), atmoMat));

  // pedras e mesas espalhadas
  const rnd = (() => {
    let s = 7;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  })();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0, placed = 0; i < 200 && placed < 18; i++) {
    const d = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
    if (nearSite(d, 0.38)) continue;
    placed++;
    const big = rnd() > 0.55;
    const r = big ? 0.1 + rnd() * 0.08 : 0.04 + rnd() * 0.03;
    const hgt = big ? 0.1 + rnd() * 0.1 : 0.04;
    const m = big
      ? part(new THREE.CylinderGeometry(r * 0.8, r, hgt, 7), C.woodLight, [0, hgt / 2, 0], 0.012)
      : part(new THREE.DodecahedronGeometry(r), C.wood, [0, r * 0.4, 0], 0.01);
    const holder = new THREE.Group();
    holder.add(m);
    holder.position.copy(d).multiplyScalar(R - 0.01);
    holder.quaternion.setFromUnitVectors(up, d);
    holder.rotateY(rnd() * 6);
    planet.add(holder);
  }

  // lugares (seções)
  const pickables: THREE.Object3D[] = [ground];
  const spinners: THREE.Object3D[] = [];
  const steams: THREE.Object3D[] = [];
  const flags: THREE.Object3D[] = [];
  const bobs: { o: THREE.Object3D; y: number }[] = [];
  const pulses: THREE.Object3D[] = [];
  for (const id of SECTION_ORDER) {
    const g = buildLocation(id);
    const d = siteDirs[id];
    g.position.copy(d).multiplyScalar(R + 0.005);
    // frente do lugar (+z) virada para o "sul", de onde a câmera olha ao dar zoom
    const [lat, lon] = SITES[id];
    const south = new THREE.Vector3(
      Math.sin(rad(lat)) * Math.sin(rad(lon)),
      -Math.cos(rad(lat)),
      Math.sin(rad(lat)) * Math.cos(rad(lon)),
    );
    const side = new THREE.Vector3().crossVectors(d, south);
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, d, south));
    g.scale.setScalar(1.6);
    planet.add(g);
    g.traverse((x) => {
      if ((x as THREE.Mesh).isMesh && (x as THREE.Mesh).material !== outlineMat) pickables.push(x);
      if (x.name === 'spin') spinners.push(x);
      if (x.name === 'steam') steams.push(x);
      if (x.name === 'flag') flags.push(x);
      if (x.name === 'bob') bobs.push({ o: x, y: x.position.y });
      if (x.name === 'pulse') pulses.push(x);
    });
  }

  // nave em órbita
  const orbit = new THREE.Group();
  orbit.rotation.set(0.5, 0, 0.35);
  const orbiter = ship(1.4);
  orbiter.position.set(0, 0, R * 1.42);
  orbiter.rotation.y = Math.PI / 2;
  orbit.add(orbiter);
  scene.add(orbit);

  // ---------- estado de câmera e rotação ----------
  type View = { q: THREE.Quaternion; camY: number; camZ: number; offX: number; offY: number };
  let w = 1;
  let h = 1;
  const idleTilt = 0.32;
  const view: View = { q: qX(idleTilt).multiply(qY(-0.5)), camY: 0, camZ: 10, offX: 0, offY: 0 };
  let tween: { from: View; to: View; t0: number; dur: number } | null = null;
  let focused: SectionId | null = null;
  let lastInteract = -1e9;
  let vel = { x: 0, y: 0 };
  let paused = false;

  const isDesktop = () => w > DESKTOP;
  const panelW = () => Math.min(560, w * 0.46);
  function idleView(q = view.q): View {
    const t = Math.tan(rad(FOV / 2));
    const aspect = w / h;
    const k = isDesktop() ? 1.5 : 1.45;
    const camZ = Math.max((R * k) / t, (R * k) / (t * aspect));
    return { q: q.clone(), camY: 0, camZ, offX: isDesktop() ? -w * 0.13 : 0, offY: isDesktop() ? 0 : h * 0.07 };
  }
  /** Gira o planeta para o lugar ficar de frente, visto a ~35° do chão. */
  function facingQ(id: SectionId, tilt: number) {
    const [lat, lon] = SITES[id];
    return qX(rad(lat) - tilt).multiply(qY(-rad(lon)));
  }
  /** Vista normal, com o lugar de frente e o polo norte inclinado para o visitante. */
  const idleFacing = (id: SectionId) => qX(idleTilt).multiply(qY(-rad(SITES[id][1])));
  function focusView(id: SectionId): View {
    const a = rad(55);
    const near = isDesktop() ? 3.0 : 4.6;
    return {
      q: facingQ(id, a),
      camY: R * Math.sin(a) + 0.18,
      camZ: R * Math.cos(a) + near,
      offX: isDesktop() ? panelW() / 2 : 0,
      offY: isDesktop() ? 0 : h * 0.33,
    };
  }
  function go(to: View, dur = 1000) {
    tween = { from: { ...view, q: view.q.clone() }, to, t0: performance.now(), dur };
  }

  function applyCamera() {
    camera.position.set(0, view.camY, view.camZ);
    camera.rotation.set(0, 0, 0);
    if (view.offX || view.offY) camera.setViewOffset(w, h, view.offX, view.offY, w, h);
    else camera.clearViewOffset();
    planet.quaternion.copy(view.q);
  }

  const labelEls = {} as Record<SectionId, HTMLButtonElement>;
  const labelW = {} as Record<SectionId, number>;
  const measureLabels = () => SECTION_ORDER.forEach((id) => (labelW[id] = labelEls[id].offsetWidth));

  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (labelEls.contact) measureLabels();
    const target = focused ? focusView(focused) : idleView();
    if (tween) tween.to = target;
    else Object.assign(view, target);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);
  resize();

  // ---------- rótulos HTML ----------
  for (const id of SECTION_ORDER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'loc';
    b.dataset.id = id;
    b.addEventListener('click', () => o.onSelect(id));
    // no teclado, o planeta gira para mostrar o lugar que recebeu foco
    b.addEventListener('focus', () => {
      if (focused) return;
      lastInteract = performance.now();
      go({ ...idleView(), q: idleFacing(id) }, 700);
    });
    o.labels.appendChild(b);
    labelEls[id] = b;
  }
  function setLabels(t: Record<SectionId, LabelText>) {
    for (const id of SECTION_ORDER)
      labelEls[id].innerHTML = `<span class="loc-ico" aria-hidden="true">${t[id].icon}</span><span class="loc-txt"><small>${t[id].place}</small><strong>${t[id].title}</strong></span>`;
    measureLabels();
  }

  const wp = new THREE.Vector3();
  const wn = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  function placeLabels() {
    for (const id of SECTION_ORDER) {
      const el = labelEls[id];
      wn.copy(siteDirs[id]).applyQuaternion(planet.quaternion);
      wp.copy(wn).multiplyScalar(R + 0.78);
      toCam.copy(camera.position).sub(wp).normalize();
      const facing = wn.dot(toCam);
      const p = wp.clone().project(camera);
      // rótulo nunca sai da tela
      const half = (labelW[id] || 120) / 2 + 8;
      const x = THREE.MathUtils.clamp(((p.x + 1) / 2) * w, half, w - half);
      const y = ((1 - p.y) / 2) * h;
      const vis = focused ? 0 : THREE.MathUtils.smoothstep(facing, 0.05, 0.35);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${(0.82 + vis * 0.18).toFixed(3)})`;
      el.style.opacity = vis.toFixed(3);
      el.classList.toggle('away', vis < 0.15);
      el.style.zIndex = String(Math.round(facing * 100) + 100);
    }
  }

  // ---------- arrastar, inércia e clique ----------
  let drag: { x: number; y: number; sx: number; sy: number; moved: number; t: number } | null = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(cx: number, cy: number): SectionId | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return (hit?.object.userData.id as SectionId | undefined) ?? null;
  }
  function rotateBy(dx: number, dy: number) {
    view.q.multiply(qY(dx));
    view.q.premultiply(qX(dy));
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (focused) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0, t: performance.now() };
    tween = null;
    vel = { x: 0, y: 0 };
    lastInteract = performance.now();
    canvas.classList.add('grabbing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (!focused && e.pointerType === 'mouse') canvas.classList.toggle('hovering', !!pick(e.clientX, e.clientY));
      return;
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
    const k = 3.2 / Math.min(w, h);
    rotateBy(dx * k, dy * k);
    vel = { x: dx * k, y: dy * k };
    lastInteract = performance.now();
    if (drag.moved > 6) o.onInteract();
  });
  const end = (e: PointerEvent) => {
    canvas.classList.remove('grabbing');
    if (focused) {
      if (e.type === 'pointerup') o.onBackground();
      return;
    }
    if (!drag) return;
    const wasClick = drag.moved < 6 && e.type === 'pointerup';
    drag = null;
    if (wasClick) {
      vel = { x: 0, y: 0 };
      const id = pick(e.clientX, e.clientY);
      if (id) o.onSelect(id);
    }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  // ---------- tema ----------
  function setTheme(dark: boolean) {
    hemi.color.set(dark ? 0x8090e0 : 0xfff1dc);
    hemi.groundColor.set(dark ? 0x1a1430 : 0x8b5a3c);
    hemi.intensity = dark ? 0.9 : 1.4;
    sun1.color.set(dark ? 0xcfd8ff : 0xfff0d0);
    sun1.intensity = dark ? 1.2 : 2.4;
    sun2.intensity = dark ? 0.35 : 1.1;
    windowMat.emissiveIntensity = dark ? 1.6 : 0.25;
    screenMat.emissiveIntensity = dark ? 1.4 : 0.3;
    atmoMat.uniforms.c.value.set(dark ? 0x6fa8ff : 0xffe2c4);
    starMat.opacity = dark ? 1 : 0.35;
    sunMat.opacity = dark ? 0.25 : 1;
  }
  setTheme(o.dark);

  // ---------- laço ----------
  let last = performance.now();
  let raf = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (paused || document.hidden) {
      last = now;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (tween) {
      const p = Math.min(1, (now - tween.t0) / tween.dur);
      const e = easeInOut(p);
      view.q.slerpQuaternions(tween.from.q, tween.to.q, e);
      view.camY = THREE.MathUtils.lerp(tween.from.camY, tween.to.camY, e);
      view.camZ = THREE.MathUtils.lerp(tween.from.camZ, tween.to.camZ, e);
      view.offX = THREE.MathUtils.lerp(tween.from.offX, tween.to.offX, e);
      view.offY = THREE.MathUtils.lerp(tween.from.offY, tween.to.offY, e);
      if (p >= 1) tween = null;
    } else if (!focused && !drag) {
      // inércia, depois volta a girar sozinho
      if (Math.abs(vel.x) + Math.abs(vel.y) > 1e-4) {
        rotateBy(vel.x, vel.y);
        const f = Math.pow(0.92, dt * 60);
        vel.x *= f;
        vel.y *= f;
      } else if (now - lastInteract > 4000) {
        view.q.multiply(qY(dt * 0.12));
      }
    }

    for (const s of spinners) s.rotation.y += dt * 1.2;
    steams.forEach((s, i) => {
      const t = (now / 1400 + i * 0.5) % 1;
      s.position.y = 0.24 + t * 0.12;
      s.scale.setScalar(1 - t * 0.5);
    });
    flags.forEach((f, i) => (f.rotation.y = Math.sin(now / 380 + i) * 0.35));
    bobs.forEach(({ o, y }, i) => (o.position.y = y + Math.sin(now / 700 + i) * 0.015));
    pulses.forEach((p, i) => {
      const k = 1 + Math.sin(now / 90 + i * 2) * 0.05 + Math.sin(now / 37 + i) * 0.03;
      p.scale.set(k, 1, k);
    });
    orbit.rotation.y += dt * 0.22;

    applyCamera();
    renderer.render(scene, camera);
    placeLabels();
  }
  raf = requestAnimationFrame(frame);

  return {
    focus(id: SectionId, instant = false) {
      focused = id;
      vel = { x: 0, y: 0 };
      canvas.classList.remove('hovering');
      if (instant) {
        tween = null;
        Object.assign(view, focusView(id));
      } else go(focusView(id), 1000);
    },
    unfocus() {
      if (!focused) return;
      const id = focused;
      focused = null;
      lastInteract = performance.now();
      go({ ...idleView(), q: idleFacing(id) }, 900);
    },
    setTheme,
    setLabels,
    setPaused(p: boolean) {
      paused = p;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    },
  };
}

export type Planet = ReturnType<typeof createPlanet>;
