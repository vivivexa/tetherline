// The scan pulse: a double ring from the suit that makes modules
// answer — hidden ones pop onto the chart, known ones echo back,
// and the banner counts every reply so the ring is heard answering.
import { SCAN_COOLDOWN, SCAN_O2_COST, SCAN_RADIUS, SCAN_SPEED } from './config.js';
import { showBanner, showMessage } from './state.js';
import {
  SITE_AIRLOCK, SITE_CARGO, SITE_OBSERVATORY, SITE_SHUTTLE, distance, siteById,
} from './world.js';
import { playScan, playReveal } from './audio.js';

export function pingScan(state) {
  const scan = state.scan;
  if (scan.active || scan.cooldown > 0) return false;
  scan.active = true;
  scan.r = 8;
  scan.x = state.astronaut.x;
  scan.y = state.astronaut.y;
  scan.cooldown = SCAN_COOLDOWN;
  scan.answers = 0;
  scan.answeredIds = [];
  state.o2 -= SCAN_O2_COST;
  state.stats.scans += 1;
  playScan();
  return true;
}

export function revealSite(state, site, viaScan) {
  if (site.revealed) return;
  site.revealed = true;
  site.pop = 0.0001;
  site.echo = 0.0001;
  if (site.id === SITE_SHUTTLE) {
    showBanner(state, 'SIGNAL → DOCKED SHUTTLE REVEALED', 'The far end of the ring answers. Richest salvage aboard.');
  } else if (viaScan) {
    showMessage(state, `Scan echo: ${site.name} revealed.`);
  }
  playReveal();
}

export function updateScan(state, dt) {
  const scan = state.scan;
  if (scan.cooldown > 0) scan.cooldown -= dt;
  for (const site of state.world.sites) {
    if (site.pop > 0 && site.pop < 1) site.pop = Math.min(1, site.pop + dt * 2.4);
    if (site.echo > 0 && site.echo < 1) site.echo = Math.min(1, site.echo + dt * 1.1);
  }
  if (!scan.active) return;
  const previous = scan.r;
  scan.r += SCAN_SPEED * dt;
  const observatory = siteById(state.world, SITE_OBSERVATORY);
  for (const site of state.world.sites) {
    if (site.id === SITE_AIRLOCK || site.id === SITE_SHUTTLE) continue;
    if (scan.answeredIds.includes(site.id)) continue;
    // The drifting cargo only answers once the telescope sweep has
    // logged its bearing — before that the pulse slides past it.
    if (site.id === SITE_CARGO && !(observatory && observatory.salvaged)) continue;
    const d = distance(scan.x, scan.y, site.x, site.y);
    if (d <= previous || d > scan.r) continue;
    scan.answeredIds.push(site.id);
    scan.answers += 1;
    if (!site.revealed) revealSite(state, site, true);
    else site.echo = 0.0001; // a known module answering again
  }
  if (scan.r >= SCAN_RADIUS) {
    scan.active = false;
    announceAnswers(state);
  }
}

function announceAnswers(state) {
  const n = state.scan.answers;
  if (n <= 0) return;
  const short = { farspar: 'FAR SPAR', shuttle: 'SHUTTLE', cargo: 'CARGO' };
  const far = state.scan.answeredIds
    .map((id) => siteById(state.world, id))
    .filter((site) => site && site.salvage >= 2)
    .map((site) => `${short[site.id] || site.name} ×${site.salvage}`);
  const sub = far.length > 0
    ? `Far end: ${far.join(' · ')}`
    : 'Echo rings mark every module that replied.';
  showBanner(state, `SCAN ECHO — ${n} SITE${n > 1 ? 'S' : ''} ANSWER`, sub, 2.8);
}
