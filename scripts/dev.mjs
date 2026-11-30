import fs from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createPreviewServer, loadPreviewFiles } from './preview-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const previewRoot = path.join(root, '.preview');
await fs.mkdir(previewRoot, { recursive: true });
let files;
// Each rebuild runs in a fresh process, so edits to imported page templates
// and shared components cannot be hidden by Node's module cache.
const rebuild = async () => {
  // A private build directory prevents collisions with tests or manual builds.
  const output = await fs.mkdtemp(path.join(previewRoot, 'build-'));
  if (path.dirname(output) !== previewRoot || !/^build-[a-z0-9-]+$/i.test(path.basename(output))) throw new Error('Unsafe preview output path');
  try {
    await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [path.join(root, 'scripts', 'build.mjs'), '--output', output], { cwd: root, stdio: 'inherit' });
      child.on('error', reject);
      child.on('exit', code => code === 0 ? resolve() : reject(new Error(`Build exited with code ${code}`)));
    });
    const next = await loadPreviewFiles(output);
    files = next;
  } finally {
    await fs.rm(output, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 });
  }
};

await rebuild();
const port = Number(process.env.PORT || 4321);
const server = createPreviewServer(() => files);
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}`));
server.on('error', error => { console.error(error.message); process.exit(1); });

let timer;
let pending = Promise.resolve();
const watchers = ['src', 'content', 'public'].map(folder => watch(path.join(root, folder), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => { pending = pending.then(rebuild).catch(error => console.error(`Build failed; keeping previous preview: ${error.message}`)); }, 180);
}));
const stop = () => { clearTimeout(timer); watchers.forEach(watcher => watcher.close()); server.close(() => process.exit(0)); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
