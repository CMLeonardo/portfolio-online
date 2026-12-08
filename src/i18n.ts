import type { L } from './data/content';

export type Lang = 'pt' | 'en';

const KEY = 'cafe-lang';
const listeners = new Set<(l: Lang) => void>();

function initial(): Lang {
  const saved = localStorage.getItem(KEY);
  if (saved === 'pt' || saved === 'en') return saved;
  return navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

let lang: Lang = initial();

export const getLang = () => lang;
export const t = (s: L) => s[lang];

export function setLang(l: Lang) {
  lang = l;
  localStorage.setItem(KEY, l);
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
  listeners.forEach((fn) => fn(l));
}

export function onLang(fn: (l: Lang) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Textos fixos da interface. */
export const ui = {
  skip: { pt: 'Pular para o conteúdo', en: 'Skip to content' },
  menu: { pt: 'Menu', en: 'Menu' },
  langSwitch: { pt: 'Switch to English', en: 'Mudar para português' },
  welcome: { pt: 'Bem-vindo(a) ao meu mundo', en: 'Welcome to my world' },
  heroCta: { pt: 'Pegue um café e explore o meu mundo', en: 'Grab a coffee and explore my world' },
  copy: { pt: 'Copiar e-mail', en: 'Copy e-mail' },
  copied: { pt: 'Copiado!', en: 'Copied!' },
  visit: { pt: 'Ver projeto', en: 'View project' },
  code: { pt: 'Código', en: 'Code' },
  credential: { pt: 'Credencial', en: 'Credential' },
  downloadCv: { pt: 'Baixar currículo', en: 'Download résumé' },
  footer: { pt: 'Que o café esteja com você.', en: 'May the coffee be with you.' },
  sections: {
    experience: { pt: 'Experiência', en: 'Experience' },
    projects: { pt: 'Projetos', en: 'Projects' },
    education: { pt: 'Formação', en: 'Education' },
    certifications: { pt: 'Certificações', en: 'Certifications' },
    curiosities: { pt: 'Curiosidades', en: 'Fun facts' },
    contact: { pt: 'Contato', en: 'Contact' },
  },
  kicker: {
    experience: { pt: 'A trilha até o topo', en: 'The climb to the top' },
    projects: { pt: 'Missões do castelo', en: 'Castle quests' },
    education: { pt: 'Insígnias conquistadas', en: 'Badges earned' },
    certifications: { pt: 'Sabres conquistados', en: 'Sabers earned' },
    curiosities: { pt: 'Abas abertas', en: 'Open tabs' },
    contact: { pt: 'No balcão', en: 'At the counter' },
  },
  contactLine: {
    pt: 'O café está pronto! Vamos conversar sobre uma vaga, um projeto ou só trocar uma ideia? É só chamar.',
    en: "Coffee's ready! Let's talk about a role, a project or just swap ideas. Reach out anytime.",
  },
  dark: { pt: 'Ir para o lado sombrio', en: 'Go to the dark side' },
  light: { pt: 'Voltar para a luz', en: 'Back to the light' },
  viewList: { pt: 'Ver tudo numa página', en: 'View all on one page' },
  viewPlanet: { pt: 'Voltar ao planeta', en: 'Back to the planet' },
  hint: { pt: 'Gire o planeta e escolha um lugar', en: 'Spin the planet and pick a place' },
  close: { pt: 'Fechar', en: 'Close' },
  prev: { pt: 'Anterior', en: 'Previous' },
  next: { pt: 'Próximo', en: 'Next' },
  places: {
    experience: { pt: 'Montanha', en: 'Mountain' },
    projects: { pt: 'Castelo', en: 'Castle' },
    education: { pt: 'Ginásio', en: 'Gym' },
    certifications: { pt: 'Salão dos sabres', en: 'Saber hall' },
    curiosities: { pt: 'Notebook', en: 'Laptop' },
    contact: { pt: 'Café', en: 'Café' },
  },
  enterCafe: { pt: 'Entrar no mundo', en: 'Enter the world' },
  intro: {
    pt: {
      lead: 'Há pouco tempo, num mundo não muito distante…',
      chapter: 'CAPÍTULO I',
      title: 'UM NOVO MUNDO',
      body: [
        'É um período de grande inovação. Um engenheiro de software, armado com IA e nuvem, reduziu incidentes críticos de horas para minutos nas galáxias do Itaú Unibanco.',
        'Entre agentes autônomos, pipelines de remediação e três prêmios de alta performance, ele aprendeu que todo grande sistema começa com um bom café.',
        'Agora, ele abre as portas do seu mundo — da montanha ao castelo, com dois gatos de guarda e o café sempre quentinho…',
      ],
    },
    en: {
      lead: 'Not so long ago, in a world not so far away…',
      chapter: 'CHAPTER I',
      title: 'A NEW WORLD',
      body: [
        'It is a period of great innovation. A software engineer, armed with AI and the cloud, has cut critical incidents from hours to minutes across the galaxies of Itaú Unibanco.',
        'Between autonomous agents, remediation pipelines and three high-performance awards, he learned that every great system starts with a good coffee.',
        'Now he opens the gates to his world — from the mountain to the castle, with two cats on guard and the coffee always warm…',
      ],
    },
  },
} satisfies Record<string, unknown>;
