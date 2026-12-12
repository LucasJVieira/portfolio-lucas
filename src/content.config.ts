// Coleções lidas pelo site. Os arquivos são editados pelo painel (/keystatic, ver keystatic.config.ts).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const texto = z.string().nullish().transform((v) => v ?? '');
const duasPartes = z.object({ forte: texto, suave: texto });

const cases = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/cases' }),
  schema: ({ image }) =>
    z.object({
      cliente: z.string(),
      periodo: texto,
      titulo: z.string(),
      tag: texto,
      capa: image().optional(),
      capaAlt: texto,
      publicada: z.boolean().default(false),
      pagina: z.object({
        descricao: texto,
        titulo: duasPartes,
        ficha: z.array(z.object({ rotulo: texto, valor: texto })).default([]),
        secoes: z
          .array(
            z.discriminatedUnion('discriminant', [
              z.object({
                discriminant: z.literal('texto'),
                value: z.object({
                  rotulo: texto,
                  titulo: duasPartes,
                  texto: texto,
                  metrica: z.object({ numero: texto, legenda: texto }).default({ numero: '', legenda: '' }),
                }),
              }),
              z.object({
                discriminant: z.literal('imagem'),
                value: z.object({ imagem: image().optional(), alt: texto }),
              }),
              z.object({
                discriminant: z.literal('ia'),
                value: z.object({ titulo: texto, itens: z.array(z.object({ rotulo: texto, texto: texto })).default([]) }),
              }),
            ]),
          )
          .default([]),
      }),
    }),
});

const home = defineCollection({
  loader: glob({ pattern: 'index.json', base: './src/content/home' }),
  schema: z.object({
    hero: z.object({ rotulo: texto, titulo: duasPartes, subtitulo: texto }),
    logos: z.object({ titulo: duasPartes }),
    projetos: z.object({ titulo: duasPartes, periodo: texto, ordem: z.array(z.string().nullable()).default([]) }),
    como: z.object({
      titulo: duasPartes,
      habitos: z.array(z.object({ icone: z.enum(['grade', 'codigo', 'doc']), titulo: texto, texto: texto, ia: texto })),
    }),
    trajetoria: z.object({
      titulo: duasPartes,
      itens: z.array(z.object({ periodo: texto, empresa: texto, resumo: texto, detalhe: texto, atual: z.boolean().default(false) })),
    }),
    contato: z.object({ titulo: duasPartes, botao: texto }),
  }),
});

const sobre = defineCollection({
  loader: glob({ pattern: 'index.json', base: './src/content/sobre' }),
  schema: ({ image }) =>
    z.object({
      retrato: image(),
      titulo: duasPartes,
      texto: texto,
      foraDoTrabalho: texto,
      fotos: z.array(z.object({ imagem: image(), alt: texto })).default([]),
      base: texto,
      modelo: texto,
      idiomas: texto,
      email: texto,
      linkedin: texto,
      curriculo: texto,
    }),
});

export const collections = { cases, home, sobre };
