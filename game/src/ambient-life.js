// Ambient life: drifting ice crystals, particle aging, blinking
// module beacons, two service drones flying inspection loops
// with fading trails, and the slow turn of Earth below the ring —
// the derelict is still alive around the suit.
import { COLORS } from './config.js';

export function updateAmbient(state, dt) {
  stepDrone(state, state.world.drone, dt, 640, 250, 360, 130);
  if (state.world.drone2) stepDrone(state, state.world.drone2, dt, 620, 300, 430, 165);
  const world = state.world;
  for (const crystal of world.crystals) {
    crystal.x += crystal.vx * dt;
    crystal.y += crystal.vy * dt;
    crystal.spin += dt * 0.7;
    if (crystal.x < 10) crystal.x = 1270;
    if (crystal.x > 1270) crystal.x = 10;
    if (crystal.y < 30) crystal.y = 480;
    if (crystal.y > 490) crystal.y = 40;
  }
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-1.6 * dt);
    p.vy *= Math.exp(-1.6 * dt);
    if (p.life >= p.maxLife) state.particles.splice(i, 1);
  }
}

export function earthTurn(state) {
  // One full turn of the cloud layer takes about nine minutes.
  return (state.time * 0.012) % 2;
}

export function blinkOn(state, site, period = 1.6) {
  return Math.sin(state.time * (Math.PI * 2 / period) + site.blinkPhase) > 0.25;
}

// Every module carries a blinking beacon on its upper corner,
// halo swelling on the blink — station traffic lights that make
// the ring feel powered and inhabited. Drawn with the bodies, so
// it always sits behind the labels and chips. Local frame: the
// caller has translated to the site centre.
export function drawSiteBeacon(ctx, state, site) {
  const on = blinkOn(state, site, 1.5);
  const pulse = Math.pow(Math.max(0, Math.sin(state.time * 4.2 + site.blinkPhase)), 6);
  ctx.save();
  ctx.globalAlpha = 0.14 + pulse * 0.5;
  ctx.fillStyle = on ? '#ffd76a' : '#ff5e4d';
  ctx.beginPath(); ctx.arc(46, -34, 7 + pulse * 6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = on ? '#ffe9a8' : '#ff5e4d';
  ctx.beginPath(); ctx.arc(46, -34, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(46, -34, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Each drone chases a point on its own inspection ellipse; the
// lag gives it a lazy, powered glide instead of a mechanical orbit.
function stepDrone(state, drone, dt, cx, cy, rx, ry) {
  const angle = state.time * 0.11 + (drone.phase || 4.55);
  const tx = cx + Math.cos(angle) * rx;
  const ty = cy + Math.sin(angle) * ry;
  drone.vx += ((tx - drone.x) * 1.6 - drone.vx) * Math.min(1, dt * 1.8);
  drone.vy += ((ty - drone.y) * 1.6 - drone.vy) * Math.min(1, dt * 1.8);
  drone.x += drone.vx * dt;
  drone.y += drone.vy * dt;
}

export function drawDrone(ctx, state) {
  drawOneDrone(ctx, state, state.world.drone, 1);
  if (state.world.drone2) drawOneDrone(ctx, state, state.world.drone2, 0.78);
}

function drawOneDrone(ctx, state, drone, scale) {
  const speed = Math.max(1, Math.hypot(drone.vx, drone.vy));
  const ux = drone.vx / speed;
  const uy = drone.vy / speed;
  ctx.save();
  // Wake trail: a fading ribbon of dots and a soft streak strung
  // out behind the hull, curving with its recent path.
  ctx.strokeStyle = 'rgba(160,220,255,0.28)';
  ctx.lineWidth = 3 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(drone.x - ux * 16, drone.y - uy * 16);
  ctx.quadraticCurveTo(
    drone.x - ux * 52 + uy * 10, drone.y - uy * 52 - ux * 10,
    drone.x - ux * 92, drone.y - uy * 92,
  );
  ctx.stroke();
  for (let i = 1; i <= 6; i += 1) {
    ctx.globalAlpha = 0.4 - i * 0.055;
    ctx.fillStyle = '#bfe6ff';
    ctx.beginPath();
    ctx.arc(drone.x - ux * i * 15, drone.y - uy * i * 15, (6 - i * 0.7) * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.translate(drone.x, drone.y);
  ctx.scale(scale, scale);
  ctx.translate(-drone.x, -drone.y);
  ctx.translate(drone.x, drone.y);
  ctx.rotate(Math.atan2(drone.vy, drone.vx) * 0.25);
  // Lamp beam sweeping the ring below the drone.
  const beam = ctx.createRadialGradient(0, 8, 2, 0, 8, 74);
  beam.addColorStop(0, 'rgba(255,246,200,0.30)');
  beam.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-4, 8); ctx.lineTo(-30, 74); ctx.lineTo(30, 74); ctx.lineTo(4, 8);
  ctx.closePath(); ctx.fill();
  // Hull, dome and side rotors.
  ctx.fillStyle = COLORS.steel;
  ctx.fillRect(-19, -8, 38, 16);
  ctx.strokeStyle = COLORS.steelDark; ctx.lineWidth = 2;
  ctx.strokeRect(-19, -8, 38, 16);
  ctx.fillStyle = '#d9e6f0';
  ctx.beginPath(); ctx.arc(0, -8, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d4e89';
  ctx.beginPath(); ctx.ellipse(0, -11, 5.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  const rotor = Math.sin(state.time * 22) * 4;
  ctx.strokeStyle = 'rgba(220,240,255,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-30, -12 + rotor * 0.2); ctx.lineTo(-14, -12 - rotor * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -12 - rotor * 0.2); ctx.lineTo(30, -12 + rotor * 0.2); ctx.stroke();
  // Alternating nav lights with halos, plus a strobing belly
  // beacon — the drones read as living traffic, not props.
  const blink = Math.sin(state.time * 5.2 + (drone.phase || 0)) > 0;
  ctx.globalAlpha = blink ? 0.5 : 0.12;
  ctx.fillStyle = '#ff5e4d';
  ctx.beginPath(); ctx.arc(-19, 2, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = blink ? 0.12 : 0.5;
  ctx.fillStyle = COLORS.good;
  ctx.beginPath(); ctx.arc(19, 2, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = blink ? '#ff5e4d' : '#7a2a22';
  ctx.beginPath(); ctx.arc(-19, 2, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = blink ? '#2c7a45' : COLORS.good;
  ctx.beginPath(); ctx.arc(19, 2, 3.4, 0, Math.PI * 2); ctx.fill();
  const strobe = Math.pow(Math.max(0, Math.sin(state.time * 3.4 + (drone.phase || 0) * 2)), 8);
  ctx.globalAlpha = strobe * 0.85;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 10, 3 + strobe * 4, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#20303f';
  ctx.font = 'bold 8.5px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(drone.name || 'SVC-1', 0, 5);
  ctx.restore();
}
