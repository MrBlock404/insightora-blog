import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE = 'https://insightora.blog';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articulos');
  const staticRoutes = [
    '/',
    '/acerca/',
    '/contacto/',
    '/politica-de-privacidad/',
    '/terminos-de-uso/',
  ];

  const articleUrls = articles.map(
    (entry) =>
      `  <url>\n    <loc>${SITE}/articulos/${entry.id}/</loc>\n    <lastmod>${entry.data.publishedAt}</lastmod>\n  </url>`
  );

  const staticUrls = staticRoutes.map(
    (route) => `  <url>\n    <loc>${SITE}${route}</loc>\n  </url>`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...staticUrls,
    ...articleUrls,
  ].join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
