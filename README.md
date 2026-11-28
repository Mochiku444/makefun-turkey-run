[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

[![rank](https://make.fun/badge/turkey-run-game-01/Mochiku444/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

[![reward](https://make.fun/badge/turkey-run-game-01/Mochiku444/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entered in the make.fun bounty **Make the best turkey escape game**: https://make.fun/bounty/turkey-run-game-01

# GOBBLE RUN: The Great Turkey Escape

A 2D side-scrolling runner for the make.fun bounty **"Make the best turkey escape
game"** (turkey-run-game-01). Thanksgiving is coming, the farmer has sharpened his
carving knife, and one turkey has other plans. Auto-run 1,200 metres from the
barnyard, through the cornfield, into the farmhouse kitchen and out the Freedom
Gate — while the farmer chases, throws knives, searches the cover you hide in, and
lunges when you corner yourself in his kitchen.

Everything is original and procedural: the art is drawn in code on a canvas (turkey,
farmer, oven, knives, corn), the sound and music are synthesized with Web Audio, and
the game loads no network resource of any kind.

## How to play

- **Jump** — Space / W / ↑ / click / tap, or the JUMP touch button.
- **Flap** — press jump again in mid-air for a second, feather-burst jump.
- **Duck / slide / hide** — hold S / ↓ or the DUCK touch button. Ducking slides you
  under kitchen tables and pots; hold it inside a haystack or a corn row and you are
  **hidden**: the farmer loses sight of you, stops to search, and his chase meter drains.
- **Pause** — P or Esc. **Graphics** — Q cycles Low / Medium / High (also on the title
  screen). **Sound** — M mutes.

## The run

- **Stage 1 — THE BARNYARD (0–400 m):** fences and hay bales to jump, mud puddles
  that slow you down (and a slow turkey is a spotted turkey), haystacks to hide in.
- **Stage 2 — THE CORNFIELD (400–800 m):** corn rows to hide in, scarecrows, barrels
  rolling at you, and the farmer starts throwing carving knives — duck the high ones,
  jump the low ones.
- **Stage 3 — THE KITCHEN (800–1,200 m):** ovens with fire doors that swing open,
  tables to slide under, swinging pots to duck, and a farmer who lunges. The Freedom
  Gate stands at 1,200 m.

You have **3 hearts**. Hitting anything costs one, stumbles you (and the farmer gains
ground), and blinks you invincible for 1.5 s. The **FARMER meter** fills while he can
see you — faster when you stumble — and drains while you hide or ride a golden-corn
speed burst. If it fills, or your hearts run out, you are **CAUGHT**. Corn cobs are
+50 points and calm the farmer a little; a rare **golden corn** gives +150 and a 3 s
burst. Score = metres run + corn bonus. Best score is kept between visits.

## Running it locally

Any static server over `game/` works, e.g. `node serve.ts` (serves at
http://localhost:8080) or `python3 -m http.server -d game`. The hand-in program is
the kit's own: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to the output and writes `dossier.json`.

Deterministic screenshot poses (used for the entry's screenshots):
`game/index.html?shot=title|barnyard|kitchen|escaped&seed=7`.

## Source layout (game/src/)

- `config.js` — all tuning: field, physics, stages, palette, quality presets.
- `random.js` — the seeded generator that decides a run.
- `input.js` — keyboard, mouse and touch buttons as one small state.
- `audio.js` — synthesized Web Audio effects and the music loop.
- `sprites.js` — every character and prop, drawn in code.
- `obstacles.js` — obstacle definitions, hitboxes and per-stage spawn tables.
- `farmer.js` — the farmer's chase meter, knife throws, searching and lunges.
- `world.js` — the simulation: the run, collisions, pickups, particles.
- `render.js` — backgrounds, HUD and the title / pause / caught / escaped screens.
- `shots.js` — the deterministic screenshot poses.
- `main.js` — boot, the fixed-step loop, and the screen state machine.
