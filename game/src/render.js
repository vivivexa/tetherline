// Frame composition: space, Earth, the ring and its sites, the
// tether and the astronaut, then the suit interface over it all.
import { VIEW_H, VIEW_W } from './config.js';
import { PHASE_LOST, PHASE_PAUSED, PHASE_TITLE, PHASE_WON } from './state.js';
import { drawEarth, drawSpace, drawVignette } from './render-earth.js';
import { drawCrystals, drawStation } from './render-station.js';
import { drawSiteBodies, drawSiteChips } from './render-sites.js';
import { drawAstronaut, drawRouteLine, drawTether } from './render-astronaut.js';
import { drawGhostTrail, drawLampCone, drawParticles } from './render-motion.js';
import { drawScanEcho } from './echo.js';
import { drawHazards } from './hazards.js';
import { drawDrone } from './ambient-life.js';
import { drawDiscoveryLog, drawHud, drawRingChart } from './hud.js';
import { drawObjective } from './objective-panel.js';
import { drawBanner, drawEnd, drawMessage, drawPaused, drawTitle } from './screens.js';
import { refitOffers } from './refit-panel.js';
import { COLORS } from './config.js';
import { roundRect } from './render-labels.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(state) {
    const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
    const offX = (canvas.width - VIEW_W * scale) / 2;
    const offY = (canvas.height - VIEW_H * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#020a14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offX, offY);
    drawSpace(ctx, state);
    drawEarth(ctx, state);
    drawStation(ctx, state);
    drawRouteLine(ctx, state);
    drawHazards(ctx, state);
    drawSiteBodies(ctx, state);
    // Rings, crystals, the tether, ghosts, jet wash and the lamp
    // cone all pass BEHIND the labels and price chips, so no line
    // or glow ever crosses text; the suit itself stays on top.
    drawScanEcho(ctx, state);
    drawCrystals(ctx, state);
    drawTether(ctx, state);
    drawGhostTrail(ctx, state);
    drawParticles(ctx, state, 'puff');
    drawLampCone(ctx, state);
    drawSiteChips(ctx, state);
    drawDrone(ctx, state);
    drawAstronaut(ctx, state);
    drawParticles(ctx, state, 'burst');
    // A soft vignette settles the world into one frame; the suit
    // interface draws after it, crisp.
    drawVignette(ctx);
    drawHud(ctx, state);
    drawDiscoveryLog(ctx, state);
    // The ring chart is a C-key overlay: the frame belongs to the
    // planet and the ring until the player asks for the map.
    if (state.chartOpen) drawRingChart(ctx, state);
    if (!state.refitOpen) drawObjective(ctx, state);
    if (state.refitOpen) drawRefitPanel(ctx, state);
    drawBanner(ctx, state);
    drawMessage(ctx, state);
    if (state.phase === PHASE_TITLE) drawTitle(ctx, state);
    else if (state.phase === PHASE_PAUSED) drawPaused(ctx);
    else if (state.phase === PHASE_WON) drawEnd(ctx, state, true);
    else if (state.phase === PHASE_LOST) drawEnd(ctx, state, false);
  }

  return { draw };
}

function drawRefitPanel(ctx, state) {
  const offers = refitOffers(state);
  // Bottom-center over Earth, so the ring and its sites stay visible.
  const x = 410;
  const y = 320;
  const w = 460;
  const h = 292;
  ctx.save();
  ctx.fillStyle = 'rgba(4,18,34,0.96)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = COLORS.tetherOrange; ctx.lineWidth = 2.4;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('AIRLOCK REFIT', 640, y + 36);
  ctx.font = '14px Arial, sans-serif';
  ctx.fillStyle = COLORS.textMain;
  ctx.fillText(`Banked salvage: ${state.bank} · O2 refilling in the airlock zone`, 640, y + 60);
  offers.forEach((offer, i) => {
    const oy = y + 76 + i * 66;
    ctx.fillStyle = offer.owned ? 'rgba(14,60,34,0.9)' : 'rgba(16,40,64,0.9)';
    roundRect(ctx, x + 18, oy, w - 36, 56, 9); ctx.fill();
    ctx.strokeStyle = offer.owned ? COLORS.good : COLORS.panelEdge;
    ctx.lineWidth = 1.4;
    roundRect(ctx, x + 18, oy, w - 36, 56, 9); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16.5px Arial, sans-serif';
    ctx.fillText(`${i + 1}  ${offer.name}`, x + 32, oy + 24);
    ctx.font = '13px Arial, sans-serif';
    ctx.fillStyle = COLORS.textDim;
    ctx.fillText(offer.desc, x + 32, oy + 44);
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px Arial, sans-serif';
    if (offer.owned) {
      ctx.fillStyle = COLORS.good;
      ctx.fillText('FITTED ✓', x + w - 32, oy + 36);
    } else if (offer.locked) {
      ctx.fillStyle = COLORS.warn;
      ctx.fillText(offer.lockText, x + w - 32, oy + 36);
    } else {
      ctx.fillStyle = state.bank >= offer.cost ? COLORS.good : COLORS.bad;
      ctx.fillText(`${offer.cost} SALVAGE`, x + w - 32, oy + 36);
    }
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '13px Arial, sans-serif';
  ctx.fillText('Press 1–3 to fit · drift out to close', 640, y + h - 14);
  ctx.restore();
}
