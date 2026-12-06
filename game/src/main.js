// THE LAST LIGHT OF MERROW — bootstrap.
// One clear job: start the engine, run the frame loop, and expose the game
// for the maker's screenshot script (window.__merrow).

import { VIEW_W, VIEW_H } from './config.js';
import { createGame } from './engine.js';
import { render } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const game = createGame();
window.__merrow = game;
attachInput(canvas, game);
game.start();

let last = 0;
function frame(now) {
  const walking = game.stepWalk();
  // The walk tween and the hotspot pulse both move with time, so repaint
  // every frame; the canvas is small and the scene is cheap.
  render(ctx, game);
  void walking;
  void last;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
