// One-time archive of the owner's eight original heat-transfer handouts.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const archive = path.join(root, 'content/imports/heat-transfer/source');
await fs.mkdir(archive, { recursive: true });
async function download(url, file) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`${response.status}: ${url}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, bytes);
      console.log(`${path.relative(root, file)} (${bytes.length} bytes)`);
      return;
    } catch (error) { if (attempt === 2) throw error; }
  }
}
if (process.argv.includes('--renderers')) {
  await Promise.all([
    ['https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg-full.js', 'public/vendor/mathjax/tex-svg-full.js'],
    ['https://cdn.jsdelivr.net/npm/mathjax@3.2.2/LICENSE', 'public/vendor/mathjax/LICENSE'],
    ['https://cdn.jsdelivr.net/npm/mermaid@10.9.3/dist/mermaid.min.js', 'public/vendor/mermaid/mermaid.min.js'],
    ['https://cdn.jsdelivr.net/npm/mermaid@10.9.3/LICENSE', 'public/vendor/mermaid/LICENSE']
  ].map(([url, file]) => download(url, path.join(root, file))));
} else {
  for (let start = 1; start <= 8; start += 4) {
    await Promise.all(Array.from({ length: 4 }, (_, offset) => start + offset).map(n =>
      download(`https://carrybio.netlify.app/posts/blog${n}/`, path.join(archive, `blog${n}.html`))));
  }
}
