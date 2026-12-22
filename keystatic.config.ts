// Painel de conteúdo do portfólio (Keystatic). Abre em /keystatic.
// Em `npm run dev` salva direto nos arquivos do projeto; no ar, salva por commit no GitHub
// (cada salvamento vira um commit no main e a Vercel publica sozinha em cerca de 1 minuto).
import { config, collection, singleton, fields } from '@keystatic/core';

const REPO = 'LucasJVieira/portfolio-lucas';

// Título em dois tons: a primeira parte em preto, a segunda em cinza.
const titulo = (label: string, descricao?: string, max?: { forte: number; suave: number }) =>
  fields.object(
    {
      forte: fields.text({
        label: `${label}: parte em destaque`,
        description: max ? `Até ${max.forte} caracteres.` : undefined,
        validation: { isRequired: true, length: max ? { max: max.forte } : undefined },
      }),
      suave: fields.text({
        label: `${label}: parte em cinza`,
        description: `Opcional. Aparece em cinza logo depois.${max ? ` Até ${max.suave} caracteres.` : ''}`,
        validation: max ? { length: { max: max.suave } } : undefined,
      }),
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

// Versão em inglês: os mesmos formulários, só com os campos de texto (sem imagens, ordem, links e chaves).
// O que fica de fora vem do português. Listas (seções, depoimentos, hábitos...) casam item a item, na mesma ordem.
const soPt = <T extends Record<string, unknown>>(en: boolean, campos: T) => (en ? ({} as Partial<T>) : campos);
const EN = ' (EN)';
// No celular toda imagem de case fica em 3:4. Sem versão própria, a imagem é recortada: o foco diz onde.
const FOCO = fields.integer({ label: 'Foco no celular (0 a 100)', description: 'Sem imagem própria do celular, a imagem é recortada em 3:4. 0 mostra a ponta esquerda, 50 o centro, 100 a ponta direita.', defaultValue: 50, validation: { min: 0, max: 100 } });

const cases = (en: boolean) =>
  collection({
    label: en ? `Cases${EN}` : 'Cases',
    slugField: 'cliente',
    path: en ? 'src/content/en/cases/*' : 'src/content/cases/*',
    format: { data: 'json' },
    columns: (en ? ['cliente', 'titulo'] : ['cliente', 'periodo', 'formato', 'fundo']) as never,
    schema: {
      cliente: fields.slug({
        name: { label: 'Cliente', validation: { isRequired: true } },
        slug: en
          ? { label: 'Endereço da página', description: 'Use o MESMO endereço do case em português (ex.: sebrae). É assim que os dois se encontram.' }
          : { label: 'Endereço da página', description: 'Vira /cases/<endereço>. Evite mudar depois de publicado.' },
      }),
      periodo: fields.text({ label: 'Ano ou período', description: en ? 'Ex.: 2022 to 2025.' : 'Ex.: 2025, ou 2022 a 2025. Vazio não aparece.' }),
      titulo: fields.text({ label: 'Título do card na home', validation: { isRequired: true } }),
      tag: fields.text({ label: 'Etiqueta', description: en ? 'Ex.: Design system, Website.' : 'Ex.: Design system, Website.' }),
      ...soPt(en, {
        formato: fields.select({
          label: 'Formato da página',
          description: 'Sistema: peças, regras e handoff, com índice ao lado e capa 16:9 (ex.: Sebrae). Narrativa: história do problema à solução, com índice ao lado (ex.: Revidia). Galeria: as telas contam a história, feature por feature (ex.: K2L). A cor da página fica no campo Fundo.',
          options: [
            { label: 'Sistema', value: 'sistema' },
            { label: 'Narrativa', value: 'narrativa' },
            { label: 'Galeria', value: 'galeria' },
          ],
          defaultValue: 'sistema',
        }),
        fundo: fields.select({
          label: 'Fundo da página',
          description: 'Claro ou escuro, em qualquer formato. O topo da página é igual nos dois.',
          options: [
            { label: 'Claro', value: 'claro' },
            { label: 'Escuro', value: 'escuro' },
          ],
          defaultValue: 'claro',
        }),
        capa: imagemCase('Capa', 'Sem capa o case não aparece na home. WebP 16:9, de preferência a cena gerada no Gemini.'),
        capaCelular: imagemCase('Capa no celular (opcional)', 'Versão vertical para o topo da página no celular, em 3:4 ou mais alta (1500 x 2000), sem item cortado. Vazio usa a capa recortada em 3:4.'),
        logo: fields.image({
          label: 'Logo do cliente (SVG)',
          description: 'Aparece em branco por cima da capa. SVG de uma cor, com fundo transparente. Vazio: aparece o nome do cliente.',
          directory: 'src/assets/cases',
          publicPath: '../../assets/cases/',
        }),
      }),
      capaAlt: fields.text({ label: 'Descrição da capa (acessibilidade)' }),
      ...soPt(en, {
        capaFoco: fields.integer({ label: 'Foco da capa no celular (0 a 100)', description: 'No topo da página do case, no celular, a capa é recortada em 3:4. 0 mostra a ponta esquerda, 50 o centro, 100 a ponta direita.', defaultValue: 50, validation: { min: 0, max: 100 } }),
        site: fields.url({ label: 'Site no ar (opcional)', description: 'Endereço completo, com https://. Vira o botão "Site no ar" na página do case.' }),
        publicada: fields.checkbox({
          label: 'Página do case publicada',
          description: 'Ligado: o card vira link para a página do case. Desligado: o card aparece sem link.',
          defaultValue: false,
        }),
        protegida: fields.checkbox({
          label: 'Case protegido por senha',
          description: 'Ligado: quem clicar no card vê um pedido de senha (com atalho para pedir acesso pelo WhatsApp) e a página só abre com a senha. A senha é a variável CASE_SENHA na Vercel, ver docs/painel.md.',
          defaultValue: false,
        }),
      }),
      pagina: fields.object(
        {
          descricao: fields.text({ label: 'Descrição para Google e redes', multiline: true }),
          titulo: titulo('Título da página', `${en ? 'Sem o título, a página em inglês não é publicada (só o card). ' : ''}Os limites deixam o título em 2 linhas no desktop, como na Verde Campo.`, { forte: 14, suave: 40 }),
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
                  ...soPt(en, { imagem: imagemCase('Imagem'), imagemTablet: imagemCase('Imagem no tablet (opcional)', 'Versão em 4:3 (2400 x 1800) para telas de 601 a 1100 px. Vazio usa a imagem de cima.'), imagemCelular: imagemCase('Imagem no celular (opcional)', 'Versão vertical para telas pequenas, em 3:4 (1800 x 2400) ou mais alta, com uma peça em foco e o texto grande. Vazio usa a imagem de cima recortada em 3:4.'), foco: FOCO }),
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
                      ...soPt(en, { imagem: imagemCase('Imagem'), imagemTablet: imagemCase('Imagem no tablet (opcional)', 'Versão em 4:3 (2400 x 1800) para telas de 601 a 1100 px. Vazio usa a imagem de cima.'), imagemCelular: imagemCase('Imagem no celular (opcional)', 'Versão vertical para telas pequenas, em 3:4 (1800 x 2400) ou mais alta, com uma peça em foco e o texto grande. Vazio usa a imagem de cima recortada em 3:4.'), foco: FOCO }),
                      alt: fields.text({ label: 'Descrição da imagem (acessibilidade)' }),
                    }),
                    { label: 'Imagens', description: en ? 'Uma descrição por imagem, na mesma ordem do português.' : 'Duas por linha; uma sozinha ocupa a largura toda.', itemLabel: (p) => p.fields.alt.value || 'Imagem' },
                  ),
                  legenda: fields.text({ label: 'Legenda', description: 'Opcional.' }),
                }),
              },
              feature: {
                label: 'Feature (imagem grande + texto curto)',
                itemLabel: (p) => `Feature: ${p.fields.titulo.value}`,
                schema: fields.object({
                  rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: Feature, Responsivo. Também entra no índice da Narrativa.' }),
                  titulo: fields.text({ label: 'Título', description: 'Até 60 caracteres.', validation: { length: { max: 60 } } }),
                  texto: fields.text({ label: 'Texto', description: 'Até 220 caracteres. Fica embaixo da imagem, ao lado do título.', multiline: true, validation: { length: { max: 220 } } }),
                  ...soPt(en, { imagem: imagemCase('Imagem'), imagemTablet: imagemCase('Imagem no tablet (opcional)', 'Versão em 4:3 (2400 x 1800) para telas de 601 a 1100 px. Vazio usa a imagem de cima.'), imagemCelular: imagemCase('Imagem no celular (opcional)', 'Versão vertical para telas pequenas, em 3:4 (1800 x 2400) ou mais alta, com uma peça em foco e o texto grande. Vazio usa a imagem de cima recortada em 3:4.'), foco: FOCO }),
                  alt: fields.text({ label: 'Descrição da imagem (acessibilidade)' }),
                  etiquetas: fields.array(fields.text({ label: 'Etiqueta' }), { label: 'Etiquetas (opcional)', description: 'Até 3. Ex.: 1920, 1440, 390.', itemLabel: (p) => p.value, validation: { length: { max: 3 } } }),
                  ...soPt(en, {
                    lado: fields.select({
                      label: 'Imagem do lado',
                      options: [
                        { label: 'Direito', value: 'direita' },
                        { label: 'Esquerdo', value: 'esquerda' },
                      ],
                      defaultValue: 'direita',
                    }),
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
              pagina: {
                label: 'Página inteira (site no desktop e no celular)',
                itemLabel: (p) => `Página inteira: ${p.fields.rotulo.value || p.fields.alt.value}`,
                schema: fields.object({
                  rotulo: fields.text({ label: 'Rótulo', description: 'Ex.: O site inteiro. Também entra no índice.' }),
                  ...soPt(en, {
                    desktop: imagemCase('Página no desktop', 'A página inteira, de cima a baixo, com 1440 de largura (exportar em 2x: 2880 de largura). Sem moldura.'),
                    celular: imagemCase('Página no celular', 'A mesma página com 390 de largura (exportar em 3x: 1170 de largura). Sem moldura.'),
                  }),
                  alt: fields.text({ label: 'Descrição (acessibilidade)', description: 'Ex.: Página inicial da K2L inteira, no desktop e no celular.' }),
                  legenda: fields.text({ label: 'Legenda', description: 'Opcional.' }),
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
            {
              label: 'Seções da página',
              description: en
                ? 'Mesmas seções, na MESMA ordem do case em português: o site casa uma com a outra pela posição. Imagens vêm do português.'
                : 'Arraste para mudar a ordem. Mudou a ordem? Mude também no case (EN).',
            },
          ),
        },
        { label: 'Página do case' },
      ),
    },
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
      'English': ['homeEn', 'sobreEn', 'casesEn'],
    },
  },
  collections: {
    cases: cases(false),
    casesEn: cases(true),
  },
  singletons: {
    home: home(false),
    sobre: sobre(false),
    homeEn: home(true),
    sobreEn: sobre(true),
  },
});

function home(en: boolean) {
  return singleton({
      label: en ? `Home${EN}` : 'Home',
      path: en ? 'src/content/en/home/' : 'src/content/home/',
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
            ...soPt(en, {
              ordem: fields.array(
                fields.relationship({ label: 'Case', collection: 'cases', validation: { isRequired: true } }),
                {
                  label: 'Cases na home, na ordem',
                  description: 'Arraste para reordenar. Case fora desta lista não aparece na home.',
                  itemLabel: (p) => p.value ?? 'Escolha um case',
                },
              ),
            }),
          },
          { label: 'Projetos' },
        ),
        porQue: fields.object(
          {
            rotulo: fields.text({ label: 'Etiqueta', description: 'Ex.: Por que me chamar' }),
            titulo: titulo('Título'),
            texto: fields.text({
              label: 'Texto',
              description: 'Aparece ao lado do título. Uma linha em branco separa os parágrafos. Vazio esconde a seção.',
              multiline: true,
            }),
          },
          { label: 'Por que me chamar' },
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
                ...soPt(en, {
                  foto: fields.image({
                    label: 'Foto',
                    description: 'Quadrada. Vazio: aparecem as iniciais.',
                    directory: 'src/assets/depoimentos',
                    publicPath: '../../assets/depoimentos/',
                  }),
                  case: fields.relationship({ label: 'Case relacionado (opcional)', description: 'Se a página do case estiver publicada, aparece o link.', collection: 'cases' }),
                }),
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
                ...soPt(en, {
                  icone: fields.select({
                    label: 'Ícone',
                    options: [
                      { label: 'Grade (sistema)', value: 'grade' },
                      { label: 'Código', value: 'codigo' },
                      { label: 'Documento', value: 'doc' },
                    ],
                    defaultValue: 'grade',
                  }),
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
                ...soPt(en, { atual: fields.checkbox({ label: 'Emprego atual (ponto azul)', defaultValue: false }) }),
              }),
              { label: 'Paradas', itemLabel: (p) => `${p.fields.periodo.value} · ${p.fields.empresa.value}` },
            ),
          },
          { label: 'Trajetória' },
        ),
        contato: fields.object(
          {
            titulo: titulo('Título'),
            botao: fields.text({ label: 'Texto do botão por e-mail (reserva)', description: 'Só aparece se o número do WhatsApp estiver vazio. Verbo no infinitivo + complemento. Ex.: Escrever para o Lucas' }),
            whatsapp: fields.object(
              {
                ...soPt(en, {
                  numero: fields.text({
                    label: 'Número',
                    description: 'Com DDI e DDD, só números. Ex.: 5548936189187. Vazio esconde o botão (nas duas línguas).',
                  }),
                }),
                botao: fields.text({ label: 'Texto do botão', description: 'Verbo no infinitivo + complemento. Ex.: Chamar no WhatsApp' }),
                mensagem: fields.text({
                  label: 'Mensagem que já abre escrita',
                  description: 'A pessoa pode apagar antes de enviar. Vazio abre a conversa em branco.',
                }),
              },
              { label: 'WhatsApp' },
            ),
          },
          { label: 'Contato' },
        ),
      },
    });
}

function sobre(en: boolean) {
  return singleton({
      label: en ? `Sobre mim${EN}` : 'Sobre mim e links',
      path: en ? 'src/content/en/sobre/' : 'src/content/sobre/',
      format: { data: 'json' },
      schema: {
        ...soPt(en, {
          retrato: fields.image({
            label: 'Retrato',
            description: 'Também aparece no menu e na abertura do site. Quadrado ou 4:5.',
            directory: 'src/assets/sobre',
            publicPath: '../../assets/sobre/',
            validation: { isRequired: true },
          }),
        }),
        // Limites medidos no arranjo do Sobre (dez/2026): acima deles o card de texto fica bem mais alto que o retrato
        // e a ficha quebra em três linhas na coluna estreita. Ver src/components/Sobre.astro.
        titulo: titulo('Título', undefined, { forte: 40, suave: 45 }),
        texto: fields.text({
          label: 'Texto',
          description: 'Até 450 caracteres. Linha em branco separa parágrafos (no máximo 2).',
          multiline: true,
          validation: { length: { max: 450 } },
        }),
        foraDoTrabalho: fields.text({ label: 'Fora do trabalho', description: 'Uma linha, até 80 caracteres. Vazio não aparece.', validation: { length: { max: 80 } } }),
        fotos: fields.array(
          fields.object({
            ...soPt(en, {
              imagem: fields.image({
                label: 'Foto',
                directory: 'src/assets/sobre',
                publicPath: '../../assets/sobre/',
                validation: { isRequired: true },
              }),
            }),
            alt: fields.text({ label: 'Descrição da foto (acessibilidade)', description: 'Até 125 caracteres.', validation: { length: { max: 125 } } }),
          }),
          {
            label: 'Fotos pessoais',
            description: 'Até 5. Não criam blocos novos: entram no quadro do retrato, que vira um carrossel (o retrato é sempre a primeira). Vertical (4:5), de preferência.',
            itemLabel: (p) => p.fields.alt.value || 'Foto',
            validation: { length: { max: 5 } },
          },
        ),
        base: fields.text({ label: 'Base', description: 'Até 36 caracteres.', validation: { length: { max: 36 } } }),
        modelo: fields.text({ label: 'Modelo de trabalho', description: 'Até 36 caracteres.', validation: { length: { max: 36 } } }),
        idiomas: fields.text({ label: 'Idiomas', description: 'Até 36 caracteres.', validation: { length: { max: 36 } } }),
        ...soPt(en, {
          email: fields.text({ label: 'E-mail' }),
          linkedin: fields.url({ label: 'LinkedIn', description: 'Vazio não aparece.' }),
        }),
        curriculo: fields.file({
          label: en ? 'Currículo em PDF, em inglês' : 'Currículo em PDF',
          description: en ? 'Vazio: o site em inglês usa o currículo em português.' : 'Vazio não aparece.',
          directory: en ? 'public/arquivos/en' : 'public/arquivos',
          publicPath: en ? '/arquivos/en/' : '/arquivos/',
        }),
      },
    });
}
