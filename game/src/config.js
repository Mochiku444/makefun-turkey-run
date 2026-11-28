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
export const SCORE = { corn: 50, golden: 150 };

/** localStorage keys for the best score and the player's settings. */
export const BEST_KEY = 'gobbleRunBest';
export const QUALITY_KEY = 'gobbleRunQuality';
export const MUTE_KEY = 'gobbleRunMuted';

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
