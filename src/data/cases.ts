// Cases da home, na ordem em que aparecem. `pagina: true` liga o link para /cases/<slug>.
// Sem página, o card aparece sem link e sem botão (nada de "em breve").
import type { ImageMetadata } from 'astro';
import sebrae from '../assets/cases/sebrae-capa.webp';
import revidia from '../assets/cases/revidia-capa.webp';
import clinicasim from '../assets/cases/clinicasim-capa.webp';
import itaicy from '../assets/cases/itaicy-capa.webp';

export type Case = {
  slug: string;
  cliente: string;
  /** PENDENTE onde estiver vazio: ano a confirmar com o Lucas. */
  periodo: string;
  titulo: string;
  tag: string;
  capa?: ImageMetadata;
  alt: string;
  pagina: boolean;
};

export const cases: Case[] = [
  { slug: 'sebrae', cliente: 'Sebrae', periodo: '2026', titulo: 'Portal e app num só design system', tag: 'Design system', capa: sebrae, alt: 'Capa do case Sebrae: componentes do design system', pagina: true },
  { slug: 'revidia', cliente: 'Revidia', periodo: '', titulo: 'Do discovery ao design system de um painel de dados', tag: 'Discovery · Design system', capa: revidia, alt: 'Capa do case Revidia: dashboard do painel', pagina: false },
  { slug: 'clinica-sim', cliente: 'Clínica Sim', periodo: '', titulo: 'Site completo de uma rede de clínicas', tag: 'Website', capa: clinicasim, alt: 'Capa do case Clínica Sim: páginas do site', pagina: false },
  { slug: 'bluecyber', cliente: 'Bluecyber', periodo: '2022 a 2025', titulo: 'Design system de uma insurtech em 7 países', tag: 'Design system', alt: '', pagina: false },
  { slug: 'itaicy', cliente: 'Itaicy Pantanal', periodo: '2025', titulo: '12 páginas em 4 larguras de tela', tag: 'Website', capa: itaicy, alt: 'Capa do case Itaicy Pantanal: home do site', pagina: false },
];
