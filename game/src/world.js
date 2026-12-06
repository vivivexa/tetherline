// The derelict ring: eight physical places strung along a broken
// station arc above Earth that curls around the east end and south.
// Each site owns a silhouette and a salvage value; the far end pays
// more per haul, so how far to push is the game's depth.
import { createRandom } from './random.js';
import { createDebris } from './hazards.js';

export const SITE_AIRLOCK = 'airlock';
export const SITE_CRYO = 'cryo';
export const SITE_HYDRO = 'hydro';
export const SITE_OBSERVATORY = 'observatory';
export const SITE_REACTOR = 'reactor';
export const SITE_FARSPAR = 'farspar';
export const SITE_SHUTTLE = 'shuttle';
export const SITE_CARGO = 'cargo';

const SITE_DEFS = [
  {
    id: SITE_AIRLOCK, name: 'AIRLOCK', kind: 'airlock', x: 176, y: 232,
    salvage: 0, revealed: true, anchorable: true,
    blurb: 'Refill O2 and refit here.',
  },
  {
    id: SITE_CRYO, name: 'CRYO BAY', kind: 'cryo', x: 418, y: 158,
    salvage: 1, revealed: true, anchorable: true,
    find: 'COOLANT SECURED',
    effect: 'Reactor heat shielded — REACTOR RING can be approached.',
  },
  {
    id: SITE_HYDRO, name: 'HYDROPONICS', kind: 'hydro', x: 648, y: 140,
    salvage: 1, revealed: false, anchorable: true,
    find: 'O2 SCRUBBER FITTED',
    effect: 'Oxygen drain cut by 40% for the rest of the EVA.',
  },
  {
    id: SITE_OBSERVATORY, name: 'OBSERVATORY', kind: 'observatory', x: 878, y: 158,
    salvage: 1, revealed: false, anchorable: true,
    find: 'TELESCOPE SWEEP DONE',
    effect: 'Signal locked — SHUTTLE + CARGO DRIFT bearings logged.',
  },
  {
    id: SITE_REACTOR, name: 'REACTOR RING', kind: 'reactor', x: 1042, y: 232,
    salvage: 1, revealed: false, anchorable: true,
    find: 'POWER CELL RECOVERED',
    effect: 'Thruster refit unlocked at the airlock.',
  },
  {
    id: SITE_FARSPAR, name: 'FAR SPAR', kind: 'farspar', x: 1205, y: 205,
    salvage: 2, revealed: false, anchorable: true,
    find: 'SPAR CACHE CRACKED',
    effect: 'Broken spar cache: 2 salvage, no reactor route needed.',
  },
  {
    id: SITE_SHUTTLE, name: 'DOCKED SHUTTLE', kind: 'shuttle', x: 1152, y: 380,
    salvage: 2, revealed: false, anchorable: true,
    find: 'SHUTTLE CARGO OPENED',
    effect: 'Docked cargo: 2 units — or push on to CARGO DRIFT ×3.',
  },
  {
    id: SITE_CARGO, name: 'CARGO DRIFT', kind: 'cargo', x: 1060, y: 445,
    salvage: 3, revealed: false, anchorable: true,
    find: 'DRIFT CARGO HAULED IN',
    effect: 'Detached cargo secured: 3 salvage in one far haul.',
  },
];

export function createWorld(seed) {
  const rng = createRandom(seed * 7919 + 13);
  const sites = SITE_DEFS.map((def) => ({
    ...def,
    salvaged: false,
    pop: 0, // reveal animation timer
    echo: 0, // scan echo ring timer
    blinkPhase: rng.range(0, Math.PI * 2),
  }));
  // A sparse starfield and few large ice shards: the frame keeps
  // negative space so the ring, the suit and the prices stand out.
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: rng.range(0, 1280), y: rng.range(0, 500),
      r: rng.range(0.6, 1.7), tw: rng.range(0, Math.PI * 2),
    });
  }
  const crystals = [];
  for (let i = 0; i < 14; i += 1) {
    crystals.push({
      x: rng.range(30, 1250), y: rng.range(60, 470),
      vx: rng.range(-4, 4), vy: rng.range(-2.5, 2.5),
      s: rng.range(2.2, 4.2), spin: rng.range(0, Math.PI * 2),
    });
  }
  // Cloud blobs fixed on the planet so Earth reads as one turning place.
  const clouds = [];
  for (let i = 0; i < 26; i += 1) {
    clouds.push({
      lon: rng.range(-1, 1), lat: rng.range(0.02, 0.34),
      w: rng.range(46, 150), h: rng.range(9, 22), a: rng.range(0.35, 0.85),
    });
  }
  const continents = [];
  for (let i = 0; i < 9; i += 1) {
    continents.push({
      lon: rng.range(-0.95, 0.95), lat: rng.range(0.03, 0.3),
      w: rng.range(60, 170), h: rng.range(16, 42),
    });
  }
  const debris = createDebris(rng);
  // Two service drones still flying inspection loops around the
  // ring — the derelict's maintenance crew never stood down.
  const drone = { x: 840, y: 358, vx: 34, vy: -6, name: 'SVC-1', phase: 4.55 };
  const drone2 = { x: 330, y: 420, vx: -26, vy: 10, name: 'SVC-2', phase: 1.9 };
  return { sites, stars, crystals, clouds, continents, debris, drone, drone2, seed };
}

export function siteById(world, id) {
  return world.sites.find((site) => site.id === id) || null;
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export function nearestSite(world, x, y, filter) {
  let best = null;
  let bestDist = Infinity;
  for (const site of world.sites) {
    if (filter && !filter(site)) continue;
    const d = distance(x, y, site.x, site.y);
    if (d < bestDist) {
      best = site;
      bestDist = d;
    }
  }
  return best ? { site: best, dist: bestDist } : null;
}
