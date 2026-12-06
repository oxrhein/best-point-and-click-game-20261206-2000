// THE LAST LIGHT OF MERROW — the painter.
// One clear job: draw everything the player sees. All art is painted here
// with canvas shapes and gradients — no image files, no network, no copies.

import { VIEW_W, VIEW_H, SCENE_H, DIALOGUE_H, INVENTORY_Y, INVENTORY_H, PALETTE } from './config.js';
import { SCENES, ITEMS } from './data.js';
import { hasItem, beaconCount, isBeaconLit } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
}

function stars(ctx, n, seed) {
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = (s % 1280);
    s = (s * 16807) % 2147483647;
    const y = (s % 220);
    ctx.fillRect(x, y, 2, 2);
  }
}

function sea(ctx, y0) {
  const g = ctx.createLinearGradient(0, y0, 0, SCENE_H);
  g.addColorStop(0, PALETTE.sea);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, VIEW_W, SCENE_H - y0);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = y0 + 18 + i * 22;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) {
      ctx.lineTo(x, y + Math.sin((x + i * 90) / 90) * 4);
    }
    ctx.stroke();
  }
}

function moon(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, 60);
  g.addColorStop(0, 'rgba(255, 240, 200, 0.9)');
  g.addColorStop(0.4, 'rgba(255, 240, 200, 0.25)');
  g.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fill();
}

function ground(ctx, y0, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y0, VIEW_W, SCENE_H - y0);
}

// A lit lamp throws a warm pool of light on the ground.
function lampGlow(ctx, x, y, r, lit) {
  if (!lit) return;
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, PALETTE.lampGlow);
  g.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function lampPost(ctx, x, y, lit, tall) {
  const h = tall || 150;
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(x - 4, y - h, 8, h);
  ctx.fillStyle = lit ? PALETTE.amber : '#3a3a3a';
  ctx.beginPath();
  ctx.arc(x, y - h - 8, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(x - 18, y - h - 26, 36, 6);
  lampGlow(ctx, x, y - h - 8, 130, lit);
}

function figure(ctx, x, y, color, cloak, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // cloak
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-20, 6);
  ctx.lineTo(20, 6);
  ctx.closePath();
  ctx.fill();
  // head + hood
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -56, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.arc(0, -58, 15, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function playerFigure(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.fillStyle = '#2f4a6b';
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(-19, 6);
  ctx.lineTo(19, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(0, -58, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4a6b';
  ctx.beginPath();
  ctx.arc(0, -60, 14, Math.PI, 0);
  ctx.fill();
  // the lantern in hand
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(22, -26, 7, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(22, -26, 2, 22, -26, 46);
  g.addColorStop(0, PALETTE.lampGlow);
  g.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(22, -26, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintDock(ctx, state) {
  sky(ctx, PALETTE.duskTop, PALETTE.duskMid, '#8a7aa8');
  stars(ctx, 70, 12345);
  moon(ctx, 1080, 90);
  sea(ctx, 330);
  // distant town silhouette
  ctx.fillStyle = '#2c3550';
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 130;
    const h = 40 + ((i * 37) % 60);
    ctx.fillRect(x, 330 - h, 70, h);
    ctx.beginPath();
    ctx.moveTo(x, 330 - h);
    ctx.lineTo(x + 35, 330 - h - 26);
    ctx.lineTo(x + 70, 330 - h);
    ctx.fill();
  }
  // pier
  ground(ctx, 470, '#4a3a28');
  ctx.fillStyle = PALETTE.wood;
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(i * 82, 470, 78, 142);
    ctx.fillStyle = i % 2 ? '#54432e' : '#5a4632';
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 470, VIEW_W, 8);
  // boats
  ctx.fillStyle = '#1d2739';
  ctx.beginPath();
  ctx.moveTo(1020, 470);
  ctx.lineTo(1160, 470);
  ctx.lineTo(1130, 500);
  ctx.lineTo(1050, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1080, 420, 6, 52);
  // crates
  ctx.fillStyle = '#6b5233';
  ctx.fillRect(880, 520, 54, 44);
  ctx.fillRect(940, 528, 46, 36);
  lampPost(ctx, 180, 560, isBeaconLit(state, 'docklamp'), 170);
}

function paintMarket(ctx, state) {
  sky(ctx, '#232c52', '#4a4a7d', '#8a6a9a');
  stars(ctx, 40, 777);
  ground(ctx, 420, '#3d2f22');
  // stalls with striped awnings
  const stalls = [
    { x: 120, c1: '#a33d3d', c2: '#f2e6c9' },
    { x: 480, c1: '#3d6a4d', c2: '#f2e6c9' },
    { x: 840, c1: '#3d5a8a', c2: '#f2e6c9' },
  ];
  for (const s of stalls) {
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(s.x, 380, 220, 130);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? s.c1 : s.c2;
      ctx.fillRect(s.x + i * 38, 340, 38, 44);
    }
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(s.x, 340, 220, 6);
  }
  // crates and barrels
  ctx.fillStyle = '#6b5233';
  ctx.fillRect(380, 520, 50, 40);
  ctx.fillStyle = '#4a3a28';
  ctx.beginPath();
  ctx.arc(1150, 540, 34, 0, Math.PI * 2);
  ctx.fill();
  lampPost(ctx, 150, 560, isBeaconLit(state, 'marketlantern'), 150);
}

function paintChapel(ctx, state) {
  sky(ctx, '#1d2340', '#33355a', '#5a4a72');
  // stone walls
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(0, 0, VIEW_W, 26);
  // arched stained windows
  const wins = [
    { x: 180, c: '#3d6ab8' },
    { x: 560, c: '#8a3d6a' },
    { x: 940, c: '#3d8a6a' },
  ];
  for (const w of wins) {
    ctx.fillStyle = w.c;
    ctx.beginPath();
    ctx.moveTo(w.x, 260);
    ctx.lineTo(w.x, 120);
    ctx.arc(w.x + 50, 120, 50, Math.PI, 0);
    ctx.lineTo(w.x + 100, 260);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2a2d38';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w.x + 50, 70);
    ctx.lineTo(w.x + 50, 260);
    ctx.moveTo(w.x, 170);
    ctx.lineTo(w.x + 100, 170);
    ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(0, 470, VIEW_W, SCENE_H - 470);
  // pews
  ctx.fillStyle = '#4a3524';
  for (const px of [260, 560, 860]) {
    ctx.fillRect(px, 500, 150, 16);
    ctx.fillRect(px + 8, 516, 10, 40);
    ctx.fillRect(px + 132, 516, 10, 40);
  }
  // altar glow
  lampGlow(ctx, 1010, 300, 150, isBeaconLit(state, 'sanctuary'));
  lampGlow(ctx, 800, 380, 110, isBeaconLit(state, 'votive'));
  // votive candles
  ctx.fillStyle = '#c9a86a';
  for (let i = 0; i < 5; i++) ctx.fillRect(770 + i * 14, 400, 8, 26);
  if (isBeaconLit(state, 'votive')) {
    ctx.fillStyle = PALETTE.amber;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(774 + i * 14, 394, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintCliff(ctx, state) {
  sky(ctx, '#1b2a52', '#3a4a7d', '#a87a6a');
  stars(ctx, 80, 4242);
  moon(ctx, 170, 80);
  sea(ctx, 420);
  // cliffs
  ctx.fillStyle = '#3a3348';
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  ctx.lineTo(0, 470);
  ctx.lineTo(420, 400);
  ctx.lineTo(900, 430);
  ctx.lineTo(1280, 380);
  ctx.lineTo(1280, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // path
  ctx.fillStyle = '#5a4a3a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(1280, 500);
  ctx.lineTo(1280, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // lighthouse silhouette far right
  ctx.fillStyle = '#232a40';
  ctx.fillRect(1150, 180, 44, 200);
  ctx.beginPath();
  ctx.moveTo(1144, 180);
  ctx.lineTo(1172, 150);
  ctx.lineTo(1200, 180);
  ctx.fill();
  // brazier
  ctx.fillStyle = '#2a2d38';
  ctx.beginPath();
  ctx.moveTo(1050, 440);
  ctx.lineTo(1130, 440);
  ctx.lineTo(1110, 480);
  ctx.lineTo(1070, 480);
  ctx.closePath();
  ctx.fill();
  if (isBeaconLit(state, 'brazier')) {
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.moveTo(1064, 440);
    ctx.quadraticCurveTo(1090, 380, 1116, 440);
    ctx.closePath();
    ctx.fill();
    lampGlow(ctx, 1090, 420, 170, true);
  }
  // a lone pine
  ctx.fillStyle = '#1d3325';
  ctx.beginPath();
  ctx.moveTo(120, 470);
  ctx.lineTo(70, 360);
  ctx.lineTo(170, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(112, 470, 16, 40);
}

function paintLighthouse(ctx, state) {
  sky(ctx, '#141a30', '#2c3550', '#4a3a68');
  stars(ctx, 90, 999);
  moon(ctx, 1120, 80);
  // round room wall
  ctx.fillStyle = '#3a3f4d';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#2c303c';
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 170, 0, 10, SCENE_H);
  // arched windows with the sea beyond
  for (const wx of [150, 1050]) {
    ctx.fillStyle = '#22395e';
    ctx.beginPath();
    ctx.moveTo(wx, 300);
    ctx.lineTo(wx, 140);
    ctx.arc(wx + 45, 140, 45, Math.PI, 0);
    ctx.lineTo(wx + 90, 300);
    ctx.closePath();
    ctx.fill();
  }
  // floor
  ctx.fillStyle = '#2a2d38';
  ctx.fillRect(0, 480, VIEW_W, SCENE_H - 480);
  // spiral stair hint
  ctx.strokeStyle = '#4a4d57';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(60, 480);
  ctx.quadraticCurveTo(200, 380, 60, 280);
  ctx.stroke();
  // the great lamp housing
  ctx.fillStyle = '#1d2739';
  ctx.fillRect(790, 180, 120, 150);
  ctx.fillStyle = isBeaconLit(state, 'greatlamp') ? '#ffe9a8' : '#3a3a3a';
  ctx.beginPath();
  ctx.arc(850, 255, 44, 0, Math.PI * 2);
  ctx.fill();
  if (isBeaconLit(state, 'greatlamp')) {
    const g = ctx.createLinearGradient(850, 255, 1280, 200);
    g.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    g.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(850, 255);
    ctx.lineTo(1280, 120);
    ctx.lineTo(1280, 380);
    ctx.closePath();
    ctx.fill();
    lampGlow(ctx, 850, 255, 260, true);
  }
  // the bell
  ctx.fillStyle = '#8a6f3d';
  ctx.beginPath();
  ctx.moveTo(1050, 260);
  ctx.quadraticCurveTo(1080, 200, 1110, 260);
  ctx.lineTo(1100, 320);
  ctx.lineTo(1060, 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(1078, 320, 4, 60);
}

function paintScene(ctx, state) {
  const id = state.scene;
  if (id === 'dock') paintDock(ctx, state);
  else if (id === 'market') paintMarket(ctx, state);
  else if (id === 'chapel') paintChapel(ctx, state);
  else if (id === 'cliff') paintCliff(ctx, state);
  else paintLighthouse(ctx, state);
}

function drawHotspots(ctx, state) {
  const t = Date.now() / 500;
  const scene = SCENES.find((s) => s.id === state.scene);
  for (const h of scene.hotspots) {
    if (h.kind === 'item' && hasItem(state, h.item)) continue;
    const pulse = 0.55 + 0.25 * Math.sin(t + h.x);
    ctx.strokeStyle = `rgba(255, 179, 71, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 179, 71, ${pulse})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const e of scene.exits) {
    ctx.fillStyle = 'rgba(255, 179, 71, 0.85)';
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - 18);
    ctx.lineTo(e.x + 22, e.y);
    ctx.lineTo(e.x, e.y + 18);
    ctx.closePath();
    ctx.fill();
  }
  // hover label
  if (state.hover) {
    const h = state.hover;
    ctx.font = 'bold 17px Georgia, serif';
    const w = ctx.measureText(h.label).width + 22;
    ctx.fillStyle = 'rgba(20, 26, 46, 0.92)';
    rr(ctx, h.x - w / 2, h.y - h.r - 40, w, 28, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, h.x, h.y - h.r - 25);
  }
}

function drawNPCs(ctx, state) {
  const scene = SCENES.find((s) => s.id === state.scene);
  const colors = {
    bram: '#8a6f4d', ferryman: '#4d6f8a', miri: '#7a4d8a', tobin: '#4d8a5f',
    hessa: '#a33d3d', anselm: '#5f6a8a', mag: '#6f8a4d', pip: '#d8d8d8', warden: '#9a8a5f',
  };
  for (const h of scene.hotspots) {
    if (h.kind !== 'npc') continue;
    const c = colors[h.id] || '#888888';
    if (h.id === 'pip') {
      // a gull, not a person
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 26, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(h.x + 22, h.y - 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ember;
      ctx.beginPath();
      ctx.moveTo(h.x + 30, h.y - 8);
      ctx.lineTo(h.x + 40, h.y - 5);
      ctx.lineTo(h.x + 30, h.y - 3);
      ctx.fill();
    } else {
      figure(ctx, h.x, h.y, '#e8c9a0', c, 1);
    }
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(242, 230, 201, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText(h.label, h.x, h.y + 26);
  }
}

function drawGlyph(ctx, glyph, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = PALETTE.parchment;
  ctx.fillStyle = PALETTE.parchment;
  ctx.lineWidth = 2;
  if (glyph === 'lantern') {
    ctx.strokeRect(-8, -10, 16, 20);
    ctx.beginPath();
    ctx.arc(0, -13, 6, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'notebook') {
    ctx.strokeRect(-10, -12, 20, 24);
    for (let i = -6; i <= 6; i += 6) {
      ctx.beginPath();
      ctx.moveTo(-6, i);
      ctx.lineTo(6, i);
      ctx.stroke();
    }
  } else if (glyph === 'flint') {
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-4, -10);
    ctx.lineTo(10, -6);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
  } else if (glyph === 'oil') {
    ctx.strokeRect(-8, -6, 16, 16);
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(14, -10);
    ctx.stroke();
  } else if (glyph === 'needle') {
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(12, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-12, 8, 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (glyph === 'wick') {
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.quadraticCurveTo(0, -12, 10, -8);
    ctx.stroke();
  } else if (glyph === 'feather') {
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.quadraticCurveTo(-12, -12, 10, -10);
    ctx.quadraticCurveTo(12, 8, -10, 10);
    ctx.fill();
  } else if (glyph === 'matchbox') {
    ctx.strokeRect(-11, -7, 22, 14);
    ctx.fillRect(-11, -7, 22, 4);
  } else if (glyph === 'candle') {
    ctx.fillRect(-4, -4, 8, 16);
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(0, -9, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'coal') {
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.lineTo(-2, -10);
    ctx.lineTo(10, -4);
    ctx.lineTo(8, 10);
    ctx.closePath();
    ctx.fill();
  } else if (glyph === 'chart') {
    ctx.strokeRect(-11, -12, 22, 24);
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.quadraticCurveTo(0, -8, 7, 4);
    ctx.stroke();
  } else if (glyph === 'glass') {
    ctx.beginPath();
    ctx.moveTo(-7, 12);
    ctx.quadraticCurveTo(-10, -12, 0, -12);
    ctx.quadraticCurveTo(10, -12, 7, 12);
    ctx.closePath();
    ctx.stroke();
  } else if (glyph === 'key') {
    ctx.beginPath();
    ctx.arc(-4, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(9, 0);
    ctx.lineTo(9, 6);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.ui;
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 18, INVENTORY_Y + 22);
  const slotW = 64;
  const slotH = 64;
  const startX = 120;
  state.inventory.forEach((item, i) => {
    const x = startX + i * (slotW + 10);
    const y = INVENTORY_Y + 16;
    const selected = state.selected === item;
    ctx.fillStyle = selected ? 'rgba(255, 179, 71, 0.35)' : 'rgba(255, 255, 255, 0.07)';
    rr(ctx, x, y, slotW, slotH, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.amber : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 3 : 1;
    rr(ctx, x, y, slotW, slotH, 8);
    ctx.stroke();
    const glyph = ITEMS[item] ? ITEMS[item].glyph : 'flint';
    drawGlyph(ctx, glyph, x + slotW / 2, y + slotH / 2 - 6, 1.1);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = PALETTE.parchment;
    ctx.textAlign = 'center';
    const name = ITEMS[item].name;
    ctx.fillText(name.length > 14 ? name.slice(0, 13) + '…' : name, x + slotW / 2, y + slotH - 8);
  });
  // objective on the right
  const n = beaconCount(state);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.textAlign = 'right';
  ctx.fillText(`Beacons ${n} / 6`, VIEW_W - 24, INVENTORY_Y + 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 230, 201, 0.85)';
  ctx.fillText('Light them all before dawn', VIEW_W - 24, INVENTORY_Y + 58);
  if (state.selected) {
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = PALETTE.amber;
    ctx.textAlign = 'left';
    ctx.fillText(`Holding: ${ITEMS[state.selected].name} — click a lamp or a person to use it.`, 18, INVENTORY_Y + 78);
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const d = state.dialogue;
  const y = SCENE_H;
  ctx.fillStyle = 'rgba(20, 26, 46, 0.95)';
  ctx.fillRect(0, y, VIEW_W, DIALOGUE_H);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, y, VIEW_W, 2);
  const line = d.lines[d.index];
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (d.speaker) ctx.fillText(d.speaker, 24, y + 26);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  wrapText(ctx, line, 24, y + (d.speaker ? 52 : 34), VIEW_W - 120, 22);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 230, 201, 0.6)';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', VIEW_W - 24, y + DIALOGUE_H - 12);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawHUD(ctx, state) {
  const scene = SCENES.find((s) => s.id === state.scene);
  ctx.fillStyle = 'rgba(20, 26, 46, 0.75)';
  rr(ctx, 14, 12, 250, 52, 8);
  ctx.fill();
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.name, 28, 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 230, 201, 0.8)';
  ctx.fillText('Merrow — the night the light went out', 28, 50);
  // beacon dots
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < beaconCount(state) ? PALETTE.amber : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(VIEW_W - 30 - i * 26, 34, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEnding(ctx, state, ending) {
  ctx.fillStyle = 'rgba(10, 14, 28, 0.92)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(ending.title, VIEW_W / 2, 260);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '20px Georgia, serif';
  wrapTextCenter(ctx, ending.text, VIEW_W / 2, 340, 820, 30);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 230, 201, 0.7)';
  ctx.fillText('THE LAST LIGHT OF MERROW — thank you for playing. Refresh to play again.', VIEW_W / 2, 560);
}

function wrapTextCenter(ctx, text, cx, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  const flush = (l) => {
    ctx.fillText(l, cx, yy);
    yy += lh;
  };
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      flush(line);
      line = w;
    } else {
      line = test;
    }
  }
  flush(line);
}

export function render(ctx, game) {
  const { state } = game;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintScene(ctx, state);
  drawNPCs(ctx, state);
  if (!state.ended) {
    playerFigure(ctx, state.player.x, state.player.y, state.facing);
    drawHotspots(ctx, state);
  }
  drawHUD(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.ended && game.ending()) drawEnding(ctx, state, game.ending());
}
