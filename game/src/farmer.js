// The farmer: the chase behind the turkey. He is a meter made visible — the fuller
// the meter, the closer he runs — and a behaviour: he throws carving knives when he
// has a clear view, searches (and loses ground) while the turkey hides, and lunges
// in the kitchen. All his state lives in world.state.farmer; this file advances it.

import { FARMER } from './config.js';
import { range } from './random.js';

/** How fast the meter fills while the turkey is in plain sight, per stage. */
const FILL_RATE = [0.040, 0.052, 0.066];
/** How much a stumble (mud, or just after a hit) adds to the fill rate. */
const STUMBLE_FILL = 0.10;

/** Create the farmer's starting state. */
export function createFarmer() {
  return {
    meter: 0.12,
    x: -260,
    runPhase: 0,
    knifeTimer: 3.2,
    lungeTimer: 7,
    lungeTime: 0,
    searching: false,
    spottedFlash: 0,
    wasFillingFast: false,
  };
}

/**
 * Advance the farmer one step. `view` says what he faces: hidden (in cover, ducked),
 * slowed (mud or stumbling), bursting (golden corn) or plain running. Returns events:
 * EVENT_KNIFE when he throws, EVENT_SPOTTED when the chase suddenly heats up.
 */
export const EVENT_KNIFE = 1;
export const EVENT_SPOTTED = 2;

export function stepFarmer(farmer, view, dt, stageIndex, nextRandom) {
  let events = 0;
  const fillRate = FILL_RATE[stageIndex] || FILL_RATE[0];

  if (view.hidden) {
    // Sight broken: he stops, scans the field, and the meter drains away.
    farmer.searching = true;
    farmer.meter = Math.max(0, farmer.meter - 0.115 * dt);
    farmer.knifeTimer = Math.max(farmer.knifeTimer, 0.8);
  } else {
    farmer.searching = false;
    let fill = fillRate;
    if (view.guests) fill += 0.028; // dinner guests are seated: an audience hurries him
    if (view.slowed) fill += STUMBLE_FILL;
    if (view.bursting) fill = -0.16;
    else if (view.outrunning) fill -= 0.022;
    farmer.meter += fill * dt;
    // Filling fast (visible and slowed) is the "SPOTTED!" moment, once per surge.
    const fillingFast = fill > fillRate + 0.01;
    if (fillingFast && !farmer.wasFillingFast) events |= EVENT_SPOTTED;
    farmer.wasFillingFast = fillingFast;
  }
  farmer.meter = Math.min(1, Math.max(0, farmer.meter));

  // His screen position trails the meter: far behind at 0, hands on the turkey at 1.
  const targetX = view.turkeyX - 60 - (1 - farmer.meter) * FARMER.reachPx;
  const lungeBoost = farmer.lungeTime > 0 ? 60 : 0;
  farmer.x += (targetX + lungeBoost - farmer.x) * Math.min(1, dt * 3.2);
  farmer.runPhase += dt * (farmer.searching ? 2 : 11 + farmer.meter * 5);
  farmer.spottedFlash = Math.max(0, farmer.spottedFlash - dt);

  // Knives: thrown only with a clear view and a chase worth throwing in. A turkey
  // that came through his pantry doubles the rate — that was the price on the card.
  if (!view.hidden && farmer.meter > 0.3) {
    farmer.knifeTimer -= dt;
    if (farmer.knifeTimer <= 0) {
      const interval = range(nextRandom, FARMER.knifeEveryMin, FARMER.knifeEveryMax) - stageIndex * 0.35;
      farmer.knifeTimer = view.knifeHaste ? interval / 2 : interval;
      events |= EVENT_KNIFE;
    }
  }
  // Lunges: kitchen only — a short burst of speed that slams the meter up if it lands
  // while the turkey is in the open.
  if (stageIndex >= 2 && !view.hidden) {
    farmer.lungeTimer -= dt;
    if (farmer.lungeTimer <= 0) {
      farmer.lungeTimer = range(nextRandom, FARMER.lungeEveryMin, FARMER.lungeEveryMax);
      farmer.lungeTime = 0.55;
      if (!view.bursting) farmer.meter = Math.min(1, farmer.meter + 0.07);
    }
  }
  farmer.lungeTime = Math.max(0, farmer.lungeTime - dt);
  return events;
}
