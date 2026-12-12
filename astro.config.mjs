// @ts-check
import { defineConfig } from 'astro/config';

// Domínio do site: defina SITE_URL na Vercel (Settings > Environment Variables) quando o domínio existir.
// Sem ele o build sai com noindex.
export default defineConfig({
  site: process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined),
  devToolbar: { enabled: false },
});
