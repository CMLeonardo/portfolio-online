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
import { geo, t, ui } from '../i18n';

export type SectionId = 'experience' | 'projects' | 'education' | 'certifications' | 'curiosities' | 'contact';
export const SECTION_ORDER: SectionId[] = ['experience', 'projects', 'education', 'certifications', 'curiosities', 'contact'];

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const tx = (v: string | L) => esc(typeof v === 'string' ? v : t(v));
const ext = (href: string, label: string, about = '') =>
  `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}${about ? `<span class="sr-only">: ${esc(about)}</span>` : ''}</a>`;

/** Os três contatos da tela de entrada: fundo branco, texto preto. */
function heroContacts() {
  const out = [`<a href="mailto:${esc(contact.email)}">E-mail</a>`];
  if (contact.linkedin) out.push(ext(contact.linkedin, 'LinkedIn'));
  if (contact.github) out.push(ext(contact.github, 'GitHub'));
  if (contact.cv) out.push(ext(contact.cv, t(ui.downloadCv)));
  return `<div class="hero-contacts">${out.join('')}</div>`;
}

/** Menu: no planeta os links abrem o painel (#/id); na lista, rolam até a seção. O PDI tem página própria. */
export function renderNav(planet = false, onPdi = false) {
  return (
    SECTION_ORDER.map((id) => `<a href="#${planet ? '/' : ''}${id}">${t(ui.sections[id])}</a>`).join('') +
    `<a class="tag" href="#/pdi"${onPdi ? ' aria-current="page"' : ''}>PDI</a>`
  );
}

/** Apresentação: sobre o planeta e no topo da página única. */
export function renderHero() {
  return `
    <h1>${esc(profile.name)}</h1>
    <p class="role">${esc(t(profile.role))}</p>
    <p class="tagline">${esc(t(profile.tagline))}</p>
    <p class="location">${esc(t(profile.location))}</p>
    <p class="focus">${esc(t(ui.focus))}</p>
    ${heroContacts()}`;
}

const head = (id: SectionId, caption: boolean) => `<header class="section-head">
    <h2 id="${id}-title">${t(ui.sections[id])}</h2>
    ${caption ? `<p class="geo">${esc(t(geo[id].caption))}</p>` : ''}
  </header>`;

const links = (l: string[]) => (l.length ? `<p class="links">${l.join('')}</p>` : '');

function body(id: SectionId): string {
  switch (id) {
    case 'experience':
      return `<ol class="entries">${experience
        .map(
          (j) => `<li class="entry">
            <h3>${esc(t(j.role))}</h3>
            <p class="meta">${esc(j.company)}, ${tx(j.period)}</p>
            <p>${esc(t(j.description))}</p>
            ${j.highlights?.length ? `<ul class="bullets">${j.highlights.map((h) => `<li>${esc(t(h))}</li>`).join('')}</ul>` : ''}
          </li>`,
        )
        .join('')}</ol>`;

    case 'projects':
      return `<div class="entries">${projects
        .map(
          (p) => `<article class="entry">
            <h3>${esc(p.name)}</h3>
            <p class="meta">${esc(p.tech.join(', '))}</p>
            <p>${esc(t(p.description))}</p>
            ${links([p.url ? ext(p.url, t(ui.visit), p.name) : '', p.repo ? ext(p.repo, t(ui.code), p.name) : ''].filter(Boolean))}
          </article>`,
        )
        .join('')}</div>`;

    case 'education':
      return `<div class="entries">${education
        .map(
          (e) => `<article class="entry">
            <h3>${esc(t(e.course))}</h3>
            <p class="meta">${esc(e.institution)}, ${tx(e.period)}</p>
            ${e.description ? `<p>${esc(t(e.description))}</p>` : ''}
          </article>`,
        )
        .join('')}</div>`;

    case 'certifications':
      return `<div class="entries">${certifications
        .map(
          (c) => `<article class="entry">
            <h3>${esc(c.name)}</h3>
            <p class="meta">${esc(c.issuer)}, ${tx(c.year)}</p>
            ${c.skills ? `<p class="skills">${esc(c.skills.join(', '))}</p>` : ''}
            ${links(c.url ? [ext(c.url, t(ui.credential), c.name)] : [])}
          </article>`,
        )
        .join('')}</div>`;

    case 'curiosities':
      return `<ul class="entries">${curiosities.map((c) => `<li class="entry"><p>${esc(t(c.text))}</p></li>`).join('')}</ul>`;

    case 'contact':
      return `<div class="entries"><div class="entry">
        <p class="contact-line">${esc(t(ui.contactLine))}</p>
        <p class="contact-mail"><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>
        <button class="btn" type="button" data-copy="${esc(contact.email)}"><span aria-live="polite">${t(ui.copy)}</span></button>
        </div>
        <div class="entry">${links(
          [
            contact.linkedin ? ext(contact.linkedin, 'LinkedIn') : '',
            contact.github ? ext(contact.github, 'GitHub') : '',
            contact.whatsapp ? ext(`https://wa.me/${contact.whatsapp}`, 'WhatsApp') : '',
            contact.cv ? ext(contact.cv, t(ui.downloadCv)) : '',
          ].filter(Boolean),
        )}</div></div>`;
  }
}

/** Uma seção sozinha, para o painel do planeta. */
export function renderSection(id: SectionId) {
  return `<section class="section in-panel" aria-labelledby="${id}-title">${head(id, true)}${body(id)}</section>`;
}

export function renderSections() {
  return SECTION_ORDER.map(
    (id) => `<section id="${id}" class="section" aria-labelledby="${id}-title">
      <div class="wrap">${head(id, false)}${body(id)}</div>
    </section>`,
  ).join('');
}
