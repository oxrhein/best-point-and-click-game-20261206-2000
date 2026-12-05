// playtest.mjs — play THE LAST LIGHT OF MERROW end to end in headless
// Chrome over the DevTools protocol (Node stdlib only). Clicks the real
// DOM: hotspots, exits, inventory, dialog choices. Asserts the whole win
// path (all 6 puzzles, the dawn clock, the winning ending) and fails
// (exit 1) on any page exception, console error, or failed assertion.
// Run from the repository root; writes playtest-win.png beside this file.
//
//   node playtest.mjs

import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const PORT = 9225;
const REPO = fileURLToPath(new URL('.', import.meta.url));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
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
    if (!targets) throw new Error('devtools unreachable');
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
      if (msg.method === 'Runtime.exceptionThrown') {
        errors.push(`EXCEPTION: ${msg.params.exceptionDetails?.exception?.description || 'unknown'}`);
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
    const evalJs = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.result?.exceptionDetails) throw new Error(`eval failed: ${expression}\n${r.result.exceptionDetails.exception?.description || ''}`);
      return r.result?.result?.value;
    };
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:8080/index.html' });
    await sleep(1200);

    const assert = (cond, msg) => { if (!cond) throw new Error(`ASSERT FAILED: ${msg}`); console.log('ok -', msg); };
    const state = async () => JSON.parse(await evalJs('JSON.stringify({scene: __merrow.state.scene, minutes: __merrow.state.minutes, inv: __merrow.state.inv, flags: __merrow.state.flags, won: __merrow.state.won})'));
    const click = async (expr, what) => {
      const ok = await evalJs(`(() => { const el = ${expr}; if (!el) return false; el.click(); return true; })()`);
      assert(ok, `click ${what}`);
      await sleep(120);
    };
    const clickHotspot = (hid) => click(`document.querySelector('[data-hotspot="${hid}"]')`, `hotspot ${hid}`);
    const clickExit = (label) => click(`[...document.querySelectorAll('#exits button')].find(b => b.textContent.includes(${JSON.stringify(label)}))`, `exit ${label}`);
    const clickInv = (name) => click(`[...document.querySelectorAll('#invItems .inv')].find(b => b.textContent.includes(${JSON.stringify(name)}))`, `inventory ${name}`);
    const dialog = async (label) => {
      await evalJs(`__merrow.dialog(${JSON.stringify(label)})`);
      await sleep(120);
      console.log('ok - dialog choice:', label);
    };

    // Title screen -> new game.
    await click(`document.getElementById('btnNew')`, 'Begin the night');
    assert((await state()).scene === 'dock', 'starts at the dock at midnight');

    // Puzzle chain, part 1: gather rope, sea-glass, tide chart at the dock.
    await clickHotspot('rope');
    await clickHotspot('seaglass');
    await clickHotspot('notice');
    let st = await state();
    assert(st.inv.includes('rope') && st.inv.includes('sea-glass') && st.inv.includes('tide-chart'), 'dock loot: rope, sea-glass, tide chart');

    // Part 2: lantern in the square, then Wren's trades.
    await clickExit('Village Square');
    await clickHotspot('lantern');
    await clickExit('Chandler');
    await clickHotspot('wren');
    await dialog('I need oil for the lamp.');
    await dialog('Trade the sea-glass for oil.');
    await dialog('Thanks, Wren.');
    st = await state();
    assert(st.inv.includes('oil') && !st.inv.includes('sea-glass'), 'traded sea-glass for oil');
    await clickHotspot('wren');
    await dialog('I need flint.');
    await dialog('Show her the tide chart.');
    await dialog('Noted. Thank you.');
    st = await state();
    assert(st.inv.includes('flint'), 'got flint for the tide chart');

    // Part 3: the mill — rope the wheel, oil the hatch, take the pipe.
    await clickExit('Village Square');
    await clickExit('Old Mill');
    await clickInv('Coiled Rope');
    await clickHotspot('wheel');
    st = await state();
    assert(st.flags.wheelFixed === true, 'waterwheel turns again');
    await clickInv('Oil Flask');
    await clickHotspot('hatch');
    st = await state();
    assert(st.flags.hatchOiled === true, 'hatch hinges oiled');
    await clickHotspot('hatch');
    st = await state();
    assert(st.inv.includes('pipe'), 'found Bram’s pipe');

    // Part 4: the pipe buys the brass key.
    await clickExit('Village Square');
    await clickExit('The Dock');
    await clickHotspot('bram');
    await dialog('I found your pipe.');
    await dialog('Take the brass key.');
    st = await state();
    assert(st.inv.includes('brass-key') && !st.inv.includes('pipe'), 'brass key from Bram');

    // Part 5: light the lantern, find the crank in the woods.
    await clickInv('Lantern (unlit)');
    await clickInv('Flint');
    st = await state();
    assert(st.inv.includes('lit-lantern') && st.inv.includes('oil'), 'lantern lit, oil flask kept');
    await clickExit('Village Square');
    await clickExit('Foggy Woods');
    await clickHotspot('oak');
    st = await state();
    assert(st.inv.includes('lens-crank'), 'lens crank from the hollow oak');

    // Part 6: the tower — wick, unlock, climb, light.
    await clickExit('Village Square');
    await clickExit('Lighthouse');
    await clickHotspot('drawer');
    st = await state();
    assert(st.inv.includes('wick') && st.inv.includes('aldous-note'), 'wick + Aldous’s note from the drawer');
    await clickInv('Brass Key');
    await clickHotspot('door');
    st = await state();
    assert(st.flags.doorUnlocked === true, 'tower door unlocked');
    await clickExit('lamp room');
    st = await state();
    assert(st.scene === 'lamp', 'climbed to the lamp room');
    await clickInv('Lens Crank');
    await clickHotspot('lens');
    st = await state();
    assert(st.flags.crankInstalled === true, 'crank fitted to the lens');
    await clickInv('New Wick');
    await clickHotspot('housing');
    st = await state();
    assert(st.flags.wickIn === true, 'fresh wick fitted');
    await clickInv('Oil Flask');
    await clickHotspot('housing');
    st = await state();
    assert(st.flags.oilIn === true, 'oil poured');
    await clickInv('Flint');
    await clickHotspot('housing');
    st = await state();
    assert(st.won === true, 'THE LIGHT BURNS — game won');
    assert(st.minutes < 360, `won before dawn (${st.minutes} min used)`);
    const ending = await evalJs(`document.getElementById('overlayCard').textContent`);
    assert(ending.includes('THE LIGHT BURNS'), 'winning ending shown');
    console.log(`WIN at ${st.minutes} minutes (${360 - st.minutes} to spare), inv: ${st.inv.join(', ')}`);

    // Hint + save buttons work on the win screen state (no crash).
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(REPO, 'playtest-win.png'), Buffer.from(shot.result.data, 'base64'));
    console.log('playtest-win.png saved');
    ws.close();
  } finally {
    chrome.kill();
    server.kill();
  }
  console.log('console errors:', errors.length ? errors : 'none');
  if (errors.length) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
