import { escape } from '../lib/html.mjs';
import { messages, route } from '../i18n.mjs';

export function postNavigation({ lang, post, posts = [] }) {
  const index = posts.findIndex(item => item.translationKey === post.translationKey);
  if (index < 0) return '';
  // The writing index is newest first; previous means older, next means newer.
  const previous = posts[index + 1];
  const next = posts[index - 1];
  if (!previous && !next) return '';
  const t = messages[lang];
  const link = (item, direction, label) => item
    ? `<a class="post-navigation-${direction}" rel="${direction === 'previous' ? 'prev' : 'next'}" href="${route(lang, `writing/${item.slug}`)}"><span class="post-navigation-label">${label}</span><span class="post-navigation-title">${escape(item.title)}</span></a>`
    : '';
  return `<nav class="post-navigation" aria-label="${t.articleNavigation}">${link(previous, 'previous', t.previousPost)}${link(next, 'next', t.nextPost)}</nav>`;
}
