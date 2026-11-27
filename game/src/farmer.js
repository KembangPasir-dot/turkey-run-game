// GOBBLE RUN — farmer.js
// One job: the farmer — chase / search / corner AI and his drawing.
// He runs behind the turkey with a pitchfork. His distance (the gap) is
// the real danger meter: when it hits 0 the turkey is CAUGHT.

import { GROUND_Y, FARMER, PALETTE } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,   // metres behind the turkey
    searching: false,       // standing at a haystack, "?" overhead
    searchTimer: 0,
    runPhase: 0,
    angry: false,           // close behind: red face, faster legs
    stepTimer: 0,
  };
}

// dt seconds. turkeyHidden: is the turkey hiding right now.
// act: the current act (ACTS entry) or null — later acts make the farmer
// faster (he loses less ground while the turkey runs clean) and search
// shorter, so hiding buys less time. Falls back to FARMER defaults.
export function updateFarmer(f, dt, turkeyHidden, turkeyRunning, act) {
  const losePerSecond = act ? act.farmerLose : FARMER.losePerSecond;
  const searchSeconds = act ? act.searchSeconds : FARMER.searchSeconds;
  f.runPhase += dt * 11;
  f.stepTimer -= dt;
  let stepped = false;
  if (f.stepTimer <= 0 && turkeyRunning) { f.stepTimer = 0.34; stepped = true; }

  if (turkeyHidden) {
    if (!f.searching) { f.searching = true; f.searchTimer = searchSeconds; }
    f.searchTimer -= dt;
    // While the farmer searches the wrong haystack, he loses ground fast.
    f.gap += FARMER.loseWhileHidden * dt;
    if (f.searchTimer <= 0) {
      f.searching = false;
      f.gap = Math.min(f.gap, FARMER.maxGap);
    }
  } else {
    f.searching = false;
    f.gap -= losePerSecond * dt; // clean running pulls away (slower in later acts)
  }
  f.gap = Math.max(0, Math.min(FARMER.maxGap, f.gap));
  f.angry = f.gap < 9;
  return stepped;
}

export function farmerCaught(f) { return f.gap <= 0; }

// Screen x of the farmer from the gap (0m = on top of the turkey at x=300).
export function farmerScreenX(f) {
  return 300 - 70 - (f.gap / FARMER.maxGap) * 210;
}

export function drawFarmer(ctx, f, time) {
  const x = farmerScreenX(f);
  const y = GROUND_Y - 132;
  const legSwing = f.searching ? 0 : Math.sin(f.runPhase) * 16;
  const bob = f.searching ? 0 : Math.abs(Math.sin(f.runPhase)) * 3;

  ctx.save();

  // ---- pitchfork (held high, tines glinting gold) ----
  ctx.strokeStyle = '#8a5a1d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 118);
  ctx.lineTo(x + 86, y + 6);
  ctx.stroke();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 86 + i * 9, y + 8);
    ctx.lineTo(x + 86 + i * 12, y - 12);
    ctx.stroke();
  }

  // ---- legs: dark overalls, running ----
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 82);
  ctx.lineTo(x + 28 + legSwing, GROUND_Y + 1);
  ctx.moveTo(x + 48, y + 82);
  ctx.lineTo(x + 48 - legSwing, GROUND_Y + 1);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#4a2c12';
  ctx.beginPath();
  ctx.ellipse(x + 28 + legSwing + 4, GROUND_Y + 1, 12, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 48 - legSwing + 4, GROUND_Y + 1, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---- body: blue shirt + denim overalls, big belly ----
  ctx.fillStyle = '#3f6fb5';
  ctx.beginPath();
  ctx.ellipse(x + 38, y + 58 - bob, 30, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(x + 14, y + 52 - bob, 48, 38);
  ctx.fillStyle = '#f5b81d';
  ctx.fillRect(x + 20, y + 54 - bob, 8, 8);
  ctx.fillRect(x + 48, y + 54 - bob, 8, 8);
  // arm pumping forward
  ctx.strokeStyle = '#3f6fb5';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 44 - bob);
  ctx.lineTo(x + 78, y + 62 - bob + Math.sin(f.runPhase) * 6);
  ctx.stroke();

  // ---- head: angry red face, straw hat, moustache ----
  ctx.fillStyle = f.angry ? '#c0392b' : '#e8a06a';
  ctx.beginPath();
  ctx.arc(x + 38, y + 14 - bob, 19, 0, Math.PI * 2);
  ctx.fill();
  // straw hat: wide golden brim + dome
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(x + 38, y + 2 - bob, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 38, y - 6 - bob, 18, 12, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b3231b';
  ctx.fillRect(x + 20, y - 4 - bob, 36, 4);
  // eyes: angry brows
  ctx.fillStyle = '#1a0d05';
  ctx.fillRect(x + 44, y + 8 - bob, 4, 4);
  ctx.fillRect(x + 54, y + 8 - bob, 4, 4);
  ctx.strokeStyle = '#1a0d05';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 42, y + 4 - bob); ctx.lineTo(x + 50, y + 7 - bob);
  ctx.moveTo(x + 58, y + 4 - bob); ctx.lineTo(x + 52, y + 7 - bob);
  ctx.stroke();
  // moustache + open shouting mouth
  ctx.fillStyle = '#5a3a12';
  ctx.beginPath();
  ctx.ellipse(x + 50, y + 20 - bob, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d140e';
  ctx.beginPath();
  ctx.ellipse(x + 50, y + 27 - bob, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---- "?" when searching a hiding spot ----
  if (f.searching) {
    const qBob = Math.sin(time * 6) * 4;
    ctx.fillStyle = '#ffd94d';
    ctx.strokeStyle = '#7d140e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 88, y - 26 + qBob, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7d140e';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x + 88, y - 25 + qBob);
  }
  // ---- "!" when he is close behind ----
  if (f.angry && !f.searching) {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x + 84, y - 22, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b3231b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x + 84, y - 22);
  }

  ctx.restore();
}
