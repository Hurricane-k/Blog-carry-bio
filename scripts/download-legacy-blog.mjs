// Archives the owner's remaining old blog posts; heat-transfer notes are excluded.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractArticle } from './prepare-heat-transfer.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'content/imports/legacy-blog');
await fs.mkdir(path.join(directory, 'source'), { recursive: true });
async function download(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`${response.status}: ${url}`);
      return await response.text();
    } catch (error) { if (attempt === 2) throw error; }
  }
}
const origin = 'https://carrybio.netlify.app';
const queue = ['/'];
const visited = new Set();
const posts = new Map();
while (queue.length) {
  const pathname = queue.shift();
  if (visited.has(pathname)) continue;
  visited.add(pathname);
  if (visited.size > 20) throw new Error('Unexpected pagination count');
  const html = await download(origin + pathname);
  await fs.writeFile(path.join(directory, 'source', pathname === '/' ? 'index.html' : pathname.replaceAll('/', '-') + '.html'), html);
  for (const match of html.matchAll(/href="(?:https:\/\/carrybio\.netlify\.app)?(\/page\/\d+\/)"/g)) queue.push(match[1]);
  for (const section of html.matchAll(/<section class="relative my-10[\s\S]*?<\/section>/g)) {
    const title = section[0].match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1];
    const url = section[0].match(/href="(https:\/\/carrybio\.netlify\.app\/posts\/[^"/]+\/)"/)?.[1];
    if (!url || !title || /handouts\(\d+\)\s*-\s*heat transfer/i.test(title)) continue;
    posts.set(url, { sourceUrl: url, originalTitle: title });
  }
}
const catalog = [...posts.values()];
for (let start = 0; start < catalog.length; start += 4) {
  await Promise.all(catalog.slice(start, start + 4).map(async post => {
    const sourceSlug = new URL(post.sourceUrl).pathname.split('/')[2];
    if (!/^[a-zA-Z0-9_-]+$/.test(sourceSlug)) throw new Error('Unexpected source slug');
    const html = await download(post.sourceUrl);
    const article = extractArticle(html);
    post.sourceFile = `source/${sourceSlug}.html`;
    post.date = article.date;
    post.bodyLength = article.body.length;
    await fs.writeFile(path.join(directory, post.sourceFile), html);
    console.log(`${sourceSlug}: ${post.originalTitle} (${article.body.length} characters)`);
  }));
}
await fs.writeFile(path.join(directory, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
console.log(`Archived ${catalog.length} posts from ${visited.size} index pages; skipped heat-transfer handouts.`);
