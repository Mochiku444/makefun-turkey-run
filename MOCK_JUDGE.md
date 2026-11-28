# Mock Judge — GOBBLE RUN scored against the bounty criteria

Scored from the four submitted screenshots (1-title, 2-barnyard, 3-kitchen,
4-escaped) plus a full headless playtest (title → run → hits → pause → CAUGHT →
restart, 0 errors), in the judge's own priority order.

## 1. A complete turkey escape game, shown in screenshots — STRONG

- Cover (title): the turkey hero, the farmer lurking behind a fence, the game's name,
  "SPACE / CLICK TO RUN", the controls, and the escape premise in one line.
- 2-barnyard: a run in play with the full HUD — SCORE 250, distance 150 m / 1,200 m,
  stage name, 3 hearts, and the FARMER chase bar — the turkey mid-jump over a fence,
  the farmer at the left with his arm reaching, corn, mud and a hay bale ahead.
- 3-kitchen: the same HUD at 950 m in THE KITCHEN — the turkey sliding under a table,
  a thrown carving knife in the air, a flaming oven, a hanging pot, the farmer close
  (bar near full, one heart already lost).
- 4-escaped: the end screen — "ESCAPED! No dinner tonight.", the turkey, Distance /
  Corn / Score / Best, and a PLAY AGAIN restart button. The matching CAUGHT screen
  (platter gag, TRY AGAIN) exists and was verified in playtest; only four screenshots
  are allowed, and the escaped screen was kept as the end-screen proof.
- Weakness found and fixed during review: in the first barnyard pose the jumpable
  fence blended into the background fence line and the turkey was not over it; the
  fence was moved under the turkey's jump arc. The kitchen knife's first angle read
  poorly; its spin was flattened.

## 2. Fun and depth — STRONG

- Choices every few seconds: jump, flap (double jump), duck/slide, or hide — holding
  duck inside haystacks and corn rows breaks the farmer's sight; he stops, searches
  ("?" over his head), and the chase meter drains.
- The farmer is a system, not a timer: a proximity meter that fills in plain sight
  (faster when the turkey stumbles or wades through mud), thrown knives from stage 2
  (duck the high ones, jump the low ones), and speed-burst lunges in the kitchen.
- Stages genuinely change the game: barnyard jumping → cornfield hiding and rolling
  barrels → kitchen sliding under tables and pots, ovens with timed fire doors.
- Replay reasons: score chasing (corn +50, golden corn +150 and a speed burst), the
  best score is kept, and seeds vary the obstacle pattern run to run.

## 3. Feel and polish — GOOD

- Instant, forgiving controls: fixed-step simulation, coyote-free but generous
  hitboxes (obstacles are a few pixels narrower than they draw), 1.5 s invincibility
  blink after a hit so a mistake never chains unfairly.
- Feedback everywhere: "SPOTTED!" flash when the chase heats up, feather bursts on
  hits and flaps, a screen jolt on a hit, squash-and-stretch run cycle, mud splashes,
  dust, golden sparkle trails, and a farmer meter that turns red as he closes in.
- Sound is synthesized Web Audio (jump, flap, knife whoosh panned from the farmer's
  side, corn chimes, caught/escaped jingles) over a folk music loop, with a mute key.
- Honest gap: no dedicated "narrow escape" bonus or slow-motion beat; the drama is
  carried by the meter and the SPOTTED! flash instead.

## 4. Look and originality — STRONG

- All art is original and drawn in code: the turkey (tail fan, snood, flapping wing),
  the plaid-shirted farmer, red barns, corn rows, the oven, the platter gag on the
  CAUGHT screen. No commercial game's names, characters or assets anywhere.
- One coherent autumn palette (amber, orange, brown, cream) across all three stages,
  with the kitchen shifting to indoor cream and tile without leaving the palette.
- Scenes read at a glance even shrunk to the judge's 768 px sheet: big HUD type, the
  farmer always visible when close, dangers silhouetted against light backgrounds.

## 5. Structure — STRONG

Eleven source files, one job each, named for what they do: `config.js` (tuning),
`random.js` (seeded runs), `input.js`, `audio.js` (synthesized sound), `sprites.js`
(all drawing), `obstacles.js` (hitboxes and spawn tables), `farmer.js` (the chase
AI), `world.js` (the simulation), `render.js` (screens and HUD), `shots.js` (the
screenshot poses), `main.js` (boot and loop). Functions are named for their work
(`stepFarmer`, `hitTurkey`, `drawFreedomGate`, `ovenDoorOpen`), so the outline the
judge sees describes the game honestly.

## Verdict

Criterion 1 is fully evidenced by the screenshots themselves; 2 and 4 are the game's
edges over a plain dodger — the hiding/searching chase and the hand-drawn autumn
world. The known soft spot is criterion 3's missing narrow-escape flourish, accepted
as a fair trade for shipping a complete, verified game inside the window.
