import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articulos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articulos' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['Finanzas', 'IA y Productividad', 'Hogar', 'Herramientas']),
    publishedAt: z.string(),
    readingTime: z.string(),
    image: z.string().optional(),
    featured: z.boolean().default(false)
  })
});

export const collections = { articulos };
