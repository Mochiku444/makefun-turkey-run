// The screenshot poses behind ?shot=title|barnyard|kitchen|escaped. Each one composes
// a real world state — real entities, real HUD numbers, the game's own draw code —
// frozen at a moment that shows the game at its most complete, and returns the screen
// to draw over it. Same pose, same frame, every time.

import { GOAL_METRES, PX_PER_METRE, TURKEY } from './config.js';
import { SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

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

/** Place a corn pickup at a screen x and altitude. */
function placeCorn(state, screenX, alt, golden = false) {
  const p = state.pickups.find((o) => !o.active);
  if (!p) return;
  p.active = true;
  p.golden = golden;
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
  place(state, 'haystack', -30);
  place(state, 'fence', 336);
  place(state, 'mud', 660);
  place(state, 'hayBale', 1010);
  place(state, 'fence', 1180);
  placeCorn(state, 520, 108);
  placeCorn(state, 574, 118);
  placeCorn(state, 830, 6);
  const t = state.turkey;
  t.alt = 104;
  t.vy = 240;
  t.grounded = false;
  t.runPhase = 2.4;
  setFarmer(state, 0.78);
  return SCREEN_PLAY;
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
  place(state, 'table', 196);
  place(state, 'oven', 742, 0.62);
  place(state, 'pot', 1010, 1.3);
  place(state, 'cornRow', 1150);
  placeCorn(state, 620, 6);
  placeCorn(state, 672, 6);
  const t = state.turkey;
  t.alt = 0;
  t.grounded = true;
  t.ducking = true;
  t.runPhase = 3.6;
  const knife = state.knives.find((k) => !k.active);
  if (knife) {
    knife.active = true;
    knife.x = state.worldX + 505;
    knife.y = 44;
    knife.vx = 0;
    knife.rot = 0.45;
  }
  setFarmer(state, 0.86);
  return SCREEN_PLAY;
}

/** The end of a successful run: through the Freedom Gate, confetti in the air. */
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
  return SCREEN_ESCAPED;
}

/** Set `world` to the named pose and return the screen to draw over it. */
export function stageShot(name, world) {
  world.reset();
  if (name === 'barnyard') return { screen: poseBarnyard(world), best: 0 };
  if (name === 'kitchen') return { screen: poseKitchen(world), best: 0 };
  if (name === 'escaped') return { screen: poseEscaped(world), best: 0 };
  world.state.time = 3.1;
  return { screen: SCREEN_TITLE, best: 2480 };
}
