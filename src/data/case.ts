// Ajudas da página de case: âncoras das seções e índice lateral do formato Narrativa.
type Secao = { discriminant: string; value: Record<string, unknown> };

const limpar = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Rótulo de uma seção, quando ela tem (texto, feature e decisões). */
export const rotuloDe = (s: Secao) => (typeof s.value.rotulo === 'string' ? s.value.rotulo : '');

/** Âncora única por seção: o rótulo em minúsculas, ou s-<posição>. */
export function ancoras(secoes: Secao[]) {
  const usadas = new Map<string, number>();
  return secoes.map((s, i) => {
    const base = limpar(rotuloDe(s)) || `s-${i + 1}`;
    const n = usadas.get(base) ?? 0;
    usadas.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  });
}

/** Itens do índice lateral: só seções com rótulo. */
export function indice(secoes: Secao[]) {
  const ids = ancoras(secoes);
  return secoes.map((s, i) => ({ id: ids[i], rotulo: rotuloDe(s) })).filter((x) => x.rotulo);
}
