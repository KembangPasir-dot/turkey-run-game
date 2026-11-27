// GOBBLE RUN — turkey.js
// One job: the turkey — its state, physics (run / jump / slide / hide)
// and its drawing. Big, bright, readable at a glance: golden-brown body,
// fanned tail in autumn reds and gold, red wattle, orange beak.

import { GROUND_Y, PHYSICS, TURKEY, PALETTE } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y - TURKEY.h, // top-left y
    w: TURKEY.w,
    h: TURKEY.h,
    vy: 0,
    onGround: true,
    sliding: false,
    hiding: false,
    hiddenSpot: null,
    invuln: 0,
    runPhase: 0,
    flap: 0,
    gobbleTimer: 0,
  };
}

export function turkeyHitbox(t) {
  if (t.sliding) return { x: t.x - 6, y: t.y + (TURKEY.h - TURKEY.slideH), w: TURKEY.w + 18, h: TURKEY.slideH };
  return { x: t.x + 8, y: t.y + 6, w: TURKEY.w - 20, h: TURKEY.h - 8 };
}

// dt in seconds. speed is the world scroll speed (px/s).
export function updateTurkey(t, dt, speed, wantsJump, wantsSlide, wantsHide, cover) {
  t.runPhase += dt * (speed / 28);
  t.flap += dt;
  if (t.invuln > 0) t.invuln -= dt;
  if (t.gobbleTimer > 0) t.gobbleTimer -= dt;

  // Hiding: only while standing still-ish next to a cover, holding Down.
  if (wantsHide && t.onGround && cover && !t.hiding) {
    t.hiding = true;
    t.hiddenSpot = cover;
    t.sliding = false;
  }
  if (t.hiding) {
    if (!wantsHide || !cover || cover.gone) {
      t.hiding = false;
      t.hiddenSpot = null;
    }
    return; // hidden turkey does not move or jump
  }

  t.sliding = wantsSlide && t.onGround;

  if (wantsJump && t.onGround) {
    t.vy = PHYSICS.jumpVelocity;
    t.onGround = false;
    t.sliding = false;
  }
  if (!t.onGround) {
    t.vy += PHYSICS.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - TURKEY.h) {
      t.y = GROUND_Y - TURKEY.h;
      t.vy = 0;
      t.onGround = true;
    }
  }
}

export function drawTurkey(ctx, t, time) {
  if (t.hiding && t.hiddenSpot) return; // fully tucked behind the haystack
  // Flicker while invulnerable after a hit.
  if (t.invuln > 0 && Math.floor(time * 14) % 2 === 0) return;

  const x = t.x;
  const y = t.y;
  const bob = t.onGround && !t.sliding ? Math.sin(t.runPhase) * 3 : 0;
  const slideDrop = t.sliding ? TURKEY.h - TURKEY.slideH : 0;
  const bodyY = y + bob + slideDrop;
  const cx = x + TURKEY.w / 2; // body centre x

  ctx.save();

  // ---- fanned tail: 7 feathers, autumn reds + gold, behind the body ----
  const tailBaseX = cx - 34;
  const tailBaseY = bodyY + 52;
  const tailColors = ['#b3231b', '#e8701a', '#f5b81d', '#c24e0e', '#f5b81d', '#e8701a', '#b3231b'];
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI / 2 + (i - 3) * 0.30;
    const len = 62 - Math.abs(i - 3) * 5;
    ctx.save();
    ctx.translate(tailBaseX, tailBaseY);
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, 13, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // golden eye-spot on each feather
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(0, -len + 16, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d140e';
    ctx.beginPath();
    ctx.ellipse(0, -len + 16, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- legs: short, sturdy orange legs, running scissor ----
  // Feet stay a fixed short distance below the body (never stretched
  // to the ground while jumping — that read as long thin stilts).
  const legSwing = t.onGround && !t.sliding ? Math.sin(t.runPhase) * 10 : 4;
  const legTop = bodyY + 86;
  const legBottom = bodyY + 102;
  ctx.strokeStyle = '#f08c1a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 8, legTop);
  ctx.lineTo(cx - 8 + legSwing, legBottom);
  ctx.moveTo(cx + 10, legTop);
  ctx.lineTo(cx + 10 - legSwing, legBottom);
  ctx.stroke();
  // feet: bigger, chunkier ovals at the leg ends
  ctx.fillStyle = '#f08c1a';
  ctx.beginPath();
  ctx.ellipse(cx - 8 + legSwing, legBottom, 13, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 10 - legSwing, legBottom, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---- body: plump golden-brown oval with belly highlight ----
  const bodyGrad = ctx.createRadialGradient(cx + 6, bodyY + 42, 6, cx, bodyY + 52, 52);
  bodyGrad.addColorStop(0, '#d98a2b');
  bodyGrad.addColorStop(0.6, '#a85c14');
  bodyGrad.addColorStop(1, '#7a3d0c');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(cx, bodyY + 52, 40, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // belly feathers
  ctx.fillStyle = '#e8a94a';
  ctx.beginPath();
  ctx.ellipse(cx + 8, bodyY + 62, 24, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  const wingFlap = t.onGround ? Math.sin(t.runPhase * 2) * 0.12 : -0.5;
  ctx.save();
  ctx.translate(cx + 2, bodyY + 44);
  ctx.rotate(wingFlap);
  ctx.fillStyle = '#8a4a12';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5b81d';
  ctx.beginPath();
  ctx.ellipse(4, 2, 18, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ---- head + neck ----
  ctx.fillStyle = '#a85c14';
  ctx.fillRect(cx + 22, bodyY + 2, 14, 26); // neck
  ctx.fillStyle = '#c97a1e';
  ctx.beginPath();
  ctx.arc(cx + 30, bodyY + 2, 17, 0, Math.PI * 2);
  ctx.fill();
  // red wattle + snood
  ctx.fillStyle = '#d92020';
  ctx.beginPath();
  ctx.ellipse(cx + 34, bodyY + 16, 6, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 44, bodyY + 6, 3, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // beak (bright orange, pointing right = running direction)
  ctx.fillStyle = '#ff9d00';
  ctx.beginPath();
  ctx.moveTo(cx + 42, bodyY - 2);
  ctx.lineTo(cx + 62, bodyY + 4);
  ctx.lineTo(cx + 42, bodyY + 10);
  ctx.closePath();
  ctx.fill();
  // eye — wide, panicked, white with black pupil
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + 34, bodyY - 4, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0d05';
  ctx.beginPath();
  ctx.arc(cx + 36, bodyY - 4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  // gobble beak-open when gobbling
  if (t.gobbleTimer > 0) {
    ctx.fillStyle = '#7d140e';
    ctx.beginPath();
    ctx.ellipse(cx + 50, bodyY + 12, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
