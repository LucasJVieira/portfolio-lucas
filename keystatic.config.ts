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
      columns: ['cliente', 'periodo'],
      schema: {
        cliente: fields.slug({
          name: { label: 'Cliente', validation: { isRequired: true } },
          slug: { label: 'Endereço da página', description: 'Vira /cases/<endereço>. Evite mudar depois de publicado.' },
        }),
        periodo: fields.text({ label: 'Ano ou período', description: 'Ex.: 2025, ou 2022 a 2025. Vazio não aparece.' }),
        titulo: fields.text({ label: 'Título do card na home', validation: { isRequired: true } }),
        tag: fields.text({ label: 'Etiqueta', description: 'Ex.: Design system, Website.' }),
        capa: imagemCase('Capa', 'Sem capa o case não aparece na home. WebP 16:9.'),
        capaAlt: fields.text({ label: 'Descrição da capa (acessibilidade)' }),
        publicada: fields.checkbox({
          label: 'Página do case publicada',
          description: 'Ligado: o card vira link para a página do case. Desligado: o card aparece sem link.',
          defaultValue: false,
        }),
        pagina: fields.object(
          {
            descricao: fields.text({ label: 'Descrição para Google e redes', multiline: true }),
            titulo: titulo('Título da página'),
            ficha: fields.array(
              fields.object({
                rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Papel, Período, Time.' }),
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
