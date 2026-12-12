// Dados pessoais e links. O que estiver vazio não aparece no site (nada de placeholder no ar).
import type { ImageMetadata } from 'astro';

export const site = {
  nome: 'Lucas Vieira',
  titulo: 'Lucas Vieira · Product Designer Sênior',
  descricao: 'Product Designer Sênior. Design systems e produtos B2B, do sistema ao handoff.',
  locale: 'pt_BR',
};

export const links = {
  email: 'lucasjfvieira@gmail.com',
  /** PENDENTE: URL do perfil no LinkedIn. */
  linkedin: '',
  /** PENDENTE: PDF em public/ (ex.: /curriculo-lucas-vieira.pdf). */
  curriculo: '',
};

export const sobre: { foraDoTrabalho: string; fotos: { src: ImageMetadata; alt: string }[] } = {
  /** PENDENTE: uma linha sobre o que o Lucas gosta de fazer fora do trabalho. */
  foraDoTrabalho: '',
  /** PENDENTE: duas fotos pessoais (importe de src/assets e adicione aqui). */
  fotos: [],
};
