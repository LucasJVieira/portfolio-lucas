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

- `src/data/site.ts`: e-mail, LinkedIn, currículo, linha "fora do trabalho" e fotos pessoais. Campo vazio não aparece no site.
- `src/data/cases.ts`: cases da home, na ordem. `pagina: true` liga o link para `/cases/<slug>`. Case sem capa não aparece.
- `src/pages/cases/`: uma página por case (hoje só `sebrae.astro`).
- `src/assets/cases/`: capas e pranchas (WebP 16:9, exportadas do Figma).
- `src/styles/global.css`: tipografia, botões, hover e as regras de mobile e toque.

## Publicação

Vercel, importando este repositório (framework Astro, sem configuração extra). Quando houver domínio, defina `SITE_URL` em Settings > Environment Variables; sem ele o site sai com `noindex`.

## Regras

- Hover não existe no toque: tudo que depende de hover tem equivalente em `@media (hover: none)`.
- Nada de placeholder no ar, número inventado ou tela de produto não lançada.
- Sem travessão no texto.
