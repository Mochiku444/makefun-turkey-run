// Input: keyboard, mouse and the on-screen touch buttons, folded into one small state
// the world reads each step. Jump and confirm are edge-triggered (a press counts once);
// duck is a held state, because hiding and sliding last as long as it is held.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_QUALITY = 8;
export const ACTION_MUTE = 16;
/** Fork answers and title-screen skin cycling: a side, not a held state. */
export const ACTION_LEFT = 32;
export const ACTION_RIGHT = 64;
/** Open or close the Season Ledger. */
export const ACTION_LEDGER = 128;

/** Keys that jump; also the confirm key on the title and end screens. */
const JUMP_KEYS = new Set(['Space', 'KeyW', 'ArrowUp']);
const DUCK_KEYS = new Set(['KeyS', 'ArrowDown']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);

/**
 * Create the input reader bound to a canvas and the two touch buttons.
 * `state.duckHeld` is live; `takeActions()` returns and clears the pressed actions.
 */
export function createInput(canvas, buttons) {
  const state = { duckHeld: false, pressed: 0 };
  const duckKeysDown = new Set();
  let touchDuck = false;
  /** Where the last canvas press landed, as a 0..1 fraction of the width (-1: none). */
  let pointerFraction = -1;

  function refreshDuck() {
    state.duckHeld = touchDuck || duckKeysDown.size > 0;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (DUCK_KEYS.has(event.code)) event.preventDefault();
      return;
    }
    if (JUMP_KEYS.has(event.code)) {
      state.pressed |= ACTION_JUMP | ACTION_CONFIRM;
      event.preventDefault();
    } else if (DUCK_KEYS.has(event.code)) {
      duckKeysDown.add(event.code);
      refreshDuck();
      event.preventDefault();
    } else if (PAUSE_KEYS.has(event.code)) {
      state.pressed |= ACTION_PAUSE;
    } else if (event.code === 'KeyQ') {
      state.pressed |= ACTION_QUALITY;
    } else if (event.code === 'KeyM') {
      state.pressed |= ACTION_MUTE;
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA' || event.code === 'Digit1') {
      state.pressed |= ACTION_LEFT;
      event.preventDefault();
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD' || event.code === 'Digit2') {
      state.pressed |= ACTION_RIGHT;
      event.preventDefault();
    } else if (event.code === 'KeyL') {
      state.pressed |= ACTION_LEDGER;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (DUCK_KEYS.has(event.code)) {
      duckKeysDown.delete(event.code);
      refreshDuck();
    }
  });
  window.addEventListener('blur', () => {
    duckKeysDown.clear();
    touchDuck = false;
    refreshDuck();
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    pointerFraction = rect.width > 0 ? (event.clientX - rect.left) / rect.width : -1;
    state.pressed |= ACTION_JUMP | ACTION_CONFIRM;
  });

  // Touch buttons: big, thumb-sized, and they only exist on coarse pointers (CSS).
  function bindButton(element, onDown, onUp) {
    if (!element) return;
    element.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      element.setPointerCapture(event.pointerId);
      onDown();
    });
    const release = (event) => {
      event.preventDefault();
      onUp();
    };
    element.addEventListener('pointerup', release);
    element.addEventListener('pointercancel', release);
  }
  bindButton(buttons.jump, () => { state.pressed |= ACTION_JUMP | ACTION_CONFIRM; }, () => {});
  bindButton(buttons.duck, () => { touchDuck = true; refreshDuck(); }, () => { touchDuck = false; refreshDuck(); });

  return {
    state,
    /** The actions pressed since the last call; clears them. */
    takeActions() {
      const actions = state.pressed;
      state.pressed = 0;
      return actions;
    },
    /** The last canvas press's horizontal fraction (0..1), or -1; clears it. */
    takePointerFraction() {
      const fraction = pointerFraction;
      pointerFraction = -1;
      return fraction;
    },
  };
}
