// GOBBLE RUN — main.js
// One job: the game loop and the state machine
// (title -> playing -> caught | escaped), wiring every other module together.

import { VIEW_W, VIEW_H, GROUND_Y, GOAL_DISTANCE, SCORE, FARMER, LIVES, PHYSICS, actFor } from './config.js';
import { sfx, ensureAudio, setMuted, isMuted } from './audio.js';
import * as input from './input.js';
import { createTurkey, updateTurkey, drawTurkey, turkeyHitbox } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, farmerCaught, farmerScreenX } from './farmer.js';
import { createHazardState, updateHazards, checkCollisions, coverNear, drawHazards } from './hazards.js';
import { createWorld, updateWorld, worldDifficulty, worldEscaped, initWorldProps } from './world.js';
import { drawBackground } from './render.js';
import { drawHUD, drawTitle, drawPause, drawCaught, drawEscaped } from './hud.js';
import { parseShot, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const BEST_KEY = 'gobble-run-best-distance';

function loadBest() {
  try { return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* private mode */ }
}

// Shared game state — every module reads/writes through this object.
const G = {
  state: 'title',        // 'title' | 'playing' | 'caught' | 'escaped'
  paused: false,
  shotMode: false,
  score: 0,
  lives: LIVES,
  best: loadBest(),
  time: 0,
  turkey: createTurkey(),
  farmer: createFarmer(),
  hazards: createHazardState(),
  world: createWorld(20261127),
  stageSeen: 'farmyard',
  gobbleT: 0,
};

initWorldProps(G.world);

function resetRun() {
  G.score = 0;
  G.lives = LIVES;
  G.turkey = createTurkey();
  G.farmer = createFarmer();
  G.hazards = createHazardState();
  G.world = createWorld((Math.random() * 1e9) | 0);
  initWorldProps(G.world);
  G.world.stageAnnounce = 3.0; // Act 1 title card at the start of every run
  G.stageSeen = 'farmyard';
  G.state = 'playing';
  G.paused = false;
}

function startGame() {
  ensureAudio();
  sfx.gobble();
  resetRun();
}

function endRun(escaped) {
  const d = Math.floor(G.world.distance);
  if (d > G.best) { G.best = d; saveBest(d); }
  G.state = escaped ? 'escaped' : 'caught';
  if (escaped) sfx.win(); else sfx.lose();
}

function update(dt) {
  G.time += dt;
  const w = G.world;

  if (G.state === 'playing' && !G.paused) {
    const speedFactor = input.holdingLeft() ? PHYSICS.slowSpeed : input.holdingRight() ? PHYSICS.fastSpeed : 1;
    updateWorld(w, dt, speedFactor);

    // stage change fanfare + bonus
    if (w.stage.id !== G.stageSeen) {
      G.stageSeen = w.stage.id;
      G.score += SCORE.stageBonus;
      sfx.stage();
    }

    const cover = coverNear(G.hazards, G.turkey.x);
    const wantsHide = input.holdingDown() && !!cover;
    const jumped = input.pressedJump();
    if (jumped) ensureAudio();
    updateTurkey(G.turkey, dt, w.speed, jumped, input.holdingDown(), wantsHide, cover);
    if (jumped && G.turkey.onGround === false) sfx.jump();

    const act = actFor(w.distance);
    const stepped = updateFarmer(G.farmer, dt, G.turkey.hiding, true, act);
    if (stepped) sfx.step();

    updateHazards(G.hazards, dt, w.speed, w.stage.id, worldDifficulty(w), w.rand, VIEW_W, act);

    // score ticks up with distance
    G.score += SCORE.perMetre * (w.speed * dt / 34);

    // collisions
    const res = checkCollisions(G.hazards, turkeyHitbox(G.turkey), G.turkey.sliding);
    if (res.hit || res.knifeHit) {
      if (G.turkey.invuln <= 0) {
        G.lives -= 1;
        G.turkey.invuln = 1.6;
        G.farmer.gap = Math.max(0, G.farmer.gap - (act ? act.gainOnHit : FARMER.gainOnHit));
        sfx.hit();
        if (G.lives <= 0) { endRun(false); return; }
      }
    }
    if (res.stumble && G.turkey.invuln <= 0) {
      G.farmer.gap = Math.max(0, G.farmer.gap - FARMER.gainOnStumble);
      sfx.stumble();
    }
    for (const kind of res.pickups) {
      if (kind === 'corn') { G.score += SCORE.corn; sfx.pickup(); }
      if (kind === 'golden') { G.score += SCORE.goldenCorn; sfx.golden(); }
      if (kind === 'chili') {
        G.score += SCORE.chili;
        w.chiliTimer = 3.0;
        sfx.chili();
      }
    }

    // gobble every few seconds while running
    G.gobbleT -= dt;
    if (G.gobbleT <= 0) {
      G.gobbleT = 4 + Math.random() * 4;
      G.turkey.gobbleTimer = 0.5;
      sfx.gobble();
    }

    if (farmerCaught(G.farmer)) { endRun(false); return; }
    if (worldEscaped(w)) { endRun(true); return; }
  }

  // global keys
  if (input.pressedKey('KeyP') && G.state === 'playing') {
    G.paused = !G.paused;
    sfx.click();
  }
  if (input.pressedKey('KeyM')) setMuted(!isMuted());
  if (input.pressedKey('KeyR') && (G.state === 'caught' || G.state === 'escaped')) startGame();

  if (G.state === 'title' && (input.pressedJump() || input.anyKeyPressed())) startGame();
  if ((G.state === 'caught' || G.state === 'escaped') && input.consumeClick()) startGame();
}

function draw() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawBackground(ctx, G.world, G.time);
  drawHazards(ctx, G.hazards, G.time);
  // farmer behind the turkey (drawn first so the turkey overlaps him)
  if (G.state !== 'title' || G.shotMode) drawFarmer(ctx, G.farmer, G.time);
  drawTurkey(ctx, G.turkey, G.time);

  if (G.state === 'title') drawTitle(ctx, G, G.time);
  else if (G.state === 'playing') {
    drawHUD(ctx, G);
    if (G.paused) drawPause(ctx);
  } else if (G.state === 'caught') {
    drawHUD(ctx, G);
    drawCaught(ctx, G);
  } else if (G.state === 'escaped') {
    drawHUD(ctx, G);
    drawEscaped(ctx, G);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.shotMode) update(dt);
  else G.time += dt; // shot mode: animate shimmer, freeze gameplay
  draw();
  input.endFrameInput();
  requestAnimationFrame(frame);
}

// ---- boot ----
input.initInput(canvas);
// Debug handle for automated play-tests (read-only state inspection).
window.__gobbleRun = G;
const shot = parseShot();
if (shot) applyShot(G, shot.shot, shot.seed);
requestAnimationFrame(frame);
