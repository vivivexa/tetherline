// The proving pilot: it flies a free route a careful player would
// pick — coolant and scrubber first, the observatory sweep to log
// the far bearings, then whichever far haul finishes the six for
// the least oxygen — hopping anchors, swinging south under the
// debris belt, and coming home before the prices turn.
import { AIRLOCK_ZONE, SALVAGE_RANGE, TOTAL_SALVAGE } from './config.js';
import {
  SITE_AIRLOCK, SITE_CARGO, SITE_CRYO, SITE_HYDRO, SITE_OBSERVATORY,
  SITE_REACTOR, distance, siteById,
} from './world.js';
import { routeCost, returnCost } from './route.js';
import { BELT, beltDepth, routeHazard } from './hazards.js';
import { tetherLength } from './state.js';

export function createAutopilot() {
  let refitDone = { tether: false, thruster: false, tank: false };
  let scanTimer = 0;
  let interactTimer = 0;

  // Route choice: cryo coolant and the hydro scrubber are cheap
  // insurance, the observatory unlocks the far bearings, and after
  // that the pilot prices every open haul by oxygen per salvage.
  function nextTarget(state) {
    const cryo = siteById(state.world, SITE_CRYO);
    if (!cryo.salvaged) return cryo;
    const hydro = siteById(state.world, SITE_HYDRO);
    if (!hydro.salvaged) return hydro;
    const observatory = siteById(state.world, SITE_OBSERVATORY);
    if (!observatory.salvaged) return observatory;
    let best = null;
    let bestScore = Infinity;
    for (const site of state.world.sites) {
      if (site.salvage <= 0 || site.salvaged) continue;
      if (site.id === SITE_REACTOR && !state.flags.coolant) continue;
      const cost = routeCost(state, site);
      const score = (cost.go + cost.back) / site.salvage;
      if (score < bestScore) {
        bestScore = score;
        best = site;
      }
    }
    return best;
  }

  function steer(state, targetX, targetY) {
    const a = state.astronaut;
    const dx = targetX - a.x;
    const dy = targetY - a.y;
    const dist = Math.hypot(dx, dy);
    const desiredSpeed = Math.min(150, dist * 1.5);
    const dvx = dist > 0.001 ? (dx / dist) * desiredSpeed : 0;
    const dvy = dist > 0.001 ? (dy / dist) * desiredSpeed : 0;
    let tx = (dvx - a.vx) / 60;
    let ty = (dvy - a.vy) / 60;
    // Hazard repulsion: never let the steering settle inside the
    // belt or, bare-suited, inside the heat zone.
    if (beltDepth(a.x, a.y, 46) < 1) {
      const bx = a.x - BELT.x;
      const by = a.y - BELT.y;
      const bd = Math.max(14, Math.hypot(bx, by));
      tx += (bx / bd) * 0.55;
      ty += (by / bd) * 0.55;
    }
    const reactor = siteById(state.world, SITE_REACTOR);
    if (reactor && reactor.revealed && !state.flags.coolant) {
      const rd = distance(a.x, a.y, reactor.x, reactor.y);
      if (rd < 175 && rd > 0.001) {
        tx += ((a.x - reactor.x) / rd) * 0.5;
        ty += ((a.y - reactor.y) / rd) * 0.5;
      }
    }
    const mag = Math.hypot(tx, ty);
    if (mag > 1) {
      tx /= mag;
      ty /= mag;
    }
    return { tx, ty, dist };
  }

  // If the straight line to the destination crosses the belt, fly
  // the southern swing first: waypoint under the belt, then on.
  function flyTo(state, destination, out) {
    const a = state.astronaut;
    let tx = destination.x;
    let ty = destination.y;
    if (routeHazard(state, destination).belt && a.y < 290) {
      tx = 955;
      ty = 318;
    }
    const move = steer(state, tx, ty);
    out.tx = move.tx;
    out.ty = move.ty;
    return move;
  }

  function step(state, dt) {
    const out = { tx: 0, ty: 0, scan: false, interact: false, refit: -1 };
    const a = state.astronaut;
    const airlock = siteById(state.world, SITE_AIRLOCK);
    scanTimer -= dt;
    interactTimer -= dt;
    const target = state.salvageTotal >= TOTAL_SALVAGE ? null : nextTarget(state);
    const distHome = distance(a.x, a.y, airlock.x, airlock.y);
    const homeCost = returnCost(state);

    // Decide whether this leg still fits the oxygen and hull aboard.
    let goHome = !target;
    if (target) {
      const leg = routeCost(state, target);
      if (state.o2 < leg.go + leg.back + 16) goHome = true;
    }
    if (state.o2 < homeCost + 10 || state.hull < 42) goHome = true;

    if (goHome) {
      flyTo(state, { x: airlock.x + 30, y: airlock.y + 40 }, out);
      hopAnchorIfNeeded(state, airlock, out);
      if (distHome < AIRLOCK_ZONE) {
        out.tx = 0;
        out.ty = 0;
        if (!refitDone.tether && state.bank >= 2 && !state.upgrades.tether) {
          out.refit = 2;
          refitDone.tether = true;
        } else if (!refitDone.thruster && state.flags.powerCell && state.bank >= 2 && !state.upgrades.thruster) {
          out.refit = 0;
          refitDone.thruster = true;
        } else if (!refitDone.tank && state.bank >= 2 && !state.upgrades.tank && state.salvageTotal >= 4) {
          out.refit = 1;
          refitDone.tank = true;
        }
      }
      return out;
    }

    // Reveal the target (and hop modules) if they are still signals.
    const anchor = siteById(state.world, state.anchorId);
    const hopNeeded = distance(anchor.x, anchor.y, target.x, target.y) > tetherLength(state) * 0.92;
    if ((!target.revealed || hopNeeded) && scanTimer <= 0) {
      out.scan = true;
      scanTimer = 2.6;
    }
    const move = flyTo(state, target, out);
    hopAnchorIfNeeded(state, target, out);
    if (move.dist <= SALVAGE_RANGE && target.revealed && interactTimer <= 0
      && distance(a.x, a.y, target.x, target.y) <= SALVAGE_RANGE) {
      out.interact = true;
      interactTimer = 1.6;
      out.tx = 0;
      out.ty = 0;
    }
    if (state.channel.siteId) {
      // Hold station over the site while the channel runs: braking
      // thrust keeps the drift from carrying the suit into a hazard.
      const hold = steer(state, target.x, target.y);
      out.tx = hold.tx;
      out.ty = hold.ty;
    }
    return out;
  }

  // Anchor hops: pick the revealed module that shortens the leg,
  // then press E from 63–86 px out — inside anchor range but
  // outside salvage range, so the press re-anchors even on a
  // module that has not been salvaged yet.
  function hopAnchorIfNeeded(state, destination, out) {
    const a = state.astronaut;
    const anchor = siteById(state.world, state.anchorId);
    const reach = tetherLength(state);
    const anchorToDest = distance(anchor.x, anchor.y, destination.x, destination.y);
    if (anchorToDest <= reach * 0.92) return;
    let best = null;
    let bestScore = Infinity;
    for (const site of state.world.sites) {
      if (!site.revealed || site.id === state.anchorId) continue;
      if (site.id === destination.id) continue; // arrival, not a hop
      const siteToDest = distance(site.x, site.y, destination.x, destination.y);
      if (siteToDest >= anchorToDest) continue;
      // The module must be reachable while tethered: the astronaut
      // can stray reach+46 from the anchor and must still come
      // within anchor range of the module, or the hop deadlocks
      // against the tether spring.
      if (distance(anchor.x, anchor.y, site.x, site.y) > reach + 46 + 80) continue;
      const score = siteToDest + distance(a.x, a.y, site.x, site.y) * 0.35;
      if (score < bestScore) {
        bestScore = score;
        best = site;
      }
    }
    if (!best) return;
    const toBest = distance(a.x, a.y, best.x, best.y);
    const anchorableNow = toBest > SALVAGE_RANGE && toBest <= 86;
    if ((anchorableNow || (best.salvaged && toBest <= 86))
      && interactTimer <= 0 && !state.channel.siteId) {
      out.interact = true;
      interactTimer = 1.2;
      return;
    }
    // Approach point: 74 px from the module, on whichever side —
    // anchor side or destination side — the tether can actually
    // reach, so the spring never wins the argument.
    const toward = (tx, ty) => {
      const d = Math.max(1, distance(best.x, best.y, tx, ty));
      return {
        x: best.x + ((tx - best.x) / d) * 74,
        y: best.y + ((ty - best.y) / d) * 74,
      };
    };
    const candidates = [
      toward(anchor.x, anchor.y),
      toward(destination.x, destination.y),
    ];
    // Prefer a point outside the debris belt, then the nearer one.
    candidates.sort((p, q) => {
      const beltP = beltDepth(p.x, p.y, 10) < 1 ? 1 : 0;
      const beltQ = beltDepth(q.x, q.y, 10) < 1 ? 1 : 0;
      if (beltP !== beltQ) return beltP - beltQ;
      return distance(anchor.x, anchor.y, p.x, p.y)
        - distance(anchor.x, anchor.y, q.x, q.y);
    });
    const point = candidates[0];
    // Swing south under the belt when the approach line crosses it.
    const crosses = routeHazard(state, { x: point.x, y: point.y, id: 'waypoint' }).belt;
    const move = crosses && a.y < 290
      ? steer(state, 955, 318)
      : steer(state, point.x, point.y);
    out.tx = move.tx;
    out.ty = move.ty;
  }

  return { step };
}
