/**
 * TODO O CONTEÚDO DO PORTFÓLIO FICA AQUI.
 * Cada texto tem versão em português (pt) e inglês (en).
 * Troque os placeholders pelos seus dados — o resto do site se adapta sozinho.
 */

export type L = { pt: string; en: string };

export interface Contact {
  email: string;
  linkedin?: string;
  github?: string;
  whatsapp?: string; // só números com DDI, ex.: 5511999999999
  website?: string;
  cv?: string; // caminho de um PDF em /public, ex.: '/curriculo.pdf'
}

export interface Education {
  course: L;
  institution: string;
  period: string | L;
  description?: L;
}

export interface Certification {
  name: string;
  issuer: string;
  year: string | L;
  url?: string;
  skills?: string[];
}

export interface Project {
  name: string;
  description: L;
  tech: string[];
  url?: string;
  repo?: string;
}

export interface Job {
  role: L;
  company: string;
  period: string | L;
  description: L;
  highlights?: L[];
}

export interface Curiosity {
  icon: string;
  text: L;
}

export const profile = {
  name: 'Cesar Morales Leonardo',
  role: { pt: 'Engenheiro de Software Sênior · IA & Cloud', en: 'Senior Software Engineer · AI & Cloud' } as L,
  location: {
    pt: 'Salto, SP, Brasil · Aberto a mudança',
    en: 'Salto, SP, Brazil · Open to relocating',
  } as L,
  tagline: {
    pt: 'Quase 6 anos no Itaú Unibanco criando soluções cloud-native e de IA em AWS e Azure.',
    en: 'Nearly 6 years at Itaú Unibanco building cloud-native and AI solutions on AWS and Azure.',
  } as L,
};

export const contact: Contact = {
  email: 'cmoralesleonardo@gmail.com',
  linkedin: 'https://www.linkedin.com/in/cesar-morales-leonardo-131a10213',
  github: 'https://github.com/CMLeonardo',
  // whatsapp: '55DDNUMERO', // descomente com seu número para mostrar o WhatsApp
  // cv: '/CV_Cesar_Morales_Leonardo.pdf',
};

export const education: Education[] = [
  {
    course: {
      pt: 'Pós-graduação em Arquitetura de Software, Ciência de Dados e Cibersegurança',
      en: 'Postgraduate Specialisation in Software Architecture, Data Science and Cybersecurity',
    },
    institution: 'PUC Campinas',
    period: '2025',
  },
  {
    course: { pt: 'Bacharelado em Engenharia de Controle e Automação', en: "Bachelor's in Control and Automation Engineering" },
    institution: 'Instituto Federal de São Paulo (IFSP)',
    period: '2019 – 2023',
    description: {
      pt: 'Curso de 5 anos. Monitor de Circuitos Elétricos e Programação (2021).',
      en: '5-year programme. Teaching assistant in Electrical Circuits and Programming (2021).',
    },
  },
  {
    course: { pt: 'Tecnólogo em Análise e Desenvolvimento de Sistemas', en: 'Technologist Degree in Systems Analysis and Development' },
    institution: 'CEUNSP',
    period: { pt: '2025 - 2026', en: '2025 - 2026' },
  },
];

export const certifications: Certification[] = [
  {
    name: 'Claude Certified Architect – Foundations (CCAR-F)',
    issuer: 'Anthropic',
    year: { pt: 'dez/2026 · válida até dez/2027', en: 'Dec 2026 · valid until Dec 2027' },
    url: 'https://www.credly.com/badges/837342f4-f3a4-4d77-a0a2-2d06997e6e28',
    skills: [
      'AI System Design',
      'Claude Agent SDK',
      'Claude Code',
      'Context Management',
      'Generative AI Architecture',
      'LLMs',
      'Multi-Agent Orchestration',
      'Production Reliability',
      'Prompt Engineering',
      'Structured Output',
      'Tool & MCP Design',
    ],
  },
  {
    name: 'AI-Assisted Software Engineering Immersion',
    issuer: 'Alura',
    year: { pt: 'nov/2026', en: 'Nov 2026' },
    skills: ['Software Engineering', 'Generative AI', 'Google Cloud (GCP)', 'Google Antigravity', 'Google Workspace'],
  },
  {
    name: 'Associate – Generative AI',
    issuer: 'Itaú Unibanco',
    year: { pt: 'out/2026', en: 'Oct 2026' },
    url: 'https://www.credly.com/badges/c0ecc1f3-bfc2-470e-b7c4-b719da9dfc53',
    skills: ['Generative AI', 'Model Architectures', 'Vector Databases', 'Prompt Engineering', 'Responsible AI'],
  },
  {
    name: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
    issuer: 'Microsoft',
    year: { pt: 'mai/2026', en: 'May 2026' },
    url: 'https://learn.microsoft.com/api/credentials/share/pt-br/CesarLeonardo-9405/68D28F2EF7B25B1C',
    skills: [
      'Cloud Concepts (IaaS, PaaS, SaaS)',
      'Azure Architecture',
      'Compute & Networking',
      'Azure Storage',
      'Entra ID & RBAC',
      'Governance & Cost Management',
    ],
  },
  {
    name: 'Associate – Data Modelling',
    issuer: 'Itaú Unibanco',
    year: { pt: 'jan/2026', en: 'Jan 2026' },
    url: 'https://www.credly.com/badges/0856df02-b264-4280-8af6-38f5e17d5a07',
    skills: ['Data Modelling', 'Logical Relational Models', 'Data Structures'],
  },
  {
    name: 'AWS Certified Developer – Associate',
    issuer: 'Amazon Web Services',
    year: { pt: 'dez/2024 · válida até dez/2027', en: 'Dec 2024 · valid until Dec 2027' },
    url: 'https://www.credly.com/badges/bdabfd3a-9b96-4619-9a0f-a25c6f193445',
    skills: [
      'Development with AWS Services',
      'AWS SDK & CLI',
      'Security',
      'Deployment & CI/CD',
      'Containers',
      'Troubleshooting & Optimization',
    ],
  },
  {
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    year: { pt: 'jul/2023 · válida até dez/2027', en: 'Jul 2023 · valid until Dec 2027' },
    url: 'https://www.credly.com/badges/633981c7-3667-4a6c-8af5-8953bb496820',
    skills: ['Cloud Concepts', 'Security & Compliance', 'Cloud Technology & Services', 'Billing, Pricing & Support'],
  },
];

export const projects: Project[] = [
  {
    name: 'AI Incident Response Platform',
    description: {
      pt: 'Plataforma multicloud de IA (co-liderada) que automatiza war rooms, investigação de causa raiz e sugestões de mitigação para incidentes críticos do banco. MTTR de 3h para 1h em incidentes de alta severidade e de 2 dias para 50 min nos de média.',
      en: 'Multicloud AI platform (co-led) that automates war rooms, root-cause investigation and mitigation suggestions for critical banking incidents. MTTR cut from 3h to 1h for high-severity and from 2 days to 50 min for medium-severity incidents.',
    },
    tech: ['AWS Bedrock', 'Azure', 'Microsoft Graph', 'ServiceNow', 'Multi-agent', 'MCP'],
  },
  {
    name: 'AI Crash Remediation Pipeline',
    description: {
      pt: 'Pipeline de IA para os apps mobile do Itaú: ingestão de stack traces, clusterização por similaridade, localização do código e um agente que propõe correções validadas por testes e abre PRs. Resolução de crashes de 2 dias para 4 horas (800K+ sessões/trimestre).',
      en: "AI pipeline for Itaú's mobile apps: stack-trace ingestion, similarity clustering, code localisation and a solver agent that proposes test-validated fixes and opens PRs. Crash resolution cut from 2 days to 4 hours (800K+ sessions/quarter).",
    },
    tech: ['Python', 'LLMs', 'Crashlytics', 'GitHub', 'Guardrails'],
  },
  {
    name: 'Academ.ia',
    description: {
      pt: 'App web que gera planos de estudo personalizados com a API do Google Gemini.',
      en: 'Web app that generates personalised training plans with the Google Gemini API.',
    },
    tech: ['JavaScript', 'Gemini API'],
    repo: 'https://github.com/bruno-leonardo25/academ.ia',
  },
  {
    name: 'InkTrove',
    description: {
      pt: 'Sistema de gestão privado para um estúdio de tatuagem, feito com Spec-Driven Development. Login seguro (Argon2id, sessão em cookie, CSRF, limite de tentativas), cadastro e busca de clientes, anamnese e termo de consentimento. Próximas fases: tatuagens, galeria, financeiro, estoque e aftercare.',
      en: 'Private management system for a tattoo studio, built with Spec-Driven Development. Secure login (Argon2id, cookie sessions, CSRF, rate limiting), client records and search, health questionnaire and consent form. Next phases: tattoos, gallery, finance, stock and aftercare.',
    },
    tech: ['FastAPI', 'Next.js', 'TypeScript', 'PostgreSQL', 'SQLAlchemy', 'Docker', 'Spec Kit'],
    repo: 'https://github.com/CMLeonardo/InkTrove',
  },
  {
    name: 'FitChat',
    description: {
      pt: 'Chat no estilo WhatsApp para registrar exercícios em texto livre: o bot reconhece 14 modalidades, estima as calorias (MET × peso × tempo, ajustado pela intensidade) e guarda tudo num histórico com gráfico e ranking. Login próprio por usuário.',
      en: 'WhatsApp-style chat to log workouts in plain text: the bot recognises 14 sports, estimates calories (MET × weight × time, adjusted for intensity) and keeps everything in a history with a chart and ranking. Per-user login.',
    },
    tech: ['Node.js', 'Express', 'PostgreSQL', 'JavaScript', 'Docker'],
    repo: 'https://github.com/CMLeonardo/Fitchat',
  },
  {
    name: 'One Click Hackathon — 2º lugar',
    description: {
      pt: 'Solução de integridade de dados para links entre bancos de dados (2025).',
      en: 'Data-integrity solution for links across databases (2025).',
    },
    tech: ['Hackathon', 'Data'],
  },
  {
    name: 'DailyAI',
    description: {
      pt: 'PWA que entrega todo dia uma pílula de 30–60 min sobre IA e engenharia de software. Agentes coletam fontes via servidores MCP próprios, Haiku faz triagem e resumos em português, Opus monta a curadoria e regras em código validam tempo e diversidade. Tem sessões de estudo e ofensiva.',
      en: 'PWA that delivers a daily 30–60 min pill on AI and software engineering. Agents collect sources through custom MCP servers, Haiku triages and summarizes in Portuguese, Opus curates, and code rules validate time and diversity. Includes study sessions and streaks.',
    },
    tech: ['Claude Agent SDK', 'MCP', 'FastAPI', 'Next.js', 'PostgreSQL', 'Docker'],
    repo: 'https://github.com/CMLeonardo/dailyai',
  },
  {
    name: 'Mundo do Cesar',
    description: {
      pt: 'Este portfólio! Depois da abertura com texto subindo, um planeta em 3D gira sozinho e pode ser arrastado. Cada lugar é algo de que eu gosto e abre uma seção: a montanha da carreira, o castelo dos projetos, o ginásio da formação, o salão dos sabres das certificações, o notebook das curiosidades e o café do contato. Bilíngue, com modo noite, versão em página única e sem framework.',
      en: 'This portfolio! After the opening crawl, a 3D planet spins on its own and can be dragged. Each place is something I love and opens a section: the career mountain, the projects castle, the education gym, the certifications saber hall, the fun-facts laptop and the contact café. Bilingual, with dark mode, a one-page version and no framework.',
    },
    tech: ['TypeScript', 'Three.js', 'Vite', 'SVG', 'CSS', 'Vercel'],
    repo: 'https://github.com/CMLeonardo/portfolio-online',
  },
];

export const experience: Job[] = [
  {
    role: { pt: 'Engenheiro de Software Sênior', en: 'Senior Software Engineer' },
    company: 'Itaú Unibanco',
    period: { pt: 'dez/2024 – atual', en: 'Dec 2024 – present' },
    description: {
      pt: 'Co-lider a plataforma de resposta a incidentes com IA e arquiteto um sistema multiagente hub-and-spoke com MCP.',
      en: 'Co-lead the AI incident-response platform and architect a hub-and-spoke multi-agent system with MCP.',
    },
    highlights: [
      { pt: 'Integração orientada a eventos ServiceNow → MID Server → AWS.', en: 'Event-driven ServiceNow → MID Server → AWS integration.' },
      { pt: 'Mentoria de 4 engenheiros e referência em arquitetura de soluções.', en: 'Mentor 4 engineers; go-to reference for solution architecture.' },
      { pt: 'Práticas AI-first com Claude Code, Copilot, Devin e Spec-Driven Development.', en: 'AI-first practices with Claude Code, Copilot, Devin and Spec-Driven Development.' },
    ],
  },
  {
    role: { pt: 'Engenheiro de Software Pleno', en: 'Mid-level Software Engineer' },
    company: 'Itaú Unibanco',
    period: { pt: 'jun/2023 – dez/2024', en: 'Jun 2023 – Dec 2024' },
    description: {
      pt: 'Criei o pipeline de IA de correção de crashes e ajudei a construir uma nova aplicação na AWS, da arquitetura à produção.',
      en: 'Built the AI crash-remediation pipeline and helped build a new AWS application from architecture to production.',
    },
  },
  {
    role: { pt: 'Engenheiro de Software Júnior', en: 'Junior Software Engineer' },
    company: 'Itaú Unibanco',
    period: { pt: 'out/2021 – jun/2023', en: 'Oct 2021 – Jun 2023' },
    description: {
      pt: 'Manutenção e correção de componentes legados do internet banking (Java, JSP, Spring Boot), reduzindo erros em produção.',
      en: 'Maintained and fixed legacy internet-banking components (Java, JSP, Spring Boot), reducing production errors.',
    },
  },
  {
    role: { pt: 'Estagiário de Engenharia de Software', en: 'Software Engineering Intern' },
    company: 'Itaú Unibanco',
    period: { pt: 'abr/2021 – out/2021', en: 'Apr 2021 – Oct 2021' },
    description: { pt: 'Início da jornada no maior banco da América Latina.', en: "Started my journey at Latin America's largest bank." },
  },
];

export const curiosities: Curiosity[] = [
  { icon: '🏆', text: { pt: 'Três vezes premiado no Prêmio de Alta Performance do Itaú (2023, 2024 e 2025).', en: "Three-time winner of Itaú's High Performance Award (2023, 2024 and 2025)." } },
  { icon: '🎤', text: { pt: 'Palestrante no IFCiência 2026 sobre IA no desenvolvimento de software e serviços financeiros.', en: 'Speaker at IFCiência 2026 on AI in software development and financial services.' } },
  { icon: '📣', text: { pt: 'Organizo tech talks trimestrais para a comunidade de engenharia.', en: 'I host quarterly tech talks for the engineering community.' } },
  { icon: '🗣️', text: { pt: 'Falo português (nativo), inglês (fluente) e espanhol (intermediário).', en: 'I speak Portuguese (native), English (fluent) and Spanish (intermediate).' } },
  { icon: '🐈', text: { pt: 'Noivo da Analia e tutor de dois gatinhos: um preto e uma tricolor.', en: 'Engaged to Analia and dad to two cats: a black one and a calico.' } },
];
