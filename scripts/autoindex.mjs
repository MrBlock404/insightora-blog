import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://insightora.blog';
const KEY = 'insightora-indexnow-2026-key';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;

const articulosDir = path.resolve('src/content/articulos');
const files = fs.readdirSync(articulosDir).filter((f) => f.endsWith('.md'));
const urlList = [
  `${SITE}/`,
  `${SITE}/articulos/`,
  ...files.map((f) => `${SITE}/articulos/${f.replace(/\.md$/, '')}/`),
];

async function submitIndexNow() {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: 'insightora.blog',
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });
  console.log(`IndexNow status: ${res.status} (${urlList.length} URLs submitted)`);
}

submitIndexNow().catch((err) => {
  console.error('IndexNow error:', err);
  process.exit(1);
});
