// THE LAST LIGHT OF MERROW — input.
// One clear job: turn mouse and keyboard into game calls. Nothing else.

import { VIEW_W, VIEW_H, INVENTORY_Y, INVENTORY_H } from './config.js';

export function attachInput(canvas, game) {
  function toGameCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGameCoords(e);
    game.hoverAt(p.x, p.y);
    canvas.style.cursor = game.state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const p = toGameCoords(e);
    // Inventory strip clicks pick an item.
    if (p.y >= INVENTORY_Y && p.y <= INVENTORY_Y + INVENTORY_H) {
      const slotW = 64;
      const startX = 120;
      const idx = Math.floor((p.x - startX) / (slotW + 10));
      if (idx >= 0 && idx < game.state.inventory.length) {
        game.clickInventory(idx);
        return;
      }
    }
    game.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
      e.preventDefault();
    }
    game.keyDown(e.key);
  });
}
