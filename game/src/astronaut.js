// Zero-g movement: thrust adds momentum, drift carries it, and the
// only brake is thrusting the other way. Jet puffs are spawned here
// so the feel is visible even in a still frame.
import {
  DRIFT_DAMPING, MAX_SPEED, O2_DRAIN_IDLE, O2_DRAIN_THRUST,
  SCRUBBER_FACTOR, THRUST_ACCEL, THRUST_ACCEL_UPGRADED,
} from './config.js';

export function applyThrust(state, tx, ty, dt) {
  const a = state.astronaut;
  const mag = Math.min(1, Math.hypot(tx, ty));
  a.thrustX = mag > 0.01 ? tx / Math.max(1, Math.hypot(tx, ty)) * mag : 0;
  a.thrustY = mag > 0.01 ? ty / Math.max(1, Math.hypot(tx, ty)) * mag : 0;
  a.thrustMag = mag;
  if (mag > 0.01) {
    const accel = state.upgrades.thruster ? THRUST_ACCEL_UPGRADED : THRUST_ACCEL;
    a.vx += a.thrustX * accel * dt;
    a.vy += a.thrustY * accel * dt;
    a.facing = Math.atan2(a.thrustY, a.thrustX);
    spawnJetPuffs(state, dt);
  }
  const drain = (O2_DRAIN_IDLE + O2_DRAIN_THRUST * mag)
    * (state.flags.scrubber ? SCRUBBER_FACTOR : 1);
  state.o2 -= drain * dt;
}

export function stepDrift(state, dt) {
  const a = state.astronaut;
  const damp = Math.exp(-DRIFT_DAMPING * dt);
  a.vx *= damp;
  a.vy *= damp;
  const speed = Math.hypot(a.vx, a.vy);
  if (speed > MAX_SPEED) {
    a.vx = (a.vx / speed) * MAX_SPEED;
    a.vy = (a.vy / speed) * MAX_SPEED;
  }
  a.x += a.vx * dt;
  a.y += a.vy * dt;
  // The suit slowly turns toward its drift so the body reads the motion.
  if (speed > 14) {
    const target = Math.atan2(a.vy, a.vx);
    let diff = target - a.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    a.angle += diff * Math.min(1, dt * 2.4);
  }
  // Keep the EVA inside the visible ring volume.
  a.x = Math.max(40, Math.min(1240, a.x));
  a.y = Math.max(48, Math.min(560, a.y));
  stepGhostTrail(a, dt, speed);
}

// Ghost afterimages: three fading suit silhouettes spaced wide
// behind the drift, so even a frozen frame shows the path taken
// without filling the frame with copies.
function stepGhostTrail(a, dt, speed) {
  for (let i = a.trail.length - 1; i >= 0; i -= 1) {
    a.trail[i].life += dt;
    if (a.trail[i].life >= a.trail[i].maxLife) a.trail.splice(i, 1);
  }
  a.trailTimer -= dt;
  if (speed > 24 && a.trailTimer <= 0) {
    a.trail.push({ x: a.x, y: a.y, angle: a.angle, life: 0, maxLife: 1.5 });
    if (a.trail.length > 3) a.trail.shift();
    a.trailTimer = 0.28;
  }
}

function spawnJetPuffs(state, dt) {
  const a = state.astronaut;
  // Fewer, smaller puffs: the plume cones carry the thrust read.
  const count = Math.round(dt * 55);
  for (let i = 0; i < count; i += 1) {
    const back = Math.atan2(-a.thrustY, -a.thrustX);
    const spread = (Math.random() - 0.5) * 0.5;
    const speed = 95 + Math.random() * 120;
    state.particles.push({
      kind: 'puff',
      x: a.x + Math.cos(back) * 30 + (Math.random() - 0.5) * 12,
      y: a.y + Math.sin(back) * 30 + (Math.random() - 0.5) * 12,
      vx: Math.cos(back + spread) * speed + a.vx * 0.22,
      vy: Math.sin(back + spread) * speed + a.vy * 0.22,
      life: 0, maxLife: 0.8 + Math.random() * 0.55,
      size: 7 + Math.random() * 7,
    });
  }
}
