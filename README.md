# Portfólio · Lucas Vieira

Site pessoal em Astro (saída estática), no estilo da Panduca: grafite neutro, azul sinal #0066ff, Instrument Sans (títulos), Poppins (texto) e JetBrains Mono (rótulos), como o site da Panduca.

## Rodar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
npm run check    # astro check
```

## Onde mexer

- **Conteúdo: pelo painel em `/keystatic`** (cases, ordem, textos da home, sobre, fotos, links). Como usar e como ligar o login no ar: [docs/painel.md](docs/painel.md).
- `keystatic.config.ts`: campos do painel. `src/content.config.ts`: o mesmo modelo lido pelo Astro. Mudou um, mude o outro.
- `src/content/`: o conteúdo em JSON (cases, home, sobre). `src/data/conteudo.ts` lê e ordena.
- `src/pages/cases/[slug].astro`: modelo único das páginas de case, gerado para cada case com "Página do case publicada".
- `src/assets/cases/<case>/` e `src/assets/sobre/`: imagens (o painel salva aqui).
- `src/data/site.ts`: só as metatags.
- `src/styles/global.css`: tipografia, botões, hover e as regras de mobile e toque.

## Publicação

Vercel, importando este repositório (framework Astro, adaptador `@astrojs/vercel`). As páginas são estáticas; só `/keystatic` e `/api/keystatic` rodam como função. Quando houver domínio, defina `SITE_URL` em Settings > Environment Variables; sem ele o site sai com `noindex`.

## Regras

- Hover não existe no toque: tudo que depende de hover tem equivalente em `@media (hover: none)`.
- Nada de placeholder no ar, número inventado ou tela de produto não lançada.
- Sem travessão no texto.
