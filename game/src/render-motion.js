// Motion rendering: glowing jet wash and discovery sparks, the
// ghost afterimages a drift leaves behind, and speed lines when
// the suit carries real momentum — feel that survives a still frame.
import { COLORS } from './config.js';

// The scan pulse and its echoes live in echo.js.

// The suit lamp cone, drawn under the price chips: a big tactile
// beam from the helmet — wide warm wash, a bright core spine, and
// dust motes drifting inside the light so the beam has air in it.
// It stays behind the chips, so no text is ever washed over.
export function drawLampCone(ctx, state) {
  const a = state.astronaut;
  const LEN = 372;
  const HALF = 122;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.facing);
  const cone = ctx.createRadialGradient(28, 0, 4, 28, 0, LEN);
  cone.addColorStop(0, 'rgba(255,248,210,0.72)');
  cone.addColorStop(0.45, 'rgba(255,246,200,0.34)');
  cone.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(LEN, -HALF);
  ctx.lineTo(LEN, HALF);
  ctx.closePath();
  ctx.fill();
  // Mid wash: a second, narrower sheet of light inside the first.
  const mid = ctx.createRadialGradient(28, 0, 2, 28, 0, LEN);
  mid.addColorStop(0, 'rgba(255,250,222,0.5)');
  mid.addColorStop(1, 'rgba(255,250,222,0)');
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(LEN, -52);
  ctx.lineTo(LEN, 52);
  ctx.closePath();
  ctx.fill();
  // Bright core beam: the spine of the light, near-white at the
  // lamp and still visible where it lands.
  const core = ctx.createLinearGradient(22, 0, LEN, 0);
  core.addColorStop(0, 'rgba(255,255,244,0.95)');
  core.addColorStop(0.5, 'rgba(255,252,230,0.55)');
  core.addColorStop(1, 'rgba(255,252,230,0.08)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(LEN, -15);
  ctx.lineTo(LEN, 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,240,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 0); ctx.lineTo(LEN - 6, 0);
  ctx.stroke();
  // Defined outer edges so the cone reads as a beam, not a glow.
  ctx.strokeStyle = 'rgba(255,250,220,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(22, 0); ctx.lineTo(LEN, -HALF);
  ctx.moveTo(22, 0); ctx.lineTo(LEN, HALF);
  ctx.stroke();
  // Dust motes inside the beam: fixed seeds drifting slowly along
  // the light, brighter near the core — the air the lamp cuts.
  for (let i = 0; i < 26; i += 1) {
    const seed = i * 37.7;
    const along = 50 + ((seed * 13 + state.time * 9) % (LEN - 70));
    const spread = (along / LEN) * HALF * 0.82;
    const off = Math.sin(seed * 3.1) * spread;
    const nearCore = 1 - Math.abs(off) / (spread + 1);
    ctx.globalAlpha = 0.35 + 0.6 * nearCore;
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath();
    ctx.arc(along, off + Math.sin(state.time * 0.8 + seed) * 3, 1.4 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Pool of light where the beam lands.
  ctx.fillStyle = 'rgba(255,250,220,0.22)';
  ctx.beginPath();
  ctx.ellipse(LEN, 0, 22, HALF * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


export function drawParticles(ctx, state, kind) {
  ctx.save();
  for (const p of state.particles) {
    if (kind && p.kind !== kind) continue;
    const t = p.life / p.maxLife;
    if (p.kind === 'puff') {
      // Jet wash trailing the plume cones: a small bright core and
      // a tight halo — the cones carry the thrust read now, so the
      // wash stays quiet and the frame keeps its negative space.
      ctx.globalAlpha = 0.45 * (1 - t);
      ctx.strokeStyle = '#dff4ff';
      ctx.lineWidth = p.size * 0.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08);
      ctx.stroke();
      const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size * (0.6 + t * 1.1));
      glow.addColorStop(0, t < 0.35 ? 'rgba(255,255,255,0.85)' : 'rgba(190,230,255,0.7)');
      glow.addColorStop(1, 'rgba(170,220,255,0)');
      ctx.globalAlpha = 0.8 * (1 - t);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.6 + t * 1.1), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Discovery sparks streak outward from the site.
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = t < 0.4 ? '#fff3c4' : COLORS.reactorOrange;
      ctx.lineWidth = Math.max(1.4, p.size * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07);
      ctx.stroke();
      ctx.fillStyle = t < 0.4 ? '#fff3c4' : COLORS.reactorOrange;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Three fading suit silhouettes strung wide along the drift
// path — spaced far enough apart to read as motion, few enough
// to keep the frame clean — plus speed lines at real momentum.
export function drawGhostTrail(ctx, state) {
  const a = state.astronaut;
  ctx.save();
  for (const ghost of a.trail) {
    const t = ghost.life / ghost.maxLife;
    ctx.save();
    ctx.translate(ghost.x, ghost.y);
    ctx.rotate(ghost.angle + Math.PI / 2);
    ctx.globalAlpha = 0.42 * (1 - t);
    ctx.fillStyle = COLORS.suitIvory;
    roundRectPath(ctx, -24, -30, 48, 64, 12); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -54, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-30, -46, 60, 72);
    ctx.fillStyle = COLORS.tetherOrange;
    ctx.fillRect(11, -28, 7, 60);
    ctx.restore();
  }
  const speed = Math.hypot(a.vx, a.vy);
  if (speed > 45) {
    const ux = a.vx / speed;
    const uy = a.vy / speed;
    const nx = -uy;
    const ny = ux;
    ctx.strokeStyle = `rgba(210,240,255,${Math.min(0.5, speed / 300)})`;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i += 1) {
      const off = i * 17;
      const len = 24 + speed * 0.28 - Math.abs(i) * 5;
      const sx = a.x - ux * 44 + nx * off;
      const sy = a.y - uy * 44 + ny * off;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - ux * len, sy - uy * len);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
