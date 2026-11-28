// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps under a clamped frame time, events become sounds, and the renderer paints.
// Screens: title, play, paused, caught, escaped.
//
// ?seed=N fixes a run's obstacle pattern. ?shot=title|barnyard|kitchen|escaped (with
// &seed=N) stages that pose instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, MUTE_KEY, QUALITY_KEY, QUALITY_PRESETS, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EV_CORN, EV_FLAP, EV_GOLDEN, EV_HIT, EV_JUMP, EV_KNIFE, EV_OVER, EV_SPLASH, EV_SPOTTED,
  EV_STAGE, createWorld,
} from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_QUALITY, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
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

function info(best) {
  return { best, qualityLabel: QUALITY_PRESETS[qualityKey].label, muted };
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, info(scene.best));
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
  let best = readBest();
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
    announce(escaped
      ? `Escaped! Score ${world.state.score}. Press Space to play again.`
      : `Caught! Score ${world.state.score}. Press Space to try again.`);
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

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_QUALITY) cycleQuality();
    if (actions & ACTION_MUTE) toggleMute();
    if ((actions & (ACTION_CONFIRM | ACTION_JUMP)) && (screen === SCREEN_TITLE || screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED)) {
      startRun();
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      audio.setMusic(false);
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM | ACTION_JUMP) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      audio.setMusic(true);
      announce('Running!');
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
    renderer.draw(world.state, screen, info(best));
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
