import { readFileSync } from 'node:fs';
import { escape } from '../lib/html.mjs';
import { copy } from '../../public/interactive/white-balance/explorer-copy.js';

const template = readFileSync(new URL('./white-point-explorer.html', import.meta.url), 'utf8');
const data = JSON.parse(readFileSync(new URL('./white-point-explorer.json', import.meta.url), 'utf8'));
const payload = JSON.stringify(data).replaceAll('<', '\\u003c');

export function whitePointExplorer(lang) {
  const labels = { ...copy[lang], photoWidth: data.photo.width, photoHeight: data.photo.height };
  const widget = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in labels)) throw new Error(`Missing white-point explorer label: ${key}`);
    return escape(labels[key]);
  });
  return `${widget}<script type="application/json" id="chromaticity-data">${payload}</script>`;
}
