// Leitura do conteúdo editado no painel. Campo vazio não aparece no site.
import { getCollection, getEntry } from 'astro:content';

export async function getHome() {
  const e = await getEntry('home', 'index');
  if (!e) throw new Error('Falta src/content/home/index.json');
  return e.data;
}

export async function getSobre() {
  const e = await getEntry('sobre', 'index');
  if (!e) throw new Error('Falta src/content/sobre/index.json');
  return e.data;
}

/** Cases da home na ordem definida no painel. Case sem capa não aparece. */
export async function getCasesHome() {
  const home = await getHome();
  const todos = await getCollection('cases');
  const porSlug = new Map(todos.map((c) => [c.id, c]));
  return home.projetos.ordem
    .map((slug) => (slug ? porSlug.get(slug) : undefined))
    .filter((c): c is NonNullable<typeof c> => !!c && !!c.data.capa)
    .map((c) => ({ slug: c.id, ...c.data }));
}

/** Cases curtos de "Mais trabalhos", na ordem do painel. Case sem capa não aparece. */
export async function getCasesMais() {
  const home = await getHome();
  const todos = await getCollection('cases');
  const porSlug = new Map(todos.map((c) => [c.id, c]));
  return (home.mais?.ordem ?? [])
    .map((slug) => (slug ? porSlug.get(slug) : undefined))
    .filter((c): c is NonNullable<typeof c> => !!c && !!c.data.capa)
    .map((c) => ({ slug: c.id, ...c.data }));
}
