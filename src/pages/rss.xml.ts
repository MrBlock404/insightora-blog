import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE = 'https://insightora.blog';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const articles = (await getCollection('articulos')).sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt)
  );

  const items = articles
    .map((entry) => {
      const link = `${SITE}/articulos/${entry.id}/`;
      const pubDate = new Date(`${entry.data.publishedAt}T12:00:00Z`).toUTCString();
      return `    <item>
      <title>${escapeXml(entry.data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${escapeXml(entry.data.description)}</description>
      <category>${escapeXml(entry.data.category)}</category>
      <pubDate>${pubDate}</pubDate>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Insightora</title>
    <link>${SITE}/</link>
    <description>Guías prácticas sobre finanzas personales, IA, productividad, hogar y herramientas.</description>
    <language>es-mx</language>
${items}
  </channel>
</rss>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
