// Obstacles and cover: what each kind is, how big its hitbox is, and which kinds each
// stage throws at the turkey. The world owns the live entities; this file owns the
// definitions and the spawning choices, so the difficulty curve reads top to bottom.

import { chance, range } from './random.js';

export const KIND_FENCE = 'fence';
export const KIND_HAY_BALE = 'hayBale';
export const KIND_MUD = 'mud';
export const KIND_HAYSTACK = 'haystack';
export const KIND_CORN_ROW = 'cornRow';
export const KIND_SCARECROW = 'scarecrow';
export const KIND_BARREL = 'barrel';
export const KIND_OVEN = 'oven';
export const KIND_TABLE = 'table';
export const KIND_POT = 'pot';
export const KIND_PUMPKIN = 'pumpkin';

/**
 * Hitboxes, in field pixels, from the ground up. `duckGap` kinds (table, pot) only
 * hit a turkey whose body rises above the gap: duck under them, or jump clear over.
 * `cover` kinds never hit: they are hiding places. `zone` kinds (mud) only slow.
 */
export const OBSTACLES = {
  [KIND_FENCE]: { w: 92, h: 64 },
  [KIND_HAY_BALE]: { w: 78, h: 56 },
  [KIND_MUD]: { w: 150, h: 0, zone: true },
  [KIND_HAYSTACK]: { w: 122, h: 112, cover: true },
  [KIND_CORN_ROW]: { w: 124, h: 176, cover: true },
  [KIND_SCARECROW]: { w: 64, h: 150 },
  [KIND_BARREL]: { w: 52, h: 52, mover: true },
  [KIND_OVEN]: { w: 112, h: 122 },
  [KIND_TABLE]: { w: 182, h: 86, duckGap: 58 },
  [KIND_POT]: { w: 58, h: 104, duckGap: 40 },
  [KIND_PUMPKIN]: { w: 66, h: 48 },
};

/** Spawn tables per stage: [kind, weight] pairs — later stages lean on their own set. */
const STAGE_SPAWNS = [
  // The barnyard: fences and hay to jump, mud to avoid, haystacks to hide in.
  [[KIND_FENCE, 5], [KIND_HAY_BALE, 3], [KIND_MUD, 2], [KIND_HAYSTACK, 2]],
  // The cornfield: corn rows to hide in, scarecrows, barrels rolling at the turkey,
  // and the pumpkin patch — squat orange roadblocks with a face carved in.
  [[KIND_CORN_ROW, 4], [KIND_SCARECROW, 3], [KIND_BARREL, 3], [KIND_PUMPKIN, 2], [KIND_FENCE, 1], [KIND_MUD, 1]],
  // The kitchen: ovens, tables to slide under, hanging pots, and still some corn cover.
  [[KIND_OVEN, 4], [KIND_TABLE, 3], [KIND_POT, 3], [KIND_PUMPKIN, 1], [KIND_CORN_ROW, 1], [KIND_HAY_BALE, 1]],
];

/** Gap in world pixels before the next spawn, shrinking a little as stages advance. */
export function spawnGap(nextRandom, stageIndex) {
  const base = [360, 320, 290][stageIndex] || 290;
  return base + range(nextRandom, 0, 230);
}

/** Pick the next obstacle kind for a stage, weighted by its table. */
export function chooseKind(nextRandom, stageIndex) {
  const table = STAGE_SPAWNS[stageIndex] || STAGE_SPAWNS[0];
  let total = 0;
  for (const [, weight] of table) total += weight;
  let roll = nextRandom() * total;
  for (const [kind, weight] of table) {
    roll -= weight;
    if (roll <= 0) return kind;
  }
  return table[0][0];
}

/**
 * Whether a pickup appears in the gap after a spawn: usually corn, rarely a
 * golden cob, and in the kitchen only, rarer still, a slice of pumpkin pie —
 * eating dessert mid-escape restores a heart, which Hollis considers cheating.
 */
export function choosePickup(nextRandom, stageIndex) {
  if (stageIndex >= 2 && chance(nextRandom, 0.045)) return 'pie';
  if (chance(nextRandom, 0.07)) return 'golden';
  if (chance(nextRandom, 0.5)) return 'corn';
  return null;
}

/** An oven's fire door swings open and shut on its own clock (seconds per phase). */
export function ovenDoorOpen(phase) {
  const cycle = (phase % 3.2) / 3.2;
  if (cycle < 0.42) return Math.min(1, cycle / 0.1);
  if (cycle < 0.58) return Math.max(0, 1 - (cycle - 0.5) / 0.08);
  return 0;
}
