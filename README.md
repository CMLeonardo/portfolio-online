# Mundo do Cesar · portfólio

Um portfólio em forma de **planeta**: o mundo do Cesar. Depois de uma abertura com texto subindo pelas estrelas,
aparece um planeta em 3D que gira sozinho e pode ser arrastado. Cada lugar do planeta é algo de que eu gosto e
abre uma seção do currículo: clique, a câmera voa até lá e um painel abre com o conteúdo.

Bilíngue (PT/EN), com modo noite, versão em página única e sem framework: Vite + TypeScript + Three.js.

![Planeta com o cartão de apresentação e os lugares clicáveis](docs/images/planeta.png)

## Como navegar

1. **Abertura.** O texto sobe pelas estrelas. O botão ao lado de "Entrar no mundo" troca o idioma da abertura
   entre português e inglês. Quem volta ao site vai direto para o planeta.
2. **Planeta.** Arraste para girar (mouse ou dedo). Sem interação, ele volta a girar sozinho depois de 4 s.
3. **Lugares.** Seis construções, uma por seção:

   | Lugar | Seção |
   |---|---|
   | Montanha com bandeira e trilha de lanternas | Experiência |
   | Castelo de RPG com cristal girando | Projetos |
   | Ginásio com insígnias | Formação |
   | Salão dos sabres de energia | Certificações |
   | Notebook com um gatinho | Curiosidades |
   | Café | Contato |

4. **Painel.** Mostra a seção, com setas para o lugar anterior e o próximo. Fecha com ✕, Esc ou o botão
   voltar do navegador.
5. **Ver tudo numa página.** O link no topo abre a versão clássica, com rolagem.

| Painel de uma seção | Abertura |
|---|---|
| ![Câmera aproximada de um lugar com o painel da seção aberto](docs/images/painel.png) | ![Texto de abertura subindo com os botões de entrar e de idioma](docs/images/abertura.png) |

| Modo noite | Celular |
|---|---|
| ![Planeta à noite com janelas acesas](docs/images/noite.png) | <img src="docs/images/celular.png" width="260" alt="Planeta no celular com o cartão de apresentação embaixo"> |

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

- **Links diretos.** Cada seção tem endereço próprio: `#/projects`, `#/contact`… e `#/lista` abre a página
  única. Links antigos como `#experience` continuam funcionando.
- **Carregamento leve.** O Three.js só é baixado depois da primeira pintura, num pedaço separado
  (~140 KB gzip). O resto do site tem ~20 KB.
- **Acessível.** Os lugares são botões de verdade (Tab, Enter, Esc). O painel prende o foco e devolve ao
  fechar.
- **Plano B.** Sem WebGL, com `prefers-reduced-motion` ou em aparelho fraco, o site abre direto na página
  única. Se o 3D falhar ao carregar, idem.
- **Visual.** Material toon com 3 tons, contornos por casco invertido, dunas por ruído, atmosfera com brilho
  fresnel, dois sóis e uma nave em órbita. A bandeira tremula, os sabres pulsam e o balão do notebook flutua.
  No modo noite, as janelas, as lanternas e a tela acendem.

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
| `src/i18n.ts` | Textos fixos da interface, nomes dos lugares e a abertura |
| `src/main.ts` | Rotas, abertura, painel e troca entre planeta e página única |
| `src/planet/planet.ts` | Cena 3D: planeta, câmera, arrasto, voo até os lugares e rótulos |
| `src/planet/buildings.ts` | As seis construções, feitas com formas simples |
| `src/ui/sections.ts` | Montagem das seções (usada no painel e na página única) |
| `src/pdi/page.ts` | Aba PDI |
| `scripts/pdi-export.mjs` | Gera o `public/pdi.json` com o que pode ser público |
| `src/illustrations.ts` | Ilustrações e ícones em SVG |
| `src/style.css` | Estilo; as cores ficam em variáveis CSS no topo |

## Deploy (Vercel)

Importe o repositório na Vercel. O `vercel.json` já define o framework Vite, `npm run build` e a saída `dist`.
