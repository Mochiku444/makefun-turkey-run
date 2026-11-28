// A tiny seeded random generator (mulberry32). A run's obstacles come from it, so a
// seed fully decides a run — the screenshot poses rely on that to be repeatable.

/** Create a generator from a 32-bit seed; call it for floats in [0, 1). */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max) from the generator. */
export function range(nextRandom, min, max) {
  return min + nextRandom() * (max - min);
}

/** An integer in [min, max] from the generator. */
export function intRange(nextRandom, min, max) {
  return min + Math.floor(nextRandom() * (max - min + 1));
}

/** True with probability p. */
export function chance(nextRandom, p) {
  return nextRandom() < p;
}
