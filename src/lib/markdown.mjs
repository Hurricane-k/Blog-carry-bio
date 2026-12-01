import { escape } from './html.mjs';

// The Markdown used by prose posts: paragraphs, headings, quotes, lists and emphasis.
// Raw HTML is escaped; video embeds are rendered separately by the article component.
function inline(text) {
  return text.split(/(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*|https?:\/\/[^\s<>]+)/g).map(part => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return `<a href="${escape(link[2])}">${escape(link[1])}</a>`;
    if (/^https?:\/\//.test(part)) return `<a href="${escape(part)}">${escape(part)}</a>`;
    if (part.startsWith('**') && part.endsWith('**')) return `<strong>${escape(part.slice(2, -2))}</strong>`;
    if (part.startsWith('*') && part.endsWith('*')) return `<em>${escape(part.slice(1, -1))}</em>`;
    return escape(part);
  }).join('');
}

export function renderMarkdown(markdown) {
  return markdown.trim().split(/\r?\n\s*\r?\n/).map(block => {
    const lines = block.split(/\r?\n/);
    if (lines.every(line => /^> ?/.test(line))) return `<blockquote>${renderMarkdown(lines.map(line => line.replace(/^> ?/, '')).join('\n'))}</blockquote>`;
    if (lines.every(line => /^\d+\. /.test(line))) return `<ol start="${Number(lines[0].match(/^\d+/)[0])}">${lines.map(line => `<li>${inline(line.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    const heading = block.match(/^(#{1,6}) (.+)$/);
    if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
    return `<p>${inline(block)}</p>`;
  }).join('\n') + '\n';
}
