// A working turkey-run-game-01 entry (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline (game/index.html and its ES
// modules, no library and no network request), and the program hands it in. It copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library. A starting point, not a winner: Turkey Dodge, a
// plain 2D canvas game where a turkey dodges the carving knives falling at it and catches corn, with a
// title screen, score, lives and levels, game over and restart, flat colours and no sound. Build your
// own turkey escape game (any genre: a runner, stealth, an arcade game; any library you vendor under
// game/, or none), put your 3 or 4 PNG or JPEG screenshots
// in screenshots/ (the first by name is the cover) and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

// This repository's game is GOBBLE RUN: The Great Turkey Escape — the second
// build of our original 2D canvas runner. A turkey auto-runs 1,200 m through
// the barnyard, the cornfield and the farmhouse kitchen while Farmer Hollis
// chases, throws, searches and shouts — and three times per run the track
// forks: the run stops, two routes are offered, and both prices are printed
// on the card (the shortcut skips metres at a cost; the safe road pays a
// kindness). A dinner clock ticks down to the Hendersons' arrival, every run
// is written into a persistent Season Ledger, and the ledger earns a roster
// of four turkey skins. The hand-in program below is the kit's own, extended
// at the end with this build's manifest so a local run reports what shipped.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// GOBBLE RUN V2 hand-in manifest (authored for this build): with the dossier
// written, walk what was actually shipped — the game modules by name and the
// screenshots by name — and print the build's feature manifest against them,
// so a human running this program locally can see the entry at a glance. It
// writes nothing extra to the output directory.
import { readdirSync } from 'node:fs';

const shippedModules = readdirSync(join(out, 'game', 'src'))
  .filter((name) => name.endsWith('.js'))
  .sort();
const shippedShots = readdirSync(join(out, 'screenshots')).sort();
console.log(
  `GOBBLE RUN: The Great Turkey Escape (V2) — handed in ${shippedModules.length} game modules ` +
    `(${shippedModules.join(', ')}) and ${shippedShots.length} screenshots (${shippedShots.join(', ')}).`,
);
console.log(
  'Manifest: 3 stages (barnyard, cornfield, kitchen) · 3 priced fork decisions · 11 obstacle kinds · ' +
    '4 turkey skins earned in a persistent Season Ledger · 1 named farmer (Hollis) · 1 dinner clock · 1,200 m to the Freedom Gate.',
);
