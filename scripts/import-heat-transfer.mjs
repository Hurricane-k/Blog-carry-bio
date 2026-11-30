// Rebuilds local handouts from archived originals and reviewed English translations.
// Does not access the network or overwrite any unrelated article.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { extractArticle, translationBlocks, mathPattern } from './prepare-heat-transfer.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'content/imports/heat-transfer');
const summaries = {
  zh: ['导热理论基础、稳态导热与参考书目。', '非稳态导热、集总参数法与多维导热。', '导热数值解法、显式与隐式格式。', '对流传热理论、边界层与相似原理。', '单相流体对流、凝结与沸腾传热。', '辐射的基本概念与基本定律。', '辐射传热计算、遮热板与气体辐射。', '肋壁传热、换热器与效能–传热单元数法。'],
  en: ['Conduction fundamentals, steady-state conduction, and references.', 'Transient conduction, the lumped-capacitance method, and multidimensional conduction.', 'Numerical conduction methods, explicit schemes, and implicit schemes.', 'Convection theory, boundary layers, and similarity principles.', 'Single-phase convection, condensation, and boiling heat transfer.', 'Fundamental concepts and laws of thermal radiation.', 'Radiative calculations, radiation shields, and gas radiation.', 'Finned walls, heat exchangers, and the effectiveness–NTU method.']
};
const manifest = [];
for (let number = 1; number <= 8; number++) {
  const sourceFile = `source/blog${number}.html`;
  const source = await fs.readFile(path.join(directory, sourceFile), 'utf8');
  const article = extractArticle(source);
  const blocks = translationBlocks(article.body);
  const translations = JSON.parse(await fs.readFile(path.join(directory, `en-${number}.json`), 'utf8'));
  if (blocks.length !== translations.length) throw new Error(`Translation count mismatch: ${number}`);
  let english = article.body;
  for (let index = blocks.length - 1; index >= 0; index--) {
    const block = blocks[index];
    const translated = translations[index];
    if (typeof translated !== 'string' || !translated.trim()) throw new Error(`Missing translation: ${number}/${index}`);
    const used = [...translated.matchAll(/\{\{(\d+)\}\}/g)].map(match => Number(match[1])).sort((a, b) => a - b);
    if (JSON.stringify(used) !== JSON.stringify(block.formulas.map((_, i) => i))) throw new Error(`Formula placeholder mismatch: ${number}/${index}`);
    const inner = translated.replace(/\{\{(\d+)\}\}/g, (_, i) => block.formulas[Number(i)]);
    const opening = block.source.match(/^<[^>]+>/)[0];
    const closing = block.source.match(/<\/[^>]+>$/)[0];
    const replacement = `${opening}${inner}${closing}`;
    english = english.slice(0, block.start) + replacement + english.slice(block.start + block.source.length);
  }
  const math = body => [...body.matchAll(mathPattern)].map(match => match[0]).sort();
  if (JSON.stringify(math(article.body)) !== JSON.stringify(math(english))) throw new Error(`Formula mismatch: ${number}`);
  if (/\p{Script=Han}/u.test(english.replace(/<[^>]*>/g, '').replace(mathPattern, ''))) throw new Error(`Untranslated prose: ${number}`);
  for (const lang of ['zh', 'en']) {
    const body = validateArticleHtml(lang === 'zh' ? article.body : english);
    const slug = `heat-transfer-${number}`;
    const postDirectory = path.join(root, 'content', lang, 'posts');
    await fs.mkdir(postDirectory, { recursive: true });
    await fs.writeFile(path.join(postDirectory, `${slug}.html`), body);
    await fs.writeFile(path.join(postDirectory, `${slug}.json`), JSON.stringify({
      slug, translationKey: slug, title: lang === 'zh' ? `传热学笔记（${number}）` : article.title,
      originalTitle: article.title, summary: summaries[lang][number - 1],
      date: article.date, author: 'Carry HE', topic: lang === 'zh' ? '传热学' : 'Heat transfer',
      series: 'heat-transfer', seriesNumber: number, isExample: false,
      bodyFile: `${slug}.html`, hasMath: true, hasDiagrams: body.includes('class="mermaid"'),
      hideSummary: true, sections: []
    }, null, 2) + '\n');
  }
  manifest.push({ number, title: article.title, date: article.date, sourceUrl: `https://carrybio.netlify.app/posts/blog${number}/`, sourceFile,
    originalBodySha256: createHash('sha256').update(article.body).digest('hex'),
    formulaCount: math(article.body).length, translatedBlockCount: blocks.length,
    diagramCount: (article.body.match(/class="mermaid"/g) || []).length });
}
await fs.writeFile(path.join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Imported 8 unchanged Chinese handouts and 8 complete English translations.');
