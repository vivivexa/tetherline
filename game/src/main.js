// TETHERLINE boot and loop: fixed-step simulation, input each frame,
// judgement (win/lose) in one place, and the driver hooks the
// playtest uses — window.__gameState(), window.__debug, __shotReady.
import { AIRLOCK_ZONE, HULL_MAX, HULL_REPAIR, STEP, TOTAL_SALVAGE } from './config.js';
import { createState, PHASE_LOST, PHASE_PAUSED, PHASE_PLAY, PHASE_TITLE, PHASE_WON } from './state.js';
import { createInput, ACTION_CHART, ACTION_CONFIRM, ACTION_INTERACT, ACTION_PAUSE, ACTION_REFIT_1, ACTION_REFIT_2, ACTION_REFIT_3, ACTION_RESTART, ACTION_SCAN } from './input.js';
import { createRenderer } from './render.js';
import { applyThrust, stepDrift } from './astronaut.js';
import { tetherPull } from './tether.js';
import { pingScan, updateScan } from './scan.js';
import { tryInteract, updateChannel } from './salvage.js';
import { updateHazards } from './hazards.js';
import { refitUpgrade } from './refit-panel.js';
import { updateAmbient } from './ambient-life.js';
import { createAutopilot } from './autopilot.js';
import { stageShot } from './shots.js';
import { SITE_AIRLOCK, distance, siteById } from './world.js';
import { playAlarm, playTetherCreak } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;
const shotName = params.get('shot');
const autoMode = params.get('auto') === '1';
const fastMode = params.get('fast') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
let state = createState(seed);
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const autopilot = createAutopilot();

function announce(text) {
  if (status) status.textContent = text;
}

function resetGame() {
  state = createState(seed);
  state.phase = PHASE_PLAY;
  announce('EVA started. Salvage the ring and come home.');
}

function stepSimulation(dt) {
  state.time += dt;
  let thrust = input.thrust();
  let actions = input.takeActions();
  if (autoMode && state.phase === PHASE_PLAY) {
    const auto = autopilot.step(state, dt);
    thrust = { tx: auto.tx, ty: auto.ty };
    if (auto.scan) actions |= ACTION_SCAN;
    if (auto.interact) actions |= ACTION_INTERACT;
    if (auto.refit === 0) actions |= ACTION_REFIT_1;
    if (auto.refit === 1) actions |= ACTION_REFIT_2;
    if (auto.refit === 2) actions |= ACTION_REFIT_3;
  }
  const click = input.takeClick();
  if (click && state.phase === PHASE_PLAY) {
    let best = null;
    let bestDist = 110;
    for (const site of state.world.sites) {
      if (!site.revealed) continue;
      const d = distance(click.x, click.y, site.x, site.y);
      if (d < bestDist) {
        best = site;
        bestDist = d;
      }
    }
    if (best) state.selectedId = best.id;
  }
  handleActions(actions);
  if (state.phase !== PHASE_PLAY) return;

  applyThrust(state, thrust.tx, thrust.ty, dt);
  if (tetherPull(state, dt) && Math.random() < dt * 1.4) playTetherCreak();
  updateHazards(state, dt);
  stepDrift(state, dt);
  updateScan(state, dt);
  updateChannel(state, dt);
  updateAmbient(state, dt);
  state.mission -= dt;

  const airlock = siteById(state.world, SITE_AIRLOCK);
  const homeDist = distance(state.astronaut.x, state.astronaut.y, airlock.x, airlock.y);
  state.refitOpen = homeDist < AIRLOCK_ZONE;
  if (state.refitOpen) {
    state.o2 = Math.min(state.o2Max, state.o2 + 26 * dt);
    state.hull = Math.min(HULL_MAX, state.hull + HULL_REPAIR * dt);
  }
  judge(homeDist);
}

function handleActions(actions) {
  if (actions & ACTION_RESTART && state.phase !== PHASE_TITLE) {
    resetGame();
    return;
  }
  if (state.phase === PHASE_TITLE && (actions & ACTION_CONFIRM)) {
    state.phase = PHASE_PLAY;
    announce('EVA started.');
    return;
  }
  if (state.phase === PHASE_PLAY && (actions & ACTION_PAUSE)) {
    state.phase = PHASE_PAUSED;
    announce('Paused.');
    return;
  }
  if (state.phase === PHASE_PAUSED && (actions & (ACTION_PAUSE | ACTION_CONFIRM))) {
    state.phase = PHASE_PLAY;
    announce('EVA resumed.');
    return;
  }
  if (state.phase !== PHASE_PLAY) return;
  if (actions & ACTION_CHART) state.chartOpen = !state.chartOpen;
  if (actions & ACTION_SCAN) pingScan(state);
  if (actions & ACTION_INTERACT) tryInteract(state);
  if (state.refitOpen) {
    if (actions & ACTION_REFIT_1) refitUpgrade(state, 0);
    if (actions & ACTION_REFIT_2) refitUpgrade(state, 1);
    if (actions & ACTION_REFIT_3) refitUpgrade(state, 2);
  }
}

function judge(homeDist) {
  if (state.salvageTotal >= TOTAL_SALVAGE && homeDist < AIRLOCK_ZONE) {
    state.phase = PHASE_WON;
    announce('Ring cleared. Home safe.');
    return;
  }
  if (state.hull <= 0) {
    state.hull = 0;
    state.phase = PHASE_LOST;
    state.lostReason = 'The hull gave out — debris and heat collect their toll.';
    announce('EVA lost: hull breached.');
    return;
  }
  if (state.o2 <= 0) {
    state.o2 = 0;
    state.phase = PHASE_LOST;
    state.lostReason = 'Oxygen ran out on the ring — the return price was real.';
    announce('EVA lost: oxygen out.');
    return;
  }
  if (state.mission <= 0) {
    state.mission = 0;
    state.phase = PHASE_LOST;
    state.lostReason = 'The mission window closed with the astronaut still out.';
    announce('EVA lost: mission window closed.');
    return;
  }
  if (state.o2 < 16 && Math.random() < 0.02) playAlarm();
}

window.__gameState = function gameState() {
  return {
    phase: state.phase,
    o2: Math.round(state.o2 * 10) / 10,
    hull: Math.round(state.hull * 10) / 10,
    salvage: state.salvageTotal,
    bank: state.bank,
    mission: Math.round(state.mission),
    x: Math.round(state.astronaut.x),
    y: Math.round(state.astronaut.y),
    anchor: state.anchorId,
    selected: state.selectedId,
    chart: state.chartOpen,
    log: state.log.length,
    flags: { ...state.flags },
    upgrades: { ...state.upgrades },
  };
};

window.__debug = {
  press(key) {
    input.press(key);
  },
  forceO2(value) {
    state.o2 = value;
  },
  forceHull(value) {
    state.hull = value;
  },
  setAnchor(id) {
    state.anchorId = id;
  },
  forceMission(seconds) {
    state.mission = seconds;
  },
  teleport(x, y) {
    state.astronaut.x = x;
    state.astronaut.y = y;
    state.astronaut.vx = 0;
    state.astronaut.vy = 0;
  },
};

if (shotName) {
  stageShot(shotName, state);
  let painted = 0;
  const paint = () => {
    renderer.draw(state);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
  // A staged frame must survive a viewport resize (thumbnail QA
  // re-renders the same scene at 320 px), so repaint on resize.
  window.addEventListener('resize', () => renderer.draw(state));
} else {
  if (autoMode) state.phase = PHASE_PLAY;
  let accumulator = 0;
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += fastMode ? elapsed * 6 : elapsed;
    let guard = 0;
    while (accumulator >= STEP && guard < 40) {
      stepSimulation(STEP);
      accumulator -= STEP;
      guard += 1;
    }
    if (guard >= 40) accumulator = 0;
    renderer.draw(state);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === PHASE_PLAY) state.phase = PHASE_PAUSED;
  });
  announce('TETHERLINE. Press Enter to step out.');
  requestAnimationFrame(frame);
}
