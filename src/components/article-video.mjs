import { escape } from '../lib/html.mjs';

export function insertArticleVideo(html, video, lang) {
  if (!video) return html;
  if (!/^[a-zA-Z0-9_-]{11}$/.test(video.youtubeId) || !Number.isSafeInteger(video.start) || video.start < 0) throw new Error('Invalid article video.');
  const paragraphs = [...html.matchAll(/<p>[\s\S]*?<\/p>/g)];
  const anchor = paragraphs.find(match => match[0].includes(escape(video.afterText)));
  if (!video.afterText || !anchor) throw new Error('Article video paragraph not found.');
  const position = anchor.index + anchor[0].length;
  const label = lang === 'zh' ? '在 YouTube 观看（从 19:20 开始）' : 'Watch on YouTube (starting at 19:20)';
  const embed = `<div class="article-video"><iframe src="https://www.youtube-nocookie.com/embed/${video.youtubeId}?start=${video.start}" title="${escape(video.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><p><a href="https://www.youtube.com/watch?v=${video.youtubeId}&amp;t=${video.start}s">${label}</a></p>`;
  return html.slice(0, position) + embed + html.slice(position);
}
