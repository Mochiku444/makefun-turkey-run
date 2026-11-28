// The world: the whole simulation — the turkey's run, the scrolling stages, obstacle
// and pickup spawning, collisions, particles, and the farmer's chase (farmer.js).
// It knows nothing about drawing or sound: step() returns event bits and main.js
// turns them into noise and announcements.

import { FARMER, FIELD, GOAL_METRES, PX_PER_METRE, RUN, SCORE, STAGES, START_HEARTS, TURKEY } from './config.js';
import { OBSTACLES, chooseKind, choosePickup, spawnGap } from './obstacles.js';
import { EVENT_KNIFE, EVENT_SPOTTED, createFarmer, stepFarmer } from './farmer.js';

export const EV_JUMP = 1;
export const EV_FLAP = 2;
export const EV_HIT = 4;
export const EV_CORN = 8;
export const EV_GOLDEN = 16;
export const EV_KNIFE = 32;
export const EV_SPOTTED = 64;
export const EV_STAGE = 128;
export const EV_OVER = 256;
export const EV_SPLASH = 512;

const MAX_OBSTACLES = 42;
const MAX_PICKUPS = 24;
const MAX_KNIVES = 8;
const MAX_PARTICLES = 260;

function makePool(size, factory) {
  const pool = [];
  for (let i = 0; i < size; i += 1) pool.push(factory());
  return pool;
}

function freeOf(pool) {
  for (const item of pool) if (!item.active) return item;
  return null;
}

/** Create a world whose randomness comes from the given generator. */
export function createWorld(nextRandom) {
  const state = {
    time: 0,
    worldX: 0,
    distance: 0,
    score: 0,
    corn: 0,
    goldenCorn: 0,
    hearts: START_HEARTS,
    stageIndex: 0,
    bannerT: 0,
    shakeT: 0,
    bannerText: STAGES[0].name,
    over: null,
    speed: 0,
    turkey: {
      alt: 0, vy: 0, grounded: true, flapped: false, ducking: false,
      runPhase: 0, squashT: 0, invincibleT: 0, stumbleT: 0, goldenT: 0,
      hidden: false, inCover: false, inMud: false, splashed: false,
    },
    farmer: createFarmer(),
    obstacles: makePool(MAX_OBSTACLES, () => ({ active: false, kind: '', x: 0, phase: 0 })),
    pickups: makePool(MAX_PICKUPS, () => ({ active: false, golden: false, x: 0, alt: 0 })),
    knives: makePool(MAX_KNIVES, () => ({ active: false, x: 0, y: 0, vx: 0, rot: 0 })),
    particles: makePool(MAX_PARTICLES, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: '#fff', grav: 0, drag: 1 })),
    nextSpawnX: 760,
    quality: { particles: 1 },
  };

  function reset() {
    state.time = 0;
    state.worldX = 0;
    state.distance = 0;
    state.score = 0;
    state.corn = 0;
    state.goldenCorn = 0;
    state.hearts = START_HEARTS;
    state.stageIndex = 0;
    state.bannerT = 2.2;
    state.bannerText = STAGES[0].name;
    state.over = null;
    state.speed = 0;
    Object.assign(state.turkey, {
      alt: 0, vy: 0, grounded: true, flapped: false, ducking: false,
      runPhase: 0, squashT: 0, invincibleT: 0, stumbleT: 0, goldenT: 0,
      hidden: false, inCover: false, inMud: false, splashed: false,
    });
    state.farmer = createFarmer();
    for (const pool of [state.obstacles, state.pickups, state.knives, state.particles]) {
      for (const item of pool) item.active = false;
    }
    state.nextSpawnX = 760;
  }

  /** Burst of particles at a screen point; count scaled by the quality preset. */
  function burst(x, y, count, color, speed, size, grav, life) {
    const n = Math.max(1, Math.round(count * state.quality.particles));
    for (let i = 0; i < n; i += 1) {
      const p = freeOf(state.particles);
      if (!p) return;
      const angle = nextRandom() * Math.PI * 2;
      const v = speed * (0.35 + nextRandom() * 0.85);
      p.active = true;
      p.x = x; p.y = y;
      p.vx = Math.cos(angle) * v;
      p.vy = Math.sin(angle) * v - speed * 0.35;
      p.maxLife = p.life = life * (0.6 + nextRandom() * 0.7);
      p.size = size * (0.7 + nextRandom() * 0.7);
      p.color = color;
      p.grav = grav;
      p.drag = 0.92;
    }
  }

  function spawnObstacle() {
    const kind = chooseKind(nextRandom, state.stageIndex);
    const ent = freeOf(state.obstacles);
    if (ent) {
      ent.active = true;
      ent.kind = kind;
      ent.x = state.nextSpawnX;
      ent.phase = nextRandom() * 6;
    }
    // Pickups ride the gap after the obstacle: a short arc of corn, rarely golden.
    const pickup = choosePickup(nextRandom);
    if (pickup) {
      const golden = pickup === 'golden';
      const count = golden ? 1 : 3;
      const alt = nextRandom() < 0.5 ? 6 : 96;
      for (let i = 0; i < count; i += 1) {
        const p = freeOf(state.pickups);
        if (!p) break;
        p.active = true;
        p.golden = golden;
        p.x = state.nextSpawnX + OBSTACLES[kind].w + 90 + i * 52;
        p.alt = alt + (i === 1 ? 22 : 0);
      }
    }
    state.nextSpawnX += OBSTACLES[kind].w + spawnGap(nextRandom, state.stageIndex);
  }

  function hitTurkey(events) {
    const t = state.turkey;
    state.hearts -= 1;
    state.shakeT = 0.3;
    t.stumbleT = RUN.stumbleSeconds;
    t.invincibleT = RUN.invincibleSeconds;
    state.farmer.meter = Math.min(1, state.farmer.meter + 0.16);
    burst(TURKEY.x, 560 - t.alt, 14, '#f3e2c2', 210, 5, 500, 0.7);
    burst(TURKEY.x, 560 - t.alt, 8, '#c33d21', 150, 4, 400, 0.6);
    events |= EV_HIT;
    if (state.hearts <= 0) {
      state.over = 'caught';
      events |= EV_OVER;
    }
    return events;
  }

  /**
   * Advance the run by dt. `input` is { jumpPressed, duckHeld }. Returns event bits.
   * Once state.over is set the world freezes except for particles and the farmer.
   */
  function step(dt, input) {
    let events = 0;
    const t = state.turkey;
    state.time += dt;
    state.shakeT = Math.max(0, state.shakeT - dt);
    updateParticles(dt);
    if (state.over) {
      state.farmer.runPhase += dt * 3;
      return events;
    }

    // --- the turkey's own motion -------------------------------------------
    t.ducking = input.duckHeld && t.grounded;
    if (input.jumpPressed) {
      if (t.grounded) {
        t.vy = TURKEY.jumpVelocity;
        t.grounded = false;
        t.flapped = false;
        events |= EV_JUMP;
        burst(TURKEY.x - 10, 600, 6, '#d9b380', 90, 4, 300, 0.45);
      } else if (!t.flapped) {
        t.vy = TURKEY.flapVelocity;
        t.flapped = true;
        events |= EV_FLAP;
        burst(TURKEY.x - 16, 560 - t.alt, 10, '#f3e2c2', 130, 4, 200, 0.5);
      }
    }
    const gravity = TURKEY.gravity + (input.duckHeld && !t.grounded ? TURKEY.fastFall : 0);
    if (!t.grounded) {
      t.vy -= gravity * dt;
      t.alt += t.vy * dt;
      if (t.alt <= 0) {
        t.alt = 0;
        t.vy = 0;
        t.grounded = true;
        t.squashT = 0.16;
        burst(TURKEY.x - 6, 602, 7, '#d9b380', 80, 4, 260, 0.4);
      }
    }
    t.squashT = Math.max(0, t.squashT - dt);
    t.invincibleT = Math.max(0, t.invincibleT - dt);
    t.stumbleT = Math.max(0, t.stumbleT - dt);
    t.goldenT = Math.max(0, t.goldenT - dt);
    t.runPhase += dt * (6 + state.speed * 0.045);

    // --- speed and scrolling -------------------------------------------------
    const baseSpeed = RUN.baseSpeed + state.stageIndex * 42;
    let speedMul = 1;
    if (t.stumbleT > 0) speedMul = RUN.stumbleMultiplier;
    else if (t.inMud && t.grounded) speedMul = RUN.mudMultiplier;
    if (t.goldenT > 0) speedMul *= RUN.burstMultiplier;
    state.speed = baseSpeed * speedMul;
    state.worldX += state.speed * dt;
    state.distance = state.worldX / PX_PER_METRE;

    // Stage changes announce themselves.
    const newStage = state.distance >= STAGES[1].until ? 2 : state.distance >= STAGES[0].until ? 1 : 0;
    if (newStage !== state.stageIndex) {
      state.stageIndex = newStage;
      state.bannerT = 2.4;
      state.bannerText = STAGES[newStage].name;
      events |= EV_STAGE;
    }
    state.bannerT = Math.max(0, state.bannerT - dt);

    // --- spawning -------------------------------------------------------------
    while (state.nextSpawnX < state.worldX + FIELD.width + 420) spawnObstacle();
    for (const ent of state.obstacles) {
      if (ent.active && ent.x + 260 < state.worldX - 80) ent.active = false;
      if (ent.active && ent.kind === 'barrel') ent.x -= 120 * dt;
      if (ent.active && ent.kind === 'oven') ent.phase += dt;
    }
    for (const p of state.pickups) {
      if (p.active && p.x < state.worldX - 80) p.active = false;
    }

    // --- cover, mud and hiding -------------------------------------------------
    const turkeyCentre = state.worldX + TURKEY.x;
    t.inCover = false;
    t.inMud = false;
    for (const ent of state.obstacles) {
      if (!ent.active) continue;
      const def = OBSTACLES[ent.kind];
      const overlap = turkeyCentre > ent.x - 6 && turkeyCentre < ent.x + def.w + 6;
      if (!overlap) continue;
      if (def.cover) t.inCover = true;
      if (def.zone && t.grounded) t.inMud = true;
    }
    t.hidden = t.inCover && input.duckHeld && t.grounded;
    if (t.inMud && t.grounded && !t.splashed) {
      t.splashed = true;
      events |= EV_SPLASH;
      burst(TURKEY.x, 598, 10, '#5d3d1e', 120, 4, 420, 0.5);
    } else if (!t.inMud) {
      t.splashed = false;
    }
    // Running dust while at full speed on the ground.
    if (t.grounded && !t.inMud && nextRandom() < 0.35) {
      burst(TURKEY.x - 30, 600, 1, '#d9b380', 40, 3.5, 120, 0.5);
    }
    if (t.goldenT > 0 && nextRandom() < 0.8) {
      burst(TURKEY.x - 26, 570 - t.alt, 1, '#ffcf3f', 30, 4, -40, 0.5);
    }

    // --- the farmer -------------------------------------------------------------
    const farmerEvents = stepFarmer(state.farmer, {
      hidden: t.hidden,
      slowed: t.inMud || t.stumbleT > 0,
      bursting: t.goldenT > 0,
      outrunning: speedMul >= 1 && t.grounded,
      turkeyX: TURKEY.x,
    }, dt, state.stageIndex, nextRandom);
    if (farmerEvents & EVENT_KNIFE) {
      const knife = freeOf(state.knives);
      if (knife) {
        knife.active = true;
        knife.x = state.worldX + state.farmer.x + 52;
        knife.y = nextRandom() < 0.55 ? 44 : 16;
        knife.vx = state.speed + 430;
        knife.rot = 0;
        events |= EV_KNIFE;
      }
    }
    if (farmerEvents & EVENT_SPOTTED) {
      state.farmer.spottedFlash = 1.1;
      events |= EV_SPOTTED;
    }
    if (state.farmer.meter >= 1) {
      state.over = 'caught';
      events |= EV_OVER;
      return events;
    }

    // --- knives in flight ---------------------------------------------------------
    for (const knife of state.knives) {
      if (!knife.active) continue;
      knife.x += knife.vx * dt;
      knife.rot += 13 * dt;
      const screenX = knife.x - state.worldX;
      if (screenX > FIELD.width + 60 || screenX < -80) { knife.active = false; continue; }
      const height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
      if (t.invincibleT <= 0
        && Math.abs(screenX - TURKEY.x) < 34
        && knife.y > t.alt - 6 && knife.y < t.alt + height + 6) {
        knife.active = false;
        events = hitTurkey(events);
        if (state.over) return events;
      }
    }

    // --- obstacle collisions -------------------------------------------------------
    if (t.invincibleT <= 0) {
      const height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
      for (const ent of state.obstacles) {
        if (!ent.active) continue;
        const def = OBSTACLES[ent.kind];
        if (def.cover || def.zone) continue;
        const left = ent.x - state.worldX;
        const right = left + def.w;
        if (right < TURKEY.x - 26 || left > TURKEY.x + 26) continue;
        const hitsTall = t.alt < def.h && (def.duckGap === undefined || t.alt + height > def.duckGap);
        if (hitsTall) {
          ent.active = false;
          events = hitTurkey(events);
          if (state.over) return events;
          break;
        }
      }
    }

    // --- pickups ---------------------------------------------------------------------
    for (const p of state.pickups) {
      if (!p.active) continue;
      const screenX = p.x - state.worldX;
      if (Math.abs(screenX - TURKEY.x) < 40 && Math.abs((t.alt + 26) - (p.alt + 26)) < 52) {
        p.active = false;
        const panX = screenX;
        if (p.golden) {
          t.goldenT = RUN.goldenSeconds;
          state.goldenCorn += 1;
          state.corn += 1;
          events |= EV_GOLDEN;
          burst(TURKEY.x, 560 - t.alt, 16, '#ffcf3f', 170, 4.5, 60, 0.7);
        } else {
          state.corn += 1;
          state.farmer.meter = Math.max(0, state.farmer.meter - 0.05);
          events |= EV_CORN;
          burst(panX, 556 - p.alt, 6, '#f6c945', 90, 3.5, 200, 0.45);
        }
      }
    }
    state.score = Math.floor(state.distance) + state.corn * SCORE.corn + state.goldenCorn * (SCORE.golden - SCORE.corn);

    // --- the gate ----------------------------------------------------------------------
    if (state.distance >= GOAL_METRES) {
      state.over = 'escaped';
      events |= EV_OVER;
    }
    return events;
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.vy += p.grav * dt;
      p.vx *= p.drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  reset();
  return { state, reset, step, burst };
}
