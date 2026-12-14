// Leitura do conteúdo editado no painel. Campo vazio não aparece no site.
// Inglês: os arquivos de src/content/en têm só os textos. juntar() põe esses textos por cima do português,
// campo a campo e item a item (na mesma ordem); imagens, links e ordem continuam vindo do português.
import { getCollection, getEntry } from 'astro:content';
import type { Lingua } from '../i18n/ui';

type Qualquer = unknown;

/** Texto em inglês por cima do português. Campo vazio no inglês mantém o português. */
export function juntar<T>(base: T, por: Qualquer): T {
  if (por === undefined || por === null || por === '') return base;
  if (typeof base === 'string') return (typeof por === 'string' ? por : base) as T;
  if (Array.isArray(base)) {
    if (!Array.isArray(por)) return base;
    return base.map((item, i) => juntar(item, por[i])) as T;
  }
  if (base && typeof base === 'object') {
    if (typeof por !== 'object' || Array.isArray(por)) return base;
    const b = base as Record<string, unknown>;
    const p = por as Record<string, unknown>;
    // Bloco do painel ({ discriminant, value }): só junta se for o mesmo tipo de bloco.
    if ('discriminant' in b && 'discriminant' in p && b.discriminant !== p.discriminant) return base;
    const saida: Record<string, unknown> = { ...b };
    for (const k of Object.keys(b)) if (k !== 'discriminant') saida[k] = juntar(b[k], p[k]);
    return saida as T;
  }
  return base;
}

export async function getHome(l: Lingua = 'pt') {
  const e = await getEntry('home', 'index');
  if (!e) throw new Error('Falta src/content/home/index.json');
  if (l === 'pt') return e.data;
  return juntar(e.data, (await getEntry('homeEn', 'index'))?.data);
}

export async function getSobre(l: Lingua = 'pt') {
  const e = await getEntry('sobre', 'index');
  if (!e) throw new Error('Falta src/content/sobre/index.json');
  if (l === 'pt') return e.data;
  return juntar(e.data, (await getEntry('sobreEn', 'index'))?.data);
}

/** Cases com página publicada. Em inglês, só os que já têm tradução no painel. */
export async function getCases(l: Lingua = 'pt') {
  const todos = await getCollection('cases');
  if (l === 'pt') return todos.map((c) => ({ id: c.id, data: c.data, card: true, pagina: true }));
  const en = new Map((await getCollection('casesEn')).map((c) => [c.id, c.data]));
  return todos.map((c) => {
    const t = en.get(c.id);
    return { id: c.id, data: t ? juntar(c.data, t) : c.data, card: !!t, pagina: !!t?.pagina?.titulo?.forte };
  });
}

/** Slugs de case com página em inglês: publicado e com a página traduzida no painel (não só o card). */
export async function slugsEn() {
  const en = new Set((await getCollection('casesEn')).filter((c) => !!c.data.pagina?.titulo?.forte).map((c) => c.id));
  return new Set((await getCollection('cases', (c) => c.data.publicada)).map((c) => c.id).filter((id) => en.has(id)));
}

/** Cases da home na ordem definida no painel. Case sem capa não aparece.
 *  Em inglês, só aparece case com tradução; e só vira link se a página também estiver traduzida. */
export async function getCasesHome(l: Lingua = 'pt') {
  const home = await getHome();
  const todos = await getCases(l);
  const porSlug = new Map(todos.map((c) => [c.id, c]));
  return home.projetos.ordem
    .map((slug) => (slug ? porSlug.get(slug) : undefined))
    .filter((c): c is NonNullable<typeof c> => !!c && !!c.data.capa && c.card)
    .map((c) => ({ slug: c.id, ...c.data, publicada: c.data.publicada && c.pagina }));
}
