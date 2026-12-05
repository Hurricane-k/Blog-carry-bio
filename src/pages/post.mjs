import { escape, paragraphs, dateLabel } from '../lib/html.mjs';
import { messages, route } from '../i18n.mjs';
import { validateArticleHtml } from '../lib/article-html.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { postNavigation } from '../components/post-navigation.mjs';
import { insertArticleVideo } from '../components/article-video.mjs';
import { whitePointExplorer } from '../components/white-point-explorer.mjs';
import { insertLensComparison } from '../components/lens-comparison.mjs';
import { hdrComparison } from '../components/hdr-comparison.mjs';

export function postPage({ lang, post, originalLanguage, posts = [] }) {
  const t = messages[lang];
  const articleLanguage = originalLanguage ? ` lang="${originalLanguage}"` : '';
  const introduction = post.introduction ? validateArticleHtml(renderMarkdown(post.introduction)) : '';
  let importedBody = post.bodyHtml ? validateArticleHtml(post.bodyHtml) : null;
  if (post.lensComparison) importedBody = insertLensComparison(importedBody, lang);
  return `<article class="reading-layout"><header class="article-header"><a class="text-link" href="${route(lang, 'writing')}">${t.back}</a>
    <div class="article-meta">${post.draft ? `<span class="badge">${lang === 'zh' ? '草稿' : 'Draft'}</span>` : ''}${post.isExample ? `<span class="badge">${t.example}</span>` : post.date ? `<time datetime="${escape(post.date)}">${dateLabel(post.date, lang)}</time>` : ''}<span>${escape(post.topic || '')}</span>${post.author ? `<span>${escape(post.author)}</span>` : ''}</div>
    ${originalLanguage ? `<p class="translation-notice">${t.untranslated}</p>` : ''}
    <h1${articleLanguage}>${escape(post.title)}</h1>${post.hideSummary ? '' : `<p class="article-summary"${articleLanguage}>${escape(post.summary)}</p>`}${post.preface ? `<p class="article-preface"${articleLanguage}>${escape(post.preface)}</p>` : ''}</header>
    <div class="article-body${post.bodyHtml ? ' imported-handout' : ''}"${articleLanguage}>
      ${introduction}${post.hdrComparison ? hdrComparison(originalLanguage === 'zh-CN' ? 'zh' : originalLanguage || lang) : ''}${importedBody ? insertArticleVideo(importedBody, post.video, lang) : post.sections.map(section => `<section>${section.title ? `<h2>${escape(section.title)}</h2>` : ''}${paragraphs(section.paragraphs)}${section.quote ? `<blockquote>${escape(section.quote)}</blockquote>` : ''}${section.list ? `<ul>${section.list.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}${section.code ? `<pre><code>${escape(section.code)}</code></pre>` : ''}${section.image ? `<figure><img src="${escape(section.image.src)}" alt="${escape(section.image.alt)}" loading="lazy">${section.image.caption ? `<figcaption>${escape(section.image.caption)}</figcaption>` : ''}</figure>` : ''}</section>`).join('')}${post.whitePointExplorer ? whitePointExplorer(originalLanguage === 'zh-CN' ? 'zh' : originalLanguage || lang) : ''}</div>
    ${postNavigation({ lang, post, posts })}
  </article>`;
}
