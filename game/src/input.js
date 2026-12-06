// Keyboard and mouse: held keys become a thrust vector, taps become
// one-shot actions, and a click on a site sets the priced route.
import { VIEW_H, VIEW_W } from './config.js';

export const ACTION_SCAN = 1;
export const ACTION_INTERACT = 2;
export const ACTION_PAUSE = 4;
export const ACTION_RESTART = 8;
export const ACTION_CONFIRM = 16;
export const ACTION_REFIT_1 = 32;
export const ACTION_REFIT_2 = 64;
export const ACTION_REFIT_3 = 128;
export const ACTION_CHART = 256;

const KEY_ACTIONS = {
  ' ': ACTION_SCAN,
  c: ACTION_CHART,
  e: ACTION_INTERACT,
  p: ACTION_PAUSE,
  r: ACTION_RESTART,
  enter: ACTION_CONFIRM,
  1: ACTION_REFIT_1,
  2: ACTION_REFIT_2,
  3: ACTION_REFIT_3,
};

export function createInput(canvas) {
  const held = new Set();
  let queued = 0;
  let click = null;

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      held.add(key);
      const action = KEY_ACTIONS[key];
      if (action) queued |= action;
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.key.toLowerCase());
  });
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const offX = (rect.width - VIEW_W * scale) / 2;
    const offY = (rect.height - VIEW_H * scale) / 2;
    click = {
      x: (event.clientX - rect.left - offX) / scale,
      y: (event.clientY - rect.top - offY) / scale,
    };
    queued |= ACTION_CONFIRM;
  });

  return {
    thrust() {
      let tx = 0;
      let ty = 0;
      if (held.has('a') || held.has('arrowleft')) tx -= 1;
      if (held.has('d') || held.has('arrowright')) tx += 1;
      if (held.has('w') || held.has('arrowup')) ty -= 1;
      if (held.has('s') || held.has('arrowdown')) ty += 1;
      return { tx, ty };
    },
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    takeClick() {
      const point = click;
      click = null;
      return point;
    },
    press(key) {
      // Debug hook for the playtest driver: queue a key as a tap.
      const action = KEY_ACTIONS[key.toLowerCase()];
      if (action) queued |= action;
    },
  };
}
