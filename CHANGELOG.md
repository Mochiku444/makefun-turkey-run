# Changelog — GOBBLE RUN: The Great Turkey Escape

## V2 — 2026-11-28 (remake of the first build, same bounty)

- **The Forks (new decision system):** at 290 m, 640 m and 1,010 m the run stops and
  two route cards offer a priced choice — shortcut (skip 70/90/110 m at a stated
  cost: farmer meter +22, wet-feather slowdown, or double knife rate) vs the safe
  road (meter relief, a golden cob, or +1 heart). Six-second choice clock; timing
  out takes the safe road with its bonus forfeited. Forks are data rows in
  `config.js`; answering shifts the whole world coherently.
- **The Dinner Clock (new ticking stake):** HUD countdown from 4:00; escaping early
  pays +5 per leftover second; at zero the Hendersons are seated and the farmer's
  meter fills +0.028/s faster for the rest of the run.
- **Farmer Hollis (named NPC):** the chase meter is Hollis's by name, and a bark
  strip over it voices his lines on spotted / hit / fork / stage / golden / guests
  beats (bark tables in `config.js`).
- **Season Ledger (new meta layer, `ledger.js`):** persistent localStorage career —
  runs, escapes, lifetime metres/corn, best score with an S/A/B/C/D grade stamp;
  its own screen (L) is screenshot 4 and the debrief carries the stamp too.
- **The Roster (4 turkey skins):** Classic Tom, Autumn Blaze (1 escape), Ghost
  White (3 escapes), Golden Tom (best ≥ 2,200) — recolours in `sprites.js`, cycled
  on the title screen with ◀ ▶, unlocks read from the ledger only.
- **Plucked fan:** tail feathers = 2 + hearts (a hit visibly plucks one); at one
  heart the turkey runs 5% faster (adrenaline).
- **New content as data:** pumpkin obstacle (cornfield + kitchen spawn tables) and
  the kitchen pie pickup (+25, restores a heart) — obstacle kinds 10 → 11, pickup
  kinds 2 → 3.
- **Screenshots:** new set — 1-fork (cover: the pantry decision mid-drama),
  2-barnyard, 3-kitchen (pie + pumpkin in frame), 4-ledger (the system screen).
- Verified: headless playtests (title → ledger → run → both fork answers → caught
  → restart → pause; 360×800 portrait) with 0 console/page errors; careless play
  is caught around 1,079 points, so the run still bites.

## V1 — first build

- First build for the make.fun "Make the best turkey escape game" bounty (turkey-run-game-01).
- 2D side-scrolling runner: a turkey auto-runs 1,200 m from the barnyard, through the
  cornfield, into the kitchen and out the Freedom Gate, chased by the farmer.
- Controls: jump / flap (double jump), duck & slide, hide in haystacks and corn rows,
  pause; touch buttons on small screens.
- Farmer AI with a chase meter, thrown carving knives and kitchen lunges; hiding breaks
  his sight and drains the meter.
- Three stages that grow harder (barnyard → cornfield → kitchen), 3 hearts, corn and
  golden-corn pickups, score = metres + corn bonus.
- Procedural canvas art (turkey, farmer, oven, knives, corn) and procedural Web Audio
  sound and music; no external assets, no network requests.
- Graphics presets Low / Medium / High on the title screen, mute toggle, deterministic
  ?shot= screenshot poses (title, barnyard, kitchen, escaped).
