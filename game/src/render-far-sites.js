// Far-end silhouettes: the snapped far spar with its cache crates
// and the detached cargo stack drifting off the ring's south curl —
// the two rich hauls that reward pushing past the shuttle.
import { COLORS } from './config.js';
import { blinkOn } from './ambient-life.js';
import { roundRect } from './render-labels.js';

export function drawFarSpar(ctx, state, site) {
  // A snapped spar jutting past the ring's end, cache crates lashed
  // to its truss and a beacon still blinking on the broken tip.
  ctx.save();
  ctx.rotate(0.5);
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(46, 0); ctx.stroke();
  ctx.strokeStyle = COLORS.steel; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-52, -10); ctx.lineTo(40, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-52, 10); ctx.lineTo(40, 10); ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 14, -10); ctx.lineTo(i * 14 + 7, 10);
    ctx.stroke();
  }
  // Snapped struts trailing off the tip.
  ctx.strokeStyle = COLORS.steelDark; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, -4); ctx.lineTo(66, -18);
  ctx.moveTo(46, 4); ctx.lineTo(62, 16);
  ctx.stroke();
  ctx.restore();
  // Two cache crates riding the spar.
  const crate = (x, y, color) => {
    ctx.fillStyle = color;
    roundRect(ctx, x - 15, y - 12, 30, 24, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(16,30,46,0.8)'; ctx.lineWidth = 2;
    roundRect(ctx, x - 15, y - 12, 30, 24, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 15, y); ctx.lineTo(x + 15, y); ctx.stroke();
  };
  crate(-16, 16, '#e08a3c');
  crate(14, 22, '#3f8f7a');
  ctx.fillStyle = blinkOn(state, site, 1.3) ? '#ffd76a' : '#8a6d2a';
  ctx.beginPath(); ctx.arc(40, -26, 4.6, 0, Math.PI * 2); ctx.fill();
}

export function drawCargoDrift(ctx, state, site) {
  // Detached cargo containers drifting off the ring's south curl,
  // grappled together and blinking — the richest haul, off-truss.
  const sway = Math.sin(state.time * 0.7 + site.blinkPhase) * 3;
  ctx.save();
  ctx.translate(0, sway);
  ctx.rotate(Math.sin(state.time * 0.4 + site.blinkPhase) * 0.05);
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(14,28,44,0.85)'; ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y + 3); ctx.lineTo(x + (w / 4) * i, y + h - 3);
      ctx.stroke();
    }
  };
  box(-52, -6, 62, 34, '#d97c2e');
  box(6, -14, 56, 32, '#2e7f9e');
  box(-24, -40, 52, 28, '#c9a13c');
  // Grapple cables lashing the stack.
  ctx.strokeStyle = 'rgba(220,235,250,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, -38); ctx.lineTo(40, 26);
  ctx.moveTo(20, -38); ctx.lineTo(-44, 24);
  ctx.stroke();
  ctx.fillStyle = blinkOn(state, site, 0.9) ? '#ff5e4d' : '#7a2a22';
  ctx.beginPath(); ctx.arc(2, -48, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

