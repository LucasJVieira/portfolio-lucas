# Portfólio · Lucas Vieira (instruções para o Claude Code)

Site pessoal em Astro (saída estática), no estilo da Panduca: grafite neutro, azul sinal #0066ff, Instrument Sans (títulos), Poppins (texto) e JetBrains Mono (rótulos), como o site da Panduca.

## Rodar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
npm run check    # astro check
```

## Onde mexer

- Conteúdo vem do painel Keystatic (`/keystatic`, ver `docs/painel.md`): JSON em `src/content/`, imagens em `src/assets/cases/<case>/` e `src/assets/sobre/`. Não escreva texto de conteúdo direto nos componentes.
- `keystatic.config.ts` e `src/content.config.ts` descrevem o mesmo modelo: mudou um campo, mude os dois e rode `npm run check`.
- `src/data/conteudo.ts`: leitura e ordem dos cases da home. `src/pages/cases/[slug].astro`: modelo único das páginas de case.
- `src/styles/global.css`: tipografia, botões, hover e as regras de mobile e toque.
- `src/styles/fonts.css`: fontes do site, só os recortes latin e latin-ext. Fonte ou peso novo entra aqui.
- Botão pill com ícone usa `btn btn-ic` + `ic-fim` (ícone no fim) ou `ic-ini` (no início), em `global.css`: alinhamento óptico por `--py`/`--px`/`--edge`. Não ponha `padding` inline nele; o SVG ocupa 1lh.
- Imagem de conteúdo sempre com `<Image>` do Astro, com `widths` e um `sizes` que diga a largura real na tela (a seção tem 5,5vw de margem de cada lado). `<img src={x.src}>` manda o arquivo original inteiro.
- `public/og.jpg`: imagem padrão de compartilhamento (1200 x 630, print do topo da home). Página de case usa a própria capa. Mudou o título do topo, refaça o print.

## Publicação

Vercel, importando este repositório (framework Astro, sem configuração extra). Quando houver domínio, defina `SITE_URL` em Settings > Environment Variables; sem ele o site sai com `noindex`. Com `SITE_URL`, o build também anuncia o `sitemap-index.xml` no `robots.txt` e monta os endereços de canonical e de compartilhamento.

## Regras

- Hover não existe no toque: tudo que depende de hover tem equivalente em `@media (hover: none)`.
- Nada de placeholder no ar, número inventado ou tela de produto não lançada.
- Sem travessão no texto.
