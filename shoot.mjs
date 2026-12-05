// shoot.mjs — take the 4 screenshots of THE LAST LIGHT OF MERROW in
// headless Chrome over the DevTools protocol (Node stdlib only: spawn,
// fetch and the built-in WebSocket client). Serves game/ with serve.ts,
// opens each ?shot= scene, waits for it to settle, and saves a PNG.
// Also collects page console errors and exceptions so a broken render
// is reported instead of silently screenshotted.
//
// Usage: node shoot.mjs
//   (run from the repository root; writes into screenshots/)

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const PORT = 9223;
const REPO = fileURLToPath(new URL('.', import.meta.url));
const SHOTS = [
  ['1-cover.png', 'http://localhost:8080/index.html?shot=cover', 1500],
  ['2-dock.png', 'http://localhost:8080/index.html?shot=dock', 1200],
  ['3-market.png', 'http://localhost:8080/index.html?shot=market', 1200],
  ['4-lamp.png', 'http://localhost:8080/index.html?shot=lamp', 1200],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  mkdirSync(join(REPO, 'screenshots'), { recursive: true });
  const server = spawn('node', ['serve.ts'], { cwd: REPO, stdio: 'ignore' });
  await sleep(1200);
  const chrome = spawn(CHROME, [
    '--headless', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${PORT}`, '--window-size=1280,800', 'about:blank',
  ], { stdio: 'ignore' });
  const errors = [];
  try {
    await sleep(4000);
    let targets = null;
    for (let i = 0; i < 10 && !targets; i += 1) {
      try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch { await sleep(500); }
    }
    if (!targets) throw new Error('devtools /json/list unreachable');
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
      if (msg.method === 'Runtime.exceptionThrown') {
        errors.push(`EXCEPTION: ${msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'unknown'}`);
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        errors.push(`CONSOLE: ${msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
      }
    };
    const send = (method, params = {}) => new Promise((resolve) => {
      const mid = ++id;
      pending.set(mid, resolve);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
    await send('Runtime.enable');
    await send('Page.enable');
    for (const [name, url, wait] of SHOTS) {
      await send('Page.navigate', { url });
      await sleep(wait);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const data = shot.result?.data;
      if (!data) { errors.push(`no screenshot data for ${name}`); continue; }
      writeFileSync(join(REPO, 'screenshots', name), Buffer.from(data, 'base64'));
      console.log(name, 'saved');
    }
    ws.close();
  } finally {
    chrome.kill();
    server.kill();
  }
  console.log('console errors:', errors.length ? errors : 'none');
  if (errors.length) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
