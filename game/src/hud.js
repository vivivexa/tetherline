// The suit HUD: oxygen, tether reach, salvage, hull and the mission
// clock in one slim top bar; the return-safety pill over Earth; the
// discovery log along the bottom-left, and the ring chart only
// when the player opens it with C.
import { COLORS, HULL_MAX, PX_PER_METER, TOTAL_SALVAGE } from './config.js';
import { clockText } from './discovery-log.js';
import { canReturn, returnCost } from './route.js';
import { tetherState } from './tether.js';
import { roundRect } from './render-labels.js';
import { SITE_AIRLOCK } from './world.js';
import { drawUnchartedSector } from './chart-sector.js';

export function drawHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,18,34,0.92)';
  ctx.fillRect(0, 0, 1280, 46);
  ctx.fillStyle = COLORS.tetherOrange;
  ctx.fillRect(0, 46, 1280, 2);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TETHERLINE', 14, 30);

  const { dist, length, taut } = tetherState(state);
  const o2 = Math.max(0, Math.round(state.o2));
  const o2Color = o2 <= 18 ? COLORS.bad : o2 <= 38 ? COLORS.warn : COLORS.good;
  stat(ctx, 168, 'O2', `${o2}%`, o2Color, 21);
  // Oxygen bar under the number; the scrubber's saving rides
  // beside the figure as a small green −40%.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 168, 40, 104, 5, 2); ctx.fill();
  ctx.fillStyle = o2Color;
  roundRect(ctx, 168, 40, 104 * Math.max(0, state.o2 / state.o2Max), 5, 2); ctx.fill();
  if (state.flags.scrubber) {
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillStyle = COLORS.good;
    ctx.fillText('−40%', 224, 37);
  }

  const tetherM = `${Math.round(dist / PX_PER_METER)}/${Math.round(length / PX_PER_METER)}m`;
  stat(ctx, 300, 'TETHER', tetherM, taut ? COLORS.warn : COLORS.textMain, 19);
  stat(ctx, 428, 'SALVAGE', `${state.salvageTotal}/${TOTAL_SALVAGE}`, COLORS.textMain, 21);
  drawHullStat(ctx, state);
  stat(ctx, 636, 'MISSION', clockText(state.mission), state.mission < 60 ? COLORS.bad : COLORS.textMain, 21);
  stat(ctx, 752, 'ANCHOR', state.anchorId.toUpperCase(), COLORS.textMain, 17);
  // Controls reminder, one quiet line on the right.
  ctx.font = '11.5px Arial, sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.textAlign = 'right';
  ctx.fillText('WASD · SPACE scan · E · C chart · P · R', 1266, 30);
  ctx.restore();
  drawReturnPill(ctx, state);
}

// Hull sits beside oxygen: the two numbers that price a route home.
// A fresh scrape flashes the figure red for a second.
function drawHullStat(ctx, state) {
  const hull = Math.max(0, Math.round(state.hull));
  const freshHit = state.time - state.hullHitAt < 1.1;
  const color = freshHit || hull <= 25 ? COLORS.bad : hull <= 55 ? COLORS.warn : COLORS.good;
  stat(ctx, 516, 'HULL', `${hull}%`, color, 21);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 516, 40, 92, 5, 2); ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, 516, 40, 92 * Math.max(0, state.hull / HULL_MAX), 5, 2); ctx.fill();
}

function stat(ctx, x, label, value, color, size) {
  ctx.textAlign = 'left';
  ctx.font = 'bold 10px Arial, sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(label, x, 14);
  ctx.font = `bold ${size}px Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.fillText(value, x, 37);
}

function drawReturnPill(ctx, state) {
  if (state.refitOpen) return; // at the airlock the verdict is trivial
  const needed = returnCost(state);
  const safe = canReturn(state);
  const o2 = Math.max(0, Math.round(state.o2));
  const text = safe
    ? `O2 CUKUP PULANG ✓  ${o2} ≥ ${needed} ke AIRLOCK`
    : `O2 TIDAK CUKUP PULANG ✗  ${o2} < ${needed} ke AIRLOCK`;
  ctx.save();
  ctx.font = 'bold 14px Arial, sans-serif';
  const width = ctx.measureText(text).width + 26;
  const x = 640 - width / 2;
  const y = 536;
  ctx.fillStyle = 'rgba(5,20,38,0.88)';
  roundRect(ctx, x, y, width, 28, 9); ctx.fill();
  ctx.strokeStyle = safe ? COLORS.good : COLORS.bad;
  ctx.lineWidth = 1.8;
  roundRect(ctx, x, y, width, 28, 9); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, y + 19);
  ctx.restore();
}

export function drawDiscoveryLog(ctx, state) {
  const x = 14;
  const y = 524;
  const w = 352;
  const h = 168;
  ctx.save();
  ctx.fillStyle = COLORS.panelBg;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DISCOVERY LOG', x + 13, y + 20);
  const entries = state.log.slice(-3);
  if (entries.length === 0) {
    ctx.fillStyle = COLORS.textDim;
    ctx.font = '12.5px Arial, sans-serif';
    ctx.fillText('No discoveries yet — scan the ring, salvage a site.', x + 13, y + 46);
  }
  entries.forEach((entry, i) => {
    const ey = y + 34 + i * 44;
    ctx.fillStyle = COLORS.good;
    ctx.font = 'bold 12.5px Arial, sans-serif';
    ctx.fillText(`${entry.time}  ${entry.title} — ${entry.find}`, x + 13, ey + 13);
    ctx.fillStyle = COLORS.textMain;
    ctx.font = '12px Arial, sans-serif';
    wrapText(ctx, entry.effect, x + 13, ey + 27, w - 26, 13);
  });
  ctx.restore();
}

export function drawRingChart(ctx, state) {
  const x = 874;
  const y = 466;
  const w = 392;
  const h = 182;
  ctx.save();
  ctx.fillStyle = COLORS.panelBg;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RING CHART', x + 14, y + 23);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '10.5px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('C to close', x + w - 14, y + 23);
  // The arc: site x maps across, site y maps down the panel.
  const mapX = (wx) => x + 26 + (wx / 1280) * (w - 52);
  const mapY = (wy) => y + 50 + (wy / 480) * (h - 94);
  drawUnchartedSector(ctx, state, x, y, w, h, mapX);
  // Segments touching an unrevealed site stay grey and dashed: the
  // far sector is visibly unmapped until a scan charts it.
  const sites = state.world.sites;
  for (let i = 0; i < sites.length - 1; i += 1) {
    const a = sites[i];
    const b = sites[i + 1];
    const charted = a.revealed && b.revealed;
    ctx.strokeStyle = charted ? 'rgba(160,200,235,0.75)' : 'rgba(130,145,160,0.85)';
    ctx.lineWidth = charted ? 2.4 : 3.4;
    ctx.setLineDash(charted ? [] : [5, 4]);
    ctx.beginPath();
    ctx.moveTo(mapX(a.x), mapY(a.y));
    ctx.lineTo(mapX(b.x), mapY(b.y));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const site of state.world.sites) {
    const px = mapX(site.x);
    const py = mapY(site.y);
    ctx.fillStyle = !site.revealed ? '#5a7186' : site.salvaged ? COLORS.good : COLORS.warn;
    ctx.beginPath();
    ctx.arc(px, py, site.id === SITE_AIRLOCK ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();
    if (site.id === state.anchorId) {
      ctx.strokeStyle = COLORS.tetherOrange;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, 9.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = COLORS.textDim;
    ctx.font = 'bold 8.5px Arial, sans-serif';
    ctx.textAlign = 'center';
    // The cargo dot labels below itself, clear of the shuttle label.
    ctx.fillText(site.revealed ? shortName(site) : '?', px, site.id === 'cargo' ? py + 16 : py - 9);
  }
  // Astronaut marker.
  const ax = mapX(state.astronaut.x);
  const ay = mapY(state.astronaut.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ax, ay, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.tetherOrange; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

function shortName(site) {
  const names = {
    airlock: 'AIRLOCK', cryo: 'CRYO', hydro: 'HYDRO',
    observatory: 'OBSERV', reactor: 'REACTOR', farspar: 'FAR SPAR',
    shuttle: 'SHUTTLE', cargo: 'CARGO ×3',
  };
  return names[site.id] || site.name;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, ly);
}
