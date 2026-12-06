// THE LAST LIGHT OF MERROW — game state.
// One clear job: hold everything the player has done, and answer the small
// questions the engine and the painter keep asking.

import { ITEMS } from './data.js';

export function freshState() {
  return {
    scene: 'dock',
    // The player starts with two objects, so the inventory strip is never empty.
    inventory: ['lantern', 'notebook'],
    selected: null,
    flags: {},
    beacons: {},
    dialogue: null, // { speaker, lines, index } or null
    ended: null, // ending key once the bell is rung
    player: { x: 640, y: 560 },
    walkTarget: null,
    facing: 1,
    hover: null,
    message: null,
    messageAt: 0,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function takeItem(state, item) {
  const i = state.inventory.indexOf(item);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selected === item) state.selected = null;
}

export function beaconCount(state) {
  return Object.keys(state.beacons).filter((k) => state.beacons[k]).length;
}

export function isBeaconLit(state, id) {
  return !!state.beacons[id];
}

// The condition language data.js uses: has:<item>, beacon:<id>, beacons>=<n>,
// flag:<name>, !<cond>, always. A bare unknown condition is false.
export function condHolds(state, cond) {
  if (!cond || cond === 'always') return true;
  if (cond.startsWith('!')) return !condHolds(state, cond.slice(1));
  if (cond.startsWith('has:')) return hasItem(state, cond.slice(4));
  if (cond.startsWith('beacon:')) return isBeaconLit(state, cond.slice(7));
  if (cond.startsWith('beacons>=')) return beaconCount(state) >= Number(cond.slice(9));
  if (cond.startsWith('flag:')) return !!state.flags[cond.slice(5)];
  return false;
}

// Apply a `set` value from the USES table: beacon:<id> lights a beacon,
// otherwise it flips a flag.
export function applySet(state, set) {
  if (!set) return;
  if (set.startsWith('beacon:')) state.beacons[set.slice(7)] = true;
  else state.flags[set] = true;
}

export function itemName(item) {
  return ITEMS[item] ? ITEMS[item].name : item;
}
