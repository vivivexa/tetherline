// One mutable game state: the astronaut, the suit resources, the
// discovery flags and every transient effect the renderers read.
import { HULL_MAX, MISSION_SECONDS, O2_START, TETHER_BASE } from './config.js';
import { SITE_AIRLOCK, createWorld, siteById } from './world.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_PAUSED = 'paused';
export const PHASE_WON = 'won';
export const PHASE_LOST = 'lost';

export function createState(seed) {
  const world = createWorld(seed);
  const airlock = siteById(world, SITE_AIRLOCK);
  return {
    seed,
    world,
    phase: PHASE_TITLE,
    time: 0,
    astronaut: {
      x: airlock.x + 92, y: airlock.y + 66,
      vx: 0, vy: 0, angle: -0.4, facing: -0.4,
      thrustX: 0, thrustY: 0, thrustMag: 0,
      trail: [], trailTimer: 0, // ghost afterimages of the drift
    },
    o2: O2_START,
    o2Max: O2_START,
    hull: HULL_MAX,
    hullHitAt: -99,
    mission: MISSION_SECONDS,
    salvageTotal: 0,
    bank: 0,
    anchorId: SITE_AIRLOCK,
    selectedId: 'cryo',
    flags: { coolant: false, scrubber: false, powerCell: false },
    upgrades: { thruster: false, tank: false, tether: false },
    scan: { active: false, r: 0, cooldown: 0, x: 0, y: 0, answers: 0, answeredIds: [] },
    channel: { siteId: null, progress: 0 },
    particles: [],
    log: [],
    banner: null, // { title, sub, until }
    message: '',
    messageUntil: 0,
    refitOpen: false,
    chartOpen: false, // ring chart is a C-key overlay, not frame furniture
    lostReason: '',
    stats: { scans: 0, anchors: 0, refits: 0 },
  };
}

export function tetherLength(state) {
  return TETHER_BASE + (state.upgrades.tether ? 168 : 0);
}

export function anchorSite(state) {
  return siteById(state.world, state.anchorId);
}

export function showBanner(state, title, sub, seconds = 3.2) {
  state.banner = { title, sub, until: state.time + seconds };
}

export function showMessage(state, text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}
