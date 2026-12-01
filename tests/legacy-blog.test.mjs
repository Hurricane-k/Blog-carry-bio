import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extractArticle, mathPattern } from '../scripts/prepare-heat-transfer.mjs';
import { legacyBlocks } from '../scripts/prepare-legacy-blog.mjs';
import { normalizeLegacyBody } from '../scripts/import-legacy-blog.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';
import { loadContent } from '../scripts/build.mjs';

const read = file => fs.readFile(new URL(`../${file}`, import.meta.url));
const json = async file => JSON.parse((await read(file)).toString('utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('seven English manuscripts retain all original prose, dates, code, formulas, and archived images', async () => {
  const manifest = await json('content/imports/legacy-blog/manifest.json');
  const assets = await json('content/imports/legacy-blog/assets.json');
  assert.equal(manifest.length, 7);
  assert.equal(assets.length, 36);
  for (const item of manifest) {
    const original = extractArticle((await read(`content/imports/legacy-blog/${item.sourceFile}`)).toString('utf8'));
    const english = (await read(`content/en/posts/${item.slug}.html`)).toString('utf8');
    const metadata = await json(`content/en/posts/${item.slug}.json`);
    assert.equal(english, normalizeLegacyBody(original.body, item.id, assets, 'en', original.title));
    assert.equal(english.replace(/<[^>]*>/g, ''), original.body.replace(/<[^>]*>/g, ''));
    assert.equal(sha(original.body), item.originalBodySha256);
    assert.equal(metadata.title, original.title);
    assert.equal(metadata.date, original.date);
    assert.equal(sha(english), item.bodyHashes.en);
    validateArticleHtml(english);
  }
  for (const asset of assets) {
    const bytes = await read(`public${asset.localUrl}`);
    assert.equal(bytes.length, asset.bytes);
    assert.equal(sha(bytes), asset.sha256);
  }
});

test('Chinese translations retain formulas, code, images, tables, diagrams, and reference links', async () => {
  const manifest = await json('content/imports/legacy-blog/manifest.json');
  const collect = (html, pattern) => [...html.matchAll(pattern)].map(match => match[0]).sort();
  for (const item of manifest) {
    const original = extractArticle((await read(`content/imports/legacy-blog/${item.sourceFile}`)).toString('utf8'));
    const english = (await read(`content/en/posts/${item.slug}.html`)).toString('utf8');
    const chinese = (await read(`content/zh/posts/${item.slug}.html`)).toString('utf8');
    const translations = await json(`content/imports/legacy-blog/zh-${item.id}.json`);
    assert.equal(translations.length, legacyBlocks(original.body).length);
    assert.equal(sha(chinese), item.bodyHashes.zh);
    assert.deepEqual(collect(chinese, mathPattern), collect(english, mathPattern));
    assert.deepEqual(collect(chinese, /<code\b[^>]*>[\s\S]*?<\/code>/g), collect(english, /<code\b[^>]*>[\s\S]*?<\/code>/g));
    assert.deepEqual(collect(chinese, /href="[^"]*"/g), collect(english, /href="[^"]*"/g));
    assert.deepEqual(collect(chinese, /src="[^"]*"/g), collect(english, /src="[^"]*"/g));
    for (const tag of ['h1', 'h2', 'p', 'li', 'table', 'th', 'td', 'img']) {
      assert.equal(collect(chinese, new RegExp(`<${tag}\\b`, 'g')).length, collect(english, new RegExp(`<${tag}\\b`, 'g')).length, `${item.id}: missing ${tag}`);
    }
    assert.equal((chinese.match(/class="mermaid"/g) || []).length, item.diagramCount);
    assert.ok(!/\{\{\d+\}\}/.test(chinese));
    assert.ok(/\p{Script=Han}/u.test(chinese));
    validateArticleHtml(chinese);
  }
});

test('both locales list seven new posts once with the requested manuscript notes', async () => {
  const { content } = await loadContent();
  for (const lang of ['en', 'zh']) {
    assert.equal(content[lang].posts.length, 18);
    assert.equal(content[lang].posts.filter(post => post.series === 'heat-transfer').length, 8);
    const legacy = content[lang].posts.filter(post => post.series === 'legacy-english');
    assert.equal(legacy.length, 7);
    for (const post of legacy) {
      assert.equal(post.preface, lang === 'en' ? 'English manuscript is fully manmade without AI polishing' : '这个是根据纯手搓的英文原稿用ChatGPT-6.1 sol with high effort翻译后来的');
      assert.ok(content[lang === 'en' ? 'zh' : 'en'].posts.some(other => other.translationKey === post.translationKey));
    }
  }
  for (const markup of ['<img src="https://untrusted.invalid/image.png">', '<a href="javascript:alert(1)">x</a>', '<img src="/images/a.jpg" onerror="alert(1)">', '<table onclick="alert(1)"><tr><td>x</td></tr></table>']) {
    assert.throws(() => validateArticleHtml(markup));
  }
});
