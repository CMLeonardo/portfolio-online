/**
 * Gera public/pdi.json a partir do PDI que fica no Claude.
 *
 * O PDI é editado só lá. Este arquivo é a cópia pública, então SÓ entra o que está listado aqui:
 * áreas fora de AREAS_PUBLICAS e campos como nota, custo, resumo, passos e simulados nunca saem.
 *
 * Uso: node scripts/pdi-export.mjs areas=<arq> temas=<arq> certs=<arq> semanas=<arq>
 * Cada arquivo tem um documento JSON por linha, no formato { "id": ..., "data": {...} }.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const AREAS_PUBLICAS = ['aws', 'ia'];
const SAIDA = new URL('../public/pdi.json', import.meta.url);

const args = Object.fromEntries(process.argv.slice(2).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
function ler(nome) {
  if (!args[nome]) throw new Error(`faltou ${nome}=<arquivo>`);
  const docs = readFileSync(args[nome], 'utf8')
    .split('\n')
    .filter((l) => l.trim().startsWith('{'))
    .map((l) => JSON.parse(l))
    .filter((d) => d.id && d.data);
  if (!docs.length) throw new Error(`${nome}: nenhum documento em ${args[nome]}`);
  return docs;
}

const publica = (d) => AREAS_PUBLICAS.includes(d.area);
const txt = (v) => (typeof v === 'string' ? v : '');
const num = (v) => (Number.isFinite(+v) ? +v : 0);
const url = (v) => (/^https:\/\//.test(txt(v)) ? v : '');
// links de estudo; os do claude.ai são privados e não abririam para ninguém
const links = (l) =>
  (l || []).filter((x) => url(x.url) && !/^https:\/\/([\w-]+\.)*claude\.ai\//.test(x.url)).map((x) => ({ nome: txt(x.nome), url: x.url }));
const porId = (a, b) => (a.id < b.id ? -1 : 1);

const areas = ler('areas')
  .filter((d) => AREAS_PUBLICAS.includes(d.id))
  .sort((a, b) => num(a.data.ordem) - num(b.data.ordem))
  .map(({ id, data }) => ({ id, nome: txt(data.nome) }));

const temas = ler('temas')
  .filter((d) => publica(d.data))
  .sort((a, b) => num(a.data.ordem) - num(b.data.ordem) || porId(a, b))
  .map(({ id, data: t }) => ({
    id,
    area: t.area,
    nome: txt(t.nome),
    inicio: txt(t.inicio),
    fim: txt(t.fim),
    entrega: txt(t.entrega),
    link: t.ok ? url(t.link) : '',
    links: links(t.links),
    ok: !!t.ok,
    okEm: txt(t.okEm),
    topicos: (t.topicos || []).map((x) => ({ t: txt(x.t), ok: !!x.ok })),
  }));

const certs = ler('certs')
  .filter((d) => publica(d.data))
  .sort((a, b) => num(a.data.ordem) - num(b.data.ordem) || porId(a, b))
  .map(({ id, data: c }) => ({
    id,
    area: c.area,
    nome: txt(c.nome),
    emissor: txt(c.emissor),
    data: txt(c.data),
    ok: !!c.ok,
    okEm: txt(c.okEm),
    badge: url(c.badge),
  }));

const blocos = ler('semanas')
  .flatMap((d) => d.data.blocos || [])
  .filter(publica)
  .map((b) => ({
    id: txt(b.id),
    dia: txt(b.dia),
    ini: txt(b.ini),
    h: num(b.h),
    area: b.area,
    tema: txt(b.tema),
    titulo: txt(b.titulo),
    itens: (b.itens || []).map(txt).filter(Boolean),
    ok: !!b.ok,
    real: b.ok ? num(b.real) || num(b.h) : 0,
  }))
  .sort((a, b) => (a.dia + a.ini + a.id < b.dia + b.ini + b.id ? -1 : 1));

const dados = { areas, certs, temas, blocos };
const antes = existsSync(SAIDA) ? JSON.parse(readFileSync(SAIDA, 'utf8')) : null;
if (antes) {
  const { atualizado: _, ...resto } = antes;
  if (JSON.stringify(resto) === JSON.stringify(dados)) {
    console.log('sem mudanças');
    process.exit(0);
  }
  // proteção contra leitura pela metade: não publica se sumir mais de um terço dos blocos
  if (blocos.length < antes.blocos.length * 0.66 && !args.forcar)
    throw new Error(`blocos caíram de ${antes.blocos.length} para ${blocos.length}; confira a leitura do PDI`);
}

// uma linha por item, para o histórico do Git ficar legível
const linhas = (l) => `[\n${l.map((x) => '    ' + JSON.stringify(x)).join(',\n')}\n  ]`;
const atualizado = new Date().toISOString();
writeFileSync(
  SAIDA,
  `{\n  "atualizado": "${atualizado}",\n${Object.entries(dados)
    .map(([k, v]) => `  "${k}": ${linhas(v)}`)
    .join(',\n')}\n}\n`,
);
JSON.parse(readFileSync(SAIDA, 'utf8'));
const feitos = (l) => l.filter((x) => x.ok).length;
console.log(
  `pdi.json atualizado: ${feitos(blocos)}/${blocos.length} blocos, ${feitos(temas)}/${temas.length} temas, ${feitos(certs)}/${certs.length} certificações`,
);
