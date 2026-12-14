/**
 * Link que sai do site (outro domínio, PDF ou arquivo em /arquivos/) abre em nova aba.
 * Uso: <a href={x} {...novaAba(x)}>. Âncora, rota interna e mailto ficam como estão.
 */
export function novaAba(href?: string | null): { target?: '_blank'; rel?: string } {
  if (!href) return {};
  const fora = /^https?:\/\//i.test(href) || href.startsWith('//');
  const arquivo = href.startsWith('/arquivos/') || /\.pdf($|[?#])/i.test(href);
  return fora || arquivo ? { target: '_blank', rel: 'noopener' } : {};
}
