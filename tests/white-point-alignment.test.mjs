import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { mathPattern } from '../scripts/prepare-heat-transfer.mjs';

test('white-point math survives Markdown conversion and translation without changing matrix direction', async () => {
  const expressions = [];
  for (const lang of ['zh', 'en']) {
    const markdown = await fs.readFile(new URL(`../content/${lang}/posts/multi-camera-white-point-alignment.md`, import.meta.url), 'utf8');
    const html = await fs.readFile(new URL(`../content/${lang}/posts/multi-camera-white-point-alignment.html`, import.meta.url), 'utf8');
    const math = text => [...text.matchAll(mathPattern)].map(match => match[0]);
    const source = math(markdown);
    assert.equal(source.length, 6);
    assert.deepEqual(math(html.replaceAll('&amp;', '&')), source);
    const display = source.find(expression => expression.startsWith('$$'));
    assert.match(display, /R_\{\\mathrm\{T\}\}[\s\S]*?=[\s\S]*?R_\{\\mathrm\{M\}\}[\s\S]*?\\end\{bmatrix\}\s*\\mathbf\{M\}\./);
    expressions.push(source);
  }
  assert.deepEqual(expressions[0], expressions[1]);
});
