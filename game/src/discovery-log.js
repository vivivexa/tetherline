// The discovery log: every find is written down with what it changes
// and the bearing to the next place it opens, so the log itself is a
// route the player can fly by.
import {
  SITE_AIRLOCK, SITE_CARGO, SITE_CRYO, SITE_FARSPAR, SITE_HYDRO,
  SITE_OBSERVATORY, SITE_REACTOR, SITE_SHUTTLE, siteById,
} from './world.js';
import { bearingBetween, bearingText, metersBetween } from './route.js';

// Where each find points next. The observatory sweep is what logs
// the far bearings, so its entry names the shuttle heading.
const NEXT_AFTER = {
  [SITE_CRYO]: SITE_REACTOR,
  [SITE_HYDRO]: SITE_OBSERVATORY,
  [SITE_OBSERVATORY]: SITE_SHUTTLE,
  [SITE_REACTOR]: SITE_CARGO,
  [SITE_FARSPAR]: SITE_CARGO,
  [SITE_SHUTTLE]: SITE_CARGO,
  [SITE_CARGO]: SITE_AIRLOCK,
};

export function addLog(state, site) {
  const entry = {
    time: missionStamp(state),
    title: site.name,
    find: site.find,
    effect: site.effect + nextHint(state, site),
  };
  state.log.push(entry);
  if (state.log.length > 6) state.log.shift();
  return entry;
}

function nextHint(state, site) {
  const targetId = NEXT_AFTER[site.id];
  if (!targetId) return '';
  const target = siteById(state.world, targetId);
  if (!target) return '';
  const bearing = bearingText(bearingBetween(site.x, site.y, target.x, target.y));
  const meters = metersBetween(site.x, site.y, target.x, target.y);
  return ` → ${target.name} ${bearing}° · ${meters}m`;
}

export function missionStamp(state) {
  const elapsed = Math.max(0, 480 - state.mission);
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  return `T+${mm}:${ss}`;
}

export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
