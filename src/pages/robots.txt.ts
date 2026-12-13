// robots.txt gerado no build. O painel e a API dele ficam fora dos buscadores.
// O mapa do site só é anunciado quando o site tem domínio (SITE_URL); sem ele as páginas saem com noindex (Base.astro).
import type { APIRoute } from 'astro';

const indexavel = Boolean(import.meta.env.SITE_URL || process.env.SITE_URL);

export const GET: APIRoute = ({ site }) => {
  const linhas = ['User-agent: *', 'Allow: /', 'Disallow: /keystatic', 'Disallow: /api/'];
  if (indexavel && site) linhas.push('', `Sitemap: ${new URL('sitemap-index.xml', site)}`);
  return new Response(`${linhas.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
