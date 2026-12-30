import './style.css';
import { profile } from './data/content';
import { geo, getLang, onLang, setLang, t, ui } from './i18n';
import type { Planet } from './planet/planet';
import {
  SECTION_ORDER,
  esc,
  renderHero,
  renderNav,
  renderSection,
  renderSections,
  type SectionId,
} from './ui/sections';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

const header = $('#site-header');
const hero = $('#hero');
const content = $('#content');
const footer = $('#site-footer');
const stage = $('#stage');
const heroCard = $('#hero-card');
const hint = $('#hint');
const panel = $('#panel');
const panelBar = $('.panel-bar');
const panelBody = $('.panel-body');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

const first = profile.name.split(' ')[0];

// ---------- planeta ou página única? ----------
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}
const weakDevice = (navigator.hardwareConcurrency ?? 4) <= 2 && window.matchMedia('(pointer: coarse)').matches;
/** Sem WebGL, com movimento reduzido ou em aparelho fraco, fica só a página única. */
let canPlanet = hasWebGL() && !reduced.matches && !weakDevice;

type Mode = 'planet' | 'list' | 'pdi';
function route(): { mode: Mode; section: SectionId | null } {
  const h = location.hash;
  if (h === '#/pdi' || h.startsWith('#/pdi/')) return { mode: 'pdi', section: null };
  // âncoras antigas (#experience) e #/lista abrem a página única
  if (!canPlanet || h === '#/lista' || (h.length > 1 && !h.startsWith('#/'))) return { mode: 'list', section: null };
  const id = h.slice(2) as SectionId;
  return { mode: 'planet', section: SECTION_ORDER.includes(id) ? id : null };
}

let mode: Mode | null = null;
let planet: Planet | null = null;
let planetLoading: Promise<Planet> | null = null;
let openId: SectionId | null = null;
let pushedPanel = false;
let opener: HTMLElement | null = null;

// ---------- modo noite: no planeta, o lado escuro; nas páginas, tema escuro ----------
const isDark = () => document.documentElement.dataset.theme === 'dark';
function setTheme(dark: boolean) {
  if (dark) document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem('cafe-theme', dark ? 'dark' : 'light');
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B0D0E' : '#F3F4F2');
  planet?.setTheme(dark);
}
// ---------- abertura com texto subindo (primeira visita) ----------
function showIntro() {
  const el = document.getElementById('intro')!;
  let seen = false;
  try {
    seen = localStorage.getItem('mundo-intro') === '1';
  } catch {}
  if (seen || reduced.matches) return;
  // monta a abertura no idioma atual (refeita ao trocar de idioma, recomeçando o texto)
  const fill = () => {
    const lang = getLang();
    const c = ui.intro[lang];
    el.innerHTML = `
    <div class="intro-stars" aria-hidden="true"></div>
    <p class="intro-lead">${esc(c.lead)}</p>
    <div class="crawl-view" aria-hidden="true">
      <div class="crawl">
        <p class="crawl-chapter">${esc(c.chapter)}</p>
        <h2 class="crawl-title">${esc(c.title)}</h2>
        ${c.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>
    </div>
    <div class="intro-actions">
      <button type="button" class="btn btn-light" data-intro-close>${t(ui.enterCafe)}</button>
      <button type="button" class="btn btn-light" data-intro-lang lang="${lang === 'pt' ? 'en' : 'pt-BR'}" aria-label="${t(ui.langSwitch)}">${lang === 'pt' ? 'English' : 'Português'}</button>
    </div>`;
    el.querySelector('[data-intro-close]')!.addEventListener('click', close);
    el.querySelector('[data-intro-lang]')!.addEventListener('click', () => {
      setLang(getLang() === 'pt' ? 'en' : 'pt');
      fill();
      el.querySelector<HTMLButtonElement>('[data-intro-lang]')!.focus();
    });
    el.querySelector('.crawl')!.addEventListener('animationend', close);
  };
  el.hidden = false;
  document.body.classList.add('intro-open');
  const close = () => {
    try {
      localStorage.setItem('mundo-intro', '1');
    } catch {}
    el.classList.add('leaving');
    document.body.classList.remove('intro-open');
    setTimeout(() => (el.hidden = true), 600);
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e: KeyboardEvent) => {
    // Enter/Espaço no botão de idioma trocam o idioma, não fecham a abertura
    if ((e.target as HTMLElement).closest?.('[data-intro-lang]') && e.key !== 'Escape') return;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') close();
  };
  fill();
  document.addEventListener('keydown', onKey);
  el.querySelector<HTMLButtonElement>('[data-intro-close]')!.focus();
}

function renderHeader() {
  const onPlanet = mode === 'planet';
  const switcher = canPlanet
    ? `<a class="view-switch" href="${onPlanet ? '#/lista' : '#/'}">${t(onPlanet ? ui.viewList : ui.viewPlanet)}</a>`
    : '';
  const themeText = t(onPlanet ? (isDark() ? ui.light : ui.dark) : isDark() ? ui.lightPage : ui.darkPage);
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="${onPlanet || (mode === 'pdi' && canPlanet) ? '#/' : '#top'}">${getLang() === 'pt' ? `Mundo do ${esc(first)}` : `${esc(first)}’s World`}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        ${t(ui.menu)}
      </button>
      <nav id="site-nav" class="site-nav" aria-label="${t(ui.menu)}">
        ${renderNav(onPlanet || (mode === 'pdi' && canPlanet), mode === 'pdi')}
        <div class="nav-tools">
        ${switcher}
        <button class="theme" type="button">${themeText}</button>
        <button class="lang tag" type="button" aria-label="${t(ui.langSwitch)}">${getLang() === 'pt' ? 'EN' : 'PT'}</button>
        </div>
      </nav>
    </div>`;
  header.querySelector('.lang')!.addEventListener('click', () => setLang(getLang() === 'pt' ? 'en' : 'pt'));
  header.querySelector('.theme')!.addEventListener('click', () => {
    setTheme(!isDark());
    renderHeader();
    header.querySelector<HTMLButtonElement>('.theme')!.focus();
  });
  const toggle = header.querySelector<HTMLButtonElement>('.menu-toggle')!;
  toggle.addEventListener('click', () => {
    const open = header.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  header.querySelectorAll('.site-nav a').forEach((a) =>
    a.addEventListener('click', () => {
      header.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }),
  );
}

const labelTexts = () =>
  Object.fromEntries(
    SECTION_ORDER.map((id) => [id, { title: esc(t(ui.sections[id])), place: esc(t(geo[id].place)) }]),
  ) as Record<SectionId, { title: string; place: string }>;

function render() {
  document.documentElement.lang = getLang() === 'pt' ? 'pt-BR' : 'en';
  $('.skip-link').textContent = t(ui.skip);
  const onPlanet = mode === 'planet';
  document.body.classList.toggle('mode-planet', onPlanet);
  document.body.classList.toggle('mode-list', !onPlanet);
  renderHeader();
  stage.hidden = !onPlanet;
  content.hidden = footer.hidden = onPlanet;
  hero.hidden = mode !== 'list';
  if (onPlanet) {
    hero.innerHTML = content.innerHTML = '';
    heroCard.innerHTML = renderHero();
    hint.textContent = t(ui.hint);
    planet?.setLabels(labelTexts());
    planet?.setPaused(false);
    if (openId) fillPanel(openId);
  } else {
    planet?.setPaused(true);
    if (mode === 'pdi') {
      hero.innerHTML = '';
      showPdi();
    } else {
      hero.innerHTML = `<img class="hero-img" src="/planeta.webp" width="1600" height="1600" alt="" /><div class="wrap">${renderHero()}</div>`;
      content.innerHTML = renderSections();
    }
    footer.innerHTML = `<div class="wrap"><p>${t(ui.footer)}</p><p>© ${new Date().getFullYear()} ${esc(profile.name)}</p></div>`;
  }
}

// ---------- aba PDI (código e dados carregados só quando ela abre) ----------
const showPdi = () =>
  import('./pdi/page').then(
    (m) => {
      if (mode === 'pdi') void m.renderPdi(content);
    },
    () => location.reload(), // versão antiga em cache depois de um deploy
  );

// ---------- planeta (carregado só quando preciso) ----------
function ensurePlanet(): Promise<Planet> {
  if (planet) return Promise.resolve(planet);
  planetLoading ??= import('./planet/planet').then(async (m) => {
    planet = await m.createPlanet({
      canvas: $('#planet') as unknown as HTMLCanvasElement,
      labels: $('#labels'),
      dark: isDark(),
      freeArea: () => ({ top: header.offsetHeight, bottom: heroCard.offsetTop }),
      onSelect: (id) => {
        opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        pushedPanel = true;
        location.hash = `#/${id}`;
      },
      onBackground: () => closePanel(),
      onInteract: () => document.body.classList.add('interacted'),
    });
    planet.setTheme(isDark());
    planet.setLabels(labelTexts());
    planet.setPaused(mode !== 'planet');
    document.body.classList.add('planet-ready');
    return planet;
  });
  // se o 3D não carregar (rede, GPU), mostra a página única
  planetLoading.catch(() => {
    canPlanet = false;
    planetLoading = null;
    applyRoute();
  });
  return planetLoading;
}

// ---------- painel de cada lugar ----------
function fillPanel(id: SectionId) {
  const i = SECTION_ORDER.indexOf(id);
  const prev = SECTION_ORDER[(i + SECTION_ORDER.length - 1) % SECTION_ORDER.length];
  const next = SECTION_ORDER[(i + 1) % SECTION_ORDER.length];
  panel.setAttribute('aria-labelledby', `${id}-title`);
  panelBar.innerHTML = `
    <button type="button" class="link" data-go="${prev}" aria-label="${t(ui.prev)}: ${esc(t(ui.sections[prev]))}"><span aria-hidden="true">← </span>${esc(t(ui.sections[prev]))}</button>
    <button type="button" class="link" data-go="${next}" aria-label="${t(ui.next)}: ${esc(t(ui.sections[next]))}">${esc(t(ui.sections[next]))}<span aria-hidden="true"> →</span></button>
    <button type="button" class="link close" data-close>${t(ui.close)}</button>`;
  panelBody.innerHTML = renderSection(id);
  panelBody.scrollTop = 0;
}

function openPanel(id: SectionId) {
  const switching = openId !== null;
  openId = id;
  fillPanel(id);
  panel.hidden = false;
  requestAnimationFrame(() => panel.classList.add('open'));
  document.body.classList.add('panel-open', 'interacted');
  planet?.focus(id);
  if (!switching) setTimeout(() => panelBody.focus({ preventScroll: true }), 60);
}

function closePanel() {
  if (!openId) return;
  // volta no histórico se fomos nós que abrimos; senão, só limpa o endereço
  if (pushedPanel) {
    pushedPanel = false;
    history.back();
    return;
  }
  if (location.hash !== '#/') history.replaceState(null, '', '#/');
  hidePanel();
}

function hidePanel() {
  if (!openId) return;
  openId = null;
  panel.classList.remove('open');
  document.body.classList.remove('panel-open');
  setTimeout(() => {
    if (!openId) panel.hidden = true;
  }, 450);
  planet?.unfocus();
  const back = opener?.isConnected ? opener : document.querySelector<HTMLElement>('.loc');
  back?.focus({ preventScroll: true });
  opener = null;
}

panel.addEventListener('click', (e) => {
  const el = e.target as HTMLElement;
  if (el.closest('[data-close]')) return closePanel();
  const go = el.closest<HTMLElement>('[data-go]');
  if (go) {
    const id = go.dataset.go as SectionId;
    const which = [...panelBar.querySelectorAll('[data-go]')].indexOf(go);
    history.replaceState(null, '', `#/${id}`);
    openPanel(id);
    panelBar.querySelectorAll<HTMLElement>('[data-go]')[which]?.focus();
  }
});

// foco preso no painel enquanto ele está aberto
panel.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const items = [...panel.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]')].filter((x) => x.offsetParent);
  if (!items.length) return;
  const firstEl = items[0];
  const lastEl = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === firstEl || document.activeElement === panelBody)) {
    e.preventDefault();
    lastEl.focus();
  } else if (!e.shiftKey && document.activeElement === lastEl) {
    e.preventDefault();
    firstEl.focus();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && openId && !document.body.classList.contains('intro-open')) closePanel();
});

// ---------- rotas ----------
function applyRoute() {
  const r = route();
  if (r.mode !== mode) {
    if (r.mode === 'list' && openId) hidePanel();
    mode = r.mode;
    render();
    if (mode !== 'planet') {
      // vindo de outra aba por um link como #projects, vai direto para a seção
      const alvo = mode === 'list' && location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
      if (alvo) alvo.scrollIntoView();
      else window.scrollTo({ top: 0 });
    }
  } else if (mode === 'pdi') {
    showPdi();
  }
  if (mode !== 'planet') return;
  ensurePlanet().then(() => {
    const now = route();
    if (now.mode !== 'planet') return;
    if (now.section) openPanel(now.section);
    else hidePanel();
  }, () => {});
}
window.addEventListener('hashchange', () => {
  // quem chegou por voltar/avançar não deve voltar no histórico ao fechar
  if (!route().section) pushedPanel = false;
  applyRoute();
});

// pular para o conteúdo: no planeta, vai para o primeiro lugar
$('.skip-link').addEventListener('click', (e) => {
  if (mode !== 'planet') return;
  e.preventDefault();
  document.querySelector<HTMLElement>('.loc')?.focus();
});

// ---------- copiar e-mail ----------
document.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!btn) return;
  const label = btn.querySelector('span')!;
  try {
    await navigator.clipboard.writeText(btn.dataset.copy!);
  } catch {
    window.prompt('E-mail', btn.dataset.copy!);
    return;
  }
  label.textContent = t(ui.copied);
  btn.classList.add('done');
  setTimeout(() => {
    label.textContent = t(ui.copy);
    btn.classList.remove('done');
  }, 1800);
});

// sombra no cabeçalho ao rolar
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });

onLang(render);
applyRoute();
onScroll();
showIntro();
