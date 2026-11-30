import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'content/imports/heat-transfer');
export const mathPattern = /(?<!\\)(\${1,2})[\s\S]*?\1/g;

export function extractArticle(html) {
  const article = html.match(/<article>([\s\S]*?)<\/article>/)?.[1];
  const body = article?.match(/<section>([\s\S]*?)<\/section>/)?.[1];
  const title = article?.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  const date = article?.match(/<time>(.*?)<\/time>/)?.[1];
  if (!body || !title || !date) throw new Error('Missing source article structure');
  return { body, title, date: new Date(`${date} UTC`).toISOString().slice(0, 10) };
}

export function translationBlocks(body) {
  const blocks = [];
  const patterns = [/<(h[1-6]|p)\b[^>]*>([\s\S]*?)<\/\1>/g, /<div class="mermaid">([\s\S]*?)<\/div>/g, /<li>([^<>]*(?:<(?:em|strong|sup|del)\b[^>]*>[\s\S]*?<\/(?:em|strong|sup|del)>[^<>]*)*)<\/li>/g];
  for (const pattern of patterns) for (const match of body.matchAll(pattern)) {
    const source = match[0];
    const start = match.index;
    // A graph inside an original paragraph is translated as part of that paragraph.
    if (blocks.some(block => start >= block.start && start < block.start + block.source.length)) continue;
    const formulas = [...source.matchAll(mathPattern)].map(match => match[0]);
    let index = 0;
    const template = source.replace(mathPattern, () => `{{${index++}}}`);
    blocks.push({ start, source, template, formulas });
  }
  return blocks.sort((a, b) => a.start - b.start);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const reports = path.join(root, '.preview/heat-transfer');
  await fs.mkdir(reports, { recursive: true });
  for (let number = 1; number <= 8; number++) {
    const html = await fs.readFile(path.join(directory, `source/blog${number}.html`), 'utf8');
    const article = extractArticle(html);
    const blocks = translationBlocks(article.body);
    await fs.writeFile(path.join(reports, `translation-${number}.txt`), blocks.map((block, index) => `${index}: ${block.template}`).join('\n\n'));
  }
}
