// Ramuan Kata — ears and hands: keyboard letters, mouse clicks on tiles and buttons.
// One job: turning key presses and clicks into game moves. Nothing here draws or brews.
import { brewButtonBox, stage, startButtonBox, tileGrid } from './render.js';
import { addLetter, brew, clearWord, PHASE_LOSE, PHASE_PLAY, PHASE_TITLE, PHASE_WIN, removeLast, resetWorld } from './world.js';

/** The tile grid's rectangles, in stage coordinates, one per pool tile. */
function tileRects(world) {
  const grid = tileGrid();
  return world.pool.map((tile, i) => {
    const col = i % grid.cols;
    const row = Math.floor(i / grid.cols);
    return {
      tile,
      x: grid.x + col * (grid.size + grid.gap),
      y: grid.y + row * (grid.size + grid.gap),
      size: grid.size,
    };
  });
}

/** Is stage point (x, y) inside the rectangle? */
function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + (rect.w ?? rect.size) && y >= rect.y && y <= rect.y + (rect.h ?? rect.size);
}

/** A click's client coordinates, turned into stage coordinates. */
function toStage(canvas, ctx, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = ((clientX - rect.left) / rect.width) * canvas.width;
  const py = ((clientY - rect.top) / rect.height) * canvas.height;
  const st = stage(ctx);
  return { x: (px - st.ox) / st.s, y: (py - st.oy) / st.s };
}

/**
 * Wire the keyboard and mouse to `world`, calling `onEvent(name)` after each move
 * (so the boot can play a sound). Returns the world the input now drives, since a
 * restart swaps it for a fresh one.
 */
export function attachInput(canvas, ctx, world, onEvent) {
  let current = world;

  const start = () => {
    if (current.phase === PHASE_TITLE) {
      current.phase = PHASE_PLAY;
      onEvent('start');
    }
  };
  const restart = () => {
    current = resetWorld(current);
    current.phase = PHASE_PLAY;
    onEvent('start');
  };

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (current.phase === PHASE_TITLE) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        start();
      }
      return;
    }
    if (current.phase === PHASE_WIN || current.phase === PHASE_LOSE) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        restart();
      }
      return;
    }
    if (key === 'Enter') {
      event.preventDefault();
      if (brew(current)) onEvent('brew');
      else onEvent('error');
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      if (removeLast(current)) onEvent('blip');
      return;
    }
    if (key === 'Escape') {
      clearWord(current);
      onEvent('blip');
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      if (addLetter(current, key.toUpperCase())) onEvent('blip');
      return;
    }
  });

  canvas.addEventListener('click', (event) => {
    const pos = toStage(canvas, ctx, event.clientX, event.clientY);
    if (current.phase === PHASE_TITLE) {
      start();
      return;
    }
    if (current.phase === PHASE_WIN || current.phase === PHASE_LOSE) {
      restart();
      return;
    }
    // A pool tile: click it into the word, or click a used one back out.
    for (const rect of tileRects(current)) {
      if (inside(pos.x, pos.y, rect)) {
        if (rect.tile.used) {
          const at = current.word.indexOf(rect.tile);
          if (at >= 0) {
            current.word.splice(at, 1);
            rect.tile.used = false;
            onEvent('blip');
          }
        } else if (addLetter(current, rect.tile.letter)) {
          onEvent('blip');
        }
        return;
      }
    }
    // The BREW button.
    if (inside(pos.x, pos.y, brewButtonBox())) {
      if (brew(current)) onEvent('brew');
      else onEvent('error');
      return;
    }
    // The START button, if the title ever shows one.
    if (inside(pos.x, pos.y, startButtonBox())) {
      start();
    }
  });

  return {
    get world() {
      return current;
    },
    set world(next) {
      current = next;
    },
  };
}
