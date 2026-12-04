// Ramuan Kata — boot and the game loop: size the canvas, stage a screenshot
// (?shot=start|play|brew|win) or start the real game, then step and draw.
// One job: wiring the pieces together. The rules live in world.js, the pictures in render.js.
import { makeRng, seedFromUrl } from './random.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { newWorld, step } from './world.js';
import { stageShot } from './shots.js';
import { playSound } from './audio.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

/** Fit the canvas to the window (crisp on high-density screens). */
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

const world = newWorld(makeRng(seedFromUrl()));
const shot = new URLSearchParams(window.location.search).get('shot');

if (shot !== null) {
  // A screenshot scene: play the real rules forward, then draw one still frame.
  stageShot(shot, world);
  draw(ctx, world, 2.5);
  status.textContent = `Ramuan Kata — screenshot scene ${shot}.`;
} else {
  const holder = attachInput(canvas, ctx, world, (name) => playSound(name));
  let last = performance.now();
  let acc = 0;
  let lastStatus = '';
  const frame = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      step(holder.world, STEP);
      acc -= STEP;
    }
    draw(ctx, holder.world, now / 1000);
    const w = holder.world;
    const line = `${w.phase}: score ${w.score}, potions ${w.potions} of 3, ${Math.ceil(w.timeLeft)} seconds of fire left.`;
    if (line !== lastStatus) {
      lastStatus = line;
      status.textContent = line;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
