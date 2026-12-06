// Salvage and discovery: hold position beside a site to work it,
// then the find lands — burst, banner, log entry, and a changed map.
import { SALVAGE_RANGE, SALVAGE_SECONDS } from './config.js';
import { showBanner, showMessage } from './state.js';
import { SITE_CRYO, SITE_HYDRO, SITE_OBSERVATORY, SITE_REACTOR, SITE_SHUTTLE, distance, nearestSite, siteById } from './world.js';
import { addLog } from './discovery-log.js';
import { revealSite } from './scan.js';
import { reAnchor } from './tether.js';
import { playDiscovery, playHeat } from './audio.js';

export function tryInteract(state) {
  const a = state.astronaut;
  const near = nearestSite(
    state.world, a.x, a.y,
    (s) => s.revealed && !s.salvaged && s.salvage > 0,
  );
  if (near && near.dist <= SALVAGE_RANGE) {
    if (near.site.id === SITE_REACTOR && !state.flags.coolant) {
      showMessage(state, 'Reactor heat pushes you back — bring coolant from CRYO BAY.');
      playHeat();
      return false;
    }
    state.channel.siteId = near.site.id;
    state.channel.progress = 0;
    return true;
  }
  return reAnchor(state);
}

export function updateChannel(state, dt) {
  const channel = state.channel;
  if (!channel.siteId) return;
  const site = siteById(state.world, channel.siteId);
  const a = state.astronaut;
  if (!site || distance(a.x, a.y, site.x, site.y) > SALVAGE_RANGE + 14) {
    channel.siteId = null;
    channel.progress = 0;
    showMessage(state, 'Salvage interrupted — hold position beside the site.');
    return;
  }
  channel.progress += dt / SALVAGE_SECONDS;
  if (channel.progress >= 1) {
    channel.siteId = null;
    channel.progress = 0;
    landDiscovery(state, site);
  }
}

export function landDiscovery(state, site) {
  site.salvaged = true;
  state.salvageTotal += site.salvage;
  state.bank += site.salvage;
  if (site.id === SITE_CRYO) state.flags.coolant = true;
  if (site.id === SITE_HYDRO) state.flags.scrubber = true;
  if (site.id === SITE_REACTOR) state.flags.powerCell = true;
  const entry = addLog(state, site);
  // The slim banner carries the effect line with its bearings;
  // the find headline lives in the log entry beside it.
  showBanner(state, `DISCOVERY — ${site.name}`, entry.effect);
  spawnDiscoveryBurst(state, site);
  playDiscovery();
  if (site.id === SITE_OBSERVATORY) {
    const shuttle = siteById(state.world, SITE_SHUTTLE);
    revealSite(state, shuttle, false);
  }
  if (state.salvageTotal >= 6) {
    showMessage(state, 'All salvage secured — return to the AIRLOCK to finish.', 5);
  }
}

// Heat push and hull tax live in hazards.js now, beside the belt
// that shares the far end of the ring.

function spawnDiscoveryBurst(state, site) {
  // A discovery should land like a small celebration: a dense shell
  // of sparks thrown wide, plus a slow halo that hangs over the site.
  for (let i = 0; i < 84; i += 1) {
    const angle = (i / 84) * Math.PI * 2 + Math.random() * 0.24;
    const speed = 85 + Math.random() * 215;
    state.particles.push({
      kind: 'burst',
      x: site.x, y: site.y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0, maxLife: 0.85 + Math.random() * 0.8,
      size: 3 + Math.random() * 5.2,
    });
  }
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2;
    state.particles.push({
      kind: 'burst',
      x: site.x + Math.cos(angle) * 26, y: site.y + Math.sin(angle) * 26,
      vx: Math.cos(angle) * 34, vy: Math.sin(angle) * 34,
      life: 0, maxLife: 1.5 + Math.random() * 0.5,
      size: 4.5 + Math.random() * 3,
    });
  }
}
