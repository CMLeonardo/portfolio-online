import * as THREE from 'three';
import { certifications, education, experience, projects } from '../data/content';
import { SECTION_ORDER, type SectionId } from '../ui/sections';
import { AF, ALBEDO, AV, BAKE, FRAG, VERT } from './shaders';

const R = 2;
const FOV = 35;
const DESKTOP = 860;

/** Onde cada formação fica no planeta (latitude/longitude em graus). */
const SITES: Record<SectionId, [number, number]> = {
  experience: [18, 0],
  projects: [-12, 60],
  education: [26, 122],
  certifications: [-16, 180],
  curiosities: [20, 240],
  contact: [-8, 300],
};

const DAY = new THREE.Vector3(-0.8, 0.34, 0.42).normalize();
const NIGHT = new THREE.Vector3(0.72, 0.3, -0.62).normalize();

const rad = THREE.MathUtils.degToRad;
const dirOf = ([lat, lon]: [number, number]) =>
  new THREE.Vector3(Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon)));
const qX = (a: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
const qY = (a: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const nextFrame = () => new Promise<void>((ok) => setTimeout(ok, 0));

export interface LabelText {
  title: string;
  place: string;
}

export interface PlanetOptions {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  dark: boolean;
  /** Faixa vertical livre para o planeta no celular, em pixels. */
  freeArea(): { top: number; bottom: number };
  onSelect(id: SectionId): void;
  onBackground(): void;
  onInteract(): void;
}

export async function createPlanet(o: PlanetOptions) {
  const { canvas } = o;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const gl = renderer.getContext();
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) {
    renderer.dispose();
    throw new Error('sem suporte a textura de relevo');
  }
  let ratio = Math.min(window.devicePixelRatio, 1.75);
  renderer.setPixelRatio(ratio);
  renderer.setClearColor(0x030405);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // os shaders já entregam a cor final
  let shaderError = '';
  renderer.debug.onShaderError = (g, _p, vs, fs) => {
    shaderError = `${g.getShaderInfoLog(vs) ?? ''}${g.getShaderInfoLog(fs) ?? ''}` || 'erro de shader';
  };

  const dirs = SECTION_ORDER.map((id) => dirOf(SITES[id]));

  // ---------- relevo e cores: calculados uma vez, uma face por vez para não travar a página ----------
  const size = window.innerWidth <= DESKTOP ? 768 : 1024;
  const cube = (type: THREE.TextureDataType) =>
    new THREE.WebGLCubeRenderTarget(size, {
      type,
      format: THREE.RGBAFormat,
      generateMipmaps: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });
  const relief = cube(THREE.HalfFloatType);
  const albedo = cube(THREE.UnsignedByteType);
  const bakeCam = new THREE.Camera();
  async function bake(target: THREE.WebGLCubeRenderTarget, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    const material = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader,
      uniforms: { size: { value: size }, face: { value: 0 }, ...uniforms },
      depthTest: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const s = new THREE.Scene();
    s.add(quad);
    for (let f = 0; f < 6; f++) {
      material.uniforms.face.value = f;
      renderer.setRenderTarget(target, f);
      renderer.render(s, bakeCam);
      renderer.setRenderTarget(null);
      await nextFrame();
    }
    quad.geometry.dispose();
    material.dispose();
  }
  await bake(relief, BAKE, {
    S: { value: dirs },
    N: { value: [experience.length, projects.length, education.length, certifications.length] },
  });
  await bake(albedo, ALBEDO, { T: { value: relief.texture } });

  // ---------- cena ----------
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);
  const u = {
    T: { value: relief.texture },
    A: { value: albedo.texture },
    D: { value: 0.03 },
    L: { value: new THREE.Vector3() },
    C: { value: new THREE.Vector3() },
    S: { value: dirs },
    time: { value: 0 },
    zoom: { value: 0 },
  };
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(R, 512, 256),
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: u }),
  );
  planet.frustumCulled = false;
  scene.add(planet);

  const sun = (o.dark ? NIGHT : DAY).clone();
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.15, 96, 64),
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: AV,
        fragmentShader: AF,
        uniforms: { L: { value: sun }, C: { value: camera.position } },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    ),
  );

  // estrelas: muitas fracas, poucas fortes
  {
    let s = 11;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const p: number[] = [];
    const c: number[] = [];
    for (let i = 0; i < 2600; i++) {
      const z = rnd() * 2 - 1;
      const a = rnd() * Math.PI * 2;
      const q = Math.sqrt(1 - z * z);
      p.push(q * Math.cos(a) * 90, q * Math.sin(a) * 90, z * 90);
      const b = 0.1 + 0.85 * Math.pow(rnd(), 7);
      const w = rnd();
      c.push(b * (0.85 + 0.15 * w), b * 0.93, b * (1 - 0.15 * w));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, sizeAttenuation: false, vertexColors: true })));
  }

  // ---------- estado de câmera e rotação ----------
  type View = { q: THREE.Quaternion; camY: number; camZ: number; offX: number; offY: number; zoom: number };
  let w = 1;
  let h = 1;
  const idleTilt = 0.26;
  const view: View = { q: qX(idleTilt).multiply(qY(-rad(28))), camY: 0, camZ: 10, offX: 0, offY: 0, zoom: 0 };
  /** `free`: a pessoa pegou o planeta no meio da animação; a câmera termina o trajeto e o giro fica com ela. */
  let tween: { from: View; to: View; t0: number; dur: number; free?: boolean } | null = null;
  let focused: SectionId | null = null;
  let lastInteract = -1e9;
  let vel = 0;
  let paused = false;
  let dark = o.dark;

  const isDesktop = () => w > DESKTOP;
  const panelW = () => Math.min(560, w * 0.46);
  function idleView(q = view.q): View {
    const t = Math.tan(rad(FOV / 2));
    if (isDesktop()) {
      const camZ = Math.max((R * 1.27) / t, (R * 1.9) / (t * (w / h)));
      return { q: q.clone(), camY: 0, camZ, offX: -w * 0.17, offY: 0, zoom: 0 };
    }
    // no celular, o planeta cabe entre o cabeçalho e o texto de apresentação
    const { top, bottom } = o.freeArea();
    const px = Math.max(60, Math.min(w * 0.45, (bottom - top) * 0.47));
    const camZ = Math.hypot(R, (R * h) / (2 * t * px));
    return { q: q.clone(), camY: 0, camZ, offX: 0, offY: h / 2 - (top + bottom) / 2, zoom: 0 };
  }
  const idleFacing = (id: SectionId) => qX(idleTilt).multiply(qY(-rad(SITES[id][1])));
  /** Chega perto da formação, com o horizonte ao fundo. */
  function focusView(id: SectionId): View {
    const [lat, lon] = SITES[id];
    const a = rad(38);
    return {
      q: qX(rad(lat) - a).multiply(qY(-rad(lon))),
      camY: R * Math.sin(a) + 0.02,
      camZ: R * Math.cos(a) + (isDesktop() ? 2.35 : 4.4),
      offX: isDesktop() ? panelW() / 2 : 0,
      offY: isDesktop() ? 0 : h * 0.3,
      zoom: 1,
    };
  }
  function go(to: View, dur: number) {
    tween = { from: { ...view, q: view.q.clone() }, to, t0: performance.now(), dur };
  }

  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    if (!r.width || !r.height) return; // palco escondido (página única ou PDI)
    w = r.width;
    h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const target = focused ? focusView(focused) : idleView();
    if (tween) tween.to = target;
    else Object.assign(view, target);
    dirty = true;
  }
  let dirty = true;
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);
  resize();

  // ---------- rótulos HTML ----------
  const labelEls = {} as Record<SectionId, HTMLButtonElement>;
  const labelW = {} as Record<SectionId, number>;
  for (const id of SECTION_ORDER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'loc';
    b.dataset.id = id;
    b.addEventListener('click', () => o.onSelect(id));
    // no teclado, o planeta gira para mostrar o lugar que recebeu foco
    b.addEventListener('focus', () => {
      if (focused || !b.matches(':focus-visible')) return;
      lastInteract = performance.now();
      go({ ...idleView(), q: idleFacing(id) }, 700);
    });
    o.labels.appendChild(b);
    labelEls[id] = b;
  }
  function setLabels(t: Record<SectionId, LabelText>) {
    for (const id of SECTION_ORDER) {
      labelEls[id].innerHTML = `<strong>${t[id].title}</strong><span>${t[id].place}</span>`;
      labelW[id] = 0;
    }
    resize(); // o texto de apresentação pode ter mudado de altura
  }
  const wp = new THREE.Vector3();
  const wn = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  function placeLabels() {
    SECTION_ORDER.forEach((id, i) => {
      const el = labelEls[id];
      labelW[id] ||= el.offsetWidth;
      wn.copy(dirs[i]).applyQuaternion(planet.quaternion);
      wp.copy(wn).multiplyScalar(R + 0.03);
      const facing = wn.dot(toCam.copy(camera.position).sub(wp).normalize());
      wp.project(camera);
      const x = ((wp.x + 1) / 2) * w;
      const y = ((1 - wp.y) / 2) * h;
      const vis = focused ? 0 : THREE.MathUtils.smoothstep(facing, 0.16, 0.4);
      // perto da borda direita, a etiqueta abre para o outro lado da haste
      const flip = x + labelW[id] + 8 > w;
      el.classList.toggle('flip', flip);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(${flip ? '-100%' : '0'}, calc(-1 * var(--stem)))`;
      el.style.opacity = vis.toFixed(3);
      el.classList.toggle('away', vis < 0.15);
    });
  }

  // ---------- arrastar, inércia e clique ----------
  let drag: { x: number; y: number; sx: number; sy: number; moved: number } | null = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const ball = new THREE.Sphere(new THREE.Vector3(), R);
  /** Formação sob o ponteiro, se houver. */
  function pick(cx: number, cy: number): SectionId | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectSphere(ball, wp)) return null;
    wp.normalize().applyQuaternion(planet.quaternion.clone().invert());
    const i = dirs.findIndex((d) => d.angleTo(wp) < 0.3);
    return i < 0 ? null : SECTION_ORDER[i];
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (focused) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0 };
    if (tween) tween.free = true;
    vel = 0;
    lastInteract = performance.now();
    canvas.classList.add('grabbing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (!focused && e.pointerType === 'mouse') canvas.classList.toggle('hovering', !!pick(e.clientX, e.clientY));
      return;
    }
    const k = 2.4 / Math.min(w, h);
    const dx = (e.clientX - drag.x) * k;
    view.q.multiply(qY(dx)).premultiply(qX((e.clientY - drag.y) * k));
    vel = dx;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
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
    if (!wasClick) return;
    vel = 0;
    const id = pick(e.clientX, e.clientY);
    if (id) o.onSelect(id);
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  // ---------- laço ----------
  let last = performance.now();
  let lastDraw = 0;
  let raf = 0;
  let slow = 0;
  let samples = 0;
  const inv = new THREE.Quaternion();
  /** Se o aparelho não acompanha, baixa a resolução aos poucos. */
  function adapt(ms: number) {
    if (ms > 200) return; // aba acabou de voltar
    slow += ms;
    if (++samples < 45) return;
    if (slow / samples > 21 && ratio > 0.7) {
      ratio = Math.max(0.7, ratio * 0.82);
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    }
    slow = samples = 0;
  }
  function draw(now: number) {
    camera.position.set(0, view.camY, view.camZ);
    camera.setViewOffset(w, h, view.offX, view.offY, w, h);
    camera.updateMatrixWorld();
    planet.quaternion.copy(view.q);
    inv.copy(view.q).invert();
    u.L.value.copy(sun).applyQuaternion(inv);
    u.C.value.copy(camera.position).applyQuaternion(inv);
    u.time.value = now / 1000;
    u.zoom.value = view.zoom;
    renderer.render(scene, camera);
    placeLabels();
    lastDraw = now;
    dirty = false;
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    if (paused || document.hidden) return;
    const dt = Math.min(0.05, ms / 1000);

    if (tween) {
      const p = Math.min(1, (now - tween.t0) / tween.dur);
      const e = easeInOut(Math.max(0, p));
      if (!tween.free) view.q.slerpQuaternions(tween.from.q, tween.to.q, e);
      for (const k of ['camY', 'camZ', 'offX', 'offY', 'zoom'] as const) view[k] = THREE.MathUtils.lerp(tween.from[k], tween.to[k], e);
      if (p >= 1) tween = null;
      dirty = true;
    }
    if ((!tween || tween.free) && !focused && !drag) {
      if (Math.abs(vel) > 1e-4) {
        view.q.multiply(qY(vel));
        vel *= Math.pow(0.93, dt * 60);
      } else if (now - lastInteract > 4000) view.q.multiply(qY(dt * 0.035));
    }
    const goal = dark ? NIGHT : DAY;
    if (sun.distanceToSquared(goal) > 1e-6) {
      sun.lerp(goal, 1 - Math.exp(-dt * 1.6)).normalize();
      dirty = true;
    }
    // com o painel aberto só as nuvens andam: poucos quadros bastam
    if (focused && !dirty && now - lastDraw < 120) return;
    draw(now);
    if (!focused) adapt(ms);
  }
  draw(performance.now());
  if (shaderError) {
    ro.disconnect();
    renderer.dispose();
    o.labels.innerHTML = '';
    throw new Error(shaderError);
  }
  raf = requestAnimationFrame(frame);

  return {
    focus(id: SectionId) {
      focused = id;
      vel = 0;
      drag = null;
      canvas.classList.remove('hovering');
      go(focusView(id), 1500);
    },
    unfocus() {
      if (!focused) return;
      const id = focused;
      focused = null;
      lastInteract = performance.now();
      go({ ...idleView(), q: idleFacing(id) }, 1300);
    },
    setTheme(d: boolean) {
      dark = d;
    },
    setLabels,
    setPaused(p: boolean) {
      paused = p;
      dirty = true;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      relief.dispose();
      albedo.dispose();
      renderer.dispose();
    },
  };
}

export type Planet = Awaited<ReturnType<typeof createPlanet>>;
