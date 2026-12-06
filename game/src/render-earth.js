// Earth below the ring: a big azure limb filling the lower frame,
// continents and a turning cloud layer, night falling on the right
// with city lights along the terminator, and an aurora curtain
// rippling over the limb — this ring hangs over one specific
// planet, not generic orbit.
import { COLORS } from './config.js';
import { earthTurn } from './ambient-life.js';
import { createRandom } from './random.js';

const CX = 640;
const CY = 1150;
const R = 780;

// City-light clusters fixed on the night side: coastal glows just
// past the terminator and a band along the lower limb, placed
// where the suit panels leave the planet visible.
const CITY_GLOWS = [
  { x: 1170, y: 618, w: 170, h: 16 },
  { x: 945, y: 450, w: 120, h: 14 },
  { x: 1000, y: 692, w: 260, h: 26 },
  { x: 1180, y: 700, w: 170, h: 20 },
  { x: 860, y: 696, w: 130, h: 18 },
];

const CITY_LIGHTS = (() => {
  const rng = createRandom(4242);
  const clusters = [
    { x: 1170, y: 618, w: 150, h: 16, n: 30 },
    { x: 945, y: 450, w: 110, h: 14, n: 18 },
    { x: 1000, y: 692, w: 230, h: 24, n: 42 },
    { x: 1180, y: 700, w: 150, h: 18, n: 28 },
    { x: 860, y: 696, w: 120, h: 18, n: 20 },
    { x: 1245, y: 688, w: 70, h: 16, n: 14 },
    { x: 760, y: 704, w: 90, h: 14, n: 10 },
  ];
  const dots = [];
  for (const cluster of clusters) {
    for (let i = 0; i < cluster.n; i += 1) {
      dots.push({
        x: cluster.x + rng.range(-cluster.w / 2, cluster.w / 2),
        y: cluster.y + rng.range(-cluster.h / 2, cluster.h / 2),
        r: rng.range(1.4, 3.4),
        a: rng.range(0.7, 1.0),
      });
    }
  }
  return dots;
})();

export function drawSpace(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, COLORS.spaceTop);
  grad.addColorStop(0.62, COLORS.spaceBottom);
  grad.addColorStop(1, '#0d2c4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  for (const star of state.world.stars) {
    const tw = 0.55 + 0.45 * Math.sin(state.time * 1.7 + star.tw);
    ctx.globalAlpha = tw * 0.85;
    ctx.fillStyle = '#dff2ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Sun glare off the top-right corner.
  const glare = ctx.createRadialGradient(1240, -30, 10, 1240, -30, 330);
  glare.addColorStop(0, 'rgba(255,244,200,0.55)');
  glare.addColorStop(0.35, 'rgba(255,230,160,0.16)');
  glare.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(880, 0, 400, 340);
}

export function drawEarth(ctx, state) {
  const turn = earthTurn(state);
  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.clip();
  const ocean = ctx.createLinearGradient(0, CY - R, 0, CY + R * 0.4);
  ocean.addColorStop(0, COLORS.earthShallow);
  ocean.addColorStop(0.25, COLORS.earthAzure);
  ocean.addColorStop(1, COLORS.earthDeep);
  ctx.fillStyle = ocean;
  ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
  // Atmosphere thinning over the limb: a pale wash that fades
  // down into the ocean, so the disc edge glows from inside.
  const atmo = ctx.createLinearGradient(0, CY - R, 0, CY - R + 130);
  atmo.addColorStop(0, 'rgba(195,235,255,0.20)');
  atmo.addColorStop(1, 'rgba(195,235,255,0)');
  ctx.fillStyle = atmo;
  ctx.fillRect(CX - R, CY - R, R * 2, 130);
  // Continents: soft green-tan landmasses drifting with the turn.
  for (const land of state.world.continents) {
    const lon = wrapLon(land.lon + turn * 0.35);
    const x = CX + lon * R * 0.92;
    const y = CY - R + land.lat * 430;
    ctx.fillStyle = 'rgba(84,166,96,0.85)';
    blob(ctx, x, y, land.w, land.h);
    ctx.fillStyle = 'rgba(196,178,110,0.55)';
    blob(ctx, x + land.w * 0.18, y + 4, land.w * 0.5, land.h * 0.6);
  }
  // Cloud layer: white streaks, the most visible sign of the turn.
  for (const cloud of state.world.clouds) {
    const lon = wrapLon(cloud.lon + turn * 0.5);
    const x = CX + lon * R * 0.95;
    const y = CY - R + cloud.lat * 440;
    ctx.globalAlpha = cloud.a;
    ctx.fillStyle = COLORS.cloud;
    blob(ctx, x, y, cloud.w, cloud.h);
    blob(ctx, x + cloud.w * 0.3, y - cloud.h * 0.4, cloud.w * 0.55, cloud.h * 0.7);
  }
  ctx.globalAlpha = 1;
  // Terminator: night falls on the right limb, deep enough for
  // the city lights to read against it.
  const night = ctx.createLinearGradient(CX + R * 0.16, 0, CX + R, 0);
  night.addColorStop(0, 'rgba(2,10,24,0)');
  night.addColorStop(0.55, 'rgba(2,10,24,0.62)');
  night.addColorStop(1, 'rgba(2,10,24,0.9)');
  ctx.fillStyle = night;
  ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
  // City lights burning through the night side: a warm coastal
  // glow under each cluster, then the individual lights with
  // halos, so the lit shore reads even at thumbnail size.
  for (const glow of CITY_GLOWS) {
    const grad = ctx.createRadialGradient(glow.x, glow.y, 2, glow.x, glow.y, glow.w / 2);
    grad.addColorStop(0, 'rgba(255,190,110,0.34)');
    grad.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(glow.x, glow.y, glow.w / 2, glow.h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const dot of CITY_LIGHTS) {
    ctx.globalAlpha = dot.a * 0.45;
    ctx.fillStyle = '#ffca7a';
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, dot.r * 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = dot.a;
    ctx.fillStyle = '#ffe3b0';
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawAurora(ctx, state);
  // Atmosphere rim along the limb.
  ctx.strokeStyle = 'rgba(150,215,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(CX, CY, R - 1, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,215,255,0.28)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(CX, CY, R + 4, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // The atmosphere's outer glow, two widening fainter bands.
  ctx.strokeStyle = 'rgba(130,205,255,0.10)';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(CX, CY, R + 16, Math.PI * 1.16, Math.PI * 1.84);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(130,205,255,0.05)';
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.arc(CX, CY, R + 34, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
}

// A soft vignette over the world (never over the suit interface):
// the corners fall away so the ring, the suit and the limb hold
// the eye as one atmospheric place.
export function drawVignette(ctx) {
  const grad = ctx.createRadialGradient(640, 350, 380, 640, 350, 900);
  grad.addColorStop(0, 'rgba(2,8,18,0)');
  grad.addColorStop(0.72, 'rgba(2,8,18,0.10)');
  grad.addColorStop(1, 'rgba(2,8,18,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
}

// Aurora curtain over the limb: a tall vivid curtain of vertical
// rays, bright green at the lower edge rising through teal to
// violet, brighter toward the night side, rippling slowly —
// visible even at thumbnail size, this planet's signature.
function drawAurora(ctx, state) {
  ctx.save();
  const step = 10;
  for (let x = 40; x < 1260; x += step) {
    const dx = x - CX;
    if (Math.abs(dx) >= R) continue;
    const limbY = CY - Math.sqrt(R * R - dx * dx);
    const wave = 0.65 + 0.35 * Math.sin(x * 0.021 + state.time * 0.6);
    const ray = 0.75 + 0.25 * Math.sin(x * 0.11 + state.time * 0.9);
    const nightBoost = 0.75 + 0.65 * Math.max(0, dx / R);
    const height = 172 + 68 * Math.sin(x * 0.013 + state.time * 0.35);
    const grad = ctx.createLinearGradient(0, limbY - height, 0, limbY + 10);
    grad.addColorStop(0, 'rgba(170,90,255,0)');
    grad.addColorStop(0.35, `rgba(150,100,255,${Math.min(1, 0.44 * wave * ray * nightBoost)})`);
    grad.addColorStop(0.65, `rgba(60,220,200,${Math.min(1, 0.60 * wave * ray * nightBoost)})`);
    grad.addColorStop(0.88, `rgba(70,240,160,${Math.min(1, 0.86 * wave * ray * nightBoost)})`);
    grad.addColorStop(1, `rgba(110,255,195,${Math.min(1, 1.0 * wave * nightBoost)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, limbY - height, step + 1, height + 10);
  }
  // Bright lower edge: the curtain's hem glowing along the limb.
  ctx.strokeStyle = 'rgba(120,255,200,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(CX, CY, R + 2, Math.PI * 1.14, Math.PI * 1.86);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,240,180,0.28)';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(CX, CY, R + 6, Math.PI * 1.16, Math.PI * 1.84);
  ctx.stroke();
  ctx.restore();
}

function blob(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - w * 0.28, y + h * 0.18, w * 0.3, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, y + h * 0.14, w * 0.28, h * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapLon(lon) {
  let value = lon;
  while (value > 1) value -= 2;
  while (value < -1) value += 2;
  return value;
}
