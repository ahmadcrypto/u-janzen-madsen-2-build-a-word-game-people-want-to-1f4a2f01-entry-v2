// Ramuan Kata — every tunable number: the pot, the fire, the letters, the look.
// One job: the constants. Nothing here plays the game or draws it.
export const GAME = {
  title: 'RAMUAN KATA',
  subtitle: 'Letter Cauldron',
  potionsToWin: 3,
  fireSeconds: 120,
  poolStart: 12,
  poolMax: 12,
  trickleSeconds: 7,
  brewRefill: 2,
  minWord: 3,
  maxWord: 8,
};

// Letter points, Scrabble-style: common letters are cheap, rare ones brew strong.
export const LETTER_VALUE = {
  A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, T: 1, L: 1, S: 1, U: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// Letters worth 5 or more are RARE: they make a potion strong and glow gold.
export const RARE_VALUE = 5;

// How many of each letter the bag holds: common letters come up often, rare ones seldom.
export const BAG = [
  ['E', 4], ['A', 3], ['I', 3], ['O', 3], ['N', 2], ['R', 2], ['T', 2],
  ['L', 2], ['S', 2], ['U', 2], ['D', 2], ['G', 2],
  ['B', 1], ['C', 1], ['M', 1], ['P', 1], ['F', 1], ['H', 1],
  ['V', 1], ['W', 1], ['Y', 1], ['K', 1], ['J', 1], ['X', 1],
  ['Q', 1], ['Z', 1],
];

// A brew's strength by its points: the name the game shows and the bonus it pays.
export const BREW_TIERS = [
  { min: 30, name: 'STRONG potion', bonus: 10 },
  { min: 15, name: 'Fine potion', bonus: 5 },
  { min: 0, name: 'Weak potion', bonus: 0 },
];

// Extra points per letter past the third: long words pay for their risk.
export const LENGTH_BONUS_PER_LETTER = 5;

// Look: a witch's kitchen at night — deep purple, green brew, gold letters, orange fire.
export const COLORS = {
  bg: '#170a2b',
  bgDeep: '#0f0620',
  panel: '#241239',
  panelEdge: '#4a2a72',
  ink: '#f5eeda',
  dim: '#b9a8d8',
  gold: '#f2c14e',
  goldDeep: '#b8860b',
  brew: '#39d353',
  brewDeep: '#1d7a33',
  brewGlow: '#7cfc9a',
  fire: '#ff7a1a',
  fireDeep: '#c22e00',
  fireBright: '#ffd23e',
  tile: '#f7efc9',
  tileEdge: '#c9a86a',
  tileUsed: '#5b4a7d',
  danger: '#ff5d5d',
  ok: '#7cfc9a',
};
