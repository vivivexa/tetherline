// The objective panel: the salvage still needed, the open routes
// that can supply it in any order, and one flyable route line —
// distance, bearing, oxygen out, oxygen home — for the priced site.
import { COLORS, TOTAL_SALVAGE } from './config.js';
import { SITE_AIRLOCK, SITE_CRYO, SITE_OBSERVATORY, siteById } from './world.js';
import { routeCost, routeDetailText } from './route.js';
import { roundRect } from './render-labels.js';

export function openRoutes(state) {
  return state.world.sites
    .filter((site) => site.salvage > 0 && !site.salvaged)
    .sort((a, b) => b.salvage - a.salvage);
}

export function currentObjective(state) {
  if (state.salvageTotal >= TOTAL_SALVAGE) {
    return 'All salvage secured — return to the AIRLOCK.';
  }
  const need = TOTAL_SALVAGE - state.salvageTotal;
  const cryo = siteById(state.world, SITE_CRYO);
  const observatory = siteById(state.world, SITE_OBSERVATORY);
  if (!cryo.salvaged && state.salvageTotal === 0) {
    return 'Free route: CRYO ×1 coolant, or scan out to FAR SPAR ×2.';
  }
  if (!observatory.salvaged) {
    return `Need ${need} more — OBSERVATORY ×1 logs the far bearings.`;
  }
  const short = {
    cargo: 'CARGO', farspar: 'FAR SPAR', shuttle: 'SHUTTLE',
    reactor: 'REACTOR', cryo: 'CRYO', hydro: 'HYDRO', observatory: 'OBSERVATORY',
  };
  const options = openRoutes(state)
    .map((site) => `${short[site.id] || site.name} ×${site.salvage}`)
    .join(' · ');
  return `Need ${need} more: ${options} — pick a route.`;
}

// The site the route line prices: the clicked one while it is still
// open, otherwise the best value-per-oxygen route on the ring.
export function detailSite(state) {
  const selected = siteById(state.world, state.selectedId);
  if (selected && selected.revealed && !selected.salvaged
    && selected.id !== SITE_AIRLOCK) return selected;
  let best = null;
  let bestScore = Infinity;
  for (const site of openRoutes(state)) {
    if (!site.revealed) continue;
    if (site.id === 'reactor' && !state.flags.coolant) continue;
    const cost = routeCost(state, site);
    const score = (cost.go + cost.back) / site.salvage;
    if (score < bestScore) {
      bestScore = score;
      best = site;
    }
  }
  return best;
}

export function drawObjective(ctx, state) {
  const text = currentObjective(state);
  const site = detailSite(state);
  ctx.save();
  // Bottom-center over Earth, level with the log: two lines only —
  // the flyable route quote on top, the open routes beneath it.
  const width = 460;
  const x = 640 - width / 2;
  const y = 636;
  ctx.fillStyle = COLORS.panelBg;
  roundRect(ctx, x, y, width, 56, 9); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, width, 56, 9); ctx.stroke();
  ctx.textAlign = 'center';
  if (site) {
    const detail = routeDetailText(state, site);
    ctx.fillStyle = COLORS.textMain;
    fitFont(ctx, detail, width - 24, 14, true);
    ctx.fillText(detail, 640, y + 24);
    ctx.fillStyle = COLORS.textDim;
    fitFont(ctx, text, width - 24, 12.5, false);
    ctx.fillText(text, 640, y + 44);
  } else {
    ctx.fillStyle = COLORS.textMain;
    fitFont(ctx, text, width - 24, 13.5, true);
    ctx.fillText(text, 640, y + 34);
  }
  ctx.restore();
}

// Shrink the font until the line fits the panel, so a long route
// quote with a hazard warning never spills over the panel edge.
function fitFont(ctx, text, maxWidth, startSize, bold) {
  let size = startSize;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
  while (ctx.measureText(text).width > maxWidth && size > 9.5) {
    size -= 0.5;
    ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
  }
}
