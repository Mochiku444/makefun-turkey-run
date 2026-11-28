// The screenshot poses behind ?shot=title|fork|barnyard|kitchen|ledger. Each one
// composes a real world state — real entities, real HUD numbers, the game's own
// draw code — frozen at a moment that shows the game at its most complete, and
// returns the screen to draw over it. Same pose, same frame, every time.
//
// The submitted set: fork is the cover (the decision system mid-drama in the
// kitchen), barnyard and kitchen are the run itself, and ledger is the SYSTEM
// screen — the career record and the roster, not a fourth action frame.

import { FORKS, GOAL_METRES, PX_PER_METRE, TURKEY } from './config.js';
import { SCREEN_ESCAPED, SCREEN_LEDGER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Place an obstacle of `kind` at a screen x in the composed scene. */
function place(state, kind, screenX, phase = 0) {
  const ent = state.obstacles.find((o) => !o.active);
  if (!ent) return null;
  ent.active = true;
  ent.kind = kind;
  ent.x = state.worldX + screenX;
  ent.phase = phase;
  return ent;
}

/** Place a pickup of a kind at a screen x and altitude. */
function placePickup(state, kind, screenX, alt) {
  const p = state.pickups.find((o) => !o.active);
  if (!p) return;
  p.active = true;
  p.kind = kind;
  p.golden = kind === 'golden';
  p.x = state.worldX + screenX;
  p.alt = alt;
}

/** Set the farmer's chase to a composed closeness. */
function setFarmer(state, meter) {
  state.farmer.meter = meter;
  state.farmer.x = TURKEY.x - 60 - (1 - meter) * 430;
  state.farmer.searching = false;
  state.farmer.spottedFlash = 0;
}

/** A thrown knife, frozen mid-spin at a screen position. */
function placeKnife(state, screenX, y, rot) {
  const knife = state.knives.find((k) => !k.active);
  if (!knife) return;
  knife.active = true;
  knife.x = state.worldX + screenX;
  knife.y = y;
  knife.vx = 0;
  knife.rot = rot;
}

/** The ledger a four-escape turkey would own by now. */
function sampleLedger() {
  return { runs: 9, escapes: 4, lifetimeMetres: 8640, lifetimeCorn: 132, best: 2310, skin: 'blaze' };
}

/**
 * THE COVER — the pantry fork, mid-kitchen, everything on the table at once:
 * the two priced cards, the draining choice clock, Hollis close enough to
 * read, a knife in the air, the oven flaming, and the dinner clock at 1:12.
 */
function poseFork(world) {
  const state = world.state;
  state.worldX = FORKS[2].at * PX_PER_METRE;
  state.distance = FORKS[2].at;
  state.stageIndex = 2;
  state.corn = 7;
  state.goldenCorn = 1;
  state.score = FORKS[2].at + 7 * 50 + 100;
  state.hearts = 2;
  state.forksTaken = 2;
  state.nextFork = 2;
  state.choice = { fork: FORKS[2], t: 4.3 };
  state.dinnerT = 72;
  state.bannerT = 0;
  state.time = 8.4;
  state.barkText = 'Which way, bird?';
  state.barkT = 2.4;
  place(state, 'table', 120);
  place(state, 'oven', 900, 0.62);
  place(state, 'pot', 1080, 1.3);
  placePickup(state, 'corn', 700, 6);
  const t = state.turkey;
  t.alt = 0;
  t.grounded = true;
  t.ducking = true;
  t.runPhase = 3.6;
  placeKnife(state, 560, 44, 0.45);
  setFarmer(state, 0.86);
  return { screen: SCREEN_PLAY, best: 2310, ledger: sampleLedger(), skinId: 'classic' };
}

/** Stage 1, mid-run: the turkey mid-jump over a fence, the farmer close behind. */
function poseBarnyard(world) {
  const state = world.state;
  state.worldX = 150 * PX_PER_METRE;
  state.distance = 150;
  state.stageIndex = 0;
  state.corn = 2;
  state.score = 150 + 2 * 50;
  state.hearts = 3;
  state.bannerT = 0;
  state.time = 4.2;
  state.dinnerT = 218;
  place(state, 'haystack', -30);
  place(state, 'fence', 336);
  place(state, 'mud', 660);
  place(state, 'hayBale', 1010);
  place(state, 'fence', 1180);
  placePickup(state, 'corn', 520, 108);
  placePickup(state, 'corn', 574, 118);
  placePickup(state, 'corn', 830, 6);
  const t = state.turkey;
  t.alt = 104;
  t.vy = 240;
  t.grounded = false;
  t.runPhase = 2.4;
  setFarmer(state, 0.78);
  return { screen: SCREEN_PLAY, best: 2310, ledger: sampleLedger(), skinId: 'classic' };
}

/** Stage 3: sliding under a kitchen table, a thrown knife overhead, the oven flaming. */
function poseKitchen(world) {
  const state = world.state;
  state.worldX = 950 * PX_PER_METRE;
  state.distance = 950;
  state.stageIndex = 2;
  state.corn = 5;
  state.score = 950 + 5 * 50;
  state.hearts = 2;
  state.bannerT = 0;
  state.time = 7.7;
  state.dinnerT = 96;
  state.barkText = 'Mind the oven, it is preheated!';
  state.barkT = 2.4;
  place(state, 'table', 196);
  place(state, 'oven', 742, 0.62);
  place(state, 'pot', 1010, 1.3);
  place(state, 'pumpkin', 1150);
  placePickup(state, 'pie', 620, 6);
  placePickup(state, 'corn', 672, 6);
  const t = state.turkey;
  t.alt = 0;
  t.grounded = true;
  t.ducking = true;
  t.runPhase = 3.6;
  placeKnife(state, 505, 44, 0.45);
  setFarmer(state, 0.86);
  return { screen: SCREEN_PLAY, best: 2310, ledger: sampleLedger(), skinId: 'classic' };
}

/** The SYSTEM screen: the Season Ledger of a turkey with four escapes. */
function poseLedger(world) {
  const state = world.state;
  state.time = 5.2;
  return { screen: SCREEN_LEDGER, best: 2310, ledger: sampleLedger(), skinId: 'blaze' };
}

/** The end of a successful run, kept from V1: through the gate, confetti flying. */
function poseEscaped(world) {
  const state = world.state;
  state.worldX = GOAL_METRES * PX_PER_METRE - 330;
  state.distance = GOAL_METRES;
  state.stageIndex = 2;
  state.corn = 9;
  state.goldenCorn = 1;
  state.score = GOAL_METRES + 9 * 50 + 100;
  state.hearts = 2;
  state.over = 'escaped';
  state.bannerT = 0;
  state.time = 9.3;
  setFarmer(state, 0.3);
  state.farmer.x = -190;
  const colours = ['#c33d21', '#ffcf3f', '#7fae4e', '#f6c945', '#fff6e3'];
  let placed = 0;
  for (const p of state.particles) {
    if (placed >= 42) break;
    p.active = true;
    p.x = 120 + ((placed * 67) % 1040);
    p.y = 90 + ((placed * 41) % 260);
    p.vx = 0;
    p.vy = 0;
    p.maxLife = p.life = 10;
    p.size = 4 + (placed % 3);
    p.color = colours[placed % colours.length];
    p.grav = 0;
    p.drag = 1;
    placed += 1;
  }
  return { screen: SCREEN_ESCAPED, best: 2310, ledger: sampleLedger(), skinId: 'classic' };
}

/** Set `world` to the named pose and return the screen to draw over it. */
export function stageShot(name, world) {
  world.reset();
  if (name === 'fork') return poseFork(world);
  if (name === 'barnyard') return poseBarnyard(world);
  if (name === 'kitchen') return poseKitchen(world);
  if (name === 'ledger') return poseLedger(world);
  if (name === 'escaped') return poseEscaped(world);
  world.state.time = 3.1;
  return { screen: SCREEN_TITLE, best: 2480, ledger: sampleLedger(), skinId: 'classic' };
}
