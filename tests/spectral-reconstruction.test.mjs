import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

test('spectral reconstruction preserves the Chinese source and shares complete figures and math across translations', async () => {
  const read = file => fs.readFile(new URL(`../${file}`, import.meta.url), 'utf8');
  const source = JSON.parse(await read('content/imports/wechat-spectral-reconstruction/source.json'));
  const zh = await read('content/zh/posts/rgb-spectral-reconstruction.html');
  const en = await read('content/en/posts/rgb-spectral-reconstruction.html');
  const paragraphs = [...zh.matchAll(/<(p|h2)>([\s\S]*?)<\/\1>/g)]
    .map(([, , body]) => body.replace(/<[^>]*>/g, '').replace(/\s+/g, ''))
    .filter(text => text && !text.startsWith('$$'));
  assert.equal(paragraphs.length, source.chineseTextCheck.nonemptyParagraphsAndHeadings);
  let hash = 2166136261;
  const text = paragraphs.join('\n');
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  assert.equal((hash >>> 0).toString(16), source.chineseTextCheck.fnv1a32);
  assert.deepEqual([...zh.matchAll(/\$\$[\s\S]*?\$\$/g)].map(m => m[0]), [...en.matchAll(/\$\$[\s\S]*?\$\$/g)].map(m => m[0]));
  for (const html of [zh, en]) {
    assert.equal([...html.matchAll(/<h2>/g)].length, 7);
    assert.equal([...html.matchAll(/\$\$[\s\S]*?\$\$/g)].length, 1);
    assert.equal([...html.matchAll(/<img /g)].length, 6);
    for (const image of source.images) assert.ok(html.includes(`/images/spectral-reconstruction/${image.file}`));
    for (const [, url] of zh.matchAll(/href="([^"]+)"/g)) assert.ok(html.includes(`href="${url}"`));
  }
});
