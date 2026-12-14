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
- Duas línguas: português em `/`, inglês em `/en/` (i18n nativo do Astro). Textos fixos em `src/i18n/ui.ts` (as duas línguas, sempre); conteúdo em inglês em `src/content/en/`, só texto, juntado por cima do português em `src/data/conteudo.ts` (`juntar`). Link interno sempre com `rota(lingua, caminho)`. Páginas: `src/paginas/` (modelo) e `src/pages/` + `src/pages/en/` (rotas).
- `src/components/Abertura.astro` + `Cortina.astro`: abertura na primeira página da visita (foto voa para o avatar) e cortina na troca de página. Link que não deve ter cortina: `data-sem-cortina`.
- `src/data/conteudo.ts`: leitura e ordem dos cases da home. `src/pages/cases/[slug].astro`: modelo único das páginas de case.
- `src/styles/global.css`: tipografia, botões, hover e as regras de mobile e toque.
- `src/styles/fonts.css`: fontes do site, só os recortes latin e latin-ext. Fonte ou peso novo entra aqui.
- Botão pill com ícone usa `btn btn-ic` + `ic-fim` (ícone no fim) ou `ic-ini` (no início), em `global.css`: alinhamento óptico por `--py`/`--px`/`--edge`. Não ponha `padding` inline nele; o SVG ocupa 1lh.
- Imagem de conteúdo sempre com `<Image>` do Astro, com `widths` e um `sizes` que diga a largura real na tela (a seção tem 5,5vw de margem de cada lado). `<img src={x.src}>` manda o arquivo original inteiro.
- `public/og.jpg` e `public/og-en.jpg`: imagem padrão de compartilhamento em cada língua (1200 x 630, print do topo da home). Página de case usa a própria capa. Mudou o título do topo, refaça o print.

## Publicação

Vercel, importando este repositório (framework Astro, sem configuração extra). Quando houver domínio, defina `SITE_URL` em Settings > Environment Variables; sem ele o site sai com `noindex`. Com `SITE_URL`, o build também anuncia o `sitemap-index.xml` no `robots.txt` e monta os endereços de canonical e de compartilhamento.

## Deploys (limite de 100 por dia no plano gratuito)

- `vercel.json` desliga o deploy automático nas branches `claude/**`: PR não gera prévia. Confira local (build + prints) antes de abrir o PR.
- Para o Lucas testar no celular antes do merge, suba o commit também para a branch `preview` (`git push origin HEAD:preview --force-with-lease`): um deploy só, sempre no mesmo endereço.
- Junte os ajustes: um commit por pedido, não um push por ajuste. O `main` vai ao ar a cada merge, e cada Save no painel também é um deploy.

## Regras

- Hover não existe no toque: tudo que depende de hover tem equivalente em `@media (hover: none)`.
- Nada de placeholder no ar, número inventado ou tela de produto não lançada.
- Sem travessão no texto.
