/* Articles en Markdown : src/content/articles/<langue>/<nom>.md */
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    lang: z.enum(['fr', 'en']),
    slug: z.string(),          // adresse : /fr/articles/<slug>/
    alt: z.string(),           // slug de la même page dans l'autre langue
    title: z.string(),
    description: z.string(),   // description pour Google (moins de 160 caractères)
    short: z.string(),         // libellé court (pied de page)
    tag: z.enum(['bases', 'sport', 'turf']),
    pic: z.string(),           // texte de l'image de la carte
    order: z.number(),         // ordre d'affichage : sport d'abord
    minutes: z.number(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional()
  })
});

export const collections = { articles };
