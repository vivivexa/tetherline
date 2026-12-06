// Site silhouettes: each module is a physical place — frosted cryo
// pods, a glowing hydroponics dome, a pulsing reactor ring — with
// one quiet price pill hanging below it.
import { COLORS } from './config.js';
import { blinkOn, drawSiteBeacon } from './ambient-life.js';
import { drawSalvageProgress, drawSiteChip, roundRect } from './render-labels.js';
import { drawCargoDrift, drawFarSpar } from './render-far-sites.js';

// Bodies, labels and chips draw in separate passes so the frame
// can layer cleanly: echo rings and the tether pass behind the
// text, and no line or glow ever crosses a price.
export function drawSiteBodies(ctx, state) {
  for (const site of state.world.sites) {
    if (!site.revealed) {
      drawHiddenSite(ctx, state, site);
      continue;
    }
    const popScale = site.pop > 0 && site.pop < 1 ? 0.6 + 0.4 * easeOut(site.pop) : 1;
    ctx.save();
    ctx.translate(site.x, site.y);
    ctx.scale(popScale, popScale);
    drawSiteBody(ctx, state, site);
    drawSiteBeacon(ctx, state, site);
    ctx.restore();
  }
}

export function drawSiteChips(ctx, state) {
  for (const site of state.world.sites) {
    if (!site.revealed) continue;
    drawSiteChip(ctx, state, site);
    if (state.channel.siteId === site.id) {
      drawSalvageProgress(ctx, state, site);
    }
  }
}

function drawHiddenSite(ctx, state, site) {
  const pulse = 0.35 + 0.3 * Math.sin(state.time * 2 + site.blinkPhase);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = 'rgba(150,200,235,0.8)';
  ctx.setLineDash([5, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(site.x, site.y, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#bfe4ff';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', site.x, site.y + 7);
  ctx.font = 'bold 11px Arial, sans-serif';
  // Low sites name their signal above the ring, clear of the panels.
  ctx.fillText('SIGNAL', site.x, site.y > 420 ? site.y - 46 : site.y + 52);
  ctx.restore();
}

function drawSiteBody(ctx, state, site) {
  switch (site.kind) {
    case 'airlock': return drawAirlock(ctx, state, site);
    case 'cryo': return drawCryo(ctx, state, site);
    case 'hydro': return drawHydro(ctx, state, site);
    case 'observatory': return drawObservatory(ctx, state, site);
    case 'reactor': return drawReactor(ctx, state, site);
    case 'farspar': return drawFarSpar(ctx, state, site);
    case 'shuttle': return drawShuttle(ctx, state, site);
    case 'cargo': return drawCargoDrift(ctx, state, site);
    default: return undefined;
  }
}

function drawAirlock(ctx, state, site) {
  ctx.fillStyle = COLORS.steelDark;
  roundRect(ctx, -58, -34, 116, 68, 10); ctx.fill();
  ctx.fillStyle = COLORS.steel;
  roundRect(ctx, -58, -34, 116, 16, 8); ctx.fill();
  ctx.fillStyle = '#20303f';
  ctx.beginPath(); ctx.arc(0, 4, 25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 4, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = COLORS.steel; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(14, 4); ctx.stroke();
  const inZone = Math.hypot(state.astronaut.x - site.x, state.astronaut.y - site.y) < 74;
  ctx.fillStyle = blinkOn(state, site) || inZone ? COLORS.good : '#2c7a45';
  ctx.beginPath(); ctx.arc(42, -20, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e2438';
  roundRect(ctx, 28, 8, 24, 18, 3); ctx.fill();
  ctx.fillStyle = COLORS.cryoCyan;
  ctx.fillRect(32, 12, 16, 3); ctx.fillRect(32, 18, 10, 3);
}

function drawCryo(ctx, state, site) {
  ctx.fillStyle = COLORS.steelDark;
  roundRect(ctx, -72, 18, 144, 20, 6); ctx.fill();
  for (let i = -1; i <= 1; i += 1) {
    const x = i * 44;
    const frost = ctx.createLinearGradient(x, -40, x, 24);
    frost.addColorStop(0, '#dff7ff');
    frost.addColorStop(1, '#7cc7e8');
    ctx.fillStyle = frost;
    roundRect(ctx, x - 17, -42, 34, 64, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    roundRect(ctx, x - 17, -42, 34, 64, 15); ctx.stroke();
    ctx.fillStyle = 'rgba(40,110,160,0.55)';
    ctx.beginPath(); ctx.ellipse(x, -18, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(x - 6, -30, 5, 10, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  // Cold vapor spilling from the pods.
  ctx.fillStyle = 'rgba(220,245,255,0.35)';
  for (let i = 0; i < 3; i += 1) {
    const drift = Math.sin(state.time * 1.3 + i * 2.1) * 8;
    ctx.beginPath();
    ctx.ellipse(-30 + i * 30 + drift, 34 + i * 3, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHydro(ctx, state, site) {
  ctx.fillStyle = COLORS.steelDark;
  roundRect(ctx, -66, 16, 132, 22, 6); ctx.fill();
  const glow = ctx.createRadialGradient(0, 6, 6, 0, 6, 70);
  glow.addColorStop(0, 'rgba(120,255,170,0.55)');
  glow.addColorStop(1, 'rgba(120,255,170,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 6, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(170,240,205,0.28)';
  ctx.beginPath(); ctx.arc(0, 18, 56, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(210,255,230,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 18, 56, Math.PI, 0); ctx.stroke();
  // Plants under the glass.
  ctx.strokeStyle = COLORS.hydroGreen; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    const x = i * 20;
    const sway = Math.sin(state.time * 1.6 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.quadraticCurveTo(x + sway, 2, x + sway * 1.6, -12 - Math.abs(i) * -2);
    ctx.stroke();
    ctx.fillStyle = COLORS.hydroGreen;
    ctx.beginPath(); ctx.ellipse(x + sway * 1.6, -14, 6, 3.4, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(-22, -18, 16, 7, -0.5, 0, Math.PI * 2); ctx.fill();
}

function drawObservatory(ctx, state, site) {
  ctx.fillStyle = COLORS.steelDark;
  roundRect(ctx, -56, 14, 112, 24, 6); ctx.fill();
  ctx.fillStyle = '#d9e6f0';
  ctx.beginPath(); ctx.arc(0, 16, 42, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = COLORS.steel; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 16, 42, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#20303f';
  roundRect(ctx, 2, -30, 30, 14, 4); ctx.fill();
  // The telescope, tilted up and out.
  ctx.save();
  ctx.translate(10, -16);
  ctx.rotate(-0.62);
  ctx.fillStyle = COLORS.brass;
  roundRect(ctx, 0, -7, 58, 14, 6); ctx.fill();
  ctx.fillStyle = '#20303f';
  ctx.beginPath(); ctx.arc(58, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.cryoCyan;
  ctx.beginPath(); ctx.arc(58, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = blinkOn(state, site, 2.2) ? '#ffd76a' : '#8a6d2a';
  ctx.beginPath(); ctx.arc(-38, -6, 4.4, 0, Math.PI * 2); ctx.fill();
}

function drawReactor(ctx, state, site) {
  const pulse = 0.72 + 0.28 * Math.sin(state.time * 3.2);
  // Radiator fins.
  ctx.fillStyle = '#a84a2a';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(i * 22, 26);
    ctx.fillRect(-4, 0, 8, 30);
    ctx.restore();
  }
  ctx.fillStyle = COLORS.steelDark;
  roundRect(ctx, -64, 14, 128, 18, 6); ctx.fill();
  const core = ctx.createRadialGradient(0, -6, 4, 0, -6, 52);
  core.addColorStop(0, '#fff3c4');
  core.addColorStop(0.4, COLORS.reactorOrange);
  core.addColorStop(1, 'rgba(255,90,20,0.12)');
  ctx.fillStyle = core;
  ctx.globalAlpha = 0.55 + 0.45 * pulse;
  ctx.beginPath(); ctx.arc(0, -6, 50, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, -6, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff7d6';
  ctx.beginPath(); ctx.arc(0, -6, 13 + pulse * 3, 0, Math.PI * 2); ctx.fill();
}

function drawShuttle(ctx, state, site) {
  ctx.strokeStyle = COLORS.steelDark; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-52, -18); ctx.lineTo(-30, -6); ctx.stroke();
  ctx.fillStyle = '#e8eef4';
  ctx.beginPath();
  ctx.moveTo(-46, 10);
  ctx.quadraticCurveTo(-40, -16, -6, -20);
  ctx.quadraticCurveTo(34, -20, 52, -2);
  ctx.quadraticCurveTo(56, 8, 44, 12);
  ctx.lineTo(-30, 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = COLORS.steel; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = COLORS.tetherOrange;
  ctx.beginPath();
  ctx.moveTo(6, 12); ctx.lineTo(30, 30); ctx.lineTo(44, 30); ctx.lineTo(34, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d4e89';
  ctx.beginPath(); ctx.ellipse(30, -10, 11, 6, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#20303f';
  ctx.fillRect(-48, -4, 8, 14);
  ctx.fillStyle = blinkOn(state, site, 1.1) ? '#ff5e4d' : '#7a2a22';
  ctx.beginPath(); ctx.arc(2, -24, 4.6, 0, Math.PI * 2); ctx.fill();
}

function easeOut(t) {
  return 1 - (1 - t) * (1 - t);
}
