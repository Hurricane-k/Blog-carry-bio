import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { loadContent } from '../scripts/build.mjs';
import { postPage } from '../src/pages/post.mjs';
import { renderMarkdown } from '../src/lib/markdown.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';
import { insertArticleVideo } from '../src/components/article-video.mjs';

test('reading notes retain the exact Chinese manuscript and Markdown structure in both languages', async () => {
  const original = await fs.readFile(new URL('../content/zh/posts/reading-notes-year-end-review.md', import.meta.url));
  assert.equal(createHash('sha256').update(original).digest('hex'), '6ec1994861febdb6728690de0b87644408f0153a02fd56a044e01fd22f59da6e');
  const { content } = await loadContent();
  for (const lang of ['zh', 'en']) {
    const post = content[lang].posts.find(post => post.slug === 'reading-notes-year-end-review');
    const html = postPage({ lang, post });
    assert.match(html, /<em>Non-Linear Leap<\/em>/);
    assert.match(html, /<blockquote><ol start="1"><li>[\s\S]*?<\/li><li>/);
    assert.match(html, /Lisa Kudrow[^]*?<\/p><div class="article-video"><iframe src="https:\/\/www.youtube-nocookie.com\/embed\/uLkUoeMNeeY\?start=1160"/);
    assert.equal([...html.matchAll(/<iframe /g)].length, 1);
    assert.ok(html.includes('href="https://www.youtube.com/watch?v=uLkUoeMNeeY&amp;t=1160s"'));
    assert.ok(html.includes('href="https://whatrocks.github.io/commencement-db/"'));
  }
});

test('Markdown escapes executable HTML and only validated video metadata can generate an iframe', () => {
  assert.match(validateArticleHtml(renderMarkdown('<script>alert(1)</script>')), /&lt;script&gt;/);
  assert.throws(() => validateArticleHtml('<iframe src="https://example.com"></iframe>'));
  assert.throws(() => insertArticleVideo('<p>Lisa Kudrow</p>', { youtubeId: '" onload="x', start: 1160, afterText: 'Lisa Kudrow' }, 'en'));
});
