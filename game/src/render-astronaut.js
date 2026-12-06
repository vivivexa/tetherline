// The astronaut and the line that holds them: a sagging orange
// tether that straightens, brightens and shivers as it takes the
// strain, ghost afterimages and jet streaks trailing every drift,
// and a suit lamp cone cutting the dark.
import { COLORS } from './config.js';
import { anchorSite } from './state.js';
import { tetherState } from './tether.js';
import { detailSite } from './objective-panel.js';
import { routeHazard } from './hazards.js';

// One clean priced line to the selected site only: thin, dashed,
// stopping at the module's edge. When the belt blocks the direct
// line it bends south under the debris with a single waypoint
// dot — the objective panel carries the hazard words, so the
// line itself stays wordless.
export function drawRouteLine(ctx, state) {
  const site = detailSite(state);
  if (!site) return;
  const a = state.astronaut;
  const hazard = routeHazard(state, site);
  const dx = a.x - site.x;
  const dy = a.y - site.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  const endX = site.x + (dx / d) * 52;
  const endY = site.y + (dy / d) * 52;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,190,90,0.8)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  if (hazard.belt) {
    ctx.quadraticCurveTo(960, 286, endX, endY);
  } else {
    const midX = (a.x + endX) / 2;
    const midY = (a.y + endY) / 2 - 22;
    ctx.quadraticCurveTo(midX, midY, endX, endY);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,190,90,0.95)';
  ctx.beginPath(); ctx.arc(endX, endY, 4.5, 0, Math.PI * 2); ctx.fill();
  if (hazard.belt) {
    ctx.beginPath(); ctx.arc(960, 286, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawTether(ctx, state) {
  const anchor = anchorSite(state);
  const { dist, length, taut } = tetherState(state);
  const a = state.astronaut;
  const slack = Math.max(0, length - dist);
  const sag = taut ? 5 : Math.min(84, 10 + slack * 0.32);
  const midX = (anchor.x + a.x) / 2;
  const midY = (anchor.y + a.y) / 2 + sag;
  // A taut line shivers: the midpoint buzzes and a second strand
  // ghosts beside the first, so strain reads in a still frame.
  const jitter = taut ? Math.sin(state.time * 40) * 3.1 : 0;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(120,40,0,0.85)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y);
  ctx.quadraticCurveTo(midX + jitter, midY, a.x, a.y);
  ctx.stroke();
  ctx.strokeStyle = taut ? '#ffa02e' : COLORS.tetherOrange;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y);
  ctx.quadraticCurveTo(midX + jitter, midY, a.x, a.y);
  ctx.stroke();
  if (taut) {
    ctx.strokeStyle = 'rgba(255,190,110,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchor.x, anchor.y);
    ctx.quadraticCurveTo(midX - jitter * 1.4, midY + 4, a.x, a.y);
    ctx.stroke();
    // Tension ticks across the loaded span.
    ctx.strokeStyle = 'rgba(255,220,170,0.8)';
    ctx.lineWidth = 2.2;
    for (let i = 1; i <= 4; i += 1) {
      const t = i / 5;
      const px = (1 - t) * (1 - t) * anchor.x + 2 * (1 - t) * t * (midX + jitter) + t * t * a.x;
      const py = (1 - t) * (1 - t) * anchor.y + 2 * (1 - t) * t * midY + t * t * a.y;
      const dx = a.x - anchor.x;
      const dy = a.y - anchor.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / d;
      const ny = dx / d;
      ctx.beginPath();
      ctx.moveTo(px - nx * 7, py - ny * 7);
      ctx.lineTo(px + nx * 7, py + ny * 7);
      ctx.stroke();
    }
  }
  // Anchor shackle on the module.
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(anchor.x, anchor.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e4f16';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawAstronaut(ctx, state) {
  const a = state.astronaut;
  ctx.save();
  ctx.translate(a.x, a.y);
  // Body leans into its drift: the suit banks toward the velocity
  // vector and sways gently, a swimmer's pose — never a stiff
  // upright statue. The lean grows with real momentum.
  const speed = Math.hypot(a.vx, a.vy);
  let driftDiff = Math.atan2(a.vy, a.vx) - a.angle;
  while (driftDiff > Math.PI) driftDiff -= Math.PI * 2;
  while (driftDiff < -Math.PI) driftDiff += Math.PI * 2;
  const lean = Math.sin(driftDiff) * Math.min(0.34, speed / 260)
    + Math.sin(state.time * 1.1) * 0.045;
  ctx.rotate(a.angle + Math.PI / 2 + lean);
  const bob = Math.sin(state.time * 1.8) * 2.4;
  ctx.translate(0, bob);
  drawSuit(ctx, state);
  ctx.restore();
}

function drawSuit(ctx, state) {
  // Local frame: helmet top at y=-100, boots at y=+100 (200 px tall).
  ctx.save();
  // Backpack (life support) behind the torso.
  ctx.fillStyle = '#d8d2c0';
  roundRectPath(ctx, -34, -52, 68, 84, 10); ctx.fill();
  ctx.strokeStyle = COLORS.suitShade; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#b9b09a';
  ctx.fillRect(-34, -30, 68, 8);
  ctx.fillRect(-34, 2, 68, 8);
  ctx.fillStyle = COLORS.tetherOrange;
  ctx.beginPath(); ctx.arc(0, -44, 6, 0, Math.PI * 2); ctx.fill();
  // Jet plume: two big glowing cones streaming from the backpack
  // nozzles while thrusting — a wide soft wash, a bright mid cone
  // and a white-hot core — so thrust reads as a plume with body.
  if (state.astronaut.thrustMag > 0.05) {
    const flicker = 1 + Math.sin(state.time * 31) * 0.07;
    const len = (88 + state.astronaut.thrustMag * 82) * flicker;
    for (const nx of [-20, 20]) {
      cone(ctx, nx, 13, len * 1.25, 'rgba(190,235,255,0.4)');
      cone(ctx, nx, 8.5, len, 'rgba(255,255,255,0.98)', 'rgba(190,235,255,0.85)');
      cone(ctx, nx, 3.6, len * 0.62, 'rgba(255,255,255,0.95)');
    }
  }
  // Legs trail and bend with the drift — knees soft, boots
  // lagging the turn, so the pose is a body in motion.
  const sway = Math.sin(state.time * 1.6) * 3
    + Math.min(9, Math.hypot(state.astronaut.vx, state.astronaut.vy) * 0.06);
  ctx.strokeStyle = COLORS.suitIvory;
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, 34);
  ctx.quadraticCurveTo(-24 - sway * 0.4, 62, -18 - sway, 88);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, 34);
  ctx.quadraticCurveTo(26 - sway * 0.3, 58, 30 - sway * 0.7, 84);
  ctx.stroke();
  ctx.strokeStyle = COLORS.suitShade;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-24, 58); ctx.lineTo(-12, 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 54); ctx.lineTo(32, 56); ctx.stroke();
  // Boots, following the trailing legs.
  ctx.fillStyle = '#8a8271';
  roundRectPath(ctx, -30 - sway, 84, 26, 13, 5); ctx.fill();
  roundRectPath(ctx, 18 - sway * 0.7, 80, 26, 13, 5); ctx.fill();
  // Torso with the suit's signature safety-orange stripe running
  // shoulder to hip — this crew member is recognisable at a glance.
  ctx.fillStyle = COLORS.suitIvory;
  roundRectPath(ctx, -27, -34, 54, 72, 14); ctx.fill();
  ctx.strokeStyle = COLORS.suitShade; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = COLORS.tetherOrange;
  ctx.fillRect(13, -32, 9, 68);
  ctx.fillRect(-27, 24, 54, 6);
  // Chest control pack with colored switches.
  ctx.fillStyle = '#3d4c5c';
  roundRectPath(ctx, -17, -16, 34, 26, 5); ctx.fill();
  const lights = [COLORS.good, COLORS.cryoCyan, COLORS.warn, '#ff6b5e'];
  lights.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(-11 + i * 7.4, -6, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#9fd8ff';
  ctx.fillRect(-12, 2, 24, 4);
  // Arms: one reaching forward, one trailing.
  ctx.strokeStyle = COLORS.suitIvory;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(-24, -22);
  ctx.quadraticCurveTo(-46, -6, -40, 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(24, -22);
  ctx.quadraticCurveTo(48, -26, 58, -8);
  ctx.stroke();
  ctx.fillStyle = '#e5ddc8';
  ctx.beginPath(); ctx.arc(-40, 24, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(60, -6, 8, 0, Math.PI * 2); ctx.fill();
  // Helmet with a gold visor and an orange crown band.
  ctx.fillStyle = COLORS.suitIvory;
  ctx.beginPath(); ctx.arc(0, -62, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.suitShade; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = COLORS.tetherOrange; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -62, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  const visor = ctx.createLinearGradient(-16, -78, 16, -48);
  visor.addColorStop(0, '#ffd76a');
  visor.addColorStop(0.55, COLORS.visorGold);
  visor.addColorStop(1, '#b97a14');
  ctx.fillStyle = visor;
  ctx.beginPath(); ctx.ellipse(2, -62, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath(); ctx.ellipse(-4, -69, 6, 3.6, -0.5, 0, Math.PI * 2); ctx.fill();
  // Helmet lamp.
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath(); ctx.arc(24, -74, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.suitShade; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

// One plume cone from a nozzle at (nx, 28): half-width w at the
// mouth, length len, fading from the given colour to clear.
function cone(ctx, nx, w, len, top, mid) {
  const grad = ctx.createLinearGradient(nx, 28, nx, 28 + len);
  grad.addColorStop(0, top);
  if (mid) grad.addColorStop(0.3, mid);
  grad.addColorStop(1, 'rgba(150,215,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(nx - w, 28); ctx.lineTo(nx, 28 + len); ctx.lineTo(nx + w, 28);
  ctx.closePath(); ctx.fill();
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
