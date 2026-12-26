import {
  certifications,
  contact,
  curiosities,
  education,
  experience,
  profile,
  projects,
  type L,
} from '../data/content';
import { t, ui } from '../i18n';
import { heroScene, linkIcons as I, sectionIcons } from '../illustrations';

export type SectionId = 'experience' | 'projects' | 'education' | 'certifications' | 'curiosities' | 'contact';
export const SECTION_ORDER: SectionId[] = ['experience', 'projects', 'education', 'certifications', 'curiosities', 'contact'];

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const tx = (v: string | L) => esc(typeof v === 'string' ? v : t(v));
const ext = (href: string, label: string, cls = 'btn btn-ghost') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

/** Botões de contato (hero e balcão). */
function contactButtons() {
  const out = [
    `<a class="btn btn-primary" href="mailto:${esc(contact.email)}">${I.mail}<span>E-mail</span></a>`,
    `<button class="btn btn-ghost" type="button" data-copy="${esc(contact.email)}">${I.copy}<span>${t(ui.copy)}</span></button>`,
  ];
  if (contact.linkedin) out.push(ext(contact.linkedin, `${I.linkedin}<span>LinkedIn</span>`));
  if (contact.github) out.push(ext(contact.github, `${I.github}<span>GitHub</span>`));
  if (contact.whatsapp) out.push(ext(`https://wa.me/${contact.whatsapp}`, `<span>WhatsApp</span>`));
  if (contact.cv) out.push(ext(contact.cv, `${I.doc}<span>${t(ui.downloadCv)}</span>`));
  return `<div class="btn-row">${out.join('')}</div>`;
}

/** Menu: no planeta os links abrem o painel (#/id); na lista, rolam até a seção. O PDI tem página própria. */
export function renderNav(planet = false, onPdi = false) {
  return (
    SECTION_ORDER.map((id) => `<a href="#${planet ? '/' : ''}${id}">${t(ui.sections[id])}</a>`).join('') +
    `<a href="#/pdi"${onPdi ? ' aria-current="page"' : ''}>PDI</a>`
  );
}

/** Cartão de apresentação que fica sobre o planeta. */
export function renderHeroCard() {
  return `
    <p class="kicker">${t(ui.welcome)}</p>
    <h1>${esc(profile.name)}</h1>
    <p class="role">${esc(t(profile.role))}</p>
    <p class="location">${I.pin}<span>${esc(t(profile.location))}</span></p>
    ${contactButtons()}`;
}

export function renderHero() {
  return `
  <div class="hero-text reveal">
    <p class="kicker">${t(ui.welcome)}</p>
    <h1>${esc(profile.name)}</h1>
    <p class="role">${esc(t(profile.role))}</p>
    <p class="location">${I.pin}<span>${esc(t(profile.location))}</span></p>
    <p class="tagline">${esc(t(profile.tagline))}</p>
    ${contactButtons()}
  </div>
  <div class="hero-art reveal">${heroScene}</div>`;
}

function head(id: SectionId) {
  return `<header class="section-head reveal">
    ${sectionIcons[id]}
    <div>
      <p class="kicker">${t(ui.kicker[id])}</p>
      <h2 id="${id}-title">${t(ui.sections[id])}</h2>
    </div>
  </header>`;
}

function body(id: SectionId): string {
  switch (id) {
    case 'experience':
      return `<ol class="timeline">${experience
        .map(
          (j) => `<li class="card reveal">
            <span class="dot" aria-hidden="true"></span>
            <p class="meta">${tx(j.period)} · ${esc(j.company)}</p>
            <h3>${esc(t(j.role))}</h3>
            <p>${esc(t(j.description))}</p>
            ${j.highlights?.length ? `<ul class="bullets">${j.highlights.map((h) => `<li>${esc(t(h))}</li>`).join('')}</ul>` : ''}
          </li>`,
        )
        .join('')}</ol>`;

    case 'projects':
      return `<div class="grid grid-2">${projects
        .map(
          (p) => `<article class="card menu-card reveal">
            <h3>${esc(p.name)}</h3>
            <p>${esc(t(p.description))}</p>
            <div class="tags">${p.tech.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>
            ${
              p.url || p.repo
                ? `<div class="btn-row small">
              ${p.url ? ext(p.url, `${I.globe}<span>${t(ui.visit)}</span>`) : ''}
              ${p.repo ? ext(p.repo, `${I.github}<span>${t(ui.code)}</span>`) : ''}
            </div>`
                : ''
            }
          </article>`,
        )
        .join('')}</div>`;

    case 'education':
      return `<div class="grid grid-3">${education
        .map(
          (e) => `<article class="card reveal">
            <p class="meta">${tx(e.period)}</p>
            <h3>${esc(t(e.course))}</h3>
            <p class="org">${esc(e.institution)}</p>
            ${e.description ? `<p>${esc(t(e.description))}</p>` : ''}
          </article>`,
        )
        .join('')}</div>`;

    case 'certifications':
      return `<div class="grid grid-badges">${certifications
        .map(
          (c, i) => `<article class="card badge${i === 0 ? ' badge-wide' : ''} reveal">
            <span class="medal" aria-hidden="true">${sectionIcons.certifications}</span>
            <div>
              <h3>${esc(c.name)}</h3>
              <p class="meta">${esc(c.issuer)} · ${tx(c.year)}</p>
              ${c.skills ? `<div class="tags">${c.skills.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
              ${c.url ? ext(c.url, `<span>${t(ui.credential)}</span>`, 'text-link') : ''}
            </div>
          </article>`,
        )
        .join('')}</div>`;

    case 'curiosities':
      return `<ul class="grid grid-3 facts">${curiosities
        .map(
          (c) => `<li class="card fact reveal"><span class="emoji" aria-hidden="true">${c.icon}</span><p>${esc(t(c.text))}</p></li>`,
        )
        .join('')}</ul>`;

    case 'contact':
      return `<div class="counter reveal">
        <p class="counter-line">“${esc(t(ui.contactLine))}”</p>
        <p class="counter-mail"><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>
        ${contactButtons()}
      </div>`;
  }
}

/** Uma seção sozinha, para o painel do planeta. */
export function renderSection(id: SectionId) {
  return `<section class="section section-${id} in-panel" aria-labelledby="${id}-title">${head(id)}${body(id)}</section>`;
}

export function renderSections() {
  return SECTION_ORDER.map(
    (id) => `<section id="${id}" class="section section-${id}" aria-labelledby="${id}-title">
      <div class="wrap">${head(id)}${body(id)}</div>
    </section>`,
  ).join('');
}
