import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { extractArticle } from './prepare-heat-transfer.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'content/imports/legacy-blog');
const catalog = JSON.parse(await fs.readFile(path.join(directory, 'catalog.json'), 'utf8'));
const assets = [];
for (const post of catalog) {
  const { body } = extractArticle(await fs.readFile(path.join(directory, post.sourceFile), 'utf8'));
  const id = path.basename(post.sourceFile, '.html');
  for (const [, src] of body.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
    if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|gif|webp)$/i.test(src)) throw new Error(`Unexpected image source: ${src}`);
    assets.push({ post: id, originalSrc: src, sourceUrl: new URL(src, post.sourceUrl).href, localUrl: `/images/legacy-blog/${id}/${src}` });
  }
}
for (let start = 0; start < assets.length; start += 5) {
  await Promise.all(assets.slice(start, start + 5).map(async asset => {
    let bytes;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(asset.sourceUrl, { signal: AbortSignal.timeout(45000) });
        if (!response.ok) throw new Error(`${response.status}: ${asset.sourceUrl}`);
        bytes = Buffer.from(await response.arrayBuffer());
        if (!/^image\//.test(response.headers.get('content-type') || '')) throw new Error(`Not an image: ${asset.sourceUrl}`);
        break;
      } catch (error) { if (attempt === 2) throw error; }
    }
    const output = path.join(root, 'public', asset.localUrl);
    await fs.mkdir(path.dirname(output), { recursive: true });
    await fs.writeFile(output, bytes);
    asset.bytes = bytes.length;
    asset.sha256 = createHash('sha256').update(bytes).digest('hex');
    console.log(`${asset.post}/${asset.originalSrc}: ${bytes.length} bytes`);
  }));
}
await fs.writeFile(path.join(directory, 'assets.json'), JSON.stringify(assets, null, 2) + '\n');
console.log(`Downloaded ${assets.length} original images.`);
