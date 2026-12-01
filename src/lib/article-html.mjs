// Imported articles use a deliberately small, non-executable HTML vocabulary.
// Ordinary JSON articles continue to be escaped as plain text.
export function validateArticleHtml(html) {
  const tags = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'blockquote', 'ol', 'ul', 'li', 'strong', 'em', 'sup', 'sub', 'del', 'div', 'span', 'a', 'br', 'u', 'font', 'img', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);
  if (typeof html !== 'string' || !html.trim()) throw new Error('Empty imported article');
  for (const token of html.matchAll(/<[^>]*>/g)) {
    const match = token[0].match(/^<(\/?)([a-z][a-z0-9]*)([\s\S]*?)>$/);
    if (!match || !tags.has(match[2])) throw new Error(`Unsupported imported HTML: ${token[0]}`);
    const [, closing, tag, rest] = match;
    if (closing && rest.trim()) throw new Error('Invalid closing tag');
    const attributes = [...rest.matchAll(/\s+([a-z][a-z0-9-]*)=(?:"([^"]*)"|'([^']*)')/g)];
    const remaining = rest.replace(/\s+([a-z][a-z0-9-]*)=(?:"([^"]*)"|'([^']*)')/g, '').trim();
    if (remaining && remaining !== '/') throw new Error(`Invalid imported attributes: ${rest}`);
    for (const [, name, doubleQuoted, singleQuoted] of attributes) {
      const value = doubleQuoted ?? singleQuoted;
      const valid = (name === 'id' && /^[\p{L}\p{N}_-]+$/u.test(value))
        || (name === 'start' && tag === 'ol' && /^\d+$/.test(value))
        || (name === 'class' && tag === 'div' && value === 'mermaid')
        || (name === 'href' && tag === 'a' && (value === '' || /^#[\p{L}\p{N}_-]+$/u.test(value) || /^https?:\/\/[^\s"'<>]+$/i.test(value)))
        || (name === 'align' && tag === 'div' && value === 'center')
        || (name === 'color' && tag === 'font' && /^(red|blue|orange)$/.test(value))
        || (name === 'tabindex' && tag === 'pre' && value === '0')
        || (name === 'src' && tag === 'img' && /^\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|gif|webp)$/i.test(value))
        || (name === 'width' && tag === 'img' && /^\d{1,4}$/.test(value))
        || (name === 'alt' && tag === 'img' && !/[<>]/.test(value))
        || (name === 'loading' && tag === 'img' && value === 'lazy');
      if (!valid) throw new Error(`Unsupported imported attribute: ${name}=${value}`);
    }
  }
  return html;
}
