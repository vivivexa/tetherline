// Staged screenshot scenes (?shot=cover|scan|discovery|refit): real
// game states, arranged so each frame proves a different criterion —
// open depth and live feel on the cover, the scan answering across
// the far end, a discovery opening the chart, and the refit panel
// with the far sector still uncharted.
import { PHASE_PLAY, showBanner } from './state.js';
import {
  SITE_CARGO, SITE_CRYO, SITE_FARSPAR, SITE_HYDRO, SITE_OBSERVATORY,
  SITE_REACTOR, SITE_SHUTTLE, siteById,
} from './world.js';
import { addLog } from './discovery-log.js';

function salvageSilently(state, id, elapsedSeconds = 60) {
  const site = siteById(state.world, id);
  site.revealed = true;
  site.salvaged = true;
  site.pop = 1;
  state.salvageTotal += site.salvage;
  state.bank += site.salvage;
  state.mission = 480 - elapsedSeconds; // so the log stamp reads true
  addLog(state, site);
  return site;
}

function reveal(state, id, pop = 1, echo = 0) {
  const site = siteById(state.world, id);
  site.revealed = true;
  site.pop = pop;
  site.echo = echo;
  return site;
}

function seedPuffs(state, count) {
  const a = state.astronaut;
  for (let i = 0; i < count; i += 1) {
    const back = a.facing + Math.PI + (Math.random() - 0.5) * 0.5;
    const d = 32 + Math.random() * 105;
    state.particles.push({
      kind: 'puff',
      x: a.x + Math.cos(back) * d,
      y: a.y + Math.sin(back) * d + (Math.random() - 0.5) * 16,
      vx: Math.cos(back) * 85, vy: Math.sin(back) * 85,
      life: Math.random() * 0.45, maxLife: 1.25,
      size: 7 + Math.random() * 7,
    });
  }
}

// Three ghost afterimages strung wide back along the drift, as
// the live trail would have left them a moment earlier.
function seedTrail(state) {
  const a = state.astronaut;
  const speed = Math.max(1, Math.hypot(a.vx, a.vy));
  const ux = a.vx / speed;
  const uy = a.vy / speed;
  a.trail = [75, 140, 205].map((d, i) => ({
    x: a.x - ux * d, y: a.y - uy * d,
    angle: a.angle, life: 0.1 + i * 0.4, maxLife: 1.5,
  }));
}

function seedBurst(state, site) {
  for (let i = 0; i < 84; i += 1) {
    const angle = (i / 84) * Math.PI * 2;
    const d = 14 + Math.random() * 42;
    state.particles.push({
      kind: 'burst',
      x: site.x + Math.cos(angle) * d,
      y: site.y + Math.sin(angle) * d,
      vx: Math.cos(angle) * 95, vy: Math.sin(angle) * 95,
      life: Math.random() * 0.32, maxLife: 1.35,
      size: 2.8 + Math.random() * 4.2,
    });
  }
}

function placeDrone(state, x, y, vx, vy) {
  const drone = state.world.drone;
  drone.x = x;
  drone.y = y;
  drone.vx = vx;
  drone.vy = vy;
}

function placeDrone2(state, x, y, vx, vy) {
  const drone = state.world.drone2;
  if (!drone) return;
  drone.x = x;
  drone.y = y;
  drone.vx = vx;
  drone.vy = vy;
}

export function stageShot(name, state) {
  state.phase = PHASE_PLAY;
  const a = state.astronaut;
  if (name === 'cover') {
    state.flags.coolant = true;
    state.flags.scrubber = true;
    salvageSilently(state, SITE_CRYO, 66);
    salvageSilently(state, SITE_HYDRO, 118);
    salvageSilently(state, SITE_OBSERVATORY, 176);
    reveal(state, SITE_REACTOR, 1, 0);
    reveal(state, SITE_FARSPAR, 1, 0);
    reveal(state, SITE_SHUTTLE, 1, 0);
    reveal(state, SITE_CARGO, 1, 0);
    // The live scan has just swept cryo, hydro and the observatory:
    // their echo rings answer inside the double pulse.
    siteById(state.world, SITE_CRYO).echo = 0.45;
    siteById(state.world, SITE_HYDRO).echo = 0.55;
    siteById(state.world, SITE_OBSERVATORY).echo = 0.35;
    state.bank = 1;
    state.o2 = 72;
    state.hull = 86;
    state.mission = 284;
    state.anchorId = SITE_HYDRO;
    state.selectedId = SITE_REACTOR;
    // Drift lane centre-west, clear of every staggered chip, with
    // the aurora limb as the backdrop.
    a.x = 505;
    a.y = 345;
    a.vx = 66;
    a.vy = -18;
    a.angle = -0.25;
    a.facing = -0.25;
    a.thrustX = 0.94;
    a.thrustY = -0.34;
    a.thrustMag = 0.95;
    state.scan = {
      active: true, r: 430, cooldown: 1.4, x: a.x, y: a.y,
      answers: 3, answeredIds: [SITE_CRYO, SITE_HYDRO, SITE_OBSERVATORY],
    };
    seedPuffs(state, 14);
    seedTrail(state);
    placeDrone(state, 760, 470, 38, -8);
    placeDrone2(state, 175, 425, 30, -6);
    // Time chosen so the sonar arc heads sweep the north-east
    // quadrant where the answering modules sit.
    state.time = 199.7;
    showBanner(state, 'SCAN ECHO — 3 SITES ANSWER', 'Echo rings mark every module that replied.', 99);
  } else if (name === 'scan') {
    state.flags.coolant = true;
    state.flags.scrubber = true;
    salvageSilently(state, SITE_CRYO, 70);
    salvageSilently(state, SITE_HYDRO, 124);
    salvageSilently(state, SITE_OBSERVATORY, 188);
    reveal(state, SITE_REACTOR, 1, 0.55);
    reveal(state, SITE_FARSPAR, 0.72, 0.3);
    reveal(state, SITE_SHUTTLE, 0.55, 0.45);
    reveal(state, SITE_CARGO, 0.5, 0.25);
    siteById(state.world, SITE_CRYO).echo = 0.5;
    siteById(state.world, SITE_HYDRO).echo = 0.65;
    siteById(state.world, SITE_OBSERVATORY).echo = 0.4;
    state.bank = 1;
    state.o2 = 64;
    state.hull = 78;
    state.mission = 264;
    state.anchorId = SITE_OBSERVATORY;
    state.selectedId = SITE_CARGO;
    a.x = 600;
    a.y = 350;
    a.vx = 56;
    a.vy = 14;
    a.angle = 0.2;
    a.facing = 0.2;
    a.thrustX = 0.97;
    a.thrustY = 0.24;
    a.thrustMag = 0.6;
    state.scan = {
      active: true, r: 650, cooldown: 1.8, x: a.x, y: a.y,
      answers: 7,
      answeredIds: [SITE_CRYO, SITE_HYDRO, SITE_OBSERVATORY, SITE_REACTOR, SITE_FARSPAR, SITE_SHUTTLE, SITE_CARGO],
    };
    seedPuffs(state, 12);
    seedTrail(state);
    placeDrone(state, 286, 248, 42, 6);
    placeDrone2(state, 155, 432, 28, -4);
    state.time = 220.7;
    showBanner(state, 'SCAN ECHO — 7 SITES ANSWER', 'Far end: FAR SPAR ×2 · SHUTTLE ×2 · CARGO ×3', 99);
  } else if (name === 'discovery') {
    state.flags.coolant = true;
    state.flags.scrubber = true;
    salvageSilently(state, SITE_CRYO, 66);
    salvageSilently(state, SITE_HYDRO, 118);
    const observatory = salvageSilently(state, SITE_OBSERVATORY, 188);
    observatory.echo = 0.35;
    reveal(state, SITE_REACTOR, 1, 0);
    reveal(state, SITE_FARSPAR, 0.7, 0.5);
    reveal(state, SITE_SHUTTLE, 0.62, 0.42);
    reveal(state, SITE_CARGO, 0.55, 0.3);
    state.bank = 3;
    state.o2 = 81;
    state.hull = 92;
    state.mission = 292;
    state.anchorId = SITE_HYDRO;
    state.selectedId = SITE_SHUTTLE;
    a.x = 622;
    a.y = 368;
    a.vx = 34;
    a.vy = -42;
    a.angle = -0.85;
    a.facing = -0.85;
    a.thrustX = 0.63;
    a.thrustY = -0.78;
    a.thrustMag = 0.55;
    seedPuffs(state, 10);
    seedTrail(state);
    seedBurst(state, observatory);
    placeDrone(state, 352, 330, 30, -10);
    placeDrone2(state, 760, 472, 34, -6);
    state.time = 188;
    showBanner(state, 'DISCOVERY — OBSERVATORY', 'SHUTTLE 129° · 54m · CARGO 148° · 52m', 99);
  } else if (name === 'refit') {
    state.flags.coolant = true;
    salvageSilently(state, SITE_CRYO, 58);
    salvageSilently(state, SITE_HYDRO, 112);
    state.flags.scrubber = true;
    reveal(state, SITE_OBSERVATORY, 1, 0);
    state.bank = 2;
    state.o2 = 96;
    state.hull = 100;
    state.mission = 340;
    state.anchorId = 'airlock';
    state.selectedId = SITE_OBSERVATORY;
    state.refitOpen = true;
    // Docked at the airlock, the player has the chart open beside
    // the refit panel: far sector still uncharted.
    state.chartOpen = true;
    a.x = 310;
    a.y = 380;
    a.vx = 0;
    a.vy = 0;
    a.angle = -0.9;
    a.facing = -0.9;
    placeDrone(state, 965, 318, 36, 4);
    placeDrone2(state, 185, 422, 26, -5);
    state.time = 78;
  }
  return state;
}
