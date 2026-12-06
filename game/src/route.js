// Route pricing: every site chip quotes the oxygen to get there AND
// the oxygen to get home, so a route is a decision the player can
// read before burning a single thrust.
import { PX_PER_METER, RETURN_O2_PER_PX, RETURN_RESERVE, ROUTE_O2_PER_PX } from './config.js';
import { SITE_AIRLOCK, distance, siteById } from './world.js';
import { routeHazard } from './hazards.js';

// Compass bearing: 000 is ring-north (up-frame), 090 is east.
export function bearingBetween(ax, ay, bx, by) {
  const deg = Math.atan2(bx - ax, ay - by) * 180 / Math.PI;
  return Math.round((deg + 360) % 360);
}

export function bearingText(deg) {
  return String(deg % 360).padStart(3, '0');
}

export function metersBetween(ax, ay, bx, by) {
  return Math.max(1, Math.round(distance(ax, ay, bx, by) / PX_PER_METER));
}

// One route line the suit can fly by: where, how far, which way,
// what it costs out, what it costs home, and what lies across it.
export function routeDetailText(state, site) {
  const a = state.astronaut;
  const cost = routeCost(state, site);
  const bearing = bearingText(bearingBetween(a.x, a.y, site.x, site.y));
  const hazard = routeHazard(state, site);
  let text = `${site.name} · ${cost.meters}m · BEARING ${bearing}° · O2 KE SANA ${cost.go} · PULANG ${cost.back}`;
  if (hazard.belt) text += ' · ⚠ DEBRIS BELT';
  else if (hazard.heat) text += ' · HEAT ZONE';
  return text;
}

export function routeCost(state, site) {
  const a = state.astronaut;
  const airlock = siteById(state.world, SITE_AIRLOCK);
  const goDist = distance(a.x, a.y, site.x, site.y);
  const backDist = distance(site.x, site.y, airlock.x, airlock.y);
  const scrub = state.flags.scrubber ? 0.72 : 1;
  const go = Math.max(1, Math.ceil(goDist * ROUTE_O2_PER_PX * scrub));
  const back = site.id === SITE_AIRLOCK
    ? 0
    : Math.max(1, Math.ceil(backDist * RETURN_O2_PER_PX * scrub));
  const meters = Math.max(1, Math.round(goDist / PX_PER_METER));
  return { go, back, meters, goDist, backDist };
}

export function returnCost(state) {
  const a = state.astronaut;
  const airlock = siteById(state.world, SITE_AIRLOCK);
  const dist = distance(a.x, a.y, airlock.x, airlock.y);
  const scrub = state.flags.scrubber ? 0.72 : 1;
  return Math.ceil(dist * RETURN_O2_PER_PX * scrub);
}

export function canReturn(state) {
  return state.o2 >= returnCost(state) + RETURN_RESERVE;
}

// Price chip lines, in three weights so the frame stays a place:
// a salvaged site collapses to a small "NAME ✓" pill; the four
// nearest open sites (the clicked one always among them) quote
// their two-way oxygen price on two lines; farther open sites
// carry only their name and haul value — their full price waits
// in the objective panel the moment they are priced.
export function chipLines(state, site) {
  if (site.id === SITE_AIRLOCK) {
    return { title: 'AIRLOCK', sub: 'O2 REFILL · REFIT', kind: 'full' };
  }
  if (site.salvaged) {
    return { title: site.name, sub: null, kind: 'done' };
  }
  // Far hauls quote their value on the pill, so pushing farther
  // reads as a priced reward before the first thrust burns.
  const value = site.salvage >= 2 ? ` · CARGO ×${site.salvage}` : ' · ×1';
  if (!chipFull(state, site)) {
    return { title: `${site.name}${value}`, sub: null, kind: 'far' };
  }
  if (site.id === 'reactor' && !state.flags.coolant) {
    return { title: 'REACTOR RING · ×1', sub: 'PANAS — BUTUH COOLANT', kind: 'full' };
  }
  const cost = routeCost(state, site);
  return {
    title: `${site.name}${value}`,
    sub: `${cost.go} O2 · ${cost.meters}m · PULANG ${cost.back} O2`,
    kind: 'full',
  };
}

// Full two-line pricing is reserved for the four open sites the
// suit could plausibly fly next: the nearest four, with the
// clicked site swapped in over the farthest of them.
function chipFull(state, site) {
  const a = state.astronaut;
  const open = state.world.sites.filter(
    (s) => s.revealed && !s.salvaged && s.id !== SITE_AIRLOCK,
  );
  if (open.length <= 4) return true;
  const ranked = open.slice().sort(
    (p, q) => distance(a.x, a.y, p.x, p.y) - distance(a.x, a.y, q.x, q.y),
  );
  const full = ranked.slice(0, 4).map((s) => s.id);
  if (!full.includes(state.selectedId) && open.some((s) => s.id === state.selectedId)) {
    full[3] = state.selectedId;
  }
  return full.includes(site.id);
}
