import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const source = await fs.readFile(new URL('../src/components/layout.mjs', import.meta.url), 'utf8');
const script = source.match(/<script>\s*([\s\S]*?)<\/script>/)[1];

function startLoader(readyState = 'loading', storage = new Map(), blockedStorage = false) {
  const window = new EventTarget();
  const image = new EventTarget();
  image.dataset = { src: '/images/avatar/coffee-loop.webp' };
  const loader = { hidden: true, querySelector: () => image };
  let pending = null;
  vm.runInNewContext(script, {
    document: { readyState, getElementById: () => loader }, window,
    sessionStorage: {
      getItem: key => { if (blockedStorage) throw new Error('Storage denied'); return storage.get(key); },
      setItem: (key, value) => storage.set(key, value),
    },
    setTimeout: callback => { pending = callback; return 1; },
    clearTimeout: () => { pending = null; },
  });
  return { window, image, loader, get pending() { return pending; } };
}

test('loader shows during loading and clears on completion', () => {
  const state = startLoader();
  assert.equal(state.loader.hidden, false);
  state.window.dispatchEvent(new Event('load'));
  assert.equal(state.loader.hidden, true);
  assert.equal(state.pending, null);
});

test('already loaded pages and restored pages do not keep an overlay', () => {
  const complete = startLoader('complete');
  assert.equal(complete.loader.hidden, true);
  assert.equal(complete.pending, null);
  const restored = startLoader();
  restored.window.dispatchEvent(new Event('pageshow'));
  assert.equal(restored.loader.hidden, true);
  assert.equal(restored.pending, null);
});

test('stalled loading and a failed avatar cannot trap the visitor', () => {
  const stalled = startLoader();
  stalled.pending();
  assert.equal(stalled.loader.hidden, true);
  assert.equal(stalled.pending, null);
  const failed = startLoader();
  failed.image.dispatchEvent(new Event('error'));
  assert.equal(failed.loader.hidden, true);
  assert.equal(failed.pending, null);
});

test('subsequent pages in the same tab skip the overlay and avatar request', () => {
  const storage = new Map();
  const first = startLoader('loading', storage);
  assert.equal(first.loader.hidden, false);
  assert.equal(first.image.src, '/images/avatar/coffee-loop.webp');
  const next = startLoader('loading', storage);
  assert.equal(next.loader.hidden, true);
  assert.equal(next.image.src, undefined);
  assert.equal(next.pending, null);
  const newSession = startLoader();
  assert.equal(newSession.loader.hidden, false);
});

test('blocked browser storage leaves the page accessible', () => {
  const state = startLoader('loading', new Map(), true);
  assert.equal(state.loader.hidden, true);
  assert.equal(state.image.src, undefined);
  assert.equal(state.pending, null);
});
