// Ramuan Kata — the screenshot scenes behind ?shot=start|play|brew|win.
// One job: staging a frame. Each scene plays the real rules forward from a fresh
// world with the seeded generator, so the same seed always gives the same frame.
import { RARE_VALUE } from './config.js';
import { WORDS, letterPoints } from './words.js';
import { addLetter, brew, bubbleIn, PHASE_PLAY, PHASE_TITLE } from './world.js';

/** Can `pool` spell `word`? (letter counts, not just presence). */
function formable(word, pool) {
  const counts = {};
  for (const ch of pool) counts[ch] = (counts[ch] ?? 0) + 1;
  for (const ch of word) {
    if ((counts[ch] ?? 0) <= 0) return false;
    counts[ch] -= 1;
  }
  return true;
}

/**
 * The best word the pool can form: long words with rare letters first, so staged
 * brews show the game's strong potions, not its shortest ones.
 */
function bestFormableWord(pool) {
  let best = null;
  let bestScore = -1;
  for (const word of WORDS) {
    if (word.length < 3 || !formable(word, pool)) continue;
    let points = 0;
    let rare = false;
    for (const ch of word) {
      points += letterPoints(ch);
      if (letterPoints(ch) >= RARE_VALUE) rare = true;
    }
    const score = points + (rare ? 25 : 0) + word.length * 2;
    if (score > bestScore) {
      bestScore = score;
      best = word;
    }
  }
  return best;
}

/** Brew the best word the pot can form, topping the pot up until one fits. */
function brewBest(world) {
  let word = bestFormableWord(world.pool.map((t) => t.letter));
  let guard = 0;
  while (word === null && guard < 12) {
    bubbleIn(world);
    guard += 1;
    word = bestFormableWord(world.pool.map((t) => t.letter));
  }
  if (word === null) return false;
  for (const ch of word) addLetter(world, ch);
  return brew(world);
}

/**
 * Set `world` to the named scene (start, play, brew or win; any other name is start).
 * The world is played forward with its own seeded generator, so the frame is what a
 * short game really looks like.
 */
export function stageShot(name, world) {
  if (name === 'win') {
    world.phase = PHASE_PLAY;
    brewBest(world);
    brewBest(world);
    brewBest(world);
    return world;
  }
  if (name === 'brew') {
    world.phase = PHASE_PLAY;
    brewBest(world);
    brewBest(world);
    // Hold the last brew's flash up for the camera.
    world.flash = 1.0;
    world.timeLeft = 88;
    return world;
  }
  if (name === 'play') {
    world.phase = PHASE_PLAY;
    brewBest(world);
    // A second word, spelled halfway, so the frame shows a word in progress.
    const word = bestFormableWord(world.pool.map((t) => t.letter));
    if (word !== null) {
      for (const ch of word.slice(0, 3)) addLetter(world, ch);
    }
    world.timeLeft = 95;
    return world;
  }
  world.phase = PHASE_TITLE;
  return world;
}
