import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = JSON.parse(await fs.readFile(path.join(root, 'content/imports/wechat-spectral-reconstruction/source.json'), 'utf8'));
const directory = path.join(root, 'content/imports/wechat-spectral-reconstruction/original-images');
await fs.mkdir(directory, { recursive: true });
for (const image of source.images) {
  const url = new URL(image.url);
  url.searchParams.set('watermark', '0');
  url.hash = '';
  const response = await fetch(url, { headers: { Referer: source.url } });
  if (!response.ok) throw new Error(`Image download failed: ${image.file} (${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error(`Not a PNG: ${image.file}`);
  await fs.writeFile(path.join(directory, image.file), bytes);
  console.log(`${image.file}: ${bytes.readUInt32BE(16)} × ${bytes.readUInt32BE(20)}, ${bytes.length} bytes`);
}
