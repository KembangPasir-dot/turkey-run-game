// GOBBLE RUN — shots.js
// One job: screenshot mode. Reads ?shot=start|play|act2|caught|escaped (&seed=N)
// and sets up exactly that game state so a headless screenshot shows it.
// No ?shot param = normal playable game. Shot mode never changes gameplay:
// it only pre-sets state before the first frame, and freezes updates so
// the captured frame is deterministic.

import { GOAL_DISTANCE } from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createHazardState, spawnObstacle } from './hazards.js';
import { createWorld, initWorldProps } from './world.js';
import { mulberry32 } from './config.js';

export function parseShot() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot) return null;
  const seed = parseInt(q.get('seed') || '1', 10) || 1;
  return { shot, seed };
}

// Build a fresh game state for the requested shot. G is the shared state
// object created by main.js; this mutates it in place.
export function applyShot(G, shot, seed) {
  const rand = mulberry32(seed * 7919 + 13);
  G.state = shot === 'start' ? 'title' : shot === 'caught' ? 'caught' : shot === 'escaped' ? 'escaped' : 'playing';
  G.shotMode = true;

  if (shot === 'start') {
    // Title over a lively farmyard: turkey + farmer posed, props everywhere.
    G.world = createWorld(seed);
    initWorldProps(G.world);
    G.world.distance = 12;
    G.turkey = createTurkey();
    G.turkey.x = 1100; // clear of the title panels, big on the right
    G.turkey.y = 612 - 104;
    G.farmer = createFarmer();
    G.farmer.gap = 18;
    G.hazards = createHazardState();
    spawnObstacle(G.hazards, 'farmyard', 820, rand);
    spawnObstacle(G.hazards, 'farmyard', 1050, rand);
    G.hazards.pickups.push({ id: 9001, kind: 'corn', x: 620, y: 480, bob: 0 });
    G.hazards.pickups.push({ id: 9002, kind: 'golden', x: 700, y: 430, bob: 1 });
    G.hazards.pickups.push({ id: 9003, kind: 'chili', x: 950, y: 470, bob: 2 });
    G.hazards.covers.push({ id: 9004, kind: 'hay', x: 1120, w: 96, gone: false });
    G.score = 0;
    G.lives = 3;
    return;
  }

  if (shot === 'play') {
    // Mid-run, barn stage: turkey mid-jump over a fence, farmer behind,
    // knife falling ahead, corn + golden corn in the air, full HUD.
    G.world = createWorld(seed);
    initWorldProps(G.world);
    G.world.distance = 412;
    G.world.stage = { id: 'barn', name: 'BARN', from: 300, to: 650, skyTop: '#e8893a', skyBottom: '#f6c98a', ground: '#9c5f24', groundDark: '#7a4716' };
    G.world.stageAnnounce = 0;
    G.turkey = createTurkey();
    G.turkey.y = 612 - 104 - 150; // mid-jump
    G.turkey.onGround = false;
    G.turkey.vy = -220;
    G.farmer = createFarmer();
    G.farmer.gap = 14;
    G.hazards = createHazardState();
    spawnObstacle(G.hazards, 'barn', 620, rand, 'haybale'); // big golden bale under the jump
    spawnObstacle(G.hazards, 'barn', 980, rand, 'oven');
    G.hazards.knives.push({ id: 9101, x: 880, y: 120, vy: 600, w: 26, h: 96 });
    G.hazards.pickups.push({ id: 9102, kind: 'corn', x: 640, y: 420, bob: 0 });
    G.hazards.pickups.push({ id: 9103, kind: 'golden', x: 760, y: 380, bob: 1 });
    G.hazards.pickups.push({ id: 9104, kind: 'corn', x: 1120, y: 480, bob: 2 });
    G.hazards.covers.push({ id: 9105, kind: 'hay', x: 1180, w: 96, gone: false });
    G.score = 1250;
    G.lives = 3;
    G.best = 640;
    return;
  }

  if (shot === 'act2') {
    // Act 2 title-card moment mid-run: barn stage, Act 2 card banner showing
    // over live gameplay — turkey mid-jump over a crate, farmer behind,
    // knife falling ahead, corn in the air, full HUD.
    G.world = createWorld(seed);
    initWorldProps(G.world);
    G.world.distance = 312;
    G.world.stage = { id: 'barn', name: 'BARN', from: 300, to: 650, skyTop: '#e8893a', skyBottom: '#f6c98a', ground: '#9c5f24', groundDark: '#7a4716' };
    G.world.stageAnnounce = 3.0; // frozen in shot mode: card fully visible
    G.turkey = createTurkey();
    G.turkey.y = 612 - 104 - 150; // mid-jump
    G.turkey.onGround = false;
    G.turkey.vy = -220;
    G.farmer = createFarmer();
    G.farmer.gap = 12;
    G.hazards = createHazardState();
    spawnObstacle(G.hazards, 'barn', 620, rand, 'crate'); // crate under the jump
    spawnObstacle(G.hazards, 'barn', 980, rand, 'haybale');
    G.hazards.knives.push({ id: 9301, x: 880, y: 120, vy: 600, w: 26, h: 96 });
    G.hazards.pickups.push({ id: 9302, kind: 'corn', x: 640, y: 420, bob: 0 });
    G.hazards.pickups.push({ id: 9303, kind: 'golden', x: 760, y: 380, bob: 1 });
    G.hazards.pickups.push({ id: 9304, kind: 'corn', x: 1120, y: 480, bob: 2 });
    G.hazards.covers.push({ id: 9305, kind: 'hay', x: 1180, w: 96, gone: false });
    G.score = 1980;
    G.lives = 3;
    G.best = 640;
    return;
  }

  if (shot === 'caught') {
    // End screen: farmer right on top of the turkey, 1 heart left lost.
    G.world = createWorld(seed);
    initWorldProps(G.world);
    G.world.distance = 587;
    G.world.stage = { id: 'barn', name: 'BARN', from: 300, to: 650, skyTop: '#e8893a', skyBottom: '#f6c98a', ground: '#9c5f24', groundDark: '#7a4716' };
    G.turkey = createTurkey();
    G.farmer = createFarmer();
    G.farmer.gap = 0;
    G.hazards = createHazardState();
    spawnObstacle(G.hazards, 'barn', 900, rand);
    G.score = 2140;
    G.lives = 0;
    G.best = 640;
    return;
  }

  // escaped
  G.world = createWorld(seed);
  initWorldProps(G.world);
  G.world.distance = GOAL_DISTANCE;
  G.world.stage = { id: 'forest', name: 'FOREST GATE', from: 1000, to: 100000, skyTop: '#3f7d4e', skyBottom: '#a8d08d', ground: '#5d7a35', groundDark: '#435c24' };
  G.turkey = createTurkey();
  G.turkey.gobbleTimer = 1;
  G.farmer = createFarmer();
  G.farmer.gap = 38;
  G.farmer.searching = true;
  G.farmer.searchTimer = 2;
  G.hazards = createHazardState();
  G.hazards.pickups.push({ id: 9201, kind: 'golden', x: 700, y: 420, bob: 0 });
  G.hazards.pickups.push({ id: 9202, kind: 'corn', x: 820, y: 470, bob: 1 });
  G.score = 4860;
  G.lives = 2;
  G.best = GOAL_DISTANCE;
}
