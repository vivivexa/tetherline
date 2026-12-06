// Site pills: one label per module, in a single quiet style —
// dark navy, white type, a hairline edge — so the ring reads as
// a place with prices, not an interface with modules behind it.
// A salvaged module carries a small "NAME ✓"; the four nearest
// open routes quote their two-way oxygen price on two lines;
// farther open sites show name and haul value only. Every pill
// hangs below its module in a fixed slot along the arc, clear
// of its neighbours, the belt label, and the drift lane.
import { COLORS } from './config.js';
import { chipLines } from './route.js';

// Pill slots: centre x and top y per site, each just under its
// module body. The far end stacks shuttle over cargo in the
// open water the chart panel used to occupy.
const CHIP_SLOTS = {
  airlock: { cx: 176, top: 292 },
  cryo: { cx: 418, top: 214 },
  hydro: { cx: 648, top: 196 },
  observatory: { cx: 878, top: 252 },
  reactor: { cx: 1030, top: 296 },
  farspar: { cx: 1205, top: 248 },
  shuttle: { cx: 1185, top: 470 },
  cargo: { cx: 1000, top: 512 },
};

const PILL_BG = 'rgba(5,20,38,0.84)';
const PILL_EDGE = 'rgba(160,210,240,0.38)';

// The pill's frame for a site, measured with the real fonts —
// shared by the draw pass and the overlap QA so both agree.
export function chipRect(ctx, state, site) {
  const { title, sub, kind } = chipLines(state, site);
  const slot = CHIP_SLOTS[site.id] || { cx: site.x, top: site.y + 62 };
  ctx.save();
  let width;
  let height;
  if (kind === 'done') {
    ctx.font = 'bold 12.5px Arial, sans-serif';
    width = ctx.measureText(`${title} ✓`).width + 18;
    height = 23;
  } else if (kind === 'far') {
    ctx.font = 'bold 12.5px Arial, sans-serif';
    width = ctx.measureText(title).width + 18;
    height = 24;
  } else {
    ctx.font = 'bold 13.5px Arial, sans-serif';
    const titleW = ctx.measureText(title).width;
    ctx.font = '12.5px Arial, sans-serif';
    const subW = ctx.measureText(sub).width;
    width = Math.max(titleW, subW) + 20;
    height = 38;
  }
  ctx.restore();
  const x = Math.max(10, Math.min(1270 - width, slot.cx - width / 2));
  return { x, y: slot.top, w: width, h: height, kind };
}

export function drawSiteChip(ctx, state, site) {
  const { title, sub, kind } = chipLines(state, site);
  const rect = chipRect(ctx, state, site);
  const selected = state.selectedId === site.id && kind !== 'done';
  ctx.save();
  ctx.fillStyle = PILL_BG;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.fill();
  ctx.strokeStyle = selected ? COLORS.tetherOrange : PILL_EDGE;
  ctx.lineWidth = selected ? 2.2 : 1.1;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.stroke();
  ctx.textAlign = 'center';
  if (kind === 'done') {
    // Name in white, the tick in aurora green: done, quietly.
    ctx.font = 'bold 12.5px Arial, sans-serif';
    const nameW = ctx.measureText(title).width;
    const tickW = ctx.measureText(' ✓').width;
    const startX = rect.x + (rect.w - nameW - tickW) / 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.textMain;
    ctx.fillText(title, startX, rect.y + 16);
    ctx.fillStyle = COLORS.good;
    ctx.fillText(' ✓', startX + nameW, rect.y + 16);
  } else if (kind === 'far') {
    ctx.font = 'bold 12.5px Arial, sans-serif';
    ctx.fillStyle = COLORS.textMain;
    ctx.fillText(title, rect.x + rect.w / 2, rect.y + 16.5);
  } else {
    ctx.font = 'bold 13.5px Arial, sans-serif';
    ctx.fillStyle = COLORS.textMain;
    ctx.fillText(title, rect.x + rect.w / 2, rect.y + 16);
    ctx.font = '12.5px Arial, sans-serif';
    ctx.fillStyle = 'rgba(210,232,250,0.92)';
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 32);
  }
  ctx.restore();
}

export function drawSalvageProgress(ctx, state, site) {
  const progress = state.channel.progress;
  ctx.save();
  ctx.fillStyle = 'rgba(5,20,36,0.85)';
  roundRect(ctx, site.x - 52, site.y - 92, 104, 14, 6); ctx.fill();
  ctx.fillStyle = COLORS.good;
  roundRect(ctx, site.x - 49, site.y - 89, 98 * progress, 8, 4); ctx.fill();
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SALVAGING…', site.x, site.y - 98);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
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
