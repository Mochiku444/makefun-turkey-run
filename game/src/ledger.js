// The Season Ledger: the run's memory. Every finished run is written down here —
// runs, escapes, lifetime metres and corn, the best score — and the ledger is
// what the turkey roster answers to: skins unlock from what the ledger proves,
// never from a menu. Stored in localStorage; a fresh ledger is all zeroes.

import { LEDGER_KEY, SKINS } from './config.js';

/** A blank ledger: no runs yet, nothing proven, Classic Tom only. */
export function emptyLedger() {
  return { runs: 0, escapes: 0, lifetimeMetres: 0, lifetimeCorn: 0, best: 0, skin: 'classic' };
}

/** Read the ledger from storage; anything unreadable becomes a blank one. */
export function loadLedger(storage) {
  try {
    const raw = storage.getItem(LEDGER_KEY);
    if (!raw) return emptyLedger();
    const parsed = { ...emptyLedger(), ...JSON.parse(raw) };
    if (!SKINS.some((s) => s.id === parsed.skin)) parsed.skin = 'classic';
    return parsed;
  } catch {
    return emptyLedger();
  }
}

/** Write the ledger back; storage failures (private windows) are swallowed. */
export function saveLedger(storage, ledger) {
  try { storage.setItem(LEDGER_KEY, JSON.stringify(ledger)); } catch { /* session only */ }
}

/** Has this skin been earned, according to the ledger? */
export function skinUnlocked(skin, ledger) {
  switch (skin.id) {
    case 'blaze': return ledger.escapes >= 1;
    case 'ghost': return ledger.escapes >= 3;
    case 'gold': return ledger.best >= 2200;
    default: return true;
  }
}

/** The skin row for an id, falling back to Classic Tom. */
export function skinById(id) {
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

/**
 * Write a finished run into the ledger: one more run, maybe one more escape,
 * the metres and corn added to the lifetime totals, the best kept.
 */
export function recordRun(ledger, run) {
  ledger.runs += 1;
  if (run.escaped) ledger.escapes += 1;
  ledger.lifetimeMetres += Math.floor(run.distance);
  ledger.lifetimeCorn += run.corn;
  ledger.best = Math.max(ledger.best, run.score);
  return ledger;
}
