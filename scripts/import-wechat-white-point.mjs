// Converts this article's Markdown copies to the site's existing HTML post format.
// Handles only the headings, paragraphs, links, images, bold text, and math used here.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { escape } from '../src/lib/html.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const slug = 'multi-camera-white-point-alignment';
const source = JSON.parse(await fs.readFile(path.join(root, 'content/imports/wechat-white-point-alignment/source.json'), 'utf8'));
const inline = text => escape(text)
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

for (const lang of ['zh', 'en']) {
  const directory = path.join(root, 'content', lang, 'posts');
  const markdown = await fs.readFile(path.join(directory, `${slug}.md`), 'utf8');
  const blocks = markdown.trim().split(/\r?\n\s*\r?\n/);
  const title = blocks[0].replace(/^# /, '');
  // Title, author, and date are rendered by the shared article header.
  const html = blocks.slice(2).map(block => {
    if (block.startsWith('$$\n') && block.endsWith('\n$$')) return `<p>${escape(block)}</p>`;
    if (block.startsWith('## ')) return `<h2>${inline(block.slice(3))}</h2>`;
    const image = block.match(/^!\[([^\]]*)\]\((\/images\/[^\s)]+)\)$/);
    if (image) return `<p><img src="${escape(image[2])}" alt="${escape(image[1])}" loading="lazy"></p>`;
    return `<p>${inline(block)}</p>`;
  }).join('\n') + '\n';
  validateArticleHtml(html);
  await fs.writeFile(path.join(directory, `${slug}.html`), html);
  await fs.writeFile(path.join(directory, `${slug}.json`), JSON.stringify({
    slug, translationKey: slug, title, originalTitle: source.title,
    summary: lang === 'zh' ? '从主摄切换到长焦时，如何通过跨相机白点映射改善颜色一致性。' : 'Improving color consistency between main and telephoto cameras by mapping their white points.',
    date: source.date, author: source.author,
    topic: lang === 'zh' ? '色彩科学 · 白平衡 · 白点对齐' : 'Color science · White balance · White point alignment',
    sourceUrl: source.url, originalLanguage: 'zh', isExample: false,
    bodyFile: `${slug}.html`, markdownSource: `${slug}.md`,
    hasMath: true, hasDiagrams: false, hideSummary: true, sections: []
  }, null, 2) + '\n');
}
console.log('Prepared the bilingual white-point article from Markdown with unchanged row-vector math.');
