// GOBBLE RUN — world.js
// One job: stage progression, distance, speed and the scrolling scenery
// (parallax props per stage). The world is a treadmill: the turkey stays
// near x=300 while the ground scrolls left under it.

import { VIEW_W, GROUND_Y, GOAL_DISTANCE, PHYSICS, stageFor, actFor, mulberry32 } from './config.js';

export function createWorld(seed) {
  return {
    distance: 0,          // metres run
    scrollX: 0,           // px scrolled (drives parallax)
    speed: PHYSICS.baseSpeed,
    stage: stageFor(0),
    stageAnnounce: 0,     // seconds left to show the stage banner
    chiliTimer: 0,
    rand: mulberry32(seed || 12345),
    // scenery strips: {kind, x, scale} recycled across the screen
    backProps: [],
    midProps: [],
    leaves: [],           // golden falling leaves (ambient particles)
    leafT: 0,
  };
}

const BACK_KINDS = {
  farmyard: ['tree', 'windmill', 'barnfar', 'sunflower'],
  barn: ['barnfar', 'silo', 'tree', 'windmill'],
  kitchen: ['window', 'shelf', 'clock', 'window'],
  forest: ['tree', 'tree', 'bush', 'tree'],
};
const MID_KINDS = {
  farmyard: ['pumpkin', 'cornstalk', 'fencepost', 'pumpkin', 'sunflower'],
  barn: ['pumpkin', 'haystack', 'fencepost', 'barrel'],
  kitchen: ['potplant', 'stool', 'crate', 'barrel'],
  forest: ['bush', 'mushroom', 'tree', 'pumpkin'],
};

function seedProps(w) {
  w.backProps = [];
  w.midProps = [];
  const r = w.rand;
  for (let x = 0; x < VIEW_W + 300; x += 170 + r() * 130) {
    w.backProps.push({ kind: pickKind(BACK_KINDS, w.stage.id, r), x, scale: 0.8 + r() * 0.5 });
  }
  for (let x = 40; x < VIEW_W + 300; x += 120 + r() * 110) {
    w.midProps.push({ kind: pickKind(MID_KINDS, w.stage.id, r), x, scale: 0.8 + r() * 0.5 });
  }
}

function pickKind(table, stageId, r) {
  const kinds = table[stageId] || table.farmyard;
  return kinds[Math.floor(r() * kinds.length)];
}

// dt seconds. Returns nothing; mutates w. speedFactor 0.62..1.18 from arrows.
export function updateWorld(w, dt, speedFactor) {
  const act = actFor(w.distance);
  const target = (Math.min(
    PHYSICS.maxSpeed,
    PHYSICS.baseSpeed + w.distance * PHYSICS.speedGainPerMetre
  ) + (act ? act.speedBonus : 0)) * speedFactor + (w.chiliTimer > 0 ? PHYSICS.chiliBoost : 0);
  w.speed += (target - w.speed) * Math.min(1, dt * 3);
  const dx = w.speed * dt;
  w.scrollX += dx;
  w.distance += (dx / 34); // ~34 px = 1 metre
  if (w.chiliTimer > 0) w.chiliTimer -= dt;

  const next = stageFor(w.distance);
  if (next.id !== w.stage.id) {
    w.stage = next;
    w.stageAnnounce = 3.0; // act title card: ~3 s, gameplay keeps running behind it
    seedProps(w);
  }
  if (w.stageAnnounce > 0) w.stageAnnounce -= dt;

  // recycle scenery props
  const r = w.rand;
  for (const p of w.backProps) { p.x -= dx * 0.25; }
  for (const p of w.midProps) { p.x -= dx * 0.55; }
  while (w.backProps.length && w.backProps[0].x < -260) {
    w.backProps.shift();
    w.backProps.push({ kind: pickKind(BACK_KINDS, w.stage.id, r), x: VIEW_W + 60 + r() * 120, scale: 0.8 + r() * 0.5 });
  }
  while (w.midProps.length && w.midProps[0].x < -160) {
    w.midProps.shift();
    w.midProps.push({ kind: pickKind(MID_KINDS, w.stage.id, r), x: VIEW_W + 40 + r() * 100, scale: 0.8 + r() * 0.5 });
  }

  // golden leaves drift down constantly — dense autumn feel
  w.leafT -= dt;
  if (w.leafT <= 0) {
    w.leafT = 0.12;
    w.leaves.push({
      x: w.rand() * VIEW_W, y: -12,
      vy: 40 + w.rand() * 60, vx: -20 - w.rand() * 40,
      rot: w.rand() * 6.28, vr: (w.rand() - 0.5) * 4,
      color: ['#f5b81d', '#e8701a', '#ffd94d', '#c24e0e'][Math.floor(w.rand() * 4)],
      size: 5 + w.rand() * 6,
    });
  }
  for (const l of w.leaves) {
    l.y += l.vy * dt; l.x += l.vx * dt; l.rot += l.vr * dt;
  }
  w.leaves = w.leaves.filter((l) => l.y < 740 && l.x > -20);
}

export function worldDifficulty(w) {
  return Math.min(1, w.distance / GOAL_DISTANCE);
}

export function worldEscaped(w) { return w.distance >= GOAL_DISTANCE; }

export function initWorldProps(w) { seedProps(w); }
