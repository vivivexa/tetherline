// The airlock refit: banked salvage buys reach. A longer tether, a
// bigger tank, or — once the reactor power cell is in hand — thrusters
// that make the far end of the ring a short drift.
import { O2_TANK_BONUS, REFIT_COST } from './config.js';
import { showMessage } from './state.js';
import { playRefit } from './audio.js';

export function refitOffers(state) {
  return [
    {
      key: 'thruster', name: 'THRUSTER REFIT', cost: REFIT_COST,
      owned: state.upgrades.thruster,
      locked: !state.flags.powerCell,
      lockText: 'LOCKED · POWER CELL',
      desc: 'Stronger thrust, faster crossings.',
    },
    {
      key: 'tank', name: 'O2 TANK +40', cost: REFIT_COST,
      owned: state.upgrades.tank, locked: false, lockText: '',
      desc: 'A bigger oxygen reserve for long routes.',
    },
    {
      key: 'tether', name: 'TETHER SPOOL +168m', cost: REFIT_COST,
      owned: state.upgrades.tether, locked: false, lockText: '',
      desc: 'Longer reach before the line pulls you back.',
    },
  ];
}

export function refitUpgrade(state, index) {
  const offer = refitOffers(state)[index];
  if (!offer) return false;
  if (offer.owned) {
    showMessage(state, `${offer.name} already fitted.`);
    return false;
  }
  if (offer.locked) {
    showMessage(state, `${offer.name} locked — ${offer.lockText}.`);
    return false;
  }
  if (state.bank < offer.cost) {
    showMessage(state, `Refit needs ${offer.cost} banked salvage — you hold ${state.bank}.`);
    return false;
  }
  state.bank -= offer.cost;
  state.upgrades[offer.key] = true;
  state.stats.refits += 1;
  if (offer.key === 'tank') {
    state.o2Max += O2_TANK_BONUS;
    state.o2 = state.o2Max;
  }
  showMessage(state, `${offer.name} fitted. ${offer.desc}`);
  playRefit();
  return true;
}
