import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractArticle, mathPattern } from './prepare-heat-transfer.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export function legacyBlocks(body) {
  const protectedRanges = [...body.matchAll(/<pre\b[^>]*>[\s\S]*?<\/pre>/g)].map(match => [match.index, match.index + match[0].length]);
  const candidates = [];
  const patterns = [/<(h[1-6]|p|th|td)\b[^>]*>[\s\S]*?<\/\1>/g, /<div class="mermaid">[\s\S]*?<\/div>/g, /<li\b[^>]*>(?:(?!<\/?(?:p|ol|ul|li|table|pre)\b)[\s\S])*?<\/li>/g, /<li\b[^>]*>(?:(?!<\/?(?:p|ol|ul|li|table|pre)\b)[\s\S])+?(?=\s*<(?:ol|ul)\b)/g];
  for (const pattern of patterns) for (const match of body.matchAll(pattern)) {
    if (protectedRanges.some(([a, b]) => match.index >= a && match.index < b)) continue;
    candidates.push({ start: match.index, source: match[0] });
  }
  const blocks = [];
  for (const block of candidates.sort((a, b) => a.start - b.start || b.source.length - a.source.length)) {
    if (blocks.some(other => block.start < other.start + other.source.length)) continue;
    const tokens = [];
    // Keep literal code identifiers and mathematical expressions out of translation.
    const pattern = new RegExp(`<code\\b[^>]*>[\\s\\S]*?<\\/code>|${mathPattern.source}`, 'g');
    const template = block.source.replace(pattern, token => { tokens.push(token); return `{{${tokens.length - 1}}}`; });
    blocks.push({ ...block, template, tokens });
  }
  return blocks;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const directory = path.join(root, 'content/imports/legacy-blog');
  const report = path.join(root, '.preview/legacy-blog');
  await fs.mkdir(report, { recursive: true });
  const catalog = JSON.parse(await fs.readFile(path.join(directory, 'catalog.json'), 'utf8'));
  for (const post of catalog) {
    const { body } = extractArticle(await fs.readFile(path.join(directory, post.sourceFile), 'utf8'));
    const blocks = legacyBlocks(body);
    const filename = path.basename(post.sourceFile);
    await fs.writeFile(path.join(report, filename.replace('.html', '.txt')), blocks.map((block, i) => `${i}: ${block.template}`).join('\n\n'));
    let remainder = body;
    for (const block of [...blocks].reverse()) remainder = remainder.slice(0, block.start) + remainder.slice(block.start + block.source.length);
    remainder = remainder.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/g, '').replace(mathPattern, '').replace(/<[^>]*>/g, '').trim();
    console.log(`${filename}: ${blocks.length} translation blocks; uncovered text: ${JSON.stringify(remainder)}`);
  }
}
