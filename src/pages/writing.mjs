import { messages } from '../i18n.mjs';
import { postList } from '../components/post-list.mjs';

export function writingPage({ lang, posts }) {
  const t = messages[lang];
  return `<section class="page-intro split"><h1>${t.writing}</h1><p>${t.writingIntro}</p></section><section class="writing-index" aria-label="${t.writing}">${postList(posts, lang)}</section>`;
}
