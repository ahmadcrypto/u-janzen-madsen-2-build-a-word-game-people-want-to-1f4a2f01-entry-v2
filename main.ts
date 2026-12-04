// Ramuan Kata — the hand-in (Node 22, standard library only).
//
// The game is the static files under game/ (index.html and its ES modules, no
// library, no network request). This program copies game/ and screenshots/ from
// beside this file into the output directory and writes /output/dossier.json,
// the summary the judge reads, using the vendored make.fun library.
//
// Run it locally like this (MAKEFUN_OUTPUT_DIR stands in for /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game itself with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's caps for this bounty: the text cap shapes the dossier's bytes, and
// the rest refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; say what it was and exit 1. The
  // grader keeps a run's output, so a local run (above) is where you read this.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  if (err.limit !== null) console.error(`main.ts: the cap it broke: ${err.limit}`);
  console.error(`main.ts: caps in force: text ${caps.text_max_bytes} bytes, at most ${caps.screenshots.max} screenshots of ${caps.screenshots.max_bytes} bytes, game/ at most ${caps.game_max_files} files and ${caps.game_max_bytes} bytes.`);
  console.error(`main.ts: the dossier itself holds at most ${DOSSIER_MAX_IMAGES} images and ${DOSSIER_MAX_BYTES} bytes.`);
  process.exitCode = 1;
}
