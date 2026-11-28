[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

[![rank](https://make.fun/badge/turkey-run-game-01/Mochiku444/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

[![reward](https://make.fun/badge/turkey-run-game-01/Mochiku444/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entered in the make.fun bounty **Make the best turkey escape game**: https://make.fun/bounty/turkey-run-game-01

# GOBBLE RUN: The Great Turkey Escape — V2

**3 stages · 3 priced fork decisions · 11 obstacle kinds · 4 turkey skins earned in a
persistent Season Ledger · 1 named farmer · 1 ticking dinner clock · 1,200 m to freedom**

A 2D side-scrolling runner for the make.fun bounty **"Make the best turkey escape
game"** (turkey-run-game-01). Thanksgiving is coming, Farmer Hollis has sharpened his
carving knife, the Hendersons arrive for dinner at six — and one turkey has other
plans. Auto-run 1,200 metres from the barnyard, through the cornfield, into the
farmhouse kitchen and out the Freedom Gate, while Hollis chases, throws knives,
searches the cover you hide in, lunges in his kitchen, and shouts about all of it in
the bark strip over his chase meter.

Everything is original and procedural: the art is drawn in code on a canvas (turkey,
farmer, oven, knives, corn, pumpkins, pie), the sound and music are synthesized with
Web Audio, and the game loads no network resource of any kind.

## What's new in V2

- **THE FORKS — a decision system with the prices printed.** Three times per run
  (290 m, 640 m, 1,010 m) the track forks and the run stops: two route cards, both
  prices in full, six seconds on the choice clock. The left card is always the
  shortcut — skip 70–110 m of running at a stated cost (Hollis gains on you, wet
  feathers slow you after the creek, or he throws twice as fast after the pantry).
  The right card is the safe road — no skip, and a kindness instead (his meter
  drains, a golden cob waits over the bridge, a heart waits on the porch). Hesitate
  and you take the safe road *plain*: no bonus, no relief.
- **THE DINNER CLOCK — a named farmer with a ticking stake.** Dinner is at six:
  the clock in the HUD counts down from 4:00. Escape early and every leftover
  second pays +5 points. Run past it and the Hendersons sit down to watch — a
  farmer with an audience fills his meter faster for the rest of the run.
- **THE SEASON LEDGER — a career that persists.** Every finished run is written
  into a localStorage ledger: runs, escapes, lifetime metres and corn, best score
  under a grade stamp (S/A/B/C/D). The ledger screen is screenshot 4.
- **THE ROSTER — four turkeys, earned, never bought.** Classic Tom is yours from
  the first run. Autumn Blaze takes one escape, Ghost White three, Golden Tom a
  best score of 2,200. Cycle them on the title screen with ◀ ▶.
- **A plucked fan.** The turkey's tail fan *is* its health: five feathers at full
  hearts, one lost per hit — and at one heart the bird runs 5% faster on pure
  adrenaline.
- **New content, as data:** a grinning pumpkin roadblock in the cornfield and
  kitchen, and a rare slice of pumpkin pie in the kitchen that restores a heart
  (+25 points, and Hollis's outrage in the bark strip).

## How to play

- **Jump** — Space / W / ↑ / click / tap, or the JUMP touch button.
- **Flap** — press jump again in mid-air for a second, feather-burst jump.
- **Duck / slide / hide** — hold S / ↓ or the DUCK touch button. Ducking slides you
  under kitchen tables and pots; hold it inside a haystack or a corn row and you are
  **hidden**: Hollis loses sight of you, stops to search, and his chase meter drains.
- **Choose at a fork** — ◀ ▶, A / D, 1 / 2, or tap a card.
- **Season Ledger** — L on the title or end screens.
- **Pause** — P or Esc. **Graphics** — Q cycles Low / Medium / High (also on the title
  screen). **Sound** — M mutes.

## The run

- **Stage 1 — THE BARNYARD (0–400 m):** fences and hay bales to jump, mud puddles
  that slow you down (and a slow turkey is a spotted turkey), haystacks to hide in.
  Fork 1, THE FENCE GAP, waits at 290 m.
- **Stage 2 — THE CORNFIELD (400–800 m):** corn rows to hide in, scarecrows, rolling
  barrels, the pumpkin patch, and Hollis starts throwing carving knives — duck the
  high ones, jump the low ones. Fork 2, THE CREEK, waits at 640 m.
- **Stage 3 — THE KITCHEN (800–1,200 m):** ovens with fire doors that swing open,
  tables to slide under, swinging pots to duck, a lunging farmer, and pie worth
  stealing. Fork 3, THE PANTRY WINDOW, waits at 1,010 m. The Freedom Gate stands
  at 1,200 m.

You have **3 hearts**. Hitting anything costs one (and a tail feather), stumbles you
(and Hollis gains ground), and blinks you invincible for 1.5 s. The **HOLLIS meter**
fills while he can see you — faster when you stumble, faster still once his guests
are seated — and drains while you hide or ride a golden-corn speed burst. If it
fills, or your hearts run out, you are **CAUGHT**. Corn cobs are +50 points and calm
Hollis a little; a rare **golden corn** gives +150 and a 3 s burst; **pie** gives +25
and a heart back. Score = metres run + corn and pie bonuses + the dinner-clock bonus.

## Running it locally

Any static server over `game/` works, e.g. `node serve.ts` (serves at
http://localhost:8080) or `python3 -m http.server -d game`. The hand-in program:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to the output and writes `dossier.json`.

Deterministic screenshot poses (used for the entry's screenshots):
`game/index.html?shot=fork|barnyard|kitchen|ledger&seed=7` — the fork pose is the
cover, the ledger pose is the system screen.

## Source layout (game/src/)

- `config.js` — all tuning: field, physics, stages, the FORKS table, the dinner
  clock, Hollis's bark lines, the skin roster, the palette, quality presets.
- `random.js` — the seeded generator that decides a run.
- `input.js` — keyboard, mouse and touch buttons as one small state.
- `audio.js` — synthesized Web Audio effects and the music loop.
- `sprites.js` — every character and prop, drawn in code.
- `obstacles.js` — obstacle definitions, hitboxes and per-stage spawn tables.
- `farmer.js` — Hollis's chase meter, knife throws, searching and lunges.
- `ledger.js` — the Season Ledger: storage, run recording, skin unlocks.
- `world.js` — the simulation: the run, the forks, collisions, pickups, particles.
- `render.js` — backgrounds, HUD, fork cards, and the title / ledger / pause /
  caught / escaped screens.
- `shots.js` — the deterministic screenshot poses.
- `main.js` — boot, the fixed-step loop, and the screen state machine.
