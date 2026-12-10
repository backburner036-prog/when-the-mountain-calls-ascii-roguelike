// input.js — one job: keyboard turns. One keydown is one turn (or one choice
// in an encounter); held keys do not repeat a turn, so the game stays
// turn-based even when a key is held down.
import { handleKey } from './game.js';

export function attachInput(game, redraw) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const moved = handleKey(game, event.key);
    if (moved) {
      event.preventDefault();
      redraw();
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
  });
}
