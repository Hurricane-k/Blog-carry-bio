import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

export async function loadPreviewFiles(directory) {
  const files = new Map();
  async function collect(folder) {
    for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) await collect(file);
      else if (entry.isFile()) files.set('/' + path.relative(directory, file).split(path.sep).join('/'), await fs.readFile(file));
    }
  }
  await collect(directory);
  for (const required of ['/index.html', '/404.html', '/assets/styles/main.css']) {
    if (!files.has(required)) throw new Error(`Incomplete preview build: ${required}`);
  }
  // Never publish a snapshot whose own pages link to missing pages or assets.
  for (const [url, bytes] of files) {
    if (!url.endsWith('.html')) continue;
    for (const [, link] of bytes.toString('utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const target = link.endsWith('/') ? `${link}index.html` : link;
      if (!files.has(target)) throw new Error(`Incomplete preview build: ${url} links to ${target}`);
    }
  }
  return files;
}

export function createPreviewServer(getFiles) {
  const validators = new WeakMap();
  return http.createServer((req, res) => {
    let url;
    let pathname;
    try {
      url = new URL(req.url, 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid URL');
      return;
    }
    // Take one reference per request. Rebuilds replace the complete snapshot.
    const files = getFiles();
    if (!pathname.endsWith('/') && files.has(`${pathname}/index.html`)) {
      res.writeHead(308, { Location: `${url.pathname}/${url.search}`, 'Cache-Control': 'no-store' });
      res.end();
      return;
    }
    const key = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    const found = files.has(key);
    const body = files.get(found ? key : '/404.html');
    const type = path.extname(key).toLowerCase();
    const headers = {
      'Content-Type': found ? types[type] || 'application/octet-stream' : types['.html'],
      'Cache-Control': found ? (type === '.woff2' ? 'public, max-age=300' : 'no-cache') : 'no-store'
    };
    if (found) {
      let etag = validators.get(body);
      if (!etag) {
        etag = `"${createHash('sha256').update(body).digest('base64url')}"`;
        validators.set(body, etag);
      }
      headers.ETag = etag;
      const requested = req.headers['if-none-match']?.split(',').map(tag => tag.trim().replace(/^W\//, ''));
      if (requested?.includes(etag) || requested?.includes('*')) {
        res.writeHead(304, headers);
        res.end();
        return;
      }
    }
    res.writeHead(found ? 200 : 404, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}
