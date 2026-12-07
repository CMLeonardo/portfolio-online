# Café do Cesar — portfólio

Portfólio aconchegante com tema de café: página única, bilíngue (PT/EN), ilustrações vetoriais próprias em SVG.
Vite + TypeScript, sem framework.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview
```

## Editar o conteúdo

Tudo fica em `src/data/content.ts` (perfil, contatos, experiência, projetos, formação, certificações, curiosidades),
com textos em `pt` e `en`. Telefone e CV estão comentados de propósito — descomente para publicar.

- Textos fixos da interface: `src/i18n.ts`
- Montagem das seções: `src/ui/sections.ts`
- Ilustrações e ícones (SVG): `src/illustrations.ts`
- Estilo (cores em variáveis CSS no topo): `src/style.css`

## Deploy (Vercel)

Importe o repositório na Vercel; o `vercel.json` já define framework Vite, `npm run build` e saída `dist`.
