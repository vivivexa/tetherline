// The broken ring itself: a brass-and-steel truss arc joining the
// modules — snapped clean through between the reactor and the far
// spar, with a torn fragment drifting in the gap and sparks
// jumping the break — a damaged solar wing, and drifting ice.
import { COLORS } from './config.js';
import { SITE_AIRLOCK, SITE_CARGO, SITE_FARSPAR, SITE_SHUTTLE, siteById } from './world.js';

// The break: the reactor-to-farspar span is torn, rails stopping
// short on both sides so the ring visibly never closes.
const BREAK = { from: 'reactor', to: 'farspar', keepA: 0.3, keepB: 0.72 };

export function drawStation(ctx, state) {
  // The truss runs through every module except the drifting cargo,
  // which hangs off the ring on a grapple cable instead.
  const sites = state.world.sites.filter((site) => site.id !== SITE_CARGO);
  ctx.save();
  for (const offset of [-9, 9]) {
    ctx.strokeStyle = offset < 0 ? COLORS.steel : COLORS.brass;
    ctx.lineWidth = 4;
    for (let i = 0; i < sites.length - 1; i += 1) {
      drawRailSpan(ctx, sites[i], sites[i + 1], offset);
    }
  }
  // Cross braces between the rails, skipping the torn span.
  ctx.strokeStyle = 'rgba(160,180,200,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < sites.length - 1; i += 1) {
    const a = sites[i];
    const b = sites[i + 1];
    const torn = a.id === BREAK.from && b.id === BREAK.to;
    for (let t = 0.18; t < 1; t += 0.24) {
      if (torn && t > BREAK.keepA && t < BREAK.keepB) continue;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 8;
      ctx.beginPath();
      ctx.moveTo(x - 5, y - 9);
      ctx.lineTo(x + 5, y + 9);
      ctx.stroke();
    }
  }
  drawBreakFragment(ctx, state, sites);
  drawSolarWing(ctx, state);
  drawBrokenEnd(ctx, state);
  ctx.restore();
}

function drawRailSpan(ctx, a, b, offset) {
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2 - 16 + offset;
  const torn = a.id === BREAK.from && b.id === BREAK.to;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y + offset);
  if (!torn) {
    ctx.quadraticCurveTo(midX, midY, b.x, b.y + offset);
    ctx.stroke();
    return;
  }
  // Two stubs with snapped, splayed ends and open space between.
  const pointAt = (t) => ({
    x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * midX + t * t * b.x,
    y: (1 - t) * (1 - t) * (a.y + offset) + 2 * (1 - t) * t * midY + t * t * (b.y + offset),
  });
  const endA = pointAt(BREAK.keepA);
  const startB = pointAt(BREAK.keepB);
  ctx.quadraticCurveTo(
    (a.x + endA.x) / 2, (a.y + offset + endA.y) / 2 - 4, endA.x, endA.y,
  );
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(startB.x, startB.y);
  ctx.quadraticCurveTo(
    (startB.x + b.x) / 2, (startB.y + b.y + offset) / 2 - 4, b.x, b.y + offset,
  );
  ctx.stroke();
  // Splayed snapped tips.
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(endA.x, endA.y); ctx.lineTo(endA.x + 9, endA.y - 6);
  ctx.moveTo(endA.x, endA.y); ctx.lineTo(endA.x + 10, endA.y + 5);
  ctx.moveTo(startB.x, startB.y); ctx.lineTo(startB.x - 9, startB.y - 5);
  ctx.moveTo(startB.x, startB.y); ctx.lineTo(startB.x - 10, startB.y + 6);
  ctx.stroke();
  ctx.lineWidth = 4;
}

// A torn truss fragment tumbling slowly in the gap, and — when
// the phase hits — an electric arc jumping the break.
function drawBreakFragment(ctx, state, sites) {
  const a = sites.find((site) => site.id === BREAK.from);
  const b = sites.find((site) => site.id === BREAK.to);
  if (!a || !b) return;
  const gx = (a.x + b.x) / 2;
  const gy = (a.y + b.y) / 2 - 16;
  const bob = Math.sin(state.time * 0.5) * 5;
  ctx.save();
  ctx.translate(gx, gy + bob);
  ctx.rotate(0.42 + Math.sin(state.time * 0.3) * 0.08);
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-34, -9); ctx.lineTo(34, -9); ctx.stroke();
  ctx.strokeStyle = COLORS.brass;
  ctx.beginPath(); ctx.moveTo(-34, 9); ctx.lineTo(34, 9); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,180,200,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -9); ctx.lineTo(-14, 9);
  ctx.moveTo(-2, -9); ctx.lineTo(8, 9);
  ctx.moveTo(20, -9); ctx.lineTo(28, 9);
  ctx.stroke();
  ctx.restore();
  // Arc flash: brief, jagged, and bright enough to catch the eye.
  const spark = Math.pow(Math.max(0, Math.sin(state.time * 3.7)), 8);
  if (spark < 0.12) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, spark * 1.6);
  ctx.strokeStyle = '#cfe9ff';
  ctx.lineWidth = 2.8;
  ctx.shadowColor = 'rgba(140,210,255,0.9)';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.moveTo(a.x + 48, a.y - 14);
  ctx.lineTo(gx - 16, gy - 6 + bob);
  ctx.lineTo(gx + 6, gy + 10 + bob);
  ctx.lineTo(b.x - 52, b.y - 12);
  ctx.stroke();
  ctx.restore();
}

function drawSolarWing(ctx, state) {
  const hydro = siteById(state.world, 'hydro');
  // Damaged wing: stuck at a tilt, one panel folded and cracked,
  // dark cells where the micrometeorites went through.
  const angle = -0.38 + Math.sin(state.time * 0.12) * 0.04;
  ctx.save();
  ctx.translate(hydro.x - 96, hydro.y + 6);
  ctx.rotate(angle);
  ctx.fillStyle = '#1d4e89';
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 2;
  ctx.fillRect(-52, -13, 66, 26);
  ctx.strokeRect(-52, -13, 66, 26);
  // Folded outer panel, bent away from the wing plane.
  ctx.save();
  ctx.translate(14, 0);
  ctx.rotate(0.55);
  ctx.fillRect(0, -13, 38, 26);
  ctx.strokeRect(0, -13, 38, 26);
  ctx.restore();
  ctx.strokeStyle = 'rgba(170,220,255,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = -3; i <= 0; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 14, -13);
    ctx.lineTo(i * 14, 13);
    ctx.stroke();
  }
  // Dead cells and a crack star.
  ctx.fillStyle = 'rgba(6,14,24,0.85)';
  ctx.fillRect(-38, -10, 12, 9);
  ctx.fillRect(-10, 2, 12, 9);
  ctx.strokeStyle = 'rgba(230,245,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(-24, -4); ctx.lineTo(-30, -11);
  ctx.moveTo(-24, -4); ctx.lineTo(-17, -9);
  ctx.moveTo(-24, -4); ctx.lineTo(-28, 3);
  ctx.moveTo(-24, -4); ctx.lineTo(-16, 1);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = COLORS.steelDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hydro.x - 96, hydro.y + 6);
  ctx.lineTo(hydro.x - 58, hydro.y + 2);
  ctx.stroke();
}

function drawBrokenEnd(ctx, state) {
  const shuttle = siteById(state.world, SITE_SHUTTLE);
  const cargo = siteById(state.world, SITE_CARGO);
  const farspar = siteById(state.world, SITE_FARSPAR);
  const airlock = siteById(state.world, SITE_AIRLOCK);
  // Snapped struts trailing past the far spar: the ring never closes.
  ctx.strokeStyle = COLORS.steelDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(farspar.x + 34, farspar.y - 30);
  ctx.lineTo(farspar.x + 58, farspar.y - 62);
  ctx.moveTo(farspar.x + 42, farspar.y - 22);
  ctx.lineTo(farspar.x + 70, farspar.y - 40);
  ctx.stroke();
  // The cargo stack hangs off the shuttle on a swaying grapple cable.
  if (cargo.revealed) {
    const sway = Math.sin(state.time * 0.7) * 6;
    ctx.strokeStyle = 'rgba(210,228,245,0.75)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(shuttle.x - 30, shuttle.y + 26);
    ctx.quadraticCurveTo(
      (shuttle.x + cargo.x) / 2 + sway, (shuttle.y + cargo.y) / 2 + 16,
      cargo.x + 18, cargo.y - 34,
    );
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // A loose cable drifting off the airlock end.
  const sway = Math.sin(state.time * 0.8) * 7;
  ctx.strokeStyle = 'rgba(200,215,230,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(airlock.x - 52, airlock.y + 14);
  ctx.quadraticCurveTo(airlock.x - 86, airlock.y + 34 + sway, airlock.x - 104, airlock.y + 66 + sway);
  ctx.stroke();
}

export function drawCrystals(ctx, state) {
  // Few, large, unmistakable: ice shards that catch the sun.
  ctx.save();
  for (const crystal of state.world.crystals) {
    ctx.save();
    ctx.translate(crystal.x, crystal.y);
    ctx.rotate(crystal.spin);
    const s = crystal.s * 2.6;
    ctx.fillStyle = 'rgba(215,245,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.55, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,210,250,0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (crystal.s > 3.1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.moveTo(-s * 1.5, 0); ctx.lineTo(s * 1.5, 0);
      ctx.moveTo(0, -s * 1.5); ctx.lineTo(0, s * 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
