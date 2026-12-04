// Ramuan Kata — everything the player sees: the cauldron, the tiles, the HUD, the screens.
// One job: drawing on the canvas. Nothing here changes the rules or listens to keys.
import { COLORS, GAME, RARE_VALUE } from './config.js';
import { PHASE_LOSE, PHASE_PLAY, PHASE_TITLE, PHASE_WIN, poolCount, wordText } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

/** Round a rectangle path on `ctx`. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The playfield: a 1280x480 stage, scaled to fit the canvas and centred. */
export function stage(ctx) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const s = Math.min(w / 1280, h / 480);
  const ox = (w - 1280 * s) / 2;
  const oy = (h - 480 * s) / 2;
  return { s, ox, oy };
}

/** Where the cauldron sits on the stage (its mouth, body and fire). */
function cauldronBox() {
  return { x: 48, y: 96, w: 560, h: 300 };
}

/** The tile grid inside the cauldron: 6 columns, 2 rows. */
export function tileGrid() {
  return { x: 88, y: 150, size: 74, gap: 12, cols: 6 };
}

/** The word bar and BREW button on the stage's right side. */
export function wordBarBox() {
  return { x: 660, y: 150, w: 572, h: 84 };
}

export function brewButtonBox() {
  return { x: 660, y: 252, w: 220, h: 64 };
}

/** The START button on the title screen. */
export function startButtonBox() {
  return { x: 846, y: 404, w: 200, h: 48 };
}

/** Draw the starry night behind everything. */
function drawBackground(ctx, st, elapsed) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, COLORS.bgDeep);
  g.addColorStop(1, COLORS.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 480);
  // A few fixed stars and a moon, so the night feels alive.
  ctx.fillStyle = '#e8ddff';
  const stars = [[90, 40], [220, 26], [420, 52], [700, 30], [900, 44], [1120, 28], [1240, 60], [60, 300], [1230, 320]];
  for (const [x, y] of stars) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(elapsed * 0.7 + x);
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f5eeda';
  ctx.beginPath();
  ctx.arc(1150, 70, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.bgDeep;
  ctx.beginPath();
  ctx.arc(1140, 62, 22, 0, Math.PI * 2);
  ctx.fill();
}

/** The HUD: title, score, potion flasks, fire timer. */
function drawHud(ctx, st, world) {
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('RAMUAN KATA', 48, 36);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Letter Cauldron', 48, 62);
  // Score.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`Score ${world.score}`, 860, 34);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`Best ${world.best}`, 860, 58);
  // Potion flasks: 3 to win.
  for (let i = 0; i < GAME.potionsToWin; i += 1) {
    const x = 900 + i * 52;
    const y = 22;
    const filled = i < world.potions;
    ctx.fillStyle = filled ? COLORS.brew : COLORS.panel;
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, 40, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 14, y);
    ctx.lineTo(x + 14, y - 8);
    ctx.lineTo(x + 26, y - 8);
    ctx.lineTo(x + 26, y);
    ctx.closePath();
    ctx.fill();
    if (filled) {
      ctx.fillStyle = COLORS.brewGlow;
      ctx.beginPath();
      ctx.arc(x + 20, y + 13, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = COLORS.dim;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Potions ${world.potions}/${GAME.potionsToWin}`, 900, 62);
  // Fire timer: a bar that drains as the fire dies.
  const barX = 1070;
  const barW = 162;
  const frac = Math.max(0, world.timeLeft / GAME.fireSeconds);
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, barX, 22, barW, 26, 8);
  ctx.fill();
  ctx.fillStyle = frac < 0.2 ? COLORS.danger : COLORS.fire;
  if (frac > 0) {
    roundRect(ctx, barX + 2, 24, (barW - 4) * frac, 22, 6);
    ctx.fill();
  }
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, barX, 22, barW, 26, 8);
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.ceil(world.timeLeft)}s`, barX + barW / 2, 36);
  ctx.restore();
}

/** The fire under the cauldron: three licking flames. */
function drawFire(ctx, st, world, elapsed) {
  const box = cauldronBox();
  ctx.save();
  const baseY = box.y + box.h + 8;
  const flames = [
    { x: box.x + 120, h: 46, w: 60 },
    { x: box.x + 250, h: 62, w: 76 },
    { x: box.x + 380, h: 44, w: 58 },
  ];
  for (let i = 0; i < flames.length; i += 1) {
    const f = flames[i];
    const sway = Math.sin(elapsed * 3 + i * 2.1) * 8;
    const h = f.h * (0.85 + 0.15 * Math.sin(elapsed * 5 + i * 1.7));
    ctx.fillStyle = i === 1 ? COLORS.fire : COLORS.fireDeep;
    ctx.beginPath();
    ctx.moveTo(f.x - f.w / 2 + sway, baseY);
    ctx.quadraticCurveTo(f.x - f.w / 4 + sway, baseY - h * 0.6, f.x + sway, baseY - h);
    ctx.quadraticCurveTo(f.x + f.w / 4 + sway, baseY - h * 0.6, f.x + f.w / 2 + sway, baseY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = COLORS.fireBright;
  ctx.beginPath();
  ctx.moveTo(box.x + 240, baseY);
  ctx.quadraticCurveTo(box.x + 265, baseY - 26, box.x + 280, baseY - 34);
  ctx.quadraticCurveTo(box.x + 300, baseY - 22, box.x + 320, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The cauldron: iron pot, green brew, rising bubbles. */
function drawCauldron(ctx, st, world, elapsed) {
  const box = cauldronBox();
  ctx.save();
  // Pot body.
  const body = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
  body.addColorStop(0, '#3a2560');
  body.addColorStop(1, '#1c1033');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(box.x + 20, box.y + 40);
  ctx.lineTo(box.x + box.w - 20, box.y + 40);
  ctx.quadraticCurveTo(box.x + box.w - 6, box.y + box.h - 60, box.x + box.w - 90, box.y + box.h);
  ctx.lineTo(box.x + 90, box.y + box.h);
  ctx.quadraticCurveTo(box.x + 6, box.y + box.h - 60, box.x + 20, box.y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Rim.
  ctx.fillStyle = '#4a2a72';
  ctx.beginPath();
  ctx.ellipse(box.x + box.w / 2, box.y + 40, box.w / 2, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Green brew surface with rising bubbles.
  ctx.fillStyle = COLORS.brewDeep;
  ctx.beginPath();
  ctx.ellipse(box.x + box.w / 2, box.y + 40, box.w / 2 - 16, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brew;
  const bubbles = [
    [0.22, 0.3], [0.38, 0.62], [0.55, 0.18], [0.7, 0.5], [0.84, 0.32], [0.47, 0.8], [0.63, 0.72],
  ];
  for (let i = 0; i < bubbles.length; i += 1) {
    const [fx, fy] = bubbles[i];
    const bob = ((elapsed * 0.35 + fy) % 1) * 14;
    ctx.globalAlpha = 0.55 + 0.3 * Math.sin(elapsed * 2 + i);
    ctx.beginPath();
    ctx.arc(box.x + box.w * fx, box.y + 40 - bob * 0.4, 5 + (i % 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Handles.
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(box.x + 8, box.y + 90, 26, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(box.x + box.w - 8, box.y + 90, 26, Math.PI * 1.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.restore();
}

/** One letter tile, bobbing gently; used tiles sit dimmed in the word. */
function drawTile(ctx, st, tile, x, y, size, elapsed, dimmed) {
  const bob = Math.sin(elapsed * 1.6 + tile.id * 1.3) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  const rare = tile.value >= RARE_VALUE;
  ctx.fillStyle = dimmed ? COLORS.tileUsed : COLORS.tile;
  ctx.strokeStyle = rare ? COLORS.gold : COLORS.tileEdge;
  ctx.lineWidth = rare ? 4 : 2;
  roundRect(ctx, 0, 0, size, size, 10);
  ctx.fill();
  ctx.stroke();
  if (rare) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', size / 2, 14);
  }
  ctx.fillStyle = dimmed ? COLORS.dim : '#2b1a3e';
  ctx.font = `bold ${Math.floor(size * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.letter, size / 2, size / 2 + (rare ? 4 : 0));
  ctx.font = `bold ${Math.floor(size * 0.2)}px Georgia, serif`;
  ctx.textAlign = 'right';
  ctx.fillText(String(tile.value), size - 7, size - 8);
  ctx.restore();
}

/** The pot's letters: a grid inside the cauldron mouth. */
function drawPool(ctx, st, world, elapsed) {
  const grid = tileGrid();
  for (let i = 0; i < world.pool.length; i += 1) {
    const tile = world.pool[i];
    const col = i % grid.cols;
    const row = Math.floor(i / grid.cols);
    const x = grid.x + col * (grid.size + grid.gap);
    const y = grid.y + row * (grid.size + grid.gap);
    drawTile(ctx, st, tile, x, y, grid.size, elapsed, tile.used);
  }
  ctx.save();
  ctx.fillStyle = COLORS.dim;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Letters in the pot: ${poolCount(world)} — gold ★ letters are rare and brew strong`, 88, 330);
  ctx.restore();
}

/** The word being spelled, the BREW button and the message line. */
function drawWordBar(ctx, st, world, elapsed) {
  const bar = wordBarBox();
  const btn = brewButtonBox();
  ctx.save();
  ctx.textBaseline = 'middle';
  // Word panel.
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fill();
  ctx.stroke();
  const text = wordText(world);
  if (text === '') {
    ctx.fillStyle = COLORS.dim;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Type or click letters…', bar.x + 22, bar.y + bar.h / 2);
  } else {
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'left';
    let x = bar.x + 22;
    for (const ch of text) {
      ctx.fillText(ch, x, bar.y + bar.h / 2);
      x += ctx.measureText(ch).width + 6;
    }
    const caret = 0.5 + 0.5 * Math.sin(elapsed * 5);
    ctx.fillStyle = `rgba(242, 193, 78, ${caret.toFixed(2)})`;
    ctx.fillRect(x + 2, bar.y + 16, 4, bar.h - 32);
  }
  // BREW button.
  const ready = text.length >= GAME.minWord;
  ctx.fillStyle = ready ? COLORS.brew : '#3d2f5c';
  ctx.strokeStyle = ready ? COLORS.brewGlow : COLORS.panelEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ready ? '#0f2b12' : COLORS.dim;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BREW  ⏎', btn.x + btn.w / 2, btn.y + btn.h / 2);
  // What the brew is worth, before it happens.
  ctx.fillStyle = COLORS.dim;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Enter brews • Backspace undoes a letter • Esc clears the word', btn.x + btn.w + 18, btn.y + 22);
  ctx.fillText('Brew 3 potions before the fire dies. Letters you brew are gone —', btn.x + btn.w + 18, btn.y + 46);
  ctx.fillText('the pot only trickles new ones back. Rare ★ letters brew strong.', btn.x + btn.w + 18, btn.y + 66 - 4);
  // Message line.
  if (world.message !== '') {
    ctx.fillStyle = world.messageKind === 'bad' ? COLORS.danger : world.messageKind === 'ok' ? COLORS.ok : COLORS.ink;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(world.message, bar.x, 344);
  }
  ctx.restore();
}

/** The brew flash: a burst of light and the brewed word's points. */
function drawFlash(ctx, st, world) {
  if (world.flash <= 0) return;
  const a = Math.min(1, world.flash);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = COLORS.brewGlow;
  ctx.lineWidth = 4;
  const cx = 940;
  const cy = 190;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, (1.2 - world.flash) * 160 + i * 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.brewGlow;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`+${world.flashPoints}`, cx, cy - 8);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${world.flashWord} — ${world.flashTier}`, cx, cy + 28);
  ctx.restore();
}

/** The title screen: the name, the cauldron, and how to play. */
function drawTitle(ctx, st, world, elapsed) {
  drawCauldron(ctx, st, world, elapsed);
  drawPool(ctx, st, world, elapsed);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('RAMUAN KATA', 940, 130);
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('— Letter Cauldron —', 940, 172);
  // How-to-play panel.
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 660, 200, 572, 196, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('How to play', 686, 226);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = COLORS.dim;
  const lines = [
    'Letters bubble in the cauldron. Type or click them to spell a word.',
    'Press Enter (or BREW) to brew it into a potion.',
    'The twist: brewed letters are CONSUMED — the pot only trickles',
    'new ones back, so spend your letters wisely.',
    'Rare gold ★ letters (J Q X Z K) brew STRONG potions worth more.',
    'Brew 3 potions before the fire burns out (120 seconds).',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 686, 254 + i * 22));
  // START button, pulsing gently.
  const btn = startButtonBox();
  const pulse = 0.6 + 0.4 * Math.sin(elapsed * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.brew;
  ctx.strokeStyle = COLORS.brewGlow;
  ctx.lineWidth = 3;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f2b12';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶  START', btn.x + btn.w / 2, btn.y + btn.h / 2);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.dim;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('or press ENTER', 946, 470);
  ctx.restore();
}

/** The end screens: win or lose, with the score and the words brewed. */
function drawEnd(ctx, st, world, won) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 6, 32, 0.82)';
  ctx.fillRect(0, 0, 1280, 480);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? COLORS.brewGlow : COLORS.fire;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(won ? 'THE CAULDRON SINGS!' : 'The fire died…', 640, 130);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '24px Georgia, serif';
  ctx.fillText(
    won
      ? `Three potions brewed — the witch is pleased.`
      : `Only ${world.potions} of ${GAME.potionsToWin} potions brewed before the fire went out.`,
    640,
    186,
  );
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`Score ${world.score}   •   Best ${world.best}`, 640, 240);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '19px Georgia, serif';
  const words = world.brewedWords.length > 0 ? world.brewedWords.join('  •  ') : 'no potions brewed';
  ctx.fillText(`Potions brewed: ${words}`, 640, 286);
  ctx.fillStyle = COLORS.brewGlow;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Press ENTER to brew again', 640, 350);
  ctx.restore();
}

/** The whole frame: background, HUD, and the screen for the world's phase. */
export function draw(ctx, world, elapsed) {
  const st = stage(ctx);
  // One transform for the whole frame: every helper draws in 1280x480 stage coordinates.
  ctx.save();
  ctx.translate(st.ox, st.oy);
  ctx.scale(st.s, st.s);
  drawBackground(ctx, st, elapsed);
  drawHud(ctx, st, world);
  drawFire(ctx, st, world, elapsed);
  if (world.phase === PHASE_TITLE) {
    drawTitle(ctx, st, world, elapsed);
  } else if (world.phase === PHASE_WIN) {
    drawCauldron(ctx, st, world, elapsed);
    drawPool(ctx, st, world, elapsed);
    drawWordBar(ctx, st, world, elapsed);
    drawEnd(ctx, st, world, true);
  } else if (world.phase === PHASE_LOSE) {
    drawCauldron(ctx, st, world, elapsed);
    drawPool(ctx, st, world, elapsed);
    drawWordBar(ctx, st, world, elapsed);
    drawEnd(ctx, st, world, false);
  } else {
    drawCauldron(ctx, st, world, elapsed);
    drawPool(ctx, st, world, elapsed);
    drawWordBar(ctx, st, world, elapsed);
    drawFlash(ctx, st, world);
  }
  ctx.restore();
}
