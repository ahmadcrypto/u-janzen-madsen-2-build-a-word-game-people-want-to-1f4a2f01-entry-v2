// Ramuan Kata — the cauldron's rules: the pool, the word, the fire, the potions.
// One job: game state and what a move does. Nothing here draws or listens to keys.
import { BAG, BREW_TIERS, GAME, LETTER_VALUE, RARE_VALUE } from './config.js';
import { pick } from './random.js';
import { firstFormableWord, isWord, wordPoints } from './words.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_WIN = 'win';
export const PHASE_LOSE = 'lose';

/** A fresh letter tile, drawn from the bag by `rng`. */
function drawTile(rng, id) {
  const bag = [];
  for (const [letter, count] of BAG) {
    for (let i = 0; i < count; i += 1) bag.push(letter);
  }
  const letter = pick(rng, bag);
  return { id, letter, value: LETTER_VALUE[letter], used: false, born: 0 };
}

/** A fresh world: title screen, a full pot, the fire lit, no potions yet. */
export function newWorld(rng) {
  const world = {
    rng,
    phase: PHASE_TITLE,
    pool: [],
    word: [],
    score: 0,
    best: 0,
    potions: 0,
    timeLeft: GAME.fireSeconds,
    trickle: GAME.trickleSeconds,
    message: '',
    messageKind: '',
    messageTime: 0,
    flash: 0,
    flashWord: '',
    flashPoints: 0,
    flashTier: '',
    brewedWords: [],
    nextId: 1,
    elapsed: 0,
  };
  for (let i = 0; i < GAME.poolStart; i += 1) world.pool.push(drawTile(rng, world.nextId++));
  return world;
}

/** Start again from the title screen, keeping the best score. */
export function resetWorld(world) {
  const best = Math.max(world.best, world.score);
  const fresh = newWorld(world.rng);
  fresh.best = best;
  return fresh;
}

/** The word the player has spelled so far, as a string. */
export function wordText(world) {
  return world.word.map((t) => t.letter).join('');
}

/** How many letters sit in the pot right now. */
export function poolCount(world) {
  return world.pool.length;
}

/** Say something to the player for a few seconds (kind: '', 'ok' or 'bad'). */
function say(world, text, kind) {
  world.message = text;
  world.messageKind = kind;
  world.messageTime = 3;
}

/** A letter bubbles into the pot, if there is room. */
export function bubbleIn(world) {
  if (world.pool.length >= GAME.poolMax) return;
  const tile = drawTile(world.rng, world.nextId++);
  tile.born = world.elapsed;
  world.pool.push(tile);
}

/** Take one unused tile of `letter` from the pot into the word; false when the pot lacks it. */
export function addLetter(world, letter) {
  if (world.phase !== PHASE_PLAY) return false;
  if (world.word.length >= GAME.maxWord) return false;
  const tile = world.pool.find((t) => t.letter === letter && !t.used);
  if (!tile) return false;
  tile.used = true;
  world.word.push(tile);
  return true;
}

/** Drop the last letter of the word back into the pot. */
export function removeLast(world) {
  const tile = world.word.pop();
  if (tile) tile.used = false;
  return tile !== undefined;
}

/** Empty the word, returning every letter to the pot. */
export function clearWord(world) {
  while (world.word.length > 0) removeLast(world);
}

/** The tier a brew's points earn: its name and bonus. */
function brewTier(points) {
  for (const tier of BREW_TIERS) {
    if (points >= tier.min) return tier;
  }
  return BREW_TIERS[BREW_TIERS.length - 1];
}

/**
 * Brew the word: it must be long enough, a real potion word, and spelled from the pot.
 * On success the letters are consumed, a potion is brewed and new letters bubble in.
 * Returns true when a potion was brewed.
 */
export function brew(world) {
  if (world.phase !== PHASE_PLAY) return false;
  const word = wordText(world);
  if (word.length < GAME.minWord) {
    say(world, `Too short — brew words of ${GAME.minWord} letters or more.`, 'bad');
    return false;
  }
  if (!isWord(word)) {
    say(world, `"${word}" is no potion word I know.`, 'bad');
    return false;
  }
  const points = wordPoints(word);
  const tier = brewTier(points);
  const total = points + tier.bonus;
  world.score += total;
  world.potions += 1;
  world.brewedWords.push(word);
  world.flash = 1.2;
  world.flashWord = word;
  world.flashPoints = total;
  world.flashTier = tier.name;
  // The twist: the letters are gone for good — the pot is thinner now.
  world.pool = world.pool.filter((t) => !t.used);
  world.word = [];
  for (let i = 0; i < GAME.brewRefill; i += 1) bubbleIn(world);
  const rare = total >= 30 ? ' — the rare letters sing!' : '';
  say(world, `BREWED "${word}"! +${total} — a ${tier.name.toLowerCase()}${rare}`, 'ok');
  if (world.potions >= GAME.potionsToWin) {
    world.phase = PHASE_WIN;
    world.best = Math.max(world.best, world.score);
  }
  return true;
}

/** The best word the pot can form right now (a hint for stuck players and staged shots). */
export function hintWord(world) {
  return firstFormableWord(world.pool.map((t) => t.letter));
}

/**
 * One fixed step of the game: the fire burns down, letters trickle in, messages fade.
 * Returns nothing; the phase changes to lose when the fire dies.
 */
export function step(world, dt) {
  world.elapsed += dt;
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt);
  if (world.messageTime > 0) {
    world.messageTime -= dt;
    if (world.messageTime <= 0) world.message = '';
  }
  if (world.phase !== PHASE_PLAY) return;
  world.timeLeft -= dt;
  world.trickle -= dt;
  if (world.trickle <= 0) {
    world.trickle = GAME.trickleSeconds;
    bubbleIn(world);
  }
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.phase = PHASE_LOSE;
    world.best = Math.max(world.best, world.score);
  }
}
