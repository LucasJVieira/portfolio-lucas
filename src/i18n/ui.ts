// Textos fixos do site (o que não vem do painel) nas duas línguas.
// Português fica na raiz (/), inglês em /en/. Chave nova: escreva nas duas línguas, ou o `npm run check` reclama.
export const linguas = ['pt', 'en'] as const;
export type Lingua = (typeof linguas)[number];
export const padrao: Lingua = 'pt';

const pt = {
  'html.lang': 'pt-BR',
  'og.locale': 'pt_BR',
  'site.titulo': 'Lucas Vieira · Product Designer Sênior',
  'site.cargo': 'Product Designer Sênior',
  'site.descricao': 'Product Designer Sênior. Design systems e produtos B2B, do sistema ao handoff.',
  'pular': 'Pular para o conteúdo',
  'nav.principal': 'Principal',
  'nav.fixo': 'Principal, fixo',
  'nav.projetos': 'Projetos',
  'nav.como': 'Como trabalho',
  'nav.sobre': 'Sobre',
  'nav.trajetoria': 'Trajetória',
  'nav.contato': 'Falar comigo',
  'hero.verProjetos': 'Mostrar projetos',
  'hero.curriculo': 'Baixar currículo',
  'hero.sobreMim': 'Conhecer minha história',
  'projetos.cases': 'cases',
  'projetos.verCase': 'Mostrar case',
  'depo.anterior': 'Depoimento anterior',
  'depo.proximo': 'Próximo depoimento',
  'depo.n': 'Depoimento',
  'depo.verCase': 'Mostrar o case',
  'como.ia': 'Com IA',
  'sobre.rotulo': 'Sobre mim',
  'sobre.retrato': 'Retrato de Lucas Vieira',
  'sobre.foto': 'Foto pessoal de Lucas Vieira',
  'car.nome': 'carrossel',
  'car.rotulo': 'Fotos de Lucas Vieira',
  'car.anterior': 'Foto anterior',
  'car.proxima': 'Próxima foto',
  'sobre.fora': 'Fora do trabalho:',
  'sobre.cv': 'Baixar currículo em PDF',
  'sobre.linkedin': 'Acessar meu LinkedIn',
  'sobre.base': 'Base',
  'sobre.modelo': 'Modelo',
  'sobre.idiomas': 'Idiomas',
  'rodape.local': 'Nova Santa Rita, RS · Brasil',
  'case.rotulo': 'Case',
  'case.indice': 'Neste case',
  'case.site': 'Site no ar',
  'case.escopo': 'Escopo',
  'case.ia': 'IA neste projeto',
  'case.voltar': 'Voltar aos projetos',
  'case.topo': 'Voltar ao topo',
  'case.pagina.ver': 'Mostrar página inteira',
  'case.pagina.fechar': 'Recolher a página',
  'case.pagina.desktop': 'Desktop',
  'case.pagina.celular': 'Celular',
  'case.progresso': 'Progresso de leitura',
  'case.proximos': 'Próximos projetos',
  'case.mais': 'Mais trabalhos',
  'case.outros': 'Explorar outros projetos',
  'case.naHome': 'na home',
  'zoom.fechar': 'Fechar imagem',
  'lingua.rotulo': 'Idioma',
  'lingua.nome': 'Português',
  'lingua.curto': 'PT',
  'lingua.trocar': 'Mostrar em português',
  'sugestao.texto': 'Este site também está em português.',
  'sugestao.ir': 'Mostrar em português',
  'sugestao.ficar': 'Continuar em inglês',
  '404.titulo': 'Página não encontrada · Lucas Vieira',
  '404.rotulo': 'Erro 404',
  '404.forte': 'Essa página não existe.',
  '404.suave': 'Os projetos estão na home.',
  '404.botao': 'Mostrar projetos',
};

const en: Record<keyof typeof pt, string> = {
  'html.lang': 'en',
  'og.locale': 'en_US',
  'site.titulo': 'Lucas Vieira · Senior Product Designer',
  'site.cargo': 'Senior Product Designer',
  'site.descricao': 'Senior Product Designer. Design systems and B2B products, from system to handoff.',
  'pular': 'Skip to content',
  'nav.principal': 'Main',
  'nav.fixo': 'Main, sticky',
  'nav.projetos': 'Work',
  'nav.como': 'How I work',
  'nav.sobre': 'About',
  'nav.trajetoria': 'Experience',
  'nav.contato': 'Get in touch',
  'hero.verProjetos': 'Show my work',
  'hero.curriculo': 'Download résumé',
  'hero.sobreMim': 'Read my story',
  'projetos.cases': 'case studies',
  'projetos.verCase': 'Open case',
  'depo.anterior': 'Previous testimonial',
  'depo.proximo': 'Next testimonial',
  'depo.n': 'Testimonial',
  'depo.verCase': 'Read the case:',
  'como.ia': 'With AI',
  'sobre.rotulo': 'About me',
  'sobre.retrato': 'Portrait of Lucas Vieira',
  'sobre.foto': 'Personal photo of Lucas Vieira',
  'car.nome': 'carousel',
  'car.rotulo': 'Photos of Lucas Vieira',
  'car.anterior': 'Previous photo',
  'car.proxima': 'Next photo',
  'sobre.fora': 'Outside work:',
  'sobre.cv': 'Download résumé (PDF)',
  'sobre.linkedin': 'Open my LinkedIn',
  'sobre.base': 'Based in',
  'sobre.modelo': 'Work setup',
  'sobre.idiomas': 'Languages',
  'rodape.local': 'Nova Santa Rita, RS · Brazil',
  'case.rotulo': 'Case study',
  'case.indice': 'On this page',
  'case.site': 'Live site',
  'case.escopo': 'Scope',
  'case.ia': 'AI in this project',
  'case.voltar': 'Return to projects',
  'case.topo': 'Scroll to top',
  'case.pagina.ver': 'Show full page',
  'case.pagina.fechar': 'Collapse the page',
  'case.pagina.desktop': 'Desktop',
  'case.pagina.celular': 'Mobile',
  'case.progresso': 'Reading progress',
  'case.proximos': 'More work',
  'case.mais': 'More work',
  'case.outros': 'Explore other projects',
  'case.naHome': 'on the home page',
  'zoom.fechar': 'Close image',
  'lingua.rotulo': 'Language',
  'lingua.nome': 'English',
  'lingua.curto': 'EN',
  'lingua.trocar': 'Switch to English',
  'sugestao.texto': 'This site is also in English.',
  'sugestao.ir': 'Switch to English',
  'sugestao.ficar': 'Stay in Portuguese',
  '404.titulo': 'Page not found · Lucas Vieira',
  '404.rotulo': 'Error 404',
  '404.forte': "This page doesn't exist.",
  '404.suave': 'My work is on the home page.',
  '404.botao': 'Show my work',
};

export const ui = { pt, en } as const;
export type Chave = keyof typeof pt;

/** Língua da página atual (Astro.currentLocale), com português quando não houver. */
export const linguaDe = (l: string | undefined): Lingua => (l === 'en' ? 'en' : 'pt');

/** Função de tradução presa a uma língua: const t = traduz(lingua); t('nav.projetos'). */
export const traduz = (l: Lingua) => (k: Chave) => ui[l][k];

/** Caminho interno na língua certa: rota('en', '/cases/sebrae') = '/en/cases/sebrae'. Âncora pura (#x) fica como está. */
export function rota(l: Lingua, caminho: string) {
  if (caminho.startsWith('#') || /^[a-z]+:/i.test(caminho)) return caminho;
  const limpo = caminho.startsWith('/') ? caminho : `/${caminho}`;
  return l === padrao ? limpo : `/${l}${limpo === '/' ? '/' : limpo}`;
}

/** Mesmo caminho na outra língua: '/en/cases/k2l' -> '/cases/k2l' e vice-versa. */
export function semLingua(caminho: string) {
  return caminho.replace(/^\/en(?=\/|$)/, '') || '/';
}
