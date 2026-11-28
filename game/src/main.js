// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps under a clamped frame time, events become sounds, and the renderer paints.
// Screens: title, ledger, play, paused, caught, escaped. The Season Ledger is
// loaded at boot, written at every run's end, and lends the title its turkey.
//
// ?seed=N fixes a run's obstacle pattern. ?shot=title|fork|barnyard|kitchen|ledger
// (with &seed=N) stages that pose instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { BEST_KEY, MUTE_KEY, QUALITY_KEY, QUALITY_PRESETS, SKINS, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EV_CHOOSE, EV_CORN, EV_FLAP, EV_FORK, EV_GOLDEN, EV_HIT, EV_JUMP, EV_KNIFE, EV_OVER,
  EV_PIE, EV_SPLASH, EV_SPOTTED, EV_STAGE, createWorld,
} from './world.js';
import {
  ACTION_CONFIRM, ACTION_JUMP, ACTION_LEDGER, ACTION_LEFT, ACTION_MUTE, ACTION_PAUSE,
  ACTION_QUALITY, ACTION_RIGHT, createInput,
} from './input.js';
import { createAudio } from './audio.js';
import {
  createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_LEDGER, SCREEN_PAUSED,
  SCREEN_PLAY, SCREEN_TITLE,
} from './render.js';
import { loadLedger, recordRun, saveLedger, skinById, skinUnlocked } from './ledger.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.05;
const QUALITY_ORDER = ['low', 'medium', 'high'];

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readSetting(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function saveSetting(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* private window: session only */ }
}

function readBest() {
  return Number.parseInt(readSetting(BEST_KEY) ?? '0', 10) || 0;
}

/** Default preset: Medium on small or touch screens, High on a desktop. */
function defaultQuality() {
  const small = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
  return small ? 'medium' : 'high';
}

let qualityKey = readSetting(QUALITY_KEY) || defaultQuality();
if (!QUALITY_PRESETS[qualityKey]) qualityKey = defaultQuality();
let muted = readSetting(MUTE_KEY) === '1';
audio.setMuted(muted);
renderer.setQuality(QUALITY_PRESETS[qualityKey]);
world.state.quality.particles = QUALITY_PRESETS[qualityKey].particles;

/** The renderer's info bundle: settings, the ledger, and the turkey wearing it. */
function info(best, ledger, skin) {
  const nextLocked = SKINS.find((s) => !skinUnlocked(s, ledger));
  return {
    best,
    qualityLabel: QUALITY_PRESETS[qualityKey].label,
    muted,
    skin,
    ledger,
    skinNote: nextLocked
      ? `Next to earn: ${nextLocked.name} — ${nextLocked.unlock.toLowerCase()}`
      : 'Every turkey earned — the full roster struts',
  };
}

function runShot(name) {
  const scene = stageShot(name, world);
  renderer.setSkin(skinById(scene.skinId));
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, info(scene.best, scene.ledger, skinById(scene.skinId)));
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    jump: document.getElementById('btn-jump'),
    duck: document.getElementById('btn-duck'),
  });
  let screen = SCREEN_TITLE;
  let ledgerReturn = SCREEN_TITLE;
  let best = readBest();
  let ledger = loadLedger(window.localStorage);
  let skin = skinById(ledger.skin);
  if (!skinUnlocked(skin, ledger)) skin = SKINS[0];
  renderer.setSkin(skin);
  let accumulator = 0;
  let last = performance.now();
  let announcedStage = -1;

  function announce(message) {
    status.textContent = message;
  }

  function startRun() {
    world.reset();
    accumulator = 0;
    announcedStage = 0;
    screen = SCREEN_PLAY;
    audio.setMusic(true);
    announce('Running! Reach the Freedom Gate at 1,200 metres.');
  }

  function endRun() {
    const escaped = world.state.over === 'escaped';
    screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
    audio.setMusic(false);
    if (escaped) audio.escaped(); else audio.caught();
    if (world.state.score > best) {
      best = world.state.score;
      saveSetting(BEST_KEY, String(best));
    }
    // The run goes in the book — and the book may have just earned a turkey.
    const unlockedBefore = new Set(SKINS.filter((s) => skinUnlocked(s, ledger)).map((s) => s.id));
    recordRun(ledger, {
      escaped,
      distance: world.state.distance,
      corn: world.state.corn,
      score: world.state.score,
    });
    saveLedger(window.localStorage, ledger);
    const earned = SKINS.find((s) => skinUnlocked(s, ledger) && !unlockedBefore.has(s.id));
    announce((escaped
      ? `Escaped! Score ${world.state.score}. Press Space to play again.`
      : `Caught! Score ${world.state.score}. Press Space to try again.`)
      + (earned ? ` New turkey earned: ${earned.name}!` : ''));
  }

  /** Cycle the title-screen turkey through the birds the ledger has earned. */
  function cycleSkin(direction) {
    let index = SKINS.indexOf(skin);
    for (let tried = 0; tried < SKINS.length; tried += 1) {
      index = (index + direction + SKINS.length) % SKINS.length;
      if (skinUnlocked(SKINS[index], ledger)) {
        skin = SKINS[index];
        ledger.skin = skin.id;
        saveLedger(window.localStorage, ledger);
        renderer.setSkin(skin);
        audio.click();
        announce(`Turkey: ${skin.name}.`);
        return;
      }
    }
  }

  function cycleQuality() {
    const next = QUALITY_ORDER[(QUALITY_ORDER.indexOf(qualityKey) + 1) % QUALITY_ORDER.length];
    qualityKey = next;
    saveSetting(QUALITY_KEY, next);
    renderer.setQuality(QUALITY_PRESETS[next]);
    world.state.quality.particles = QUALITY_PRESETS[next].particles;
    audio.click();
    announce(`Graphics ${QUALITY_PRESETS[next].label}.`);
  }

  function toggleMute() {
    muted = !muted;
    audio.setMuted(muted);
    saveSetting(MUTE_KEY, muted ? '1' : '0');
    announce(muted ? 'Sound off.' : 'Sound on.');
  }

  /** Answer the open fork from a key or a tapped card, with the sound to match. */
  function answerFork(side) {
    world.choose(side);
    audio.choose(side === 'left' ? -0.4 : 0.4);
    announce(side === 'left' ? 'The shortcut!' : 'The safe road.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_QUALITY) cycleQuality();
    if (actions & ACTION_MUTE) toggleMute();
    if (screen === SCREEN_LEDGER) {
      if (actions & (ACTION_LEDGER | ACTION_CONFIRM | ACTION_PAUSE)) {
        screen = ledgerReturn;
        audio.click();
        announce('Back.');
      }
      return actions;
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
      if (actions & ACTION_LEDGER) {
        ledgerReturn = screen;
        screen = SCREEN_LEDGER;
        audio.click();
        announce('The Season Ledger.');
      } else if (screen === SCREEN_TITLE && (actions & ACTION_LEFT)) {
        cycleSkin(-1);
      } else if (screen === SCREEN_TITLE && (actions & ACTION_RIGHT)) {
        cycleSkin(1);
      } else if (actions & (ACTION_CONFIRM | ACTION_JUMP)) {
        startRun();
      }
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY && !world.state.choice) {
      screen = SCREEN_PAUSED;
      audio.setMusic(false);
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM | ACTION_JUMP) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      audio.setMusic(true);
      announce('Running!');
    }
    // A fork is open: the run waits for a side — ◀ ▶ / 1 / 2, or a tapped card.
    if (screen === SCREEN_PLAY && world.state.choice) {
      if (actions & ACTION_LEFT) answerFork('left');
      else if (actions & ACTION_RIGHT) answerFork('right');
      else if (actions & ACTION_CONFIRM) {
        const fraction = input.takePointerFraction();
        if (fraction >= 0) answerFork(fraction < 0.5 ? 'left' : 'right');
      }
    }
    return actions;
  }

  function playEvents(events) {
    if (events & EV_JUMP) audio.jump();
    if (events & EV_FLAP) audio.flap();
    if (events & EV_KNIFE) audio.knife(-0.55);
    if (events & EV_SPOTTED) audio.spotted();
    if (events & EV_SPLASH) audio.splash();
    if (events & EV_CORN) audio.corn(0.15);
    if (events & EV_GOLDEN) audio.golden(0.15);
    if (events & EV_PIE) audio.pie(0.15);
    if (events & EV_FORK) audio.fork();
    if (events & EV_CHOOSE) audio.choose(0);
    if (events & EV_HIT) {
      audio.hit(0);
      announce(world.state.hearts === 1 ? 'Hit! One life left.' : `Hit! ${world.state.hearts} lives left.`);
    }
    if (events & EV_STAGE && world.state.stageIndex !== announcedStage) {
      announcedStage = world.state.stageIndex;
      announce(`${world.state.bannerText}.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;
    const actions = handleActions();
    if (screen === SCREEN_PLAY) {
      // A jump press is an edge: it feeds the first step of this frame only.
      let jumpPressed = (actions & ACTION_JUMP) !== 0;
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        const events = world.step(STEP, { jumpPressed, duckHeld: input.state.duckHeld });
        jumpPressed = false;
        accumulator -= STEP;
        playEvents(events);
        if (events & EV_OVER) endRun();
      }
    } else {
      accumulator = 0;
      // Title and end screens keep a living scene: time flows, the run does not.
      world.state.time += dt;
      if (screen === SCREEN_TITLE) world.state.farmer.runPhase += dt * 2;
    }
    audio.update();
    renderer.draw(world.state, screen, info(best, ledger, skin));
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      audio.setMusic(false);
      announce('Paused.');
    }
  });
  window.addEventListener('resize', () => renderer.resize());
  window.addEventListener('orientationchange', () => renderer.resize());
  const unlock = () => audio.unlock();
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  audio.setMusic(true);
  announce('Gobble Run. Press Space or click to run.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
