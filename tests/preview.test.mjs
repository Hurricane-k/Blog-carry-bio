import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createPreviewServer, loadPreviewFiles } from '../scripts/preview-server.mjs';
import { build } from '../scripts/build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const previewRoot = path.join(root, '.preview');

test('preview keeps serving complete pages when files disappear or a rebuild is incomplete', async t => {
  const directory = path.join(previewRoot, `build-test-${randomUUID()}`);
  assert.equal(path.dirname(directory), previewRoot);
  await fs.mkdir(path.join(directory, 'zh/about'), { recursive: true });
  await fs.mkdir(path.join(directory, 'assets/styles'), { recursive: true });
  await fs.writeFile(path.join(directory, 'index.html'), '<a href="/zh/about/">About</a>');
  await fs.writeFile(path.join(directory, '404.html'), 'Page not found');
  await fs.writeFile(path.join(directory, 'assets/styles/main.css'), 'body { color: black; }');
  await fs.writeFile(path.join(directory, 'photo.JPG'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  const page = '<title>About</title><link rel="stylesheet" href="/assets/styles/main.css"><p>First complete version</p>';
  await fs.writeFile(path.join(directory, 'zh/about/index.html'), page);
  let snapshot = await loadPreviewFiles(directory);
  const server = createPreviewServer(() => snapshot);
  t.after(async () => {
    await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
    await fs.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  // Reproduce the old failure: the generated page vanishes while preview is open.
  await fs.unlink(path.join(directory, 'zh/about/index.html'));
  await assert.rejects(loadPreviewFiles(directory), /Incomplete preview build/);
  const responses = await Promise.all(Array.from({ length: 12 }, () => fetch(`${base}/zh/about/`)));
  for (const response of responses) {
    assert.equal(response.status, 200);
    assert.equal(await response.text(), page);
  }
  const css = await fetch(`${base}/assets/styles/main.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /^text\/css/);
  const etag = css.headers.get('etag');
  assert.ok(etag);
  assert.equal((await fetch(`${base}/assets/styles/main.css`, { headers: { 'If-None-Match': etag } })).status, 304);
  const photo = await fetch(`${base}/photo.JPG`);
  assert.equal(photo.status, 200);
  assert.equal(photo.headers.get('content-type'), 'image/jpeg');
  const redirect = await fetch(`${base}/zh/about?x=1`, { redirect: 'manual' });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), '/zh/about/?x=1');
  assert.equal((await fetch(`${base}/missing/`)).status, 404);
  assert.equal((await fetch(`${base}/%ZZ`)).status, 400);
  const head = await fetch(`${base}/zh/about/`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  // Publish only after a fully valid replacement has been read.
  const replacement = page.replace('First complete version', 'Second complete version');
  await fs.writeFile(path.join(directory, 'zh/about/index.html'), replacement);
  await fs.writeFile(path.join(directory, 'assets/styles/main.css'), 'body { color: green; }');
  snapshot = await loadPreviewFiles(directory);
  await fs.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 });
  assert.equal(await (await fetch(`${base}/zh/about/`)).text(), replacement);
  const updatedCss = await fetch(`${base}/assets/styles/main.css`, { headers: { 'If-None-Match': etag } });
  assert.equal(updatedCss.status, 200);
  assert.equal(await updatedCss.text(), 'body { color: green; }');
});

test('custom build output cannot delete source folders', async () => {
  await assert.rejects(build({ outputDir: path.join(root, 'content') }), /Unsafe output path/);
  await fs.access(path.join(root, 'content/site.json'));
});
