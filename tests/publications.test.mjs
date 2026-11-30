import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { apaCitation, apaAuthors, sortPublications } from '../src/lib/publications.mjs';
import { publicationsPage } from '../src/pages/publications.mjs';

const data = JSON.parse(await fs.readFile(new URL('../content/publications.json', import.meta.url), 'utf8'));

test('verified bibliography is unique and ordered by publication year', () => {
  assert.equal(data.publications.length, 12);
  assert.equal(new Set(data.publications.map(p => `${p.year}:${p.title.toLowerCase()}`)).size, data.publications.length);
  assert.ok(!/10\.\d{4,9}\//.test(JSON.stringify(data)), 'Bibliography must not retain DOI identifiers, including metadata URLs.');
  const sorted = sortPublications(data.publications);
  assert.equal(sorted[0].year, 2026);
  assert.equal(sorted.at(-1).year, 2021);
  for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i - 1].year >= sorted[i].year);
});

test('APA citations retain initials, italic venues, article identifiers, and verified page ranges', () => {
  const paper = data.publications.find(p => p.title.startsWith('Color correction for multi-camera systems'));
  assert.equal(apaAuthors(paper.authors), 'He, R., Wei, M., Qu, X., & Hu, T.');
  const citation = apaCitation(paper);
  assert.match(citation, /<em>42<\/em>\(5\), 690–698\./);
  assert.ok(!citation.includes('<a '));
  assert.match(apaCitation(data.publications[0]), /Article e70084/);
  assert.equal(apaAuthors([{given: 'Shelly L.', family: 'Miller'}]), 'Miller, S. L.');
});

test('both locales render the same English bibliography', () => {
  const zh = publicationsPage({ lang: 'zh', data });
  assert.equal(zh, publicationsPage({ lang: 'en', data }));
  assert.match(zh, /lang="en"/);
  assert.equal((zh.match(/<li>/g) || []).length, 12);
  assert.ok(!zh.includes('&amp;amp;'));
});
