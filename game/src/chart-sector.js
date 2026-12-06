// The ring chart's far sector: grey wash and an UNCHARTED stamp
// while any far site hides, turning to a charted tick once the
// scan has made the whole far end answer.
import { COLORS } from './config.js';
import { roundRect } from './render-labels.js';
import { SITE_CARGO, SITE_FARSPAR, SITE_SHUTTLE, siteById } from './world.js';

// The far sector of the chart: grey wash and an UNCHARTED stamp
// while any far site hides, turning to a charted tick once the
// scan has made the whole far end answer.
export function drawUnchartedSector(ctx, state, x, y, w, h, mapX) {
  const far = [SITE_FARSPAR, SITE_SHUTTLE, SITE_CARGO]
    .map((id) => siteById(state.world, id))
    .filter(Boolean);
  const uncharted = far.some((site) => !site.revealed);
  const sx = mapX(1005);
  if (uncharted) {
    ctx.fillStyle = 'rgba(120,135,150,0.16)';
    roundRect(ctx, sx, y + 36, x + w - 12 - sx, h - 62, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(140,155,170,0.5)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    roundRect(ctx, sx, y + 36, x + w - 12 - sx, h - 62, 8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#9fb2c2';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UNCHARTED', (sx + x + w - 12) / 2, y + 54);
  } else {
    ctx.fillStyle = COLORS.good;
    ctx.font = 'bold 9px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHARTED ✓', (sx + x + w - 12) / 2, y + 54);
  }
}

