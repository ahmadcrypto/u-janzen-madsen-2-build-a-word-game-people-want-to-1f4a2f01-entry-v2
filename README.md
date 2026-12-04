# Ramuan Kata — Letter Cauldron

[![Make the best word game](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadcrypto/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadcrypto/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game set in a witch's kitchen at night. Letters bubble up in a cauldron; you spell English words from them and brew them into potions. The twist: **every letter you brew is consumed** — the pot only trickles new letters back, so you must spend your letters wisely. Rare gold letters (J, Q, X, Z, K) brew strong potions worth more points. Brew 3 potions before the fire burns out in 120 seconds.

An entry for the make.fun bounty "Build a Word Game People Want to Play" ($100, top 10 share), which closes Sunday 6 December 2026 at 20:00 UTC.

## How to play

Serve `game/` with any static server, then open `index.html` in a desktop browser:

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser.

- **Type a letter (A–Z)** — or **click a letter tile** — to add it to your word.
- **Enter / BREW button** — brew the word into a potion.
- **Backspace** — take the last letter back. **Esc** — clear the word.
- **Enter** — start, and brew again after the win or lose screen.

## The rules, in ten seconds

Twelve letters bubble in the cauldron. Spell a real English word of 3 letters or more from them and brew it: the letters vanish from the pot, you score their letter values plus a length bonus, and one of three potion flasks fills. A brew of 30+ points is a STRONG potion (+10 bonus). Two fresh letters bubble in after each brew, and one more trickles in every 7 seconds — never enough to waste words. The fire lasts 120 seconds: brew all 3 potions before it dies, or the game is over. Long words pay best, but they thin the pot the most.

## How it is built

Plain static files under `game/` — no library, no network request, no build step. The game is a 2D canvas game split into files with one job each:

- `game/src/config.js` — every tunable number (fire time, potion goal, letter values, colours).
- `game/src/random.js` — the seeded generator behind `?seed=N`.
- `game/src/words.js` — the dictionary of potion words and how a word scores.
- `game/src/world.js` — the cauldron's rules: the pool, the word, the fire, the potions.
- `game/src/render.js` — the cauldron, the tiles, the HUD, and the title, win and lose screens.
- `game/src/input.js` — keyboard and mouse controls.
- `game/src/audio.js` — small synthesized sounds (WebAudio, no files).
- `game/src/shots.js` — staging for the screenshots (`?shot=start|play|brew|win`).
- `game/src/main.js` — boot and the fixed-step game loop.

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
