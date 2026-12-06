// Hazards that make the direct line a decision: a drifting debris
// belt between the observatory and the reactor, and the reactor heat
// zone around the core. Both are drawn where they bite, both chew
// hull, and both can be routed around — south under the belt, wide
// around the heat — for a little more oxygen.
import {
  BELT_DAMAGE, COLORS, HEAT_DAMAGE, HEAT_DAMAGE_COOLANT,
  REACTOR_HEAT_RANGE,
} from './config.js';
import { showMessage } from './state.js';
import { SITE_REACTOR, distance, siteById } from './world.js';
import { roundRect } from './render-labels.js';
import { playHeat } from './audio.js';

// The belt sits on the observatory-to-reactor line, so the short hop
// east is the dangerous one and the southern swing is the safe one.
export const BELT = { x: 960, y: 195, rx: 98, ry: 36 };

export function createDebris(rng) {
  // Fewer, larger chunks: the belt reads as wreckage, not gravel.
  const chunks = [];
  for (let i = 0; i < 22; i += 1) {
    const angle = rng.range(0, Math.PI * 2);
    const radius = Math.sqrt(rng.range(0.04, 1));
    chunks.push({
      x: BELT.x + Math.cos(angle) * BELT.rx * radius,
      y: BELT.y + Math.sin(angle) * BELT.ry * radius,
      s: rng.range(3.5, 10.5),
      spin: rng.range(0, Math.PI * 2),
      spinV: rng.range(-0.9, 0.9),
      phase: rng.range(0, Math.PI * 2),
      brass: rng.range(0, 1) > 0.72,
    });
  }
  return chunks;
}

export function beltDepth(x, y, pad = 16) {
  const nx = (x - BELT.x) / (BELT.rx + pad);
  const ny = (y - BELT.y) / (BELT.ry + pad);
  return nx * nx + ny * ny; // below 1 means inside the belt
}

export function routeHazard(state, site) {
  const a = state.astronaut;
  let belt = false;
  let heat = false;
  const reactor = siteById(state.world, SITE_REACTOR);
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const x = a.x + (site.x - a.x) * t;
    const y = a.y + (site.y - a.y) * t;
    if (beltDepth(x, y, 8) < 1) belt = true;
    if (reactor && site.id !== SITE_REACTOR
      && distance(x, y, reactor.x, reactor.y) < REACTOR_HEAT_RANGE) heat = true;
  }
  return { belt, heat };
}

export function updateHazards(state, dt) {
  for (const chunk of state.world.debris) {
    chunk.spin += chunk.spinV * dt;
    chunk.x += Math.sin(state.time * 0.6 + chunk.phase) * 2.2 * dt;
    chunk.y += Math.cos(state.time * 0.45 + chunk.phase) * 1.6 * dt;
  }
  const a = state.astronaut;
  // Debris scrape: hull ticks down and the chunks shove the suit
  // toward the belt edge, so lingering inside is never free.
  if (beltDepth(a.x, a.y) < 1) {
    hurtHull(state, BELT_DAMAGE * dt, 'Debris scrape — HULL dropping. Swing south under the belt.');
    const dx = a.x - BELT.x;
    const dy = a.y - BELT.y;
    const d = Math.max(12, Math.hypot(dx, dy));
    a.vx += (dx / d) * 34 * dt;
    a.vy += (dy / d) * 34 * dt;
    if (Math.random() < dt * 7) spawnSpark(state, a.x, a.y);
  }
  // Reactor heat: bare suit gets pushed and cooked; coolant turns
  // the zone into a slow hull tax instead of a wall.
  const reactor = siteById(state.world, SITE_REACTOR);
  if (reactor && reactor.revealed) {
    const d = distance(a.x, a.y, reactor.x, reactor.y);
    if (d < REACTOR_HEAT_RANGE && d > 0.001) {
      const shielded = state.flags.coolant;
      hurtHull(state, (shielded ? HEAT_DAMAGE_COOLANT : HEAT_DAMAGE) * dt,
        shielded ? 'Heat wash — coolant holding, hull taxing slowly.' : 'Reactor heat — coolant required. CRYO BAY holds it.');
      if (!shielded) {
        const push = (1 - d / REACTOR_HEAT_RANGE) * 240;
        a.vx += ((a.x - reactor.x) / d) * push * dt;
        a.vy += ((a.y - reactor.y) / d) * push * dt;
      }
    }
  }
}

function hurtHull(state, amount, warning) {
  state.hull = Math.max(0, state.hull - amount);
  if (state.time - state.hullHitAt > 2.6) {
    state.hullHitAt = state.time;
    showMessage(state, warning);
    playHeat();
  }
}

function spawnSpark(state, x, y) {
  state.particles.push({
    kind: 'burst',
    x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30,
    vx: (Math.random() - 0.5) * 130, vy: (Math.random() - 0.5) * 130,
    life: 0, maxLife: 0.45, size: 2 + Math.random() * 2.6,
  });
}

export function drawHazards(ctx, state) {
  const reactor = siteById(state.world, SITE_REACTOR);
  ctx.save();
  if (reactor && reactor.revealed) drawHeatZone(ctx, state, reactor);
  drawDebrisBelt(ctx, state);
  ctx.restore();
}

function drawHeatZone(ctx, state, reactor) {
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.6);
  ctx.strokeStyle = `rgba(255,120,40,${0.34 + pulse * 0.14})`;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(reactor.x, reactor.y, REACTOR_HEAT_RANGE, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(255,160,60,${0.4 + pulse * 0.2})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(reactor.x, reactor.y, REACTOR_HEAT_RANGE * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  // Heat shimmer: short rising waves off the core.
  ctx.strokeStyle = 'rgba(255,190,110,0.55)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    const x = reactor.x + i * 20;
    const lift = (state.time * 26 + i * 13) % 34;
    ctx.beginPath();
    ctx.moveTo(x, reactor.y - 44 - lift);
    ctx.quadraticCurveTo(x + 5, reactor.y - 56 - lift, x, reactor.y - 68 - lift);
    ctx.stroke();
  }
}

function drawDebrisBelt(ctx, state) {
  ctx.strokeStyle = 'rgba(255,180,90,0.5)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.ellipse(BELT.x, BELT.y, BELT.rx + 12, BELT.ry + 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const chunk of state.world.debris) {
    // Faint motion trail: a short arc trailing each tumbling
    // chunk along its drift, so the belt moves even in a still.
    const tvx = Math.cos(state.time * 0.6 + chunk.phase);
    const tvy = Math.sin(state.time * 0.45 + chunk.phase);
    ctx.strokeStyle = 'rgba(190,220,250,0.22)';
    ctx.lineWidth = Math.max(1.2, chunk.s * 0.28);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(chunk.x, chunk.y);
    ctx.quadraticCurveTo(
      chunk.x - tvx * chunk.s * 2.2, chunk.y - tvy * chunk.s * 1.4,
      chunk.x - tvx * chunk.s * 4.2, chunk.y - tvy * chunk.s * 2.6,
    );
    ctx.stroke();
    ctx.save();
    ctx.translate(chunk.x, chunk.y);
    ctx.rotate(chunk.spin);
    ctx.fillStyle = chunk.brass ? COLORS.brass : '#9db2c4';
    ctx.beginPath();
    ctx.moveTo(-chunk.s, chunk.s * 0.5);
    ctx.lineTo(0, -chunk.s);
    ctx.lineTo(chunk.s, chunk.s * 0.4);
    ctx.lineTo(chunk.s * 0.3, chunk.s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,36,52,0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  // The belt names itself above its northern edge, in the clear
  // strip between the observatory plate and the reactor plate —
  // away from every price chip.
  const label = '⚠ DEBRIS BELT';
  ctx.font = 'bold 12.5px Arial, sans-serif';
  const width = ctx.measureText(label).width + 18;
  const lx = BELT.x;
  const ly = BELT.y - 67;
  ctx.fillStyle = 'rgba(5,20,38,0.88)';
  roundRect(ctx, lx - width / 2, ly, width, 22, 7); ctx.fill();
  ctx.strokeStyle = COLORS.warn; ctx.lineWidth = 1.4;
  roundRect(ctx, lx - width / 2, ly, width, 22, 7); ctx.stroke();
  ctx.fillStyle = '#ffd9a0';
  ctx.textAlign = 'center';
  ctx.fillText(label, lx, ly + 15);
}
