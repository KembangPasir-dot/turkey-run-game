// GOBBLE RUN — hazards.js
// One job: everything the turkey must dodge or grab — ground obstacles
// (fences, hay bales, crates, pitchforks, ovens, pots, rolling pins),
// falling carving knives, corn pickups, golden corn and chili peppers,
// plus haystacks / barrels to hide behind. Spawn, update, collide, draw.

import { GROUND_Y, SPAWN, SCORE, PALETTE } from './config.js';

let nextId = 1;

export function createHazardState() {
  return {
    obstacles: [],   // {id, kind, x, y, w, h, passed}
    knives: [],      // {id, x, y, vy, w, h}
    pickups: [],     // {id, kind: 'corn'|'golden'|'chili', x, y, bob}
    covers: [],      // {id, kind: 'hay'|'barrel', x, w, gone}
    spawnT: 0.8, knifeT: 2.5, cornT: 1.2, coverT: 4.0,
  };
}

const OBSTACLE_KINDS = {
  farmyard: ['fence', 'haybale', 'crate', 'pitchfork'],
  barn: ['haybale', 'crate', 'pitchfork', 'fence'],
  kitchen: ['oven', 'pot', 'rollingpin', 'crate'],
  forest: ['fence', 'haybale', 'crate'],
};

function obstacleSize(kind) {
  switch (kind) {
    case 'fence': return { w: 56, h: 66 };
    case 'haybale': return { w: 78, h: 62 };
    case 'crate': return { w: 64, h: 64 };
    case 'pitchfork': return { w: 30, h: 96 };
    case 'oven': return { w: 96, h: 108 };
    case 'pot': return { w: 70, h: 52 };
    case 'rollingpin': return { w: 84, h: 26 };
    default: return { w: 60, h: 60 };
  }
}

export function spawnObstacle(H, stageId, x, rand, forcedKind) {
  const kinds = OBSTACLE_KINDS[stageId] || OBSTACLE_KINDS.farmyard;
  const kind = forcedKind || kinds[Math.floor(rand() * kinds.length)];
  const s = obstacleSize(kind);
  H.obstacles.push({ id: nextId++, kind, x, y: GROUND_Y - s.h, w: s.w, h: s.h, passed: false });
}

function spawnKnife(H, rand, viewW) {
  const x = 500 + rand() * (viewW - 200);
  H.knives.push({ id: nextId++, x, y: -90, vy: 520 + rand() * 220, w: 26, h: 96 });
}

function spawnPickup(H, rand, viewW) {
  const r = rand();
  const kind = r < SPAWN.chiliChance ? 'chili' : (r < SPAWN.chiliChance + SPAWN.goldenChance ? 'golden' : 'corn');
  const y = kind === 'corn' ? GROUND_Y - 70 - rand() * 90 : GROUND_Y - 90 - rand() * 70;
  H.pickups.push({ id: nextId++, kind, x: viewW + 40, y, bob: rand() * 6 });
}

function spawnCover(H, rand, viewW) {
  const kind = rand() < 0.6 ? 'hay' : 'barrel';
  H.covers.push({ id: nextId++, kind, x: viewW + 40, w: kind === 'hay' ? 96 : 70, gone: false });
}

// Move everything left by the world speed; spawn on timers.
// difficulty 0..1 grows with distance (stages get denser).
// act (optional): later acts shrink the spawn gaps further.
export function updateHazards(H, dt, speed, stageId, difficulty, rand, viewW, act) {
  const spawnMul = act ? act.spawnMul : 1;
  const knifeMul = act ? act.knifeMul : 1;
  H.spawnT -= dt;
  if (H.spawnT <= 0) {
    spawnObstacle(H, stageId, viewW + 60, rand);
    const span = SPAWN.obstacleEveryMax - (SPAWN.obstacleEveryMax - SPAWN.obstacleEveryMin) * difficulty;
    H.spawnT = span * spawnMul * (0.75 + rand() * 0.5);
  }
  H.knifeT -= dt;
  if (H.knifeT <= 0) {
    spawnKnife(H, rand, viewW);
    const span = SPAWN.knifeEveryMax - (SPAWN.knifeEveryMax - SPAWN.knifeEveryMin) * difficulty;
    H.knifeT = span * knifeMul * (0.8 + rand() * 0.4);
  }
  H.cornT -= dt;
  if (H.cornT <= 0) {
    spawnPickup(H, rand, viewW);
    const span = SPAWN.cornEveryMax - (SPAWN.cornEveryMax - SPAWN.cornEveryMin) * difficulty;
    H.cornT = span * (0.8 + rand() * 0.4);
  }
  H.coverT -= dt;
  if (H.coverT <= 0) {
    spawnCover(H, rand, viewW);
    H.coverT = SPAWN.coverEveryMin + rand() * (SPAWN.coverEveryMax - SPAWN.coverEveryMin);
  }

  const dx = speed * dt;
  for (const o of H.obstacles) o.x -= dx;
  for (const p of H.pickups) { p.x -= dx; p.bob += dt * 4; }
  for (const c of H.covers) c.x -= dx;
  for (const k of H.knives) { k.x -= dx * 0.25; k.y += k.vy * dt; }

  H.obstacles = H.obstacles.filter((o) => o.x + o.w > -80);
  H.pickups = H.pickups.filter((p) => p.x > -60);
  H.covers = H.covers.filter((c) => c.x + c.w > -80 && !c.gone);
  H.knives = H.knives.filter((k) => k.y < GROUND_Y + 40);
}

// The cover the turkey is standing next to (for hiding), or null.
export function coverNear(H, turkeyX) {
  for (const c of H.covers) {
    if (Math.abs((c.x + c.w / 2) - (turkeyX + 48)) < 95) return c;
  }
  return null;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Returns { hit: obstacle|null, stumble: bool, pickups: [kinds], knifeHit: bool }
export function checkCollisions(H, hitbox, sliding) {
  const result = { hit: null, stumble: false, pickups: [], knifeHit: false };
  for (const o of H.obstacles) {
    if (o.passed) continue;
    const box = { x: o.x + 4, y: o.y + 4, w: o.w - 8, h: o.h - 4 };
    if (overlap(hitbox, box)) {
      // Sliding under a tall thin pitchfork / rolling pin = stumble, not a full hit.
      if (sliding && (o.kind === 'pitchfork' || o.kind === 'rollingpin')) {
        result.stumble = true;
        o.passed = true;
      } else {
        result.hit = o;
        o.passed = true;
      }
      break;
    }
  }
  for (const k of H.knives) {
    const box = { x: k.x, y: k.y, w: k.w, h: k.h };
    if (overlap(hitbox, box)) { result.knifeHit = true; k.y = 99999; }
  }
  const kept = [];
  for (const p of H.pickups) {
    const box = { x: p.x - 18, y: p.y - 18, w: 36, h: 36 };
    if (overlap(hitbox, box)) result.pickups.push(p.kind);
    else kept.push(p);
  }
  H.pickups = kept;
  return result;
}

// ---------------- drawing ----------------

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a1d';
  ctx.fillRect(o.x, o.y + 8, 8, o.h - 8);
  ctx.fillRect(o.x + o.w - 8, o.y + 8, 8, o.h - 8);
  ctx.fillStyle = '#a86f24';
  ctx.fillRect(o.x - 4, o.y + 12, o.w + 8, 10);
  ctx.fillRect(o.x - 4, o.y + 34, o.w + 8, 10);
  ctx.fillStyle = '#f5b81d';
  ctx.fillRect(o.x - 4, o.y + 12, o.w + 8, 3);
}

function drawHaybale(ctx, o) {
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f1a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 6 - i * 6, o.h / 2 - 6 - i * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#f5d76a';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2 - 8, o.y + o.h / 2 - 10, 16, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrate(ctx, o) {
  ctx.fillStyle = '#b5772e';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.strokeStyle = '#7a4716';
  ctx.lineWidth = 4;
  ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.w, o.y + o.h);
  ctx.moveTo(o.x + o.w, o.y); ctx.lineTo(o.x, o.y + o.h);
  ctx.stroke();
}

function drawPitchfork(ctx, o) {
  ctx.strokeStyle = '#8a5a1d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2, o.y + o.h);
  ctx.lineTo(o.x + o.w / 2, o.y + 18);
  ctx.stroke();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2 + i * 9, o.y + 20);
    ctx.lineTo(o.x + o.w / 2 + i * 12, o.y);
    ctx.stroke();
  }
  ctx.fillStyle = '#b3231b';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', o.x + o.w / 2, o.y + 44);
}

function drawOven(ctx, o) {
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, o.h - 12);
  // glowing hot window
  const glow = ctx.createLinearGradient(o.x, o.y, o.x, o.y + o.h);
  glow.addColorStop(0, '#ff9d00');
  glow.addColorStop(1, '#e83c0c');
  ctx.fillStyle = glow;
  ctx.fillRect(o.x + 16, o.y + 34, o.w - 32, 40);
  ctx.fillStyle = '#7d140e';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', o.x + o.w / 2, o.y + 60);
  ctx.fillStyle = '#b3231b';
  ctx.beginPath();
  ctx.arc(o.x + 22, o.y + 14, 5, 0, Math.PI * 2);
  ctx.arc(o.x + o.w - 22, o.y + 14, 5, 0, Math.PI * 2);
  ctx.fill();
  // steam
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y - 8, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPot(ctx, o) {
  ctx.fillStyle = '#5a5a5a';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h - 12, o.w / 2, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(o.x + 4, o.y + 10, o.w - 8, o.h - 22);
  ctx.fillStyle = '#e83c0c';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + 12, o.w / 2 - 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + 10, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRollingPin(ctx, o) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#d9a066';
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a1d';
  ctx.beginPath();
  ctx.ellipse(-38, 0, 8, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(38, 0, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, k, time) {
  const wobble = Math.sin(time * 10 + k.id) * 0.12;
  ctx.save();
  ctx.translate(k.x + k.w / 2, k.y + k.h / 2);
  ctx.rotate(wobble);
  // blade — bright silver with gold glint
  ctx.fillStyle = '#e8ecf0';
  ctx.beginPath();
  ctx.moveTo(-6, -44);
  ctx.lineTo(6, -44);
  ctx.lineTo(9, 6);
  ctx.lineTo(0, 20);
  ctx.lineTo(-9, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-6, -30, 3, 40);
  // handle
  ctx.fillStyle = '#5a2c12';
  ctx.fillRect(-7, 20, 14, 24);
  ctx.fillStyle = '#b3231b';
  ctx.fillRect(-7, 20, 14, 5);
  ctx.restore();
}

function drawCorn(ctx, p) {
  const bobY = Math.sin(p.bob) * 4;
  if (p.kind === 'chili') {
    ctx.fillStyle = '#e81c1c';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bobY, 9, 20, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4c7a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + bobY - 18);
    ctx.quadraticCurveTo(p.x + 14, p.y + bobY - 24, p.x + 20, p.y + bobY - 18);
    ctx.stroke();
    return;
  }
  const golden = p.kind === 'golden';
  const r = golden ? 22 : 15;
  ctx.fillStyle = golden ? '#ffd94d' : '#f5b81d';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + bobY, r * 0.62, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = golden ? '#ff9d00' : '#e8a91c';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(p.x + i * 6, p.y + bobY, 2.5, r - 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // green husk leaves
  ctx.fillStyle = '#4c9a34';
  ctx.beginPath();
  ctx.moveTo(p.x - 8, p.y + bobY + r - 6);
  ctx.lineTo(p.x - 16, p.y + bobY + r + 10);
  ctx.lineTo(p.x - 2, p.y + bobY + r + 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(p.x + 8, p.y + bobY + r - 6);
  ctx.lineTo(p.x + 16, p.y + bobY + r + 10);
  ctx.lineTo(p.x + 2, p.y + bobY + r + 2);
  ctx.closePath();
  ctx.fill();
  if (golden) {
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y + bobY, r + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCover(ctx, c, time) {
  if (c.kind === 'hay') {
    ctx.fillStyle = '#e8b93a';
    ctx.beginPath();
    ctx.ellipse(c.x + c.w / 2, GROUND_Y - 40, c.w / 2, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98f1a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(c.x + c.w / 2, GROUND_Y - 40, c.w / 2 - 8 - i * 9, 40 - i * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // "HIDE!" hint flag
    ctx.strokeStyle = '#7a4716';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c.x + c.w / 2, GROUND_Y - 84);
    ctx.lineTo(c.x + c.w / 2, GROUND_Y - 116);
    ctx.stroke();
    ctx.fillStyle = '#b3231b';
    ctx.beginPath();
    ctx.moveTo(c.x + c.w / 2, GROUND_Y - 116);
    ctx.lineTo(c.x + c.w / 2 + 30, GROUND_Y - 108);
    ctx.lineTo(c.x + c.w / 2, GROUND_Y - 100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE', c.x + c.w / 2 + 15, GROUND_Y - 106);
  } else {
    ctx.fillStyle = '#8a5a1d';
    ctx.fillRect(c.x, GROUND_Y - 78, c.w, 78);
    ctx.fillStyle = '#a86f24';
    ctx.fillRect(c.x + 4, GROUND_Y - 74, c.w - 8, 70);
    ctx.strokeStyle = '#5a3a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c.x, GROUND_Y - 52); ctx.lineTo(c.x + c.w, GROUND_Y - 52);
    ctx.moveTo(c.x, GROUND_Y - 26); ctx.lineTo(c.x + c.w, GROUND_Y - 26);
    ctx.stroke();
    ctx.fillStyle = '#b3231b';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE', c.x + c.w / 2, GROUND_Y - 58);
  }
}

export function drawHazards(ctx, H, time) {
  for (const c of H.covers) drawCover(ctx, c, time);
  for (const o of H.obstacles) {
    switch (o.kind) {
      case 'fence': drawFence(ctx, o); break;
      case 'haybale': drawHaybale(ctx, o); break;
      case 'crate': drawCrate(ctx, o); break;
      case 'pitchfork': drawPitchfork(ctx, o); break;
      case 'oven': drawOven(ctx, o); break;
      case 'pot': drawPot(ctx, o); break;
      case 'rollingpin': drawRollingPin(ctx, o); break;
    }
  }
  for (const p of H.pickups) drawCorn(ctx, p);
  for (const k of H.knives) drawKnife(ctx, k, time);
}
