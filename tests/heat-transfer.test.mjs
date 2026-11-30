import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extractArticle, translationBlocks, mathPattern } from '../scripts/prepare-heat-transfer.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';
import { loadContent } from '../scripts/build.mjs';

const read = file => fs.readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const formulaList = html => [...html.matchAll(mathPattern)].map(match => match[0]).sort();

test('all eight Chinese originals retain exact body bytes, dates, and diagrams with localized titles', async () => {
  const manifest = JSON.parse(await read('content/imports/heat-transfer/manifest.json'));
  assert.equal(manifest.length, 8);
  for (const item of manifest) {
    const original = extractArticle(await read(`content/imports/heat-transfer/${item.sourceFile}`));
    const body = await read(`content/zh/posts/heat-transfer-${item.number}.html`);
    const metadata = JSON.parse(await read(`content/zh/posts/heat-transfer-${item.number}.json`));
    assert.equal(body, original.body, `Chinese body changed: ${item.number}`);
    assert.equal(metadata.title, `传热学笔记（${item.number}）`);
    assert.equal(metadata.originalTitle, original.title);
    assert.equal(metadata.date, original.date);
    assert.equal(createHash('sha256').update(body).digest('hex'), item.originalBodySha256);
    assert.equal((body.match(/class="mermaid"/g) || []).length, item.diagramCount);
  }
});

test('English translations cover every block and preserve every original formula and diagram', async () => {
  for (let number = 1; number <= 8; number++) {
    const original = await read(`content/zh/posts/heat-transfer-${number}.html`);
    const english = await read(`content/en/posts/heat-transfer-${number}.html`);
    const translations = JSON.parse(await read(`content/imports/heat-transfer/en-${number}.json`));
    assert.equal(translations.length, translationBlocks(original).length);
    assert.deepEqual(formulaList(english), formulaList(original), `Formula changed: ${number}`);
    for (const tag of ['h1', 'p', 'li', 'ol', 'ul', 'div']) {
      assert.equal((english.match(new RegExp(`<${tag}\\b`, 'g')) || []).length, (original.match(new RegExp(`<${tag}\\b`, 'g')) || []).length, `Missing ${tag} in handout ${number}`);
    }
    assert.ok(!/\{\{\d+\}\}/.test(english));
    assert.ok(!/\p{Script=Han}/u.test(english.replace(/<[^>]*>/g, '').replace(mathPattern, '')), `Untranslated prose: ${number}`);
    validateArticleHtml(english);
  }
});

test('imported article markup rejects executable content and unexpected attributes', () => {
  for (const unsafe of ['<script>alert(1)</script>', '<p onclick="alert(1)">x</p>', '<a href="javascript:alert(1)">x</a>', '<iframe src="https://example.com"></iframe>', '<div style="display:none">x</div>']) {
    assert.throws(() => validateArticleHtml(unsafe));
  }
  assert.equal(validateArticleHtml('<ol start="4"><li><strong>Text</strong> $x$</li></ol>'), '<ol start="4"><li><strong>Text</strong> $x$</li></ol>');
});

test('both writing indexes include all handouts ordered newest first with matched translations', async () => {
  const { content } = await loadContent();
  for (const lang of ['zh', 'en']) {
    const posts = content[lang].posts.filter(post => post.series === 'heat-transfer');
    assert.deepEqual(posts.map(post => post.seriesNumber), [8, 7, 6, 5, 4, 3, 2, 1]);
    for (const post of posts) {
      assert.ok(post.bodyHtml);
      const other = content[lang === 'zh' ? 'en' : 'zh'].posts.find(item => item.translationKey === post.translationKey);
      assert.ok(other);
      assert.equal(other.date, post.date);
    }
  }
  for (const file of ['mathjax/tex-svg-full.js', 'mermaid/mermaid.min.js']) {
    assert.ok((await read(`public/vendor/${file}`)).length > 100000);
  }
});
