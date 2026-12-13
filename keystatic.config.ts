// Painel de conteúdo do portfólio (Keystatic). Abre em /keystatic.
// Em `npm run dev` salva direto nos arquivos do projeto; no ar, salva por commit no GitHub
// (cada salvamento vira um commit no main e a Vercel publica sozinha em cerca de 1 minuto).
import { config, collection, singleton, fields } from '@keystatic/core';

const REPO = 'LucasJVieira/portfolio-lucas';

// Título em dois tons: a primeira parte em preto, a segunda em cinza.
const titulo = (label: string, descricao?: string) =>
  fields.object(
    {
      forte: fields.text({ label: `${label}: parte em destaque`, validation: { isRequired: true } }),
      suave: fields.text({ label: `${label}: parte em cinza`, description: 'Opcional. Aparece em cinza logo depois.' }),
    },
    { label, description: descricao, layout: [6, 6] },
  );

const imagemCase = (label: string, descricao?: string) =>
  fields.image({
    label,
    description: descricao ?? 'WebP ou JPG em 16:9 (2400 x 1350 de preferência).',
    directory: 'src/assets/cases',
    publicPath: '../../assets/cases/',
  });

export default config({
  // PUBLIC_KEYSTATIC_STORAGE=github força o modo GitHub também no dev (útil para testar o login).
  storage:
    import.meta.env.DEV && import.meta.env.PUBLIC_KEYSTATIC_STORAGE !== 'github'
      ? { kind: 'local' }
      : { kind: 'github', repo: REPO },
  ui: {
    brand: { name: 'Portfólio · Lucas' },
    navigation: {
      'Home': ['home', 'sobre'],
      'Projetos': ['cases'],
    },
  },
  collections: {
    cases: collection({
      label: 'Cases',
      slugField: 'cliente',
      path: 'src/content/cases/*',
      format: { data: 'json' },
      columns: ['cliente', 'periodo', 'formato'],
      schema: {
        cliente: fields.slug({
          name: { label: 'Cliente', validation: { isRequired: true } },
          slug: { label: 'Endereço da página', description: 'Vira /cases/<endereço>. Evite mudar depois de publicado.' },
        }),
        periodo: fields.text({ label: 'Ano ou período', description: 'Ex.: 2025, ou 2022 a 2025. Vazio não aparece.' }),
        titulo: fields.text({ label: 'Título do card na home', validation: { isRequired: true } }),
        tag: fields.text({ label: 'Etiqueta', description: 'Ex.: Design system, Website.' }),
        formato: fields.select({
          label: 'Formato da página',
          description: 'Sistema: peças, regras e handoff (ex.: Sebrae). Narrativa: história do problema à solução, com índice ao lado (ex.: Revidia). Galeria: as telas contam a história, em fundo escuro, feature por feature (ex.: Itaicy). Flash: case curto, com um parágrafo, a ficha e a capa; aparece em Mais trabalhos.',
          options: [
            { label: 'Sistema', value: 'sistema' },
            { label: 'Narrativa', value: 'narrativa' },
            { label: 'Galeria', value: 'galeria' },
            { label: 'Flash (case curto)', value: 'flash' },
          ],
          defaultValue: 'sistema',
        }),
        capa: imagemCase('Capa', 'Sem capa o case não aparece na home. WebP 16:9, de preferência a cena gerada no Gemini.'),
        logo: fields.image({
          label: 'Logo do cliente (SVG)',
          description: 'Aparece em branco por cima da capa. SVG de uma cor, com fundo transparente. Vazio: aparece o nome do cliente.',
          directory: 'src/assets/cases',
          publicPath: '../../assets/cases/',
        }),
        capaAlt: fields.text({ label: 'Descrição da capa (acessibilidade)' }),
        site: fields.url({ label: 'Site no ar (opcional)', description: 'Endereço completo, com https://. Vira o botão "Ver o site" na página do case.' }),
        publicada: fields.checkbox({
          label: 'Página do case publicada',
          description: 'Ligado: o card vira link para a página do case. Desligado: o card aparece sem link.',
          defaultValue: false,
        }),
        pagina: fields.object(
          {
            descricao: fields.text({ label: 'Descrição para Google e redes', multiline: true }),
            titulo: titulo('Título da página'),
            intro: fields.text({ label: 'Introdução', description: 'Duas ou três frases logo abaixo do título.', multiline: true }),
            escopo: fields.array(fields.text({ label: 'Etiqueta' }), {
              label: 'Escopo',
              description: 'Etiquetas na ficha. Ex.: Discovery, UX/UI, Design system, IA.',
              itemLabel: (p) => p.value,
            }),
            ficha: fields.array(
              fields.object({
                rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Ano, Cliente, Indústria, Papel.' }),
                valor: fields.text({ label: 'Valor' }),
              }),
              { label: 'Ficha técnica', itemLabel: (p) => `${p.fields.rotulo.value}: ${p.fields.valor.value}` },
            ),
            secoes: fields.blocks(
              {
                texto: {
                  label: 'Texto',
                  itemLabel: (p) => `${p.fields.rotulo.value || 'Texto'}: ${p.fields.titulo.fields.forte.value}`,
                  schema: fields.object({
                    rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Desafio, Abordagem, Resultado.' }),
                    titulo: titulo('Frase'),
                    texto: fields.text({ label: 'Texto', multiline: true }),
                    metrica: fields.object(
                      {
                        numero: fields.text({ label: 'Número', description: 'Só número real e verificável.' }),
                        legenda: fields.text({ label: 'Legenda do número' }),
                      },
                      { label: 'Métrica (opcional)' },
                    ),
                  }),
                },
                imagem: {
                  label: 'Imagem',
                  itemLabel: (p) => `Imagem: ${p.fields.alt.value}`,
                  schema: fields.object({
                    imagem: imagemCase('Imagem'),
                    alt: fields.text({ label: 'Descrição da imagem (acessibilidade)' }),
                    legenda: fields.text({ label: 'Legenda', description: 'Opcional. Uma linha embaixo da imagem.' }),
                  }),
                },
                galeria: {
                  label: 'Galeria (várias imagens)',
                  itemLabel: (p) => `Galeria: ${p.fields.imagens.elements.length} imagens`,
                  schema: fields.object({
                    imagens: fields.array(
                      fields.object({
                        imagem: imagemCase('Imagem'),
                        alt: fields.text({ label: 'Descrição da imagem (acessibilidade)' }),
                      }),
                      { label: 'Imagens', description: 'Duas por linha; uma sozinha ocupa a largura toda.', itemLabel: (p) => p.fields.alt.value || 'Imagem' },
                    ),
                    legenda: fields.text({ label: 'Legenda', description: 'Opcional.' }),
                  }),
                },
                feature: {
                  label: 'Feature (texto ao lado de imagem)',
                  itemLabel: (p) => `Feature: ${p.fields.titulo.value}`,
                  schema: fields.object({
                    rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Feature, Responsivo. Também entra no índice da Narrativa.' }),
                    titulo: fields.text({ label: 'Título' }),
                    texto: fields.text({ label: 'Texto', multiline: true }),
                    imagem: imagemCase('Imagem'),
                    alt: fields.text({ label: 'Descrição da imagem (acessibilidade)' }),
                    etiquetas: fields.array(fields.text({ label: 'Etiqueta' }), { label: 'Etiquetas (opcional)', description: 'Ex.: 1920, 1440, 744, 390.', itemLabel: (p) => p.value }),
                    lado: fields.select({
                      label: 'Imagem do lado',
                      options: [
                        { label: 'Direito', value: 'direita' },
                        { label: 'Esquerdo', value: 'esquerda' },
                      ],
                      defaultValue: 'direita',
                    }),
                  }),
                },
                decisoes: {
                  label: 'Decisões (cards lado a lado)',
                  itemLabel: (p) => `${p.fields.rotulo.value || 'Decisões'}: ${p.fields.titulo.fields.forte.value}`,
                  schema: fields.object({
                    rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Decisões.' }),
                    titulo: titulo('Frase'),
                    itens: fields.array(
                      fields.object({
                        rotulo: fields.text({ label: 'Rótulo do card', description: 'Opcional. Ex.: Linha de base, Decisão 1.' }),
                        titulo: fields.text({ label: 'O que foi decidido', description: 'Uma linha.' }),
                        texto: fields.text({ label: 'Por quê', description: 'Até duas frases.', multiline: true }),
                      }),
                      { label: 'Decisões', description: 'De 1 a 3 cards. Vazio não aparece.', itemLabel: (p) => p.fields.titulo.value, validation: { length: { max: 3 } } },
                    ),
                  }),
                },
                destaque: {
                  label: 'Número em destaque (card escuro)',
                  itemLabel: (p) => `${p.fields.rotulo.value || 'Número'}: ${p.fields.numero.value}`,
                  schema: fields.object({
                    rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Resultado, Linha de base.' }),
                    numero: fields.text({ label: 'Número', description: 'Só número real e verificável.', validation: { isRequired: true } }),
                    legenda: fields.text({ label: 'Legenda', multiline: true }),
                  }),
                },
                ia: {
                  label: 'IA neste projeto (bloco azul)',
                  itemLabel: () => 'IA neste projeto',
                  schema: fields.object({
                    titulo: fields.text({ label: 'Frase' }),
                    itens: fields.array(
                      fields.object({
                        rotulo: fields.text({ label: 'Rótulo' }),
                        texto: fields.text({ label: 'Texto', multiline: true }),
                      }),
                      { label: 'Itens', itemLabel: (p) => p.fields.rotulo.value },
                    ),
                  }),
                },
              },
              { label: 'Seções da página', description: 'Arraste para mudar a ordem.' },
            ),
          },
          { label: 'Página do case' },
        ),
      },
    }),
  },
  singletons: {
    home: singleton({
      label: 'Home',
      path: 'src/content/home/',
      format: { data: 'json' },
      schema: {
        hero: fields.object(
          {
            rotulo: fields.text({ label: 'Etiqueta', description: 'Ex.: Brasil · remoto' }),
            titulo: titulo('Título'),
            subtitulo: fields.text({ label: 'Subtítulo', multiline: true }),
          },
          { label: 'Topo' },
        ),
        logos: fields.object({ titulo: titulo('Título') }, { label: 'Marcas' }),
        projetos: fields.object(
          {
            titulo: titulo('Título'),
            periodo: fields.text({ label: 'Período mostrado ao lado', description: 'Ex.: 2022 a 2026' }),
            ordem: fields.array(
              fields.relationship({ label: 'Case', collection: 'cases', validation: { isRequired: true } }),
              {
                label: 'Cases na home, na ordem',
                description: 'Arraste para reordenar. Case fora desta lista não aparece na home.',
                itemLabel: (p) => p.value ?? 'Escolha um case',
              },
            ),
          },
          { label: 'Projetos' },
        ),
        mais: fields.object(
          {
            titulo: titulo('Título'),
            texto: fields.text({ label: 'Linha de apoio', multiline: true }),
            ordem: fields.array(
              fields.relationship({ label: 'Case', collection: 'cases', validation: { isRequired: true } }),
              {
                label: 'Cases curtos, na ordem',
                description: 'Arraste para reordenar. Use para os cases de formato Flash. Lista vazia: a seção some.',
                itemLabel: (p) => p.value ?? 'Escolha um case',
              },
            ),
          },
          { label: 'Mais trabalhos' },
        ),
        porQue: fields.object(
          {
            rotulo: fields.text({ label: 'Etiqueta', description: 'Ex.: Por que me chamar' }),
            titulo: titulo('Título'),
            razoes: fields.array(
              fields.object({
                icone: fields.select({
                  label: 'Ícone',
                  options: [
                    { label: 'Olho (entender)', value: 'olho' },
                    { label: 'Grade (sistema)', value: 'grade' },
                    { label: 'Código', value: 'codigo' },
                    { label: 'IA', value: 'ia' },
                  ],
                  defaultValue: 'olho',
                }),
                titulo: fields.text({ label: 'Título' }),
                texto: fields.text({ label: 'Texto', multiline: true }),
                ia: fields.checkbox({ label: 'Card azul de IA', defaultValue: false }),
              }),
              { label: 'Razões', description: 'Quatro funcionam melhor. Vazio esconde a seção.', itemLabel: (p) => p.fields.titulo.value },
            ),
            publicos: fields.array(
              fields.object({
                rotulo: fields.text({ label: 'Etiqueta', description: 'Ex.: Para empresas' }),
                titulo: fields.text({ label: 'Frase' }),
                itens: fields.array(fields.text({ label: 'Item' }), { label: 'Itens', itemLabel: (p) => p.value }),
                botao: fields.text({ label: 'Texto do botão', description: 'Leva ao contato.' }),
              }),
              { label: 'Públicos', itemLabel: (p) => p.fields.rotulo.value },
            ),
          },
          { label: 'Por que me escolher' },
        ),
        depoimentos: fields.object(
          {
            rotulo: fields.text({ label: 'Etiqueta', description: 'Ex.: O que dizem de quem trabalhou comigo' }),
            itens: fields.array(
              fields.object({
                texto: fields.text({
                  label: 'Depoimento',
                  description: 'Até 150 caracteres, para caber na citação grande sem quebrar o layout. Use as palavras da pessoa: corte, não reescreva.',
                  multiline: true,
                  validation: { isRequired: true, length: { max: 150 } },
                }),
                nome: fields.text({ label: 'Nome', description: 'Só nome e sobrenome.', validation: { isRequired: true } }),
                cargo: fields.text({ label: 'Cargo e empresa', description: 'Ex.: Head de Produto · Bluecyber' }),
                foto: fields.image({
                  label: 'Foto',
                  description: 'Quadrada. Vazio: aparecem as iniciais.',
                  directory: 'src/assets/depoimentos',
                  publicPath: '../../assets/depoimentos/',
                }),
                case: fields.relationship({ label: 'Case relacionado (opcional)', description: 'Se a página do case estiver publicada, aparece o link.', collection: 'cases' }),
              }),
              { label: 'Depoimentos', description: 'Só depoimento real, com autorização. Vazio esconde a seção.', itemLabel: (p) => p.fields.nome.value },
            ),
          },
          { label: 'Depoimentos' },
        ),
        como: fields.object(
          {
            titulo: titulo('Título'),
            habitos: fields.array(
              fields.object({
                icone: fields.select({
                  label: 'Ícone',
                  options: [
                    { label: 'Grade (sistema)', value: 'grade' },
                    { label: 'Código', value: 'codigo' },
                    { label: 'Documento', value: 'doc' },
                  ],
                  defaultValue: 'grade',
                }),
                titulo: fields.text({ label: 'Título' }),
                texto: fields.text({ label: 'Texto', multiline: true }),
                ia: fields.text({ label: 'Com IA (bloco azul)', multiline: true }),
              }),
              { label: 'Hábitos', itemLabel: (p) => p.fields.titulo.value },
            ),
          },
          { label: 'Como trabalho' },
        ),
        trajetoria: fields.object(
          {
            titulo: titulo('Título'),
            itens: fields.array(
              fields.object({
                periodo: fields.text({ label: 'Período' }),
                empresa: fields.text({ label: 'Empresa' }),
                resumo: fields.text({ label: 'Resumo (uma linha)' }),
                detalhe: fields.text({ label: 'Detalhe (abre no hover)', multiline: true }),
                atual: fields.checkbox({ label: 'Emprego atual (ponto azul)', defaultValue: false }),
              }),
              { label: 'Paradas', itemLabel: (p) => `${p.fields.periodo.value} · ${p.fields.empresa.value}` },
            ),
          },
          { label: 'Trajetória' },
        ),
        contato: fields.object(
          {
            titulo: titulo('Título'),
            botao: fields.text({ label: 'Texto do botão' }),
          },
          { label: 'Contato' },
        ),
      },
    }),
    sobre: singleton({
      label: 'Sobre mim e links',
      path: 'src/content/sobre/',
      format: { data: 'json' },
      schema: {
        retrato: fields.image({
          label: 'Retrato',
          description: 'Também aparece no menu. Quadrado ou 4:5.',
          directory: 'src/assets/sobre',
          publicPath: '../../assets/sobre/',
          validation: { isRequired: true },
        }),
        titulo: titulo('Título'),
        texto: fields.text({ label: 'Texto', multiline: true }),
        foraDoTrabalho: fields.text({ label: 'Fora do trabalho', description: 'Uma linha. Vazio não aparece.' }),
        fotos: fields.array(
          fields.object({
            imagem: fields.image({
              label: 'Foto',
              directory: 'src/assets/sobre',
              publicPath: '../../assets/sobre/',
              validation: { isRequired: true },
            }),
            alt: fields.text({ label: 'Descrição da foto (acessibilidade)' }),
          }),
          { label: 'Fotos pessoais', description: 'Quadradas. Aparecem ao lado do bloco de base e idiomas.', itemLabel: (p) => p.fields.alt.value || 'Foto' },
        ),
        base: fields.text({ label: 'Base' }),
        modelo: fields.text({ label: 'Modelo de trabalho' }),
        idiomas: fields.text({ label: 'Idiomas' }),
        email: fields.text({ label: 'E-mail' }),
        linkedin: fields.url({ label: 'LinkedIn', description: 'Vazio não aparece.' }),
        curriculo: fields.file({
          label: 'Currículo em PDF',
          description: 'Vazio não aparece.',
          directory: 'public/arquivos',
          publicPath: '/arquivos/',
        }),
      },
    }),
  },
});
