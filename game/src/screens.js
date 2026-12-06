// Screen overlays: a light title over the live scene, pause, and the
// win/lose panels. The game itself stays visible behind all of them.
import { COLORS, TOTAL_SALVAGE } from './config.js';
import { clockText } from './discovery-log.js';
import { roundRect } from './render-labels.js';

// The banner is a slim pill tucked under the centre of the HUD:
// it announces the scan or the discovery without covering the
// astronaut, a module, or a single price chip. Long subs shrink
// to fit instead of widening over the top-row labels.
export function drawBanner(ctx, state) {
  if (!state.banner || state.time > state.banner.until) return;
  ctx.save();
  ctx.font = 'bold 15px Arial, sans-serif';
  const titleW = ctx.measureText(state.banner.title).width;
  ctx.font = '11.5px Arial, sans-serif';
  const subW = ctx.measureText(state.banner.sub).width;
  const width = Math.min(Math.max(titleW, subW) + 32, 400);
  const x = 640 - width / 2;
  const y = 52;
  const height = 40;
  ctx.fillStyle = 'rgba(5,22,40,0.9)';
  roundRect(ctx, x, y, width, height, 10); ctx.fill();
  ctx.strokeStyle = COLORS.good; ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, width, height, 10); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  fitBannerFont(ctx, state.banner.title, width - 24, 14.5, true);
  ctx.fillText(state.banner.title, 640, y + 17);
  ctx.fillStyle = COLORS.textDim;
  fitBannerFont(ctx, state.banner.sub, width - 24, 11, false);
  ctx.fillText(state.banner.sub, 640, y + 33);
  ctx.restore();
}

function fitBannerFont(ctx, text, maxWidth, startSize, bold) {
  let size = startSize;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
  while (ctx.measureText(text).width > maxWidth && size > 9.5) {
    size -= 0.5;
    ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
  }
}

export function drawMessage(ctx, state) {
  if (!state.message || state.time > state.messageUntil) return;
  ctx.save();
  ctx.font = 'bold 14.5px Arial, sans-serif';
  const width = ctx.measureText(state.message).width + 30;
  const x = 640 - width / 2;
  const y = 512;
  ctx.fillStyle = 'rgba(6,24,42,0.92)';
  roundRect(ctx, x, y, width, 32, 9); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, width, 32, 9); ctx.stroke();
  ctx.fillStyle = COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, y + 21);
  ctx.restore();
}

export function drawTitle(ctx, state) {
  ctx.save();
  const width = 452;
  const x = 640 - width / 2;
  const y = 462;
  ctx.fillStyle = 'rgba(4,18,34,0.88)';
  roundRect(ctx, x, y, width, 128, 12); ctx.fill();
  ctx.strokeStyle = COLORS.tetherOrange; ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, 128, 12); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('TETHERLINE', 640, y + 42);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = '14.5px Arial, sans-serif';
  ctx.fillText('Salvage 6 from the ring. Mind the line. Come home.', 640, y + 66);
  ctx.fillText('WASD thrust · SPACE scan · E salvage / anchor · C chart', 640, y + 88);
  ctx.fillStyle = COLORS.warn;
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillText('Press ENTER to step out', 640, y + 114);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,10,20,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('PAUSED', 640, 350);
  ctx.font = '16px Arial, sans-serif';
  ctx.fillStyle = COLORS.textMain;
  ctx.fillText('Press P to drift on', 640, 382);
  ctx.restore();
}

export function drawEnd(ctx, state, won) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,10,20,0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  const width = 520;
  const x = 640 - width / 2;
  const y = 240;
  ctx.fillStyle = 'rgba(4,18,34,0.95)';
  roundRect(ctx, x, y, width, 220, 14); ctx.fill();
  ctx.strokeStyle = won ? COLORS.good : COLORS.bad;
  ctx.lineWidth = 2.4;
  roundRect(ctx, x, y, width, 220, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px Arial, sans-serif';
  ctx.fillText(won ? 'RING CLEARED — HOME SAFE' : 'EVA LOST', 640, y + 52);
  ctx.font = '15.5px Arial, sans-serif';
  ctx.fillStyle = COLORS.textMain;
  if (won) {
    ctx.fillText(`All ${TOTAL_SALVAGE} salvage aboard with ${clockText(state.mission)} to spare.`, 640, y + 84);
    ctx.fillText(`O2 ${Math.max(0, Math.round(state.o2))}% · HULL ${Math.max(0, Math.round(state.hull))}% · ${state.stats.scans} scans · ${state.stats.anchors} re-anchors`, 640, y + 108);
  } else {
    ctx.fillText(state.lostReason || 'The suit went quiet.', 640, y + 84);
    ctx.fillText(`Salvage recovered ${state.salvageTotal}/${TOTAL_SALVAGE} before the line went slack.`, 640, y + 108);
  }
  ctx.fillStyle = COLORS.warn;
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillText('Press R to step out again', 640, y + 160);
  ctx.restore();
}
