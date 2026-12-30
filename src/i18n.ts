import { certifications, education, experience, projects, type L } from './data/content';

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
  focus: {
    pt: 'Sistemas multiagente com MCP. Certificações em Claude, AWS e Azure.',
    en: 'Multi-agent systems with MCP. Certified in Claude, AWS and Azure.',
  },
  copy: { pt: 'Copiar e-mail', en: 'Copy e-mail' },
  copied: { pt: 'Copiado!', en: 'Copied!' },
  visit: { pt: 'Ver projeto', en: 'View project' },
  code: { pt: 'Código', en: 'Code' },
  credential: { pt: 'Ver credencial', en: 'View credential' },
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
  contactLine: {
    pt: 'O café está pronto! Vamos conversar sobre uma vaga, um projeto ou só trocar uma ideia? É só chamar.',
    en: "Coffee's ready! Let's talk about a role, a project or just swap ideas. Reach out anytime.",
  },
  dark: { pt: 'Ver o lado noturno', en: 'See the night side' },
  light: { pt: 'Ver o lado iluminado', en: 'See the day side' },
  darkPage: { pt: 'Modo escuro', en: 'Dark mode' },
  lightPage: { pt: 'Modo claro', en: 'Light mode' },
  viewList: { pt: 'Ver tudo numa página', en: 'View all on one page' },
  viewPlanet: { pt: 'Voltar ao planeta', en: 'Back to the planet' },
  hint: { pt: 'Gire o planeta e escolha um lugar', en: 'Spin the planet and pick a place' },
  close: { pt: 'Fechar', en: 'Close' },
  prev: { pt: 'Anterior', en: 'Previous' },
  next: { pt: 'Próximo', en: 'Next' },
  enterCafe: { pt: 'Entrar no mundo', en: 'Enter the world' },
  intro: {
    pt: {
      lead: 'Há pouco tempo, num mundo não muito distante…',
      chapter: 'CAPÍTULO I',
      title: 'UM NOVO MUNDO',
      body: [
        'É um período de grande inovação. Um engenheiro de software, armado com IA e nuvem, cria agentes autônomos e soluções cloud-native nas galáxias do Itaú Unibanco.',
        'Entre sistemas multiagente, as nuvens da AWS e da Azure e três prêmios de alta performance, ele aprendeu que todo grande sistema começa com um bom café.',
        'Agora, ele abre as portas do seu mundo — dos cumes ao lago, com dois gatos de guarda e o café sempre quentinho…',
      ],
    },
    en: {
      lead: 'Not so long ago, in a world not so far away…',
      chapter: 'CHAPTER I',
      title: 'A NEW WORLD',
      body: [
        'It is a period of great innovation. A software engineer, armed with AI and the cloud, builds autonomous agents and cloud-native solutions across the galaxies of Itaú Unibanco.',
        'Between multi-agent systems, the clouds of AWS and Azure and three high-performance awards, he learned that every great system starts with a good coffee.',
        'Now he opens the gates to his world — from the peaks to the lake, with two cats on guard and the coffee always warm…',
      ],
    },
  },
} satisfies Record<string, unknown>;

// ---------- o relevo é o currículo: os números saem do content.ts ----------
const NUM = {
  pt: ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
};
const num = (n: number): L => ({ pt: NUM.pt[n] ?? String(n), en: NUM.en[n] ?? String(n) });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const jobs = num(experience.length);
const projs = num(projects.length);
const courses = num(education.length);
const certs = num(certifications.length);

/** Nome curto da formação (etiqueta no planeta) e legenda (painel). */
export const geo = {
  experience: {
    place: { pt: `${jobs.pt} cumes`, en: `${jobs.en} peaks` },
    caption: { pt: `${cap(jobs.pt)} cumes, um por cargo. O mais alto é o atual.`, en: `${cap(jobs.en)} peaks, one per role. The highest is the current one.` },
  },
  projects: {
    place: { pt: `${projs.pt} afluentes`, en: `${projs.en} side canyons` },
    caption: { pt: `Um cânion com ${projs.pt} afluentes, um por projeto.`, en: `A canyon with ${projs.en} side canyons, one per project.` },
  },
  education: {
    place: { pt: `${courses.pt} degraus`, en: `${courses.en} steps` },
    caption: { pt: `Um planalto em ${courses.pt} degraus, um por curso.`, en: `A plateau in ${courses.en} steps, one per degree.` },
  },
  certifications: {
    place: { pt: `${certs.pt} crateras`, en: `${certs.en} craters` },
    caption: { pt: `Uma cadeia de ${certs.pt} crateras, uma por certificação.`, en: `A chain of ${certs.en} craters, one per certification.` },
  },
  curiosities: {
    place: { pt: 'dois vulcões', en: 'two volcanoes' },
    caption: { pt: 'Dois vulcões: um preto e um de três cores, como os gatos.', en: 'Two volcanoes: one black and one in three colours, like the cats.' },
  },
  contact: {
    place: { pt: 'o lago', en: 'the lake' },
    caption: { pt: 'Um lago. À noite, as luzes na margem mostram que tem gente em casa.', en: 'A lake. At night, the lights on the shore show someone is home.' },
  },
} satisfies Record<string, { place: L; caption: L }>;
