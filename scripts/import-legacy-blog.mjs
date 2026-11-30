import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { extractArticle, mathPattern } from './prepare-heat-transfer.mjs';
import { legacyBlocks } from './prepare-legacy-blog.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'content/imports/legacy-blog');
const readJSON = async file => JSON.parse(await fs.readFile(path.join(directory, file), 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');

export function normalizeLegacyBody(body, id, assets, lang, title) {
  let imageIndex = 0;
  return body
    .replace(/(<(?:div|font)\b[^>]*\s(?:align|color))=([a-z]+)(?=[\s>])/g, '$1="$2"')
    .replace(/<img\b[^>]*>/g, tag => {
      const src = tag.match(/src="([^"]+)"/)?.[1];
      const asset = assets.find(item => item.post === id && item.originalSrc === src);
      if (!asset) throw new Error(`Unarchived image: ${id}/${src}`);
      imageIndex++;
      const alt = `${title} — ${lang === 'zh' ? '图' : 'image'} ${imageIndex}`.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
      return tag.replace(`src="${src}"`, `src="${asset.localUrl}"`).replace(/>$/, ` alt="${alt}" loading="lazy">`);
    });
}

export async function importLegacyBlog() {
  const catalog = await readJSON('catalog.json');
  const posts = await readJSON('posts.json');
  const assets = await readJSON('assets.json');
  const manifest = [];
  for (const metadata of posts) {
    const source = catalog.find(post => path.basename(post.sourceFile, '.html') === metadata.id);
    if (!source || /^blog[1-8]$/.test(metadata.id)) throw new Error('Invalid legacy source');
    const article = extractArticle(await fs.readFile(path.join(directory, source.sourceFile), 'utf8'));
    const blocks = legacyBlocks(article.body);
    const translations = await readJSON(`zh-${metadata.id}.json`);
    if (blocks.length !== translations.length) throw new Error(`Translation count mismatch: ${metadata.id}`);
    let chinese = article.body;
    for (let index = blocks.length - 1; index >= 0; index--) {
      const block = blocks[index];
      const translated = translations[index];
      // Bibliographic records, numeric cells, and proper names may retain their source text.
      if (translated === null) continue;
      if (typeof translated !== 'string' || !translated.trim()) throw new Error(`Missing translation: ${metadata.id}/${index}`);
      const used = [...translated.matchAll(/\{\{(\d+)\}\}/g)].map(match => Number(match[1])).sort((a, b) => a - b);
      if (JSON.stringify(used) !== JSON.stringify(block.tokens.map((_, i) => i))) throw new Error(`Protected token mismatch: ${metadata.id}/${index}`);
      const inner = translated.replace(/\{\{(\d+)\}\}/g, (_, i) => block.tokens[Number(i)]);
      const opening = block.source.match(/^<[^>]+>/)[0];
      const closing = block.source.match(/<\/[^>]+>$/)?.[0] || '';
      const replacement = opening + inner + closing;
      chinese = chinese.slice(0, block.start) + replacement + chinese.slice(block.start + block.source.length);
    }
    const formulas = body => [...body.matchAll(mathPattern)].map(match => match[0]).sort();
    if (JSON.stringify(formulas(article.body)) !== JSON.stringify(formulas(chinese))) throw new Error(`Formula mismatch: ${metadata.id}`);
    const code = body => [...body.matchAll(/<code\b[^>]*>[\s\S]*?<\/code>/g)].map(match => match[0]).sort();
    if (JSON.stringify(code(article.body)) !== JSON.stringify(code(chinese))) throw new Error(`Code mismatch: ${metadata.id}`);
    const bodyHashes = {};
    for (const lang of ['en', 'zh']) {
      const title = lang === 'en' ? article.title : metadata.title;
      const body = validateArticleHtml(normalizeLegacyBody(lang === 'en' ? article.body : chinese, metadata.id, assets, lang, title));
      bodyHashes[lang] = hash(body);
      const destination = path.join(root, 'content', lang, 'posts');
      await fs.writeFile(path.join(destination, `${metadata.slug}.html`), body);
      await fs.writeFile(path.join(destination, `${metadata.slug}.json`), JSON.stringify({
        slug: metadata.slug, translationKey: metadata.slug, title, originalTitle: article.title,
        summary: metadata.summary[lang], date: article.date, author: 'Carry HE',
        topic: metadata.topic?.[lang] || (lang === 'zh' ? '研究与实践' : 'Research & practice'), series: 'legacy-english',
        originalLanguage: 'en', isExample: false, bodyFile: `${metadata.slug}.html`,
        hasMath: formulas(article.body).length > 0, hasDiagrams: body.includes('class="mermaid"'), hideSummary: true, sections: []
      }, null, 2) + '\n');
    }
    manifest.push({ ...metadata, originalTitle: article.title, date: article.date, sourceUrl: source.sourceUrl,
      sourceFile: source.sourceFile, originalBodySha256: hash(article.body), bodyHashes,
      translatedBlockCount: blocks.length, formulaCount: formulas(article.body).length,
      codeCount: code(article.body).length, imageCount: assets.filter(asset => asset.post === metadata.id).length,
      diagramCount: (article.body.match(/class="mermaid"/g) || []).length });
  }
  await fs.writeFile(path.join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log('Imported 7 original English posts and 7 Chinese translations; existing heat-transfer content was left untouched.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await importLegacyBlog();
