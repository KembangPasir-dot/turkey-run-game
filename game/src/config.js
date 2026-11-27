// GOBBLE RUN — config.js
// One job: every tunable constant for the game lives here.
// No other module hard-codes speeds, distances, colours or sizes.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612; // top edge of the ground strip

export const GOAL_DISTANCE = 1000; // metres to the forest gate = ESCAPED

// The 3-act story, folded into the existing stage progression:
// Act 1 = farmyard (0-300m), Act 2 = barn (300-650m), Act 3 = kitchen (650-1000m).
// Each act carries its own difficulty knobs — Act 1 keeps the current
// tutorial-easy pace; later acts make the farmer faster, sharper and
// the hazards denser. The forest gate (1000m+) is the ending, not an act.
export const ACTS = [
  { id: 'farmyard', num: 1, name: 'Pagi di Peternakan',
    line: 'Pagi Thanksgiving — kalkun sadar hari ini gilirannya, petani mulai mengejar.',
    farmerLose: 1.15, searchSeconds: 2.6, gainOnHit: 9, spawnMul: 1.0, knifeMul: 1.0, speedBonus: 0 },
  { id: 'barn', num: 2, name: 'Kejar-kejaran di Gudang',
    line: 'Kejaran masuk ke gudang — pisau berjatuhan, peti menumpuk, petani makin garang.',
    farmerLose: 0.85, searchSeconds: 2.0, gainOnHit: 11, spawnMul: 0.85, knifeMul: 0.8, speedBonus: 25 },
  { id: 'kitchen', num: 3, name: 'Lolos dari Dapur ke Hutan',
    line: 'Dapur paling berbahaya — oven menyala, pisau di dekat — lalu pintu belakang ke hutan!',
    farmerLose: 0.55, searchSeconds: 1.5, gainOnHit: 13, spawnMul: 0.7, knifeMul: 0.65, speedBonus: 50 },
];

export function actFor(distance) {
  const stage = stageFor(distance);
  return ACTS.find((a) => a.id === stage.id) || null;
}

export const STAGES = [
  { id: 'farmyard', name: 'FARMYARD', from: 0,    to: 300,
    skyTop: '#ff9d00', skyBottom: '#ffd76a', ground: '#b5772e', groundDark: '#8f5a1d' },
  { id: 'barn',     name: 'BARN',     from: 300,  to: 650,
    skyTop: '#ff7b1c', skyBottom: '#ffc46a', ground: '#9c5f24', groundDark: '#7a4716' },
  { id: 'kitchen',  name: 'KITCHEN',  from: 650,  to: 1000,
    skyTop: '#e83c0c', skyBottom: '#f7a55c', ground: '#8a4b2a', groundDark: '#6b371d' },
  { id: 'forest',   name: 'FOREST GATE', from: 1000, to: 100000,
    skyTop: '#2e7d32', skyBottom: '#b8e39a', ground: '#5d7a35', groundDark: '#435c24' },
];

export const PHYSICS = {
  gravity: 2600,        // px / s^2
  jumpVelocity: -980,   // px / s
  baseSpeed: 340,       // px / s world scroll at start
  maxSpeed: 560,        // px / s at full boost
  speedGainPerMetre: 0.12, // px/s added per metre run
  chiliBoost: 190,      // extra px/s while chili lasts
  chiliSeconds: 3.0,
  slowSpeed: 0.62,      // left-arrow speed multiplier
  fastSpeed: 1.18,      // right-arrow speed multiplier
};

export const TURKEY = {
  x: 300,               // fixed screen x of the turkey
  w: 96,
  h: 104,
  slideH: 58,
  invulnSeconds: 1.6,
};

export const FARMER = {
  // gap is measured in metres behind the turkey. 0 = caught.
  startGap: 26,
  maxGap: 40,
  gainOnHit: 9,         // metres the farmer gains when the turkey is hit
  gainOnStumble: 4,     // metres gained when the turkey trips on a low obstacle
  losePerSecond: 1.15,  // metres the farmer loses while the turkey runs clean
  loseWhileHidden: 6.5, // metres per second lost while the turkey hides
  searchSeconds: 2.6,   // how long the farmer searches a hiding spot
};

export const LIVES = 3;

export const SPAWN = {
  obstacleEveryMin: 0.62, // seconds between obstacle spawns (shrinks with stage)
  obstacleEveryMax: 1.25,
  knifeEveryMin: 2.4,
  knifeEveryMax: 4.2,
  cornEveryMin: 0.9,
  cornEveryMax: 1.9,
  goldenChance: 0.12,   // chance a corn spawn is golden
  chiliChance: 0.10,    // chance a corn spawn is a chili instead
  coverEveryMin: 5.0,   // seconds between haystack/barrel hiding spots
  coverEveryMax: 9.0,
};

export const SCORE = {
  perMetre: 2,
  corn: 50,
  goldenCorn: 300,
  chili: 25,
  stageBonus: 500,
};

export const PALETTE = {
  cream: '#fff3d6',
  ink: '#3a1f0d',
  orange: '#e8701a',
  deepOrange: '#c24e0e',
  gold: '#f5b81d',
  red: '#b3231b',
  deepRed: '#7d140e',
  brown: '#6b3a17',
  leaf: '#4c7a34',
  farmerShirt: '#3f6fb5',
  overalls: '#2e4a7a',
  hatStraw: '#e8c25a',
};

export function stageFor(distance) {
  for (const s of STAGES) if (distance >= s.from && distance < s.to) return s;
  return STAGES[STAGES.length - 1];
}

// Deterministic RNG for screenshot mode (seeded), so shots are stable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
