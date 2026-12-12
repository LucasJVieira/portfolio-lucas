// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

// Domínio do site: defina SITE_URL na Vercel (Settings > Environment Variables) quando o domínio existir.
// Sem ele o build sai com noindex.
// As páginas continuam estáticas; só o painel /keystatic e a API dele rodam como função na Vercel.
export default defineConfig({
  site: process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined),
  output: 'static',
  adapter: vercel(),
  integrations: [react(), keystatic()],
  devToolbar: { enabled: false },
});
