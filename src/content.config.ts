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
      formato: z.enum(['sistema', 'narrativa', 'galeria']).default('sistema'),
      fundo: z.enum(['claro', 'escuro']).default('claro'),
      capa: image().optional(),
      capaCelular: image().optional(),
      logo: image().optional(),
      capaAlt: texto,
      capaFoco: z.number().int().min(0).max(100).default(50),
      site: texto,
      publicada: z.boolean().default(false),
      protegida: z.boolean().default(false),
      pagina: z.object({
        descricao: texto,
        titulo: duasPartes,
        intro: texto,
        escopo: z.array(z.string()).default([]),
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
                value: z.object({ imagem: image().optional(), imagemTablet: image().optional(), imagemCelular: image().optional(), foco: z.number().int().min(0).max(100).default(50), alt: texto, legenda: texto }),
              }),
              z.object({
                discriminant: z.literal('galeria'),
                value: z.object({ imagens: z.array(z.object({ imagem: image().optional(), imagemTablet: image().optional(), imagemCelular: image().optional(), foco: z.number().int().min(0).max(100).default(50), alt: texto })).default([]), legenda: texto }),
              }),
              z.object({
                discriminant: z.literal('feature'),
                value: z.object({
                  rotulo: texto,
                  titulo: texto,
                  texto: texto,
                  imagem: image().optional(),
                  imagemTablet: image().optional(),
                  imagemCelular: image().optional(),
                  foco: z.number().int().min(0).max(100).default(50),
                  alt: texto,
                  etiquetas: z.array(z.string()).default([]),
                  lado: z.enum(['direita', 'esquerda']).default('direita'),
                }),
              }),
              z.object({
                discriminant: z.literal('decisoes'),
                value: z.object({ rotulo: texto, titulo: duasPartes, itens: z.array(z.object({ rotulo: texto, titulo: texto, texto: texto })).max(3).default([]) }),
              }),
              z.object({
                discriminant: z.literal('pagina'),
                value: z.object({ rotulo: texto, desktop: image().optional(), celular: image().optional(), alt: texto, legenda: texto }),
              }),
              z.object({
                discriminant: z.literal('destaque'),
                value: z.object({ rotulo: texto, numero: texto, legenda: texto }),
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
  schema: ({ image }) => z.object({
    hero: z.object({ rotulo: texto, titulo: duasPartes, subtitulo: texto }),
    logos: z.object({ titulo: duasPartes }),
    projetos: z.object({ titulo: duasPartes, periodo: texto, ordem: z.array(z.string().nullable()).default([]) }),
    porQue: z.object({ rotulo: texto, titulo: duasPartes, texto: texto }).optional(),
    depoimentos: z
      .object({
        rotulo: texto,
        itens: z
          .array(z.object({ texto: texto, nome: texto, cargo: texto, foto: image().optional(), case: z.string().nullish() }))
          .default([]),
      })
      .optional(),
    como: z.object({
      titulo: duasPartes,
      habitos: z.array(z.object({ icone: z.enum(['grade', 'codigo', 'doc']), titulo: texto, texto: texto, ia: texto })),
    }),
    trajetoria: z.object({
      titulo: duasPartes,
      itens: z.array(z.object({ periodo: texto, empresa: texto, resumo: texto, detalhe: texto, atual: z.boolean().default(false) })),
    }),
    contato: z.object({
      titulo: duasPartes,
      botao: texto,
      whatsapp: z.object({ numero: texto, botao: texto, mensagem: texto }).default({ numero: '', botao: '', mensagem: '' }),
    }),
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

// Versões em inglês (pasta src/content/en): só texto, no mesmo formato do português.
// O que não tem em inglês (imagens, ordem, links) vem do português; ver juntar() em src/data/conteudo.ts.
const soTexto = z.record(z.string(), z.any());
const casesEn = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/en/cases' }), schema: soTexto });
const homeEn = defineCollection({ loader: glob({ pattern: 'index.json', base: './src/content/en/home' }), schema: soTexto });
const sobreEn = defineCollection({ loader: glob({ pattern: 'index.json', base: './src/content/en/sobre' }), schema: soTexto });

export const collections = { cases, home, sobre, casesEn, homeEn, sobreEn };
