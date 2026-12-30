/**
 * Aba PDI: mostra o plano de estudos, sem edição.
 * Os dados vêm de /pdi.json, gerado por scripts/pdi-export.mjs. O PDI é editado no Claude.
 */
import './pdi.css';
import { getLang, t } from '../i18n';
import type { L } from '../data/content';
import { esc } from '../ui/sections';

interface Area { id: string; nome: string }
interface Tema {
  id: string; area: string; nome: string; inicio: string; fim: string; entrega: string; link: string;
  links: { nome: string; url: string }[];
  ok: boolean; okEm: string; topicos: { t: string; ok: boolean }[];
}
interface Cert { id: string; area: string; nome: string; emissor: string; data: string; ok: boolean; okEm: string; badge: string }
interface Bloco {
  id: string; dia: string; ini: string; h: number; area: string; tema: string; titulo: string;
  itens: string[]; ok: boolean; real: number;
}
interface Pdi { atualizado: string; areas: Area[]; temas: Tema[]; certs: Cert[]; blocos: Bloco[] }

/** O original, onde as mudanças são feitas. É privado: só abre com a conta do dono. */
const EDITOR = 'https://claude.ai/artifact/HqfKbQ2wmkN6ME4gj73exT';

const tx = {
  kicker: { pt: 'Plano de desenvolvimento individual', en: 'Personal development plan' },
  week: { pt: 'Semana', en: 'Week' },
  done: { pt: 'Concluídos', en: 'Completed' },
  edit: { pt: 'Editar (só eu)', en: 'Edit (just me)' },
  editHint: { pt: 'Abre o original no Claude, com a minha conta', en: 'Opens the original in Claude, with my account' },
  today: { pt: 'Hoje', en: 'Today' },
  endOfDay: { pt: 'Fim do dia', en: 'End of day' },
  exams: { pt: 'Próximas provas e certificados', en: 'Upcoming exams and certificates' },
  noDates: { pt: 'Nenhuma data marcada.', en: 'No dates set.' },
  noMore: { pt: 'Nenhum estudo marcado daqui para a frente.', en: 'No study sessions ahead.' },
  prev: { pt: 'Semana anterior', en: 'Previous week' },
  next: { pt: 'Próxima semana', en: 'Next week' },
  thisWeek: { pt: 'Esta semana', en: 'This week' },
  empty: { pt: 'Semana sem estudos marcados.', en: 'No study sessions this week.' },
  isDone: { pt: 'Concluído', en: 'Done' },
  missed: { pt: 'Não registrado', en: 'Not logged' },
  hours: { pt: 'horas estudadas', en: 'hours studied' },
  topics: { pt: 'temas concluídos', en: 'topics completed' },
  exam: { pt: 'Próxima meta', en: 'Next goal' },
  ships: { pt: 'Entrega', en: 'Deliverable' },
  certs: { pt: 'Certificações e cursos', en: 'Certifications and courses' },
  themes: { pt: 'Temas', en: 'Topics' },
  badge: { pt: 'Ver badge', en: 'View badge' },
  result: { pt: 'Ver resultado', en: 'View result' },
  nothing: { pt: 'Nada concluído ainda.', en: 'Nothing completed yet.' },
  updated: { pt: 'Atualizado em', en: 'Updated on' },
  onlyPt: { pt: '', en: 'The plan itself is written in Portuguese.' },
  loading: { pt: 'Carregando o plano…', en: 'Loading the plan…' },
  error: { pt: 'Não consegui carregar o plano. Recarregue a página para tentar de novo.', en: "Couldn't load the plan. Reload the page to try again." },
} satisfies Record<string, L>;

let dados: Pdi | null = null;
let falhou = false;
let semana = ''; // segunda-feira da semana aberta

// ---------- datas ----------
const loc = () => (getLang() === 'pt' ? 'pt-BR' : 'en-GB');
const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const dt = (d: string) => new Date(`${d}T12:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const mais = (d: string, n: number) => iso(new Date(dt(d).getTime() + n * 864e5));
const segunda = (d: string) => mais(d, -((dt(d).getUTCDay() + 6) % 7));
const fmt = (d: string, o: Intl.DateTimeFormatOptions) => {
  const s = new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', ...o }).format(dt(d));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const curta = (d: string) => fmt(d, { day: 'numeric', month: 'short' }).replace(/\./g, '').replace(' de ', ' ');
const longa = (d: string) => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
const comAno = (d: string) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/ de /g, ' ');
const horas = (h: number) => {
  const i = Math.floor(h), m = Math.round((h - i) * 60);
  return [i ? `${i} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ') || '0 h';
};
const nH = (h: number) => new Intl.NumberFormat(loc(), { maximumFractionDigits: 1 }).format(h);

// ---------- pedaços ----------
const nomeArea = (id: string) => dados!.areas.find((a) => a.id === id)?.nome ?? id;
const cls = (id: string) => `pdi-${id.replace(/[^a-z0-9-]/gi, '')}`;
const chip = (id: string) => `<span class="pdi-chip ${cls(id)}">${esc(nomeArea(id))}</span>`;

const pt = () => getLang() === 'pt';
const soma = (l: Bloco[], f: (b: Bloco) => number) => l.reduce((x, b) => x + f(b), 0);
/** "segunda, 28 de dezembro": sem o "-feira", como se fala. */
const falado = (d: string) => longa(d).replace('-feira', '');
const minusc = (s: string) => (pt() ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const emDias = (d: string) => {
  const n = Math.round((dt(d).getTime() - dt(hoje()).getTime()) / 864e5);
  if (n === 0) return pt() ? 'hoje' : 'today';
  if (n === 1) return pt() ? 'amanhã' : 'tomorrow';
  return pt() ? `em ${n} dias` : `in ${n} days`;
};
const daSemana = (d: Pdi, s: string) => d.blocos.filter((b) => b.dia >= s && b.dia <= mais(s, 6));

function resumoSemana(bs: Bloco[]) {
  if (!bs.length) return `<p class="pdi-sub">${t(tx.empty)}</p>`;
  const feito = soma(bs, (b) => b.real), total = soma(bs, (b) => b.h), n = bs.filter((b) => b.ok).length;
  return `<div class="pdi-bar" aria-hidden="true"><i style="width:${Math.min(100, (feito / total) * 100)}%"></i></div>
    <p class="pdi-sub"><strong>${nH(feito)} h</strong> ${pt() ? `de ${nH(total)} h, ${n} de ${bs.length} blocos` : `of ${nH(total)} h, ${n} of ${bs.length} sessions`}</p>`;
}

/** Um bloco na linha do dia, com hora à esquerda e a cor da área. */
function parada(d: Pdi, b: Bloco) {
  const tema = d.temas.find((x) => x.id === b.tema);
  return `<li class="${cls(b.area)}${b.ok ? ' is-ok' : ''}">
    <p class="pdi-time">${esc(b.ini)}<small>${horas(b.h)}</small></p>
    <span class="pdi-stop" aria-hidden="true">${b.ok ? '✓' : ''}</span>
    <div class="pdi-stop-body">
      <h3>${esc(b.titulo)}</h3>
      <p class="pdi-sub">${chip(b.area)} ${tema ? esc(tema.nome) : ''}</p>
      ${b.itens.length ? `<ul class="bullets">${b.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${b.ok ? `<p class="pdi-ok">✓ ${t(tx.isDone)}, ${horas(b.real)}</p>` : tema?.links?.length ? `<p class="pdi-links">${tema.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.nome)}</a>`).join('')}</p>` : ''}
    </div>
  </li>`;
}

function verHoje(d: Pdi) {
  const h = hoje();
  const deHoje = d.blocos.filter((b) => b.dia === h);
  const falta = deHoje.filter((b) => !b.ok);
  const prox = d.blocos.find((b) => !b.ok && b.dia > h);
  const lista = deHoje.length ? deHoje : prox ? d.blocos.filter((b) => b.dia === prox.dia) : [];
  const porArea = d.areas.map((a) => ({ n: a.nome, h: soma(falta.filter((b) => b.area === a.id), (b) => b.h) })).filter((x) => x.h);
  const partes = porArea.map((x) => `${horas(x.h)} ${pt() ? 'de' : 'of'} ${x.n}`).join(pt() ? ' e ' : ' and ');
  const frase = falta.length
    ? pt()
      ? porArea.length > 1 ? `São ${horas(soma(falta, (b) => b.h))} de estudo: ${partes}.` : `São ${partes}.`
      : porArea.length > 1 ? `${horas(soma(falta, (b) => b.h))} of study: ${partes}.` : `${partes}.`
    : deHoje.length
      ? pt() ? `Dia concluído, com ${horas(soma(deHoje, (b) => b.real))} de estudo.` : `Day complete, with ${horas(soma(deHoje, (b) => b.real))} of study.`
      : prox
        ? pt() ? `Hoje é livre. O próximo estudo é ${minusc(falado(prox.dia))}, ${emDias(prox.dia)}.` : `Free day. The next session is on ${falado(prox.dia)}, ${emDias(prox.dia)}.`
        : t(tx.noMore);

  const s = segunda(h), bs = daSemana(d, s);
  const provas = d.certs.filter((c) => !c.ok && c.data >= h).sort((a, b) => a.data.localeCompare(b.data)).slice(0, 4);
  return {
    titulo: falado(h),
    corpo: `<p class="pdi-lead">${esc(frase)}</p>
    <div class="pdi-cols">
      <section aria-label="${t(tx.today)}">
        ${!deHoje.length && prox ? `<h2 class="pdi-h">${esc(falado(prox.dia))}</h2>` : ''}
        ${lista.length ? `<ol class="pdi-route">${lista.map((b) => parada(d, b)).join('')}<li class="end"><p class="pdi-time"><small>${horas(soma(lista, (b) => b.h))}</small></p><span class="pdi-stop" aria-hidden="true"></span><p class="pdi-sub">${t(tx.endOfDay)}</p></li></ol>` : ''}
      </section>
      <aside>
        <h2 class="pdi-h">${t(tx.thisWeek)}</h2>
        <div class="pdi-strip">${[0, 1, 2, 3, 4, 5, 6]
          .map((i) => {
            const dia = mais(s, i);
            return `<a href="#/pdi/semana"${dia === h ? ' aria-current="date"' : ''} aria-label="${esc(falado(dia))}"><small>${fmt(dia, { weekday: 'short' }).replace('.', '').slice(0, 3)}</small>${dt(dia).getUTCDate()}<span>${bs.filter((b) => b.dia === dia).map((b) => `<i class="${cls(b.area)}${b.ok ? ' is-ok' : ''}"></i>`).join('')}</span></a>`;
          })
          .join('')}</div>
        ${resumoSemana(bs)}
        <h2 class="pdi-h">${t(tx.exams)}</h2>
        ${provas.length ? `<ul class="pdi-certs">${provas.map((c) => `<li><span class="pdi-row-t">${esc(c.nome)}<small>${comAno(c.data)}</small></span><span class="pdi-row-h">${emDias(c.data)}</span></li>`).join('')}</ul>` : `<p class="pdi-sub">${t(tx.noDates)}</p>`}
      </aside>
    </div>`,
  };
}

function verSemana(d: Pdi) {
  const h = hoje(), atual = segunda(h);
  // sem nada marcado nesta semana, abre a do próximo estudo
  const prox = d.blocos.find((b) => !b.ok && b.dia > h);
  semana ||= prox && !daSemana(d, atual).length ? segunda(prox.dia) : atual;
  const bs = daSemana(d, semana);
  return {
    titulo: `${curta(semana)} – ${curta(mais(semana, 6))}`,
    corpo: `<div class="pdi-week-bar">
        <div class="pdi-week-sum">${resumoSemana(bs)}</div>
        <div class="btn-row">
          <button type="button" class="pill" data-pdi-week="${mais(semana, -7)}" aria-label="${t(tx.prev)}">‹</button>
          <button type="button" class="pill" data-pdi-week="${atual}">${t(tx.thisWeek)}</button>
          <button type="button" class="pill" data-pdi-week="${mais(semana, 7)}" aria-label="${t(tx.next)}">›</button>
        </div>
      </div>
      <ol class="pdi-days">${[0, 1, 2, 3, 4, 5, 6]
        .map((i) => {
          const dia = mais(semana, i), l = bs.filter((b) => b.dia === dia);
          return `<li class="${dia === h ? 'is-today' : ''}">
            <p class="pdi-day">${fmt(dia, { weekday: 'short' }).replace('.', '')}<small>${curta(dia)}</small></p>
            ${
              l.length
                ? `<ul>${l
                    .map(
                      (b) => `<li class="pdi-row ${cls(b.area)}${b.ok ? ' is-ok' : ''}">
                  <span class="pdi-mark" aria-hidden="true">${b.ok ? '✓' : ''}</span>
                  <span class="pdi-row-t">${esc(b.titulo)}${b.ok ? `<span class="sr-only"> (${t(tx.isDone)})</span>` : ''}</span>
                  <span class="pdi-row-h">${b.ok ? horas(b.real) : dia < h ? t(tx.missed) : `${esc(b.ini)} · ${horas(b.h)}`}</span>
                </li>`,
                    )
                    .join('')}</ul>`
                : `<p class="pdi-sub">${pt() ? 'Livre' : 'Free'}</p>`
            }
          </li>`;
        })
        .join('')}</ol>`,
  };
}

function verArea(d: Pdi, id: string) {
  const bs = d.blocos.filter((b) => b.area === id);
  const ts = d.temas.filter((x) => x.area === id);
  const cs = d.certs.filter((c) => c.area === id && !c.ok && c.data).sort((a, b) => a.data.localeCompare(b.data));
  const h = hoje();
  const alvo = cs.find((c) => c.data >= h);
  const feito = bs.reduce((s, b) => s + b.real, 0), total = bs.reduce((s, b) => s + b.h, 0);
  return `
    <dl class="pdi-stats">
      <div><dt>${t(tx.hours)}</dt><dd>${nH(feito)}<small> / ${nH(total)}</small></dd></div>
      <div><dt>${t(tx.topics)}</dt><dd>${ts.filter((x) => x.ok).length}<small> / ${ts.length}</small></dd></div>
      ${alvo ? `<div class="wide"><dt>${t(tx.exam)}, ${curta(alvo.data).toLowerCase()}</dt><dd class="txt">${esc(alvo.nome)}</dd></div>` : ''}
    </dl>
    <h2 class="pdi-h">${t(tx.themes)}</h2>
    <ol class="pdi-themes">${ts
      .map((x) => {
        const n = x.topicos.filter((k) => k.ok).length;
        const agora = !x.ok && !!x.inicio && x.inicio <= h && x.fim >= h;
        const quando = x.ok ? (x.okEm ? `✓ ${comAno(x.okEm)}` : `✓ ${t(tx.isDone)}`) : x.inicio ? `${curta(x.inicio)} – ${curta(x.fim)}` : '';
        return `<li class="card ${cls(id)}${x.ok ? ' is-ok' : ''}"><details${agora ? ' open' : ''}>
          <summary><span class="pdi-row-t">${esc(x.nome)}</span><span class="pdi-row-h">${quando}${x.topicos.length && !x.ok ? ` · ${n}/${x.topicos.length}` : ''}</span></summary>
          ${x.entrega ? `<p>${t(tx.ships)}: <strong>${esc(x.entrega)}</strong></p>` : ''}
          <ul class="pdi-checks">${x.topicos.map((k) => `<li class="${k.ok || x.ok ? 'is-ok' : ''}"><span class="pdi-mark" aria-hidden="true">${k.ok || x.ok ? '✓' : ''}</span>${esc(k.t)}${k.ok || x.ok ? `<span class="sr-only"> (${t(tx.isDone)})</span>` : ''}</li>`).join('')}</ul>
        </details></li>`;
      })
      .join('')}</ol>
    ${
      cs.length
        ? `<h2 class="pdi-h">${t(tx.certs)}</h2><ul class="pdi-certs">${cs
            .map((c) => `<li><span class="pdi-row-t">${esc(c.nome)}<small>${esc(c.emissor)}</small></span><span class="pdi-row-h">${comAno(c.data)}</span></li>`)
            .join('')}</ul>`
        : ''
    }`;
}

function verConcluidos(d: Pdi) {
  const itens = [
    ...d.certs.filter((c) => c.ok).map((c) => ({ nome: c.nome, sub: c.emissor, em: c.okEm, area: c.area, link: c.badge, rot: tx.badge })),
    ...d.temas.filter((x) => x.ok).map((x) => ({ nome: x.nome, sub: x.entrega, em: x.okEm, area: x.area, link: x.link, rot: tx.result })),
  ].sort((a, b) => b.em.localeCompare(a.em));
  if (!itens.length) return `<p>${t(tx.nothing)}</p>`;
  return `<div class="grid grid-2">${itens
    .map(
      (i) => `<article class="card">
        <p class="meta">${i.em ? comAno(i.em) : t(tx.isDone)} ${chip(i.area)}</p>
        <h3>${esc(i.nome)}</h3>
        ${i.sub ? `<p class="org">${esc(i.sub)}</p>` : ''}
        ${i.link ? `<a class="text-link" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">${t(i.rot)}</a>` : ''}
      </article>`,
    )
    .join('')}</div>`;
}

// ---------- montagem ----------
function desenha(el: HTMLElement) {
  const d = dados;
  const aba = location.hash.split('/')[2] ?? '';
  const area = d?.areas.find((a) => a.id === aba);
  const atual = area ? area.id : aba === 'semana' || aba === 'concluidos' ? aba : '';
  const abas = d ? [['', t(tx.today)], ['semana', t(tx.week)], ...d.areas.map((a) => [a.id, a.nome]), ['concluidos', t(tx.done)]] : [];
  const { titulo, corpo } = !d
    ? { titulo: falado(hoje()), corpo: `<p role="status">${t(falhou ? tx.error : tx.loading)}</p>` }
    : area
      ? { titulo: area.nome, corpo: verArea(d, area.id) }
      : atual === 'concluidos'
        ? { titulo: t(tx.done), corpo: verConcluidos(d) }
        : atual === 'semana'
          ? verSemana(d)
          : verHoje(d);
  el.innerHTML = `<section class="section pdi" aria-labelledby="pdi-title"><div class="wrap">
    <p class="kicker">${t(tx.kicker)}</p>
    ${abas.length ? `<nav class="pdi-tabs" aria-label="PDI">${abas.map(([id, n]) => `<a href="#/pdi${id ? '/' + id : ''}"${id === atual ? ' aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</nav>` : ''}
    <header class="pdi-head">
      <h1 id="pdi-title">${esc(titulo)}</h1>
      <a class="btn btn-ghost" href="${EDITOR}" target="_blank" rel="noopener noreferrer" title="${t(tx.editHint)}">${t(tx.edit)}</a>
    </header>
    <div class="pdi-body">${corpo}</div>
    ${d ? `<p class="pdi-foot">${t(tx.updated)} ${new Intl.DateTimeFormat(loc(), { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(d.atualizado))}. ${t(tx.onlyPt)}</p>` : ''}
  </div></section>`;
  el.querySelector('.pdi-tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

export async function renderPdi(el: HTMLElement) {
  desenha(el);
  if (dados) return;
  try {
    const r = await fetch('/pdi.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(String(r.status));
    dados = (await r.json()) as Pdi;
    falhou = false;
  } catch {
    falhou = true;
  }
  // a pessoa pode ter saído da aba enquanto carregava
  if (location.hash.startsWith('#/pdi')) desenha(el);
}

document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pdi-week]');
  if (!b) return;
  const i = [...document.querySelectorAll('[data-pdi-week]')].indexOf(b);
  semana = b.dataset.pdiWeek!;
  desenha(document.getElementById('content')!);
  document.querySelectorAll<HTMLElement>('[data-pdi-week]')[i]?.focus({ preventScroll: true });
});
