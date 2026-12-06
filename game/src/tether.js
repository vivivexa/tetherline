// The tether: a hard reach limit with an elastic bite. Past its
// length it pulls the astronaut back toward the anchor module;
// pressing E beside a revealed module moves the anchor along the ring.
import { ANCHOR_RANGE, TETHER_SPRING } from './config.js';
import { anchorSite, showMessage, tetherLength } from './state.js';
import { distance, nearestSite } from './world.js';

export function tetherState(state) {
  const anchor = anchorSite(state);
  const a = state.astronaut;
  const dist = distance(a.x, a.y, anchor.x, anchor.y);
  const length = tetherLength(state);
  return { anchor, dist, length, taut: dist > length * 0.9, overstretched: dist > length };
}

export function tetherPull(state, dt) {
  const { anchor, dist, length } = tetherState(state);
  if (dist <= length || dist < 0.001) return false;
  const a = state.astronaut;
  const ux = (anchor.x - a.x) / dist;
  const uy = (anchor.y - a.y) / dist;
  const stretch = dist - length;
  a.vx += ux * stretch * TETHER_SPRING * dt;
  a.vy += uy * stretch * TETHER_SPRING * dt;
  // Radial damping so the line settles instead of yo-yoing forever.
  const radial = a.vx * ux + a.vy * uy;
  a.vx -= ux * radial * Math.min(1, dt * 2.2);
  a.vy -= uy * radial * Math.min(1, dt * 2.2);
  const hardMax = length + 46;
  if (dist > hardMax) {
    a.x = anchor.x - ux * hardMax;
    a.y = anchor.y - uy * hardMax;
  }
  return true;
}

export function reAnchor(state) {
  const a = state.astronaut;
  const near = nearestSite(state.world, a.x, a.y, (s) => s.revealed && s.anchorable);
  if (!near || near.dist > ANCHOR_RANGE) {
    showMessage(state, 'No module in reach to re-anchor — drift closer.');
    return false;
  }
  if (near.site.id === state.anchorId) {
    showMessage(state, `Already anchored at ${near.site.name}.`);
    return false;
  }
  state.anchorId = near.site.id;
  state.stats.anchors += 1;
  showMessage(state, `Tether re-anchored at ${near.site.name}. Reach reset.`);
  return true;
}
