// Scan echo rendering: two big sonar arcs sweep out from the
// suit like a sounding pulse, and every module they touch answers
// with concentric rings of its own — arcs and rings only, no text
// tags, so the reply reads at a glance and never crowds the chips.
export function drawScanEcho(ctx, state) {
  const scan = state.scan;
  if (scan.active) drawPulseRings(ctx, state);
  drawSiteEchoes(ctx, state);
}

function drawPulseRings(ctx, state) {
  const scan = state.scan;
  ctx.save();
  ctx.lineCap = 'round';
  // Faint full wavefront under the arcs: the reach of the ping.
  ctx.strokeStyle = 'rgba(140,240,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(scan.x, scan.y, scan.r, 0, Math.PI * 2);
  ctx.stroke();
  // Two concentric sweeping arcs, bright heads fading to tails,
  // turning slowly as the pulse expands — sonar arcs, not circles.
  const sweep = state.time * 0.9;
  drawArc(ctx, scan.x, scan.y, scan.r, sweep, 2.15, 5.2, 'rgba(170,245,255,0.98)');
  drawArc(ctx, scan.x, scan.y, scan.r, sweep + 2.15, 1.15, 5.2, 'rgba(150,235,255,0.4)');
  drawArc(ctx, scan.x, scan.y, Math.max(10, scan.r - 42), sweep + 0.55, 1.85, 3.6, 'rgba(140,230,255,0.8)');
  drawArc(ctx, scan.x, scan.y, Math.max(10, scan.r - 42), sweep + 2.4, 0.95, 3.6, 'rgba(130,225,255,0.3)');
  // Soft glow band between the two arc radii.
  ctx.strokeStyle = 'rgba(110,210,255,0.08)';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.arc(scan.x, scan.y, Math.max(8, scan.r - 21), sweep, sweep + 2.15);
  ctx.stroke();
  ctx.restore();
}

// One sonar arc: short segments from tail to head, alpha rising
// toward the bright leading edge so the sweep direction reads.
function drawArc(ctx, x, y, r, start, span, width, color) {
  const steps = 14;
  for (let i = 0; i < steps; i += 1) {
    const t0 = start + (span * i) / steps;
    const t1 = start + (span * (i + 1)) / steps + 0.02;
    ctx.globalAlpha = 0.12 + 0.88 * ((i + 1) / steps);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, r, t0, t1);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawSiteEchoes(ctx, state) {
  ctx.save();
  for (const site of state.world.sites) {
    if (!site.revealed || site.echo <= 0 || site.echo >= 1) continue;
    const t = site.echo;
    const fade = 1 - t * 0.5;
    const rings = [
      { r: 30 + t * 68, a: 0.9 * fade, w: 3 },
      { r: 18 + t * 68, a: 0.55 * fade, w: 2 },
      { r: 7 + t * 68, a: 0.3 * fade, w: 1.5 },
    ];
    for (const ring of rings) {
      ctx.strokeStyle = `rgba(130,235,255,${ring.a})`;
      ctx.lineWidth = ring.w;
      ctx.lineCap = 'round';
      // Each answer ring is a wide arc with a gap, opening away
      // from the suit — the module sounding back, not a halo.
      const open = Math.atan2(site.y - state.astronaut.y, site.x - state.astronaut.x);
      ctx.beginPath();
      ctx.arc(site.x, site.y, ring.r, open + 0.5, open + Math.PI * 2 - 0.5);
      ctx.stroke();
    }
    // A bright core dot where the module answered from.
    ctx.fillStyle = `rgba(200,245,255,${0.75 * fade})`;
    ctx.beginPath();
    ctx.arc(site.x, site.y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
