// THE LAST LIGHT OF MERROW — the engine.
// One clear job: turn clicks and keys into story. Walking, talking, using
// items on devices, lighting beacons, and ringing the bell all live here.

import { SCENES, NPCS, DEVICES, USES, ENDINGS, INTRO_LINES, ITEMS } from './data.js';
import {
  freshState, hasItem, giveItem, takeItem, beaconCount,
  condHolds, applySet, itemName,
} from './state.js';

export function createGame() {
  const state = freshState();
  const listeners = { change: [] };
  function emit() {
    for (const fn of listeners.change) fn(state);
  }
  function onChange(fn) {
    listeners.change.push(fn);
  }

  function scene() {
    return SCENES.find((s) => s.id === state.scene);
  }

  function say(speaker, lines) {
    state.dialogue = { speaker, lines: [...lines], index: 0 };
    emit();
  }

  function sayLine(text) {
    say(null, [text]);
  }

  function advanceDialogue() {
    if (!state.dialogue) return false;
    state.dialogue.index += 1;
    if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
    emit();
    return true;
  }

  function walkTo(x, y, then) {
    state.walkTarget = { x, y, then };
  }

  // Walk one step toward the target. Returns true while still walking.
  function stepWalk() {
    const t = state.walkTarget;
    if (!t) return false;
    const dx = t.x - state.player.x;
    const dy = t.y - state.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      state.walkTarget = null;
      const then = t.then;
      if (then) then();
      emit();
      return false;
    }
    const speed = 5.5;
    state.player.x += (dx / dist) * speed;
    state.player.y += (dy / dist) * speed;
    state.facing = dx >= 0 ? 1 : -1;
    return true;
  }

  function hotspotAt(x, y) {
    const list = [...scene().hotspots, ...scene().exits.map((e) => ({ ...e, kind: 'exit', r: 40 }))];
    let best = null;
    let bestD = Infinity;
    for (const h of list) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d <= h.r + 14 && d < bestD) {
        best = h;
        bestD = d;
      }
    }
    return best;
  }

  function interact(h) {
    if (!h) return;
    if (h.kind === 'exit') {
      walkTo(h.x, h.y, () => {
        state.scene = h.to;
        state.player = { x: h.to === 'dock' || h.to === 'market' || h.to === 'chapel' || h.to === 'cliff' ? 640 : 640, y: 560 };
        state.selected = null;
        emit();
      });
      return;
    }
    walkTo(h.x, h.y - 40, () => doInteract(h));
  }

  function doInteract(h) {
    if (h.kind === 'item') {
      if (hasItem(state, h.item)) return;
      giveItem(state, h.item);
      sayLine(`You take the ${itemName(h.item)}. ${ITEMS[h.item].blurb}`);
      return;
    }
    if (h.kind === 'look') {
      sayLine(h.line);
      return;
    }
    if (h.kind === 'npc') {
      talkTo(h.id);
      return;
    }
    if (h.kind === 'device') {
      useDevice(h.id, state.selected);
      return;
    }
  }

  function talkTo(npcId) {
    const npc = NPCS[npcId];
    if (!npc) return;
    for (const entry of npc.lines) {
      if (!condHolds(state, entry.when)) continue;
      if (entry.take) takeItem(state, entry.take);
      if (entry.give && !hasItem(state, entry.give)) giveItem(state, entry.give);
      if (entry.flag) state.flags[entry.flag] = true;
      say(npc.name, entry.text);
      return;
    }
    say(npc.name, ['...']);
  }

  function useDevice(deviceId, itemId) {
    const dev = DEVICES[deviceId];
    if (!dev) return;
    if (deviceId === 'bell') {
      ringBell();
      return;
    }
    if (condHolds(state, dev.lit)) {
      sayLine(dev.litLine);
      return;
    }
    if (itemId) {
      for (const use of USES) {
        if (use.item !== itemId || use.device !== deviceId) continue;
        if (!condHolds(state, use.when)) continue;
        applySet(state, use.set);
        if (use.consume) takeItem(state, itemId);
        state.selected = null;
        sayLine(use.line);
        return;
      }
      sayLine(`The ${itemName(itemId)} does nothing useful here.`);
      return;
    }
    sayLine(dev.hint);
  }

  function ringBell() {
    const n = beaconCount(state);
    const key = n >= 6 ? 'six' : n >= 5 ? 'five' : 'four';
    state.ended = key;
    state.dialogue = null;
    emit();
  }

  function ending() {
    return state.ended ? ENDINGS[state.ended] : null;
  }

  function clickInventory(index) {
    const item = state.inventory[index];
    if (!item) return;
    if (item === 'notebook') {
      const n = beaconCount(state);
      say("Keeper's Notebook", [
        `Beacons lit: ${n} of 6 — dock, market, votive, sanctuary, brazier, great lamp.`,
        'Talk to everyone. A lamp wants oil before flint; a lantern wants a wick before a match.',
      ]);
      return;
    }
    if (item === 'lantern') {
      sayLine("Your lantern burns steady. It has never gone out — that is the whole job.");
      return;
    }
    state.selected = state.selected === item ? null : item;
    emit();
  }

  function clickAt(x, y) {
    if (state.ended) return;
    if (state.dialogue) {
      advanceDialogue();
      return;
    }
    const h = hotspotAt(x, y);
    if (h) {
      interact(h);
      return;
    }
    walkTo(x, y, null);
  }

  function hoverAt(x, y) {
    if (state.dialogue || state.ended) {
      state.hover = null;
      return;
    }
    state.hover = hotspotAt(x, y);
  }

  function keyDown(key) {
    if (state.ended) return;
    if (state.dialogue) {
      if (key === 'Enter' || key === ' ' || key === 'Escape') advanceDialogue();
      return;
    }
    if (key === 'Escape') {
      state.selected = null;
      emit();
      return;
    }
    if (key >= '1' && key <= '9') {
      clickInventory(Number(key) - 1);
      return;
    }
    const step = 34;
    const p = state.player;
    if (key === 'ArrowLeft') walkTo(p.x - step * 3, p.y, null);
    if (key === 'ArrowRight') walkTo(p.x + step * 3, p.y, null);
    if (key === 'ArrowUp') walkTo(p.x, p.y - step * 2, null);
    if (key === 'ArrowDown') walkTo(p.x, p.y + step * 2, null);
    if (key === 'Enter') {
      let best = null;
      let bestD = Infinity;
      for (const h of scene().hotspots) {
        const d = Math.hypot(h.x - p.x, h.y - p.y);
        if (d < bestD) {
          best = h;
          bestD = d;
        }
      }
      if (best) interact(best);
    }
  }

  // Screenshot staging: ?stage=1..4 fast-forwards to a real, reachable game
  // state so the maker's screenshots show the game at its best. The states
  // are all reachable by playing; the hook only skips the clicking.
  function applyStage(stage) {
    if (stage === '2') {
      state.scene = 'market';
      giveItem(state, 'flint');
      giveItem(state, 'oil');
      state.beacons.docklamp = true;
      state.player = { x: 700, y: 500 };
      talkTo('miri');
    } else if (stage === '3') {
      state.scene = 'chapel';
      giveItem(state, 'flint');
      giveItem(state, 'oil');
      giveItem(state, 'matchbox');
      giveItem(state, 'candle');
      state.beacons.docklamp = true;
      state.beacons.marketlantern = true;
      state.player = { x: 700, y: 480 };
      say('Sister Anselm', NPCS.anselm.lines[0].text);
    } else if (stage === '4') {
      state.scene = 'lighthouse';
      giveItem(state, 'flint');
      giveItem(state, 'glass');
      giveItem(state, 'key');
      state.beacons.docklamp = true;
      state.beacons.marketlantern = true;
      state.beacons.votive = true;
      state.beacons.sanctuary = true;
      state.beacons.brazier = true;
      state.beacons.greatlamp = true;
      state.flags.doorOpen = true;
      state.player = { x: 760, y: 470 };
      sayLine('Flint strikes — THE GREAT LAMP IGNITES. Its beam sweeps the sea. Beacon 6 of 6 burns!');
    }
  }

  function start() {
    const params = new URLSearchParams(window.location.search);
    const stage = params.get('stage');
    if (stage && stage !== '1') applyStage(stage);
    else say(null, INTRO_LINES);
    emit();
  }

  return {
    state, scene, start, stepWalk, clickAt, hoverAt, keyDown,
    clickInventory, advanceDialogue, onChange, ending, beaconCount: () => beaconCount(state),
  };
}
