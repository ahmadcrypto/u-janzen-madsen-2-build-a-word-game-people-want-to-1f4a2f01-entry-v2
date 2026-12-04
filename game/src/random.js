// Ramuan Kata — the seeded generator behind ?seed=N, so one seed always brews the same game.
// One job: deterministic randomness. Nothing here knows the rules or the screen.

/** mulberry32: a small seeded generator; the same seed gives the same stream. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number from 0 to n - 1, from `rng`. */
export function intBelow(rng, n) {
  return Math.floor(rng() * n);
}

/** One element of `list`, picked by `rng`. */
export function pick(rng, list) {
  return list[intBelow(rng, list.length)];
}

/** A shuffled copy of `list` (Fisher-Yates), driven by `rng`. */
export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = intBelow(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/** The seed from the page's URL (?seed=N), or 1 when none is given. */
export function seedFromUrl() {
  const raw = new URLSearchParams(window.location.search).get('seed');
  const n = raw === null ? NaN : Number.parseInt(raw, 10);
  return Number.isSafeInteger(n) ? n : 1;
}
