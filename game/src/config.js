// TETHERLINE tuning: every number the EVA runs on lives here, so the
// route prices, the oxygen drain and the tether reach can be balanced
// against each other in one place.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP = 1 / 60;

export const MISSION_SECONDS = 480; // eight minutes on the clock
export const O2_START = 100;
export const O2_TANK_BONUS = 40;
export const O2_DRAIN_IDLE = 0.9; // per second, suit systems only
export const O2_DRAIN_THRUST = 1.5; // extra per second at full thrust
export const SCRUBBER_FACTOR = 0.6; // hydroponics scrubber cuts the drain
export const SCAN_O2_COST = 1;

export const THRUST_ACCEL = 118;
export const THRUST_ACCEL_UPGRADED = 168;
export const DRIFT_DAMPING = 0.55; // light: a drift carries a long way
export const MAX_SPEED = 215;

export const TETHER_BASE = 262;
export const TETHER_SPOOL_BONUS = 168;
export const TETHER_SPRING = 4.2; // elastic pull past the tether length
export const ANCHOR_RANGE = 86; // how close a module must be to re-anchor

export const SCAN_RADIUS = 540;
export const SCAN_SPEED = 430; // pulse ring growth, px per second
export const SCAN_COOLDOWN = 2.2;

export const SALVAGE_RANGE = 62;
export const SALVAGE_SECONDS = 1.25;
export const AIRLOCK_ZONE = 74; // refill and refit happen inside this ring
export const REACTOR_HEAT_RANGE = 150;

export const PX_PER_METER = 6.5; // world pixels to the meters on the chips
export const ROUTE_O2_PER_PX = 0.05; // the outbound price of a route
export const RETURN_O2_PER_PX = 0.04; // drifting home is cheaper
export const RETURN_RESERVE = 6; // spare oxygen the return check keeps

export const REFIT_COST = 2; // salvage banked per refit
export const TOTAL_SALVAGE = 6; // win at 6 banked aboard, any route

// Hull: the price of crossing the debris belt or hugging the reactor.
// Damage is slow enough to escape, fast enough that the direct line
// through a hazard is a real decision, and the airlock welds it back.
export const HULL_MAX = 100;
export const BELT_DAMAGE = 10; // hull per second inside the debris belt
export const HEAT_DAMAGE = 8; // hull per second in the heat zone, bare suit
export const HEAT_DAMAGE_COOLANT = 1.4; // coolant shielding cuts it hard
export const HULL_REPAIR = 30; // hull per second parked at the airlock

export const COLORS = {
  spaceTop: '#04101f',
  spaceBottom: '#0a2038',
  earthAzure: '#2f7fd0',
  earthDeep: '#155a9e',
  earthShallow: '#7fc4ee',
  cloud: 'rgba(255,255,255,0.92)',
  suitIvory: '#f4efe2',
  suitShade: '#cfc6ad',
  visorGold: '#f2b63c',
  tetherOrange: '#ff7a1a',
  brass: '#c9973f',
  steel: '#8fa3b5',
  steelDark: '#54687c',
  hydroGreen: '#4ade80',
  reactorOrange: '#ff8c2e',
  cryoCyan: '#9fe8ff',
  panelBg: 'rgba(5,18,34,0.74)',
  panelEdge: 'rgba(150,210,245,0.30)',
  textMain: '#eef7ff',
  textDim: '#a9c6dc',
  good: '#5ee08a',
  warn: '#ffb347',
  bad: '#ff6b5e',
};
