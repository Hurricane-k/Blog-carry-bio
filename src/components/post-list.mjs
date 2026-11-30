import { escape, dateLabel } from '../lib/html.mjs';
import { messages, route } from '../i18n.mjs';

export function postList(posts, lang) {
  const t = messages[lang];
  if (!posts.length) return `<p class="empty-state">${t.noPosts}</p>`;
  return `<ul class="post-list">${posts.map(post => `<li class="post-row">
    <div class="post-meta">${post.isExample ? `<span class="badge">${t.example}</span>` : post.date ? `<time datetime="${escape(post.date)}">${dateLabel(post.date, lang)}</time>` : ''}<span>${escape(post.topic || '')}</span></div>
    <div><h3><a href="${route(lang, `writing/${post.slug}`)}">${escape(post.title)}</a></h3><p>${escape(post.summary)}</p></div>
  </li>`).join('')}</ul>`;
}
