import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { build, dist, loadContent } from '../scripts/build.mjs';
import { escape, safeUrl } from '../src/lib/html.mjs';
import { postPage } from '../src/pages/post.mjs';

test('content stays text and unsafe link protocols are rejected', () => {
  assert.equal(escape('<script>"&'), '&lt;script&gt;&quot;&amp;');
  assert.throws(() => safeUrl('javascript:alert(1)'));
  assert.equal(safeUrl('https://example.com/'), 'https://example.com/');
  assert.equal(safeUrl('mailto:hurricane9737@gmail.com'), 'mailto:hurricane9737@gmail.com');
  assert.throws(() => safeUrl('mailto:hurricane9737@gmail.com\nInjected'));
});

test('generated pages, local assets and same-article language links resolve', async () => {
  await build();
  const walk = async dir => (await Promise.all((await fs.readdir(dir, { withFileTypes: true })).map(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : path.join(dir, entry.name)))).flat();
  const files = (await walk(dist)).filter(file => file.endsWith('.html'));
  assert.ok(files.length >= 10);
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      const target = path.join(dist, url, url.endsWith('/') ? 'index.html' : '');
      await assert.doesNotReject(fs.access(target), `${file}: missing ${url}`);
    }
    if (!file.endsWith(`${path.sep}dist${path.sep}index.html`)) {
      assert.match(html, /<main id="main"/);
      assert.match(html, /Skip to content|跳到正文/);
    }
  }
  const { site, content } = await loadContent();
  const draftUrl = '/zh/writing/pizzaexpress-hdr/';
  const draft = await fs.readFile(path.join(dist, draftUrl, 'index.html'), 'utf8');
  assert.match(draft, /<article class="reading-layout">/);
  assert.match(draft, /<span class="badge">草稿<\/span>/);
  assert.match(draft, /name="robots" content="noindex, nofollow"/);
  assert.match(draft, /class="hdr-comparison"/);
  assert.match(draft, /data-stage="original"/);
  assert.match(draft, /gainmap_original_upright\.png/);
  assert.match(draft, /IMG_4383_pizzaexpress_mask\.png/);
  assert.match(draft, /class="assembly-frame assembly-front"/);
  assert.match(draft, /class="assembly-frame assembly-back assembly-mask"/);
  assert.equal((draft.match(/class="assembly-frame assembly-back /g) || []).length, 3);
  assert.ok(draft.indexOf('class="hdr-assembly"') < draft.indexOf('class="hdr-comparison"'));
  assert.match(draft, /IMG_4383_SDR\.JPG/);
  assert.match(draft, />apple HDR<\/span>/);
  assert.match(draft, />experimental HDR<\/span>/);
  assert.match(draft, /data-mode="sdr" aria-pressed="false">SDR<\/button>/);
  assert.match(draft, /data-mode="hdr" aria-pressed="true">HDR<\/button>/);
  assert.match(draft, /\/interactive\/hdr-comparison\/comparison.js/);
  const englishDraft = await fs.readFile(path.join(dist, 'en/writing/pizzaexpress-hdr/index.html'), 'utf8');
  assert.match(englishDraft, /<h1>HDR gain-map experiment \(working title\)<\/h1>/);
  assert.match(englishDraft, /<span class="badge">Draft<\/span>/);
  assert.match(englishDraft, /Click to reveal SDR, gain map \(Apple\), and binary map behind the original HDR/);
  assert.match(englishDraft, /<body>/);
  assert.match(englishDraft, /name="theme-color" content="#ffffff"/);
  assert.match(englishDraft, /class="assembly-caption">experimental HDR<\/span>/);
  assert.doesNotMatch(englishDraft, /assembly-labels/);
  const styles = await fs.readFile(path.join(dist, 'assets/styles/main.css'), 'utf8');
  assert.match(styles, /--paper: #ffffff;/);
  assert.match(englishDraft, /type="module" src="\/interactive\/hdr-comparison\/assembly\.js"/);
  assert.doesNotMatch(englishDraft, /assembly-controls|Play demo|Reveal HDR/);
  assert.match(englishDraft, /SDR mode: full photo, with dragging disabled\./);
  assert.match(englishDraft, /Drag the divider to compare, or use arrow keys when focused\./);
  assert.match(englishDraft, /href="\/zh\/writing\/pizzaexpress-hdr\/"/);
  assert.doesNotMatch(englishDraft, /class="translation-notice"/);
  for (const lang of site.languages) {
    for (const page of ['', 'writing/']) {
      const index = await fs.readFile(path.join(dist, lang, page, 'index.html'), 'utf8');
      assert.ok(!index.includes('writing/pizzaexpress-hdr/'), 'Draft should not appear in public lists');
    }
  }
  for (const [lang, titles] of Object.entries({
    zh: { '': '首页', writing: '文字与记录', publications: 'Publications', about: '关于我' },
    en: { '': 'Home', writing: 'Writing & notes', publications: 'Publications', about: 'About me' }
  })) for (const [page, title] of Object.entries(titles)) {
    const html = await fs.readFile(path.join(dist, lang, page, 'index.html'), 'utf8');
    assert.ok(html.includes(`<title>${escape(title)}</title>`), `Incorrect tab title: ${lang}/${page}`);
  }
  for (const lang of site.languages) for (const post of content[lang].posts) {
    const html = await fs.readFile(path.join(dist, lang, 'writing', post.slug, 'index.html'), 'utf8');
    assert.ok(html.includes(`<title>${escape(post.title)}</title>`), `Incorrect article tab title: ${lang}/${post.slug}`);
    const shareHref = html.match(/class="footer-icon-link linkedin-share" href="([^"]+)"/)?.[1];
    assert.ok(shareHref, `Missing LinkedIn share link: ${lang}/${post.slug}`);
    const share = new URL(shareHref);
    assert.equal(share.origin, 'https://www.linkedin.com');
    assert.equal(share.pathname, '/sharing/share-offsite/');
    assert.equal(share.searchParams.get('url'), `${site.url}/${lang}/writing/${post.slug}/`);
    for (const targetLang of site.languages) {
      const other = content[targetLang].posts.find(item => item.translationKey === post.translationKey) || post;
      assert.ok(html.includes(`href="/${targetLang}/writing/${other.slug}/"`));
    }
  }
  // Check chronological direction, same-date series ordering, and both endpoints.
  for (const lang of site.languages) {
    for (const [slug, previous, next] of [
      ['heat-transfer-1', null, 'heat-transfer-2'],
      ['heat-transfer-4', 'heat-transfer-3', 'heat-transfer-5'],
      ['heat-transfer-8', 'heat-transfer-7', 'smoke-control-auto-zoning'],
      ['hvac-data-preprocessing-framework', 'inspection-robot-fault-detection', 'multi-camera-white-point-alignment'],
      ['multi-camera-white-point-alignment', 'hvac-data-preprocessing-framework', 'rgb-spectral-reconstruction'],
      ['rgb-spectral-reconstruction', 'multi-camera-white-point-alignment', 'reading-notes-year-end-review'],
      ['reading-notes-year-end-review', 'rgb-spectral-reconstruction', 'beyond-angular-error'],
      ['beyond-angular-error', 'reading-notes-year-end-review', null]
    ]) {
      const html = await fs.readFile(path.join(dist, lang, 'writing', slug, 'index.html'), 'utf8');
      const navigation = html.match(/<nav class="post-navigation"[\s\S]*?<\/nav>/)?.[0];
      assert.ok(navigation, `Missing article navigation: ${lang}/${slug}`);
      for (const [relation, neighbor] of [['prev', previous], ['next', next]]) {
        if (neighbor) assert.ok(navigation.includes(`rel="${relation}" href="/${lang}/writing/${neighbor}/"`));
        else assert.ok(!navigation.includes(`rel="${relation}"`));
      }
      assert.match(navigation, lang === 'zh' ? /上一篇|下一篇/ : /Previous post|Next post/);
    }
  }
  for (const lang of site.languages) {
    const page = await fs.readFile(path.join(dist, lang, 'writing', 'beyond-angular-error', 'index.html'), 'utf8');
    const payload = JSON.parse(page.match(/<script type="application\/json" id="chromaticity-data">([^<]+)<\/script>/)[1]);
    const pixels = await fs.stat(path.join(dist, 'interactive/white-balance', payload.photo.asset));
    assert.equal(payload.image, 'NikonD40_0006');
    assert.equal(pixels.size, payload.photo.width * payload.photo.height * 6);
    assert.match(page, /<code>NEF<\/code>[\s\S]*<section id="white-point-explorer"/);
  }
});

test('untranslated articles visibly identify their original language', () => {
  const html = postPage({ lang: 'en', post: { title: '测试', summary: '测试', sections: [] }, originalLanguage: 'zh-CN' });
  assert.match(html, /Chinese translation|Chinese original|中文原文/);
  assert.match(html, /lang="zh-CN"/);
});
