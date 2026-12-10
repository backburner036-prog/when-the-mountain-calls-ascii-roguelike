// main.js — one job: boot the game. Read the seed and the shot from the URL,
// build the game (or a staged screenshot state), draw it, and wire the keys.
//   ?seed=123        a fixed seed (a number, or any text — hashed)
//   ?shot=start|play|changed|end   a screenshot state, rendered by the game
import { createGame } from './game.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { buildShotGame } from './shots.js';
import { seedFromText } from './random.js';

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam === null ? (Date.now() % 2147483647) : (/^\d+$/.test(seedParam) ? Number(seedParam) >>> 0 : seedFromText(seedParam));
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = shot ? buildShotGame(shot, seed) : createGame(seed);

function redraw() {
  render(ctx, game);
  const status = document.getElementById('status');
  if (status) status.textContent = game.log[game.log.length - 1] || '';
}

attachInput(game, redraw);
redraw();
