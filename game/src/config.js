// FARMYARD DASH — configuration & constants (all tuning lives here).
// Golden-hour autumn runner: turkey flees the farmer across farm, barn,
// kitchen and forest gate. 1500 m to freedom.
const CFG = {
  W: 1280,
  H: 720,
  GROUND_Y: 600,
  TURKEY_X: 300,
  GOAL_M: 1500,
  PX_PER_M: 35,          // world px scrolled per metre
  BASE_SPEED: 330,       // px/s at 0 m
  MAX_SPEED: 780,        // px/s at full ramp
  RAMP_PER_M: 0.30,      // extra px/s per metre travelled
  GRAVITY: 2700,         // px/s^2
  JUMP_V: 1060,          // initial jump velocity
  SLIDE_TIME: 0.55,      // seconds a slide lasts
  HEARTS: 3,
  CORN_POINTS: 25,
  GOLD_CORN_POINTS: 100,
  SEED: 20261127,
  // Farmer chase: gap 0 = far behind, 1 = caught.
  FARMER_HIT_GAIN: 0.24,
  FARMER_MUD_GAIN: 0.07,
  FARMER_RECOVER: 0.022, // gap/s drift back on a clean stretch
  FARMER_CATCH: 1.0,
  INVULN_TIME: 1.6,
  MUD_SLOW: 0.55,        // speed multiplier while in mud
  MUD_SLOW_TIME: 0.9,
};

// Stages by distance (metres). Each has its own palette + backdrop.
const STAGES = [
  {
    from: 0, to: 500, name: 'FARMYARD',
    skyTop: '#f7b733', skyMid: '#fc8a3d', skyBot: '#e2603a',
    sun: '#fff3b0', hillFar: '#c98a3d', hillNear: '#a86f2e',
    ground: '#8a5a2b', groundTop: '#c98f3f', grass: '#7fae4e',
    accent: '#e8a13c', wall: null,
  },
  {
    from: 500, to: 1000, name: 'THE BARN',
    skyTop: '#5a2d18', skyMid: '#7a3f1e', skyBot: '#96522a',
    sun: '#ffd98a', hillFar: '#4a2413', hillNear: '#3c1d0f',
    ground: '#5d3a1e', groundTop: '#8a5a30', grass: '#c9a35a',
    accent: '#d97b2f', wall: '#6b3a1c',
  },
  {
    from: 1000, to: 1400, name: 'THE KITCHEN',
    skyTop: '#3d2b4f', skyMid: '#6b3a52', skyBot: '#8a4a3a',
    sun: '#ffe9a8', hillFar: '#33233f', hillNear: '#2a1c33',
    ground: '#4a3040', groundTop: '#7a5a6a', grass: '#b08a7a',
    accent: '#ff7a3c', wall: '#7a4a52',
  },
  {
    from: 1400, to: 1500, name: 'FOREST GATE',
    skyTop: '#2f6b3a', skyMid: '#5a9a4a', skyBot: '#e8a13c',
    sun: '#fff3b0', hillFar: '#2a5a30', hillNear: '#1e4a26',
    ground: '#4a3a22', groundTop: '#6a8a3a', grass: '#4a7a3a',
    accent: '#ffd23c', wall: null,
  },
];

function stageAt(m) {
  for (let i = 0; i < STAGES.length; i++) {
    if (m < STAGES[i].to || i === STAGES.length - 1) return STAGES[i];
  }
  return STAGES[0];
}

function speedAt(m) {
  return Math.min(CFG.MAX_SPEED, CFG.BASE_SPEED + m * CFG.RAMP_PER_M);
}

// Blend two hex colours by t (0..1).
function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
  const pc = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return '#' + pc.map((v) => v.toString(16).padStart(2, '0')).join('');
}
