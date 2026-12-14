// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// Domínio do site: defina SITE_URL na Vercel (Settings > Environment Variables) quando o domínio existir.
// Sem ele o build sai com noindex.
// As páginas continuam estáticas; só o painel /keystatic e a API dele rodam como função na Vercel.
export default defineConfig({
  site: process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined),
  output: 'static',
  adapter: vercel(),
  integrations: [react(), keystatic(), sitemap({
    filter: (pagina) => !pagina.includes('/keystatic'),
    i18n: { defaultLocale: 'pt', locales: { pt: 'pt-BR', en: 'en' } },
  })],
  // O CSS do site é pequeno: vai dentro do HTML, e a primeira tela não espera um arquivo a mais.
  build: { inlineStylesheets: 'always' },
  // Ao passar o mouse (ou tocar) num link interno, a página de destino já começa a carregar.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  // Duas línguas: português na raiz (sem prefixo, endereços de hoje não mudam) e inglês em /en/.
  // Textos fixos em src/i18n/ui.ts; conteúdo em inglês em src/content/en (painel: itens "(EN)").
  i18n: { locales: ['pt', 'en'], defaultLocale: 'pt', routing: { prefixDefaultLocale: false } },
});
