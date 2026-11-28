# Mock Judge — GOBBLE RUN V2 scored against the bounty criteria, RELATIVELY

Scored from the four submitted screenshots (1-fork, 2-barnyard, 3-kitchen,
4-ledger) plus full headless playtests (title → ledger → run → both fork answers
→ caught → restart → pause → portrait, 0 errors), in the judge's priority order.
Calibration is relative, per the knowledge base's rule 14: the comparison set is
our own V1 (the known baseline) and the generic turkey-dodger field — a plain
runner with a title, a score and falling knives is the median entry, and V1
already beat that median on systems. The question scored here is what V2 adds
*over V1*, criterion by criterion.

## 1. A complete turkey escape game, shown in screenshots — STRONG (was: STRONG)

- Cover (1-fork): the decision system itself, mid-kitchen — both priced route
  cards, the choice clock draining, the full HUD (score, 1,010 m / 1,200 m, stage,
  hearts, DINNER IN 1:12), Hollis's bark strip, his meter near full, a knife in
  the air, the oven lit, the Freedom Gate in sight. More systems read in this one
  frame than in V1's whole set.
- 2-barnyard: the run in play at 150 m — jump arc over a fence, hide cover, mud,
  corn, the farmer reaching, the dinner clock at 3:38.
- 3-kitchen: 950 m — slide under the table, knife overhead, flaming oven, the new
  pumpkin, a pie slice waiting, bark strip live.
- 4-ledger: the SYSTEM screen (the slot V1 spent on a second end screen) — the
  Season Ledger with lifetime totals, a GRADE A stamp, and the four-bird roster
  with unlock prices printed. The matching CAUGHT/ESCAPED debriefs (grade stamp,
  fork count, dinner bonus line) exist and were verified in playtest.

## 2. Fun and depth — STRONG+ (was: STRONG — the upgrade lives here)

- V1's choices were moment-to-moment (jump / flap / duck / hide). V2 adds the
  layer V1 lacked entirely: three **priced decisions** per run. Every fork prints
  both costs before the player commits — skip 110 m vs Hollis throwing twice as
  fast for 12 s is a real trade, not a gauge — and hesitating is itself a priced
  outcome (the safe road, plain).
- The farmer is now a character with a deadline: named (Hollis), voiced (bark
  strip on every beat), and backed by the dinner clock — a ticking human stake
  that pays out as score when beaten and raises the fill rate when it lapses.
- Persistence gives the second run a reason: the ledger, four earnable turkeys,
  grade stamps. V1 kept only a best score.
- Damage now shows and matters: the tail fan loses a feather per hit, and the
  one-heart bird runs faster — per-part feedback instead of a bare hearts row.
- Content grew as data: 11 obstacle kinds (pumpkin added), 3 pickup kinds (pie
  restores a heart), 3 fork rows, 4 skin rows, 13 bark lines — all tables.

## 3. Feel and polish — GOOD+ (was: GOOD)

- The fork freeze is the narrow-drama beat V1's review admitted missing: the run
  stops, the clock bar drains red, and the shortcut's dust burst sells the jump.
- Everything V1 had stays: fixed-step sim, generous hitboxes, invincibility
  blink, SPOTTED! flash, particles, panned synthesized audio — plus fork/choose/
  pie sounds, and the dinner tape turning red under 30 seconds.
- Honest gap: fork answers are keys/taps on cards; there is no steering-into-a-
  lane animation. Accepted: the cards' legibility is what the judge reads.

## 4. Look and originality — STRONG (was: STRONG)

- All art original, drawn in code, one autumn palette; V2 adds the grinning
  pumpkin, the pie, four turkey paint jobs (Ghost White reads instantly), and
  the ledger's book-and-stamp presentation. No borrowed names or assets; the one
  borrowed name is the farmer's own — Hollis, ours.

## 5. Structure — STRONG (was: STRONG)

Twelve source files, one job each: V1's eleven plus `ledger.js` (storage, run
recording, unlocks). The systems the judge is asked to credit are named in the
outline — `FORKS`, `DINNER`, `BARKS`, `SKINS` tables in `config.js`; `choose`,
`stepFarmer`, `recordRun`, `skinUnlocked` as functions. Content counts are data,
not prose.

## Verdict

Against V1, V2's gains land exactly where the criteria pay: depth (criterion 2)
gains a decision system, a ticking stake and a meta layer; criterion 1 gains a
system screen and a denser cover. The residual risks are the field's unknowns —
a competitor with real sprite art could outscore criterion 4 — and the fork
freeze breaking run flow for players who prefer pure reflex play; the six-second
clock and the timeout rule bound that cost.
