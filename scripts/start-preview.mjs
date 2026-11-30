import fs from 'node:fs/promises';
import { openSync, closeSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 4321);
const url = `http://127.0.0.1:${port}/zh/`;

async function isReady() {
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(1500) });
  } catch (error) {
    if (error.cause?.code === 'ECONNREFUSED' || error.name === 'TimeoutError') return false;
    throw error;
  }
  const html = await response.text();
  if (!response.ok || !html.includes('/scripts/language-menu.js')) {
    throw new Error(`Port ${port} is responding, but not with this website. Please check the process using that port.`);
  }
  return true;
}

async function start() {
  if (await isReady()) {
    console.log(`Preview is already running: ${url}`);
    return;
  }

  const logDir = path.join(root, '.preview');
  await fs.mkdir(logDir, { recursive: true });
  const output = openSync(path.join(logDir, 'server.log'), 'a');
  const errors = openSync(path.join(logDir, 'error.log'), 'a');
  let child;
  try {
    child = spawn(process.execPath, [path.join(root, 'scripts', 'dev.mjs')], {
      cwd: root,
      detached: true,
      windowsHide: true,
      stdio: ['ignore', output, errors]
    });
    await new Promise((resolve, reject) => {
      child.once('spawn', resolve);
      child.once('error', reject);
    });
  } finally {
    closeSync(output);
    closeSync(errors);
  }
  child.unref();

  for (let attempt = 0; attempt < 40; attempt++) {
    if (await isReady()) {
      console.log(`Preview is running in the background: ${url}`);
      console.log(`Logs: ${logDir}`);
      return;
    }
    if (child.exitCode !== null) break;
    await delay(250);
  }
  throw new Error(`Preview did not start. Check ${path.join(logDir, 'error.log')}.`);
}

try {
  await start();
} catch (error) {
  console.error(error.message, error.cause?.code || '');
  process.exitCode = 1;
}
