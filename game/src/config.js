// GOBBLE RUN tuning: the virtual field, the run's physics, the three stages and the
// autumn palette. Everything numeric that balances the game lives here so the other
// files only say what things do, never how fast or how far.

/** The virtual field every scene is composed in; the canvas letterboxes it to fit. */
export const FIELD = { width: 1280, height: 720 };
/** The ground line the turkey runs on, in field pixels. */
export const GROUND_Y = 604;
/** Field pixels scrolled per metre of distance shown in the HUD. */
export const PX_PER_METRE = 6;
/** The Freedom Gate stands this many metres from the start. */
export const GOAL_METRES = 1200;
/** Fixed simulation step, in seconds. */
export const STEP = 1 / 60;
/** Hearts the turkey starts with; losing the last one ends the run as CAUGHT. */
export const START_HEARTS = 3;

export const TURKEY = {
  /** Screen x the turkey holds while the world scrolls past it. */
  x: 300,
  width: 74,
  height: 62,
  /** Height of the hitbox while ducking or sliding. */
  duckHeight: 36,
  gravity: 2500,
  jumpVelocity: 1010,
  flapVelocity: 860,
  /** Extra downward pull while duck is held in the air: a fast, deliberate drop. */
  fastFall: 3400,
};

export const RUN = {
  /** Scroll speed at the start, in field px/s; it grows stage by stage. */
  baseSpeed: 300,
  /** Speed multiplier while a golden-corn burst lasts. */
  burstMultiplier: 1.35,
  /** Speed multiplier while stumbling after a hit. */
  stumbleMultiplier: 0.45,
  /** Speed multiplier inside a mud puddle. */
  mudMultiplier: 0.55,
  stumbleSeconds: 0.8,
  invincibleSeconds: 1.5,
  goldenSeconds: 3,
};

/** Stage boundaries in metres, with the names the HUD and banners show. */
export const STAGES = [
  { name: 'THE BARNYARD', until: 400 },
  { name: 'THE CORNFIELD', until: 800 },
  { name: 'THE KITCHEN', until: Infinity },
];

/** The farmer's chase meter: rates are per second, tuned per stage in farmer.js. */
export const FARMER = {
  /** Screen x of the turkey's tail: at meter 1 the farmer's hands reach it. */
  reachPx: 430,
  knifeEveryMin: 2.4,
  knifeEveryMax: 4.2,
  lungeEveryMin: 5.5,
  lungeEveryMax: 9,
};

/** Score: one point per metre, plus these bonuses. */
export const SCORE = { corn: 50, golden: 150, pie: 25 };

/** localStorage keys for the best score and the player's settings. */
export const BEST_KEY = 'gobbleRunBest';
export const QUALITY_KEY = 'gobbleRunQuality';
export const MUTE_KEY = 'gobbleRunMuted';
/** localStorage key for the Season Ledger: the persistent career record. */
export const LEDGER_KEY = 'gobbleRunLedgerV2';

/**
 * The dinner clock: the ticking human stake. Hollis serves Thanksgiving dinner
 * when it runs out — escape before then and the leftover seconds pay a bonus;
 * run past it and his guests arrive, and a farmer with an audience hurries.
 */
export const DINNER = {
  seconds: 240,
  /** Extra meter fill rate once the guests are seated and watching. */
  guestsFillBonus: 0.028,
  /** Score paid per second left on the clock when the turkey escapes. */
  escapeBonusPerSecond: 5,
};

/** Seconds the turkey gets to pick a side at a fork before Hollis picks for it. */
export const CHOICE_SECONDS = 6;

/**
 * THE FORKS — the run's decision system, as data. At each `at` distance the run
 * stops and two signposted routes are offered, both prices printed on the card:
 * the left route is always the shortcut (metres skipped, a cost attached), the
 * right route the safe road (no skip, a small kindness attached). `bonus` keys:
 * 'corn' (three cobs ahead), 'golden' (a golden cob ahead), 'heart' (+1 heart).
 * `effect` keys: 'wet' (soaked feathers, slower for a while), 'pantry' (Hollis
 * throws twice as fast for a while).
 */
export const FORKS = [
  {
    at: 290,
    name: 'THE FENCE GAP',
    left: { label: 'SQUEEZE THROUGH', skip: 70, meter: 0.22, effect: null, bonus: null, price: '−70 m of running · FARMER +22' },
    right: { label: 'AROUND THE BARN', skip: 0, meter: -0.18, effect: null, bonus: 'corn', price: 'No shortcut · FARMER −18 · corn ahead' },
  },
  {
    at: 640,
    name: 'THE CREEK',
    left: { label: 'SWIM THE CREEK', skip: 90, meter: 0.10, effect: 'wet', bonus: null, price: '−90 m of running · wet feathers, slower 4 s' },
    right: { label: 'THE OLD BRIDGE', skip: 0, meter: 0, effect: null, bonus: 'golden', price: 'No shortcut · a GOLDEN cob waits over the bridge' },
  },
  {
    at: 1010,
    name: 'THE PANTRY WINDOW',
    left: { label: 'THROUGH THE PANTRY', skip: 110, meter: 0, effect: 'pantry', bonus: null, price: '−110 m of running · Hollis throws twice as fast, 12 s' },
    right: { label: 'AROUND THE HOUSE', skip: 0, meter: -0.10, effect: null, bonus: 'heart', price: 'No shortcut · FARMER −10 · +1 HEART' },
  },
];

/** How long a fork's side effects last, in seconds. */
export const FORK_EFFECTS = { wetSeconds: 4, wetMultiplier: 0.8, pantrySeconds: 12 };

/**
 * Farmer Hollis, in his own words: the bark strip over the chase meter cycles
 * these lines as the run's beats land. He is named, he is hungry, and dinner
 * guests are coming — that is the whole lore budget, spent where it shows.
 */
export const FARMER_NAME = 'HOLLIS';
export const BARKS = {
  spotted: ['There you are, butterball!', 'Dinner does not run away!', 'Hold still, gravy boat!'],
  hit: ['Gotcha — almost!', 'One feather at a time!', 'The platter is warming up!'],
  fork: ['Which way, bird?', 'Pick a side, drumstick!', 'No dawdling — dinner at six!'],
  stage: ['My corn! My beautiful corn!', 'Not the kitchen, bird — THE KITCHEN!', 'Mind the oven, it is preheated!'],
  golden: ['Hey! That corn is for the table!', 'Golden corn is not a getaway car!'],
  guests: ['The Hendersons are here! Somebody catch that bird!'],
  escaped: ['Come back! The Hendersons are waiting!'],
};

/**
 * The turkey roster: four birds, one body, four paint jobs — three of them are
 * earned in the Season Ledger, never bought. `fan` is the tail-fan colour band,
 * body / bodyLight / wing recolour the rest of the bird.
 */
export const SKINS = [
  {
    id: 'classic', name: 'CLASSIC TOM', unlock: 'Yours from the first run',
    fan: ['#b8641f', '#d98e4a', '#8a4b1d', '#c33d21', '#e8a33d'],
    body: '#a5672a', bodyLight: '#bf7f36', wing: '#8a4b1d', neck: '#a5672a',
  },
  {
    id: 'blaze', name: 'AUTUMN BLAZE', unlock: 'Escape once',
    fan: ['#c33d21', '#e2483d', '#ff7b24', '#d98e4a', '#ffcf3f'],
    body: '#9c4a1e', bodyLight: '#c05f24', wing: '#7c3413', neck: '#9c4a1e',
  },
  {
    id: 'ghost', name: 'GHOST WHITE', unlock: 'Escape 3 times',
    fan: ['#e8e2d4', '#f5efe0', '#d8d0bc', '#efe8d8', '#fffaf0'],
    body: '#ddd5c2', bodyLight: '#efe9da', wing: '#c9c0aa', neck: '#ddd5c2',
  },
  {
    id: 'gold', name: 'GOLDEN TOM', unlock: 'Best score of 2,200 or more',
    fan: ['#d9a41f', '#ffcf3f', '#c98f2d', '#ffe9bd', '#f6c945'],
    body: '#c9962e', bodyLight: '#e3b34a', wing: '#a8761f', neck: '#c9962e',
  },
];

/** Grade stamps for the debrief and the ledger, by score. */
export function gradeFor(score) {
  if (score >= 2400) return 'S';
  if (score >= 2000) return 'A';
  if (score >= 1500) return 'B';
  if (score >= 900) return 'C';
  return 'D';
}

/**
 * Graphics presets: particle density, canvas shadows/glow and the pixel-ratio cap.
 * Switchable on the title screen; they never touch the simulation.
 */
export const QUALITY_PRESETS = {
  low: { label: 'LOW', pixelRatio: 1, particles: 0.3, shadows: false },
  medium: { label: 'MEDIUM', pixelRatio: 1.5, particles: 0.6, shadows: false },
  high: { label: 'HIGH', pixelRatio: 2, particles: 1, shadows: true },
};

/** The autumn palette every scene is painted from. */
export const PALETTE = {
  skyTop: '#f7b733',
  skyBottom: '#fde8c8',
  sun: '#fff3b0',
  farHill: '#d98e4a',
  nearHill: '#b8641f',
  ground: '#8a5a2b',
  groundDark: '#6f4520',
  grass: '#c98f2d',
  cream: '#fff6e3',
  ink: '#3a2313',
  tape: '#2e1a0c',
  tapeText: '#ffe9bd',
  red: '#c33d21',
  heart: '#e2483d',
  gold: '#ffcf3f',
  cornYellow: '#f6c945',
  cornGreen: '#5d8a3c',
  wood: '#9c6b30',
  woodDark: '#74491d',
  metal: '#c9ced6',
  metalDark: '#8d939e',
  fire: '#ff7b24',
  fireCore: '#ffd23f',
};
