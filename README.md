# Mundo do Cesar · portfólio

Um portfólio em que **o relevo é o currículo**. Um planeta árido, visto de órbita, gira devagar e pode ser arrastado.
Cada seção é uma formação do terreno: clique, a câmera desce até lá e um painel abre com o conteúdo.

Bilíngue (PT/EN), com lado noturno, versão em página única e sem framework: Vite + TypeScript + Three.js.

![Planeta com a apresentação e as formações clicáveis](docs/images/planeta.png)

## O relevo

| Formação | Seção |
|---|---|
| Cumes, um por cargo; o mais alto é o atual | Experiência |
| Cânion com um afluente por projeto | Projetos |
| Planalto com um degrau por curso | Formação |
| Cadeia com uma cratera por certificação | Certificações |
| Dois vulcões, um preto e um de três cores, como os gatos | Curiosidades |
| Lago com luzes na margem à noite | Contato |

As quantidades saem de `src/data/content.ts`: uma certificação nova cria uma cratera nova.

| Painel de uma seção | Abertura |
|---|---|
| ![Câmera perto dos cumes com o painel aberto](docs/images/painel.png) | ![Texto de abertura subindo](docs/images/abertura.png) |

| Lado noturno | Celular |
|---|---|
| ![Lado escuro do planeta com luzes](docs/images/noite.png) | <img src="docs/images/celular.png" width="260" alt="Planeta no celular"> |

## Aba PDI

`#/pdi` mostra o meu plano de estudos e abre no dia de hoje. As outras telas são a semana, o progresso por área e o
que já concluí.
A página é **só leitura**. O plano é editado no Claude e chega aqui como `public/pdi.json`.

```
PDI no Claude (edição)  →  scripts/pdi-export.mjs  →  public/pdi.json  →  commit na main  →  deploy da Vercel
```

O exportador só deixa passar as áreas e os campos listados nele. Notas, custos, resumos, resultados de simulado e a
área Carreira ficam de fora. Não edite o `pdi.json` à mão: a próxima exportação sobrescreve.

## Detalhes

- **Links diretos.** `#/projects`, `#/contact`… abrem o painel, `#/lista` abre a página única e `#/pdi` o plano de
  estudos. Links antigos como `#experience` continuam funcionando.
- **Terreno.** Relevo e cores são calculados uma vez na placa de vídeo e guardados em texturas; depois disso cada quadro
  só ilumina. Se o aparelho não acompanha, a resolução baixa sozinha.
- **Carregamento.** O Three.js vem num pedaço separado (~140 KB gzip), só quando o planeta aparece.
- **Acessível.** Os lugares são botões de verdade (Tab, Enter, Esc). O painel prende o foco e devolve ao fechar.
- **Plano B.** Sem WebGL 2, com `prefers-reduced-motion` ou em aparelho fraco, o site abre na página única. Se o 3D
  falhar ao carregar, idem.

## Versão anterior

A pasta `old_world/` guarda o site antigo completo (planeta com castelo, ginásio e café). Ela não entra no deploy.

```bash
npm run old:dev      # abre a versão antiga
npm run old:build    # gera old_world/dist
```

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview
```

## Editar o conteúdo

Tudo fica em `src/data/content.ts` (perfil, contatos, experiência, projetos, formação, certificações,
curiosidades), com textos em `pt` e `en`. Telefone e CV estão comentados de propósito: descomente para
publicar.

| Arquivo | O que tem |
|---|---|
| `src/i18n.ts` | Textos fixos da interface, legendas do relevo e a abertura |
| `src/main.ts` | Rotas, abertura, painel e troca entre planeta e página única |
| `src/planet/planet.ts` | Cena 3D: câmera, arrasto, voo até os lugares e rótulos |
| `src/planet/shaders.ts` | Relevo, cores, luz, nuvens e atmosfera |
| `src/ui/sections.ts` | Montagem das seções (usada no painel e na página única) |
| `src/pdi/` | Aba PDI |
| `scripts/pdi-export.mjs` | Gera o `public/pdi.json` com o que pode ser público |
| `src/style.css` | Estilo; as cores ficam em variáveis CSS no topo |

## Deploy (Vercel)

Importe o repositório na Vercel. O `vercel.json` já define o framework Vite, `npm run build` e a saída `dist`.
