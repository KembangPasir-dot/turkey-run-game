// GOBBLE RUN — hud.js
// One job: the HUD (score, distance, hearts, farmer-distance meter, stage)
// plus the title screen, pause overlay and both end screens.
// Dense golden UI: chunky panels, gold borders, big type, packed with
// decorations so no screen looks empty.

import { VIEW_W, VIEW_H, GOAL_DISTANCE, PALETTE, actFor } from './config.js';

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(58, 31, 13, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function goldText(ctx, text, x, y, size, color, align) {
  ctx.font = `bold ${size}px sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(58,31,13,0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color || '#ffd94d';
  ctx.fillText(text, x, y);
}

export function drawHUD(ctx, G) {
  const w = G.world;
  // top-left: score panel (dense: score + best + stage chip)
  panel(ctx, 16, 14, 300, 96);
  goldText(ctx, 'SCORE ' + G.score, 32, 40, 26, '#ffd94d');
  goldText(ctx, 'BEST ' + Math.max(G.best, Math.floor(w.distance)) + ' m', 32, 72, 17, '#fff3d6');
  goldText(ctx, 'STAGE: ' + w.stage.name, 32, 96, 17, '#ff9d00');

  // top-center: distance progress bar to the forest gate
  const barX = 380, barW = 520, barY = 22;
  panel(ctx, barX - 12, barY - 8, barW + 24, 62);
  const frac = Math.min(1, w.distance / GOAL_DISTANCE);
  ctx.fillStyle = '#5a2c12';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 22, 10);
  ctx.fill();
  const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  grad.addColorStop(0, '#f5b81d');
  grad.addColorStop(1, '#e8701a');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(barX, barY, Math.max(22, barW * frac), 22, 10);
  ctx.fill();
  // turkey marker on the bar
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(barX + Math.max(14, barW * frac) - 4, barY + 11, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d140e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('T', barX + Math.max(14, barW * frac) - 4, barY + 12);
  goldText(ctx, Math.floor(w.distance) + ' m / ' + GOAL_DISTANCE + ' m', barX + barW / 2, barY + 42, 16, '#fff3d6', 'center');

  // top-right: hearts + farmer meter
  panel(ctx, VIEW_W - 316, 14, 300, 96);
  for (let i = 0; i < 3; i++) {
    const hx = VIEW_W - 288 + i * 40, hy = 40;
    ctx.fillStyle = i < G.lives ? '#e81c1c' : '#5a2c12';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 14, hy - 4, hx - 6, hy - 14, hx, hy - 6);
    ctx.bezierCurveTo(hx + 6, hy - 14, hx + 14, hy - 4, hx, hy + 10);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  goldText(ctx, 'FARMER', VIEW_W - 300, 72, 15, '#ff9d00');
  // farmer-distance meter: full = far away (safe, green-gold), empty = caught
  const mX = VIEW_W - 220, mW = 180;
  ctx.fillStyle = '#5a2c12';
  ctx.beginPath();
  ctx.roundRect(mX, mY0(72), mW, 16, 8);
  ctx.fill();
  const gapFrac = G.farmer.gap / 40;
  ctx.fillStyle = gapFrac > 0.5 ? '#7dc24a' : gapFrac > 0.25 ? '#f5b81d' : '#e83c0c';
  ctx.beginPath();
  ctx.roundRect(mX, mY0(72), Math.max(8, mW * gapFrac), 16, 8);
  ctx.fill();
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  // state label sits BELOW the meter bar (it was drawn on the bar and
  // overlapped its fill); the panel has room down to y=110.
  ctx.fillText(gapFrac > 0.5 ? 'FAR BEHIND' : gapFrac > 0.25 ? 'CLOSING IN!' : 'RUN!!', mX + mW / 2, 100);

  // chili boost indicator
  if (w.chiliTimer > 0) {
    panel(ctx, VIEW_W - 316, 122, 300, 40, 'rgba(184, 28, 28, 0.85)');
    goldText(ctx, 'CHILI BOOST! ' + w.chiliTimer.toFixed(1) + 's', VIEW_W - 166, 142, 18, '#ffd94d', 'center');
  }
  // hiding indicator
  if (G.turkey.hiding) {
    panel(ctx, VIEW_W / 2 - 150, 130, 300, 44, 'rgba(76, 122, 52, 0.88)');
    goldText(ctx, 'HIDDEN! Farmer is searching...', VIEW_W / 2, 152, 18, '#fff3d6', 'center');
  }
  // act title card — golden banner over live gameplay (game keeps running
  // behind it, ~3 s at each act start). Big act name + one story sentence.
  const act = actFor(w.distance);
  if (w.stageAnnounce > 0 && act) {
    const a = Math.min(1, w.stageAnnounce); // fades out over the last second
    ctx.save();
    ctx.globalAlpha = a;
    const cx = VIEW_W / 2, cw = 900, ch = 150, cy = 148;
    const grad = ctx.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
    grad.addColorStop(0, '#7d140e');
    grad.addColorStop(0.5, '#b3231b');
    grad.addColorStop(1, '#7d140e');
    panel(ctx, cx - cw / 2, cy, cw, ch, grad);
    // inner gold frame + corner studs for density
    ctx.strokeStyle = '#ff9d00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - cw / 2 + 8, cy + 8, cw - 16, ch - 16, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    for (const [sx, sy] of [[cx - cw / 2 + 16, cy + 16], [cx + cw / 2 - 16, cy + 16], [cx - cw / 2 + 16, cy + ch - 16], [cx + cw / 2 - 16, cy + ch - 16]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    goldText(ctx, '★  BAB ' + act.num + '  ★', cx, cy + 30, 20, '#ff9d00', 'center');
    goldText(ctx, act.name, cx, cy + 74, 42, '#ffd94d', 'center');
    goldText(ctx, act.line, cx, cy + 120, 18, '#fff3d6', 'center');
    ctx.restore();
  }
}

function mY0(y) { return y; }

function drawControlsRow(ctx, y) {
  const items = [
    ['SPACE / CLICK', 'JUMP'],
    ['DOWN / S (hold)', 'SLIDE / HIDE'],
    ['LEFT / RIGHT', 'SPEED'],
    ['P', 'PAUSE'],
    ['M', 'MUTE'],
    ['R', 'RESTART'],
  ];
  const bw = 180, gap = 14;
  const total = items.length * bw + (items.length - 1) * gap;
  let x = (VIEW_W - total) / 2;
  for (const [key, label] of items) {
    panel(ctx, x, y, bw, 58, 'rgba(58,31,13,0.85)');
    goldText(ctx, key, x + bw / 2, y + 18, 15, '#ffd94d', 'center');
    goldText(ctx, label, x + bw / 2, y + 42, 15, '#fff3d6', 'center');
    x += bw + gap;
  }
}

export function drawTitle(ctx, G, time) {
  // warm golden overlay so the farm scene glows behind the title
  ctx.fillStyle = 'rgba(58, 31, 13, 0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // golden sunburst band
  ctx.save();
  ctx.translate(VIEW_W / 2, 250);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 217, 77, 0.10)' : 'rgba(255, 157, 0, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(700, -40);
    ctx.lineTo(700, 40);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // title plaque
  panel(ctx, VIEW_W / 2 - 420, 84, 840, 150, 'rgba(58,31,13,0.88)');
  goldText(ctx, 'GOBBLE RUN', VIEW_W / 2, 140, 64, '#ffd94d', 'center');
  goldText(ctx, 'THE TURKEY ESCAPES THANKSGIVING!', VIEW_W / 2, 196, 24, '#ff9d00', 'center');

  // story strip — dense, packed with the stakes
  panel(ctx, VIEW_W / 2 - 470, 252, 940, 64, 'rgba(122, 61, 12, 0.9)');
  goldText(ctx, 'The farmer wants you in the OVEN. Dodge fences, ovens & falling', VIEW_W / 2, 272, 19, '#fff3d6', 'center');
  goldText(ctx, 'carving knives - grab corn, hide in the hay, reach the FOREST GATE at 1000 m!', VIEW_W / 2, 300, 19, '#fff3d6', 'center');

  // 3-act legend — the story at a glance on the cover screen
  panel(ctx, VIEW_W / 2 - 470, 324, 940, 36, 'rgba(178, 35, 27, 0.9)');
  goldText(ctx, 'BAB 1 Pagi di Peternakan  →  BAB 2 Kejar-kejaran di Gudang  →  BAB 3 Lolos dari Dapur ke Hutan', VIEW_W / 2, 343, 17, '#ffd94d', 'center');

  drawControlsRow(ctx, 372);

  // best distance + start prompt, bouncing
  const bounce = Math.sin(time * 4) * 4;
  panel(ctx, VIEW_W / 2 - 300, 448 + bounce, 600, 76, 'rgba(178, 35, 27, 0.9)');
  goldText(ctx, '>  PRESS SPACE OR CLICK TO RUN  <', VIEW_W / 2, 474 + bounce, 26, '#ffd94d', 'center');
  goldText(ctx, 'BEST ESCAPE: ' + G.best + ' m   |   3 LIVES   |   HIDE IN HAYSTACKS (hold DOWN)', VIEW_W / 2, 504 + bounce, 16, '#fff3d6', 'center');

  // bottom strip: what to dodge / grab — a mini legend, keeps the screen full
  panel(ctx, 60, 540, 980, 120, 'rgba(58,31,13,0.85)');
  goldText(ctx, 'DODGE:', 90, 566, 18, '#ff9d00');
  goldText(ctx, 'falling knives   hot ovens   fences & crates   pots & rolling pins', 200, 566, 18, '#fff3d6');
  goldText(ctx, 'GRAB:', 90, 600, 18, '#ff9d00');
  goldText(ctx, 'corn +50   golden corn +300   chili = SPEED BOOST', 200, 600, 18, '#fff3d6');
  goldText(ctx, 'HIDE:', 90, 634, 18, '#ff9d00');
  goldText(ctx, 'hold DOWN next to a haystack or barrel - the farmer stops, searches "?", and loses ground!', 200, 634, 18, '#fff3d6');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(58, 31, 13, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 260, VIEW_H / 2 - 80, 520, 160, 'rgba(58,31,13,0.92)');
  goldText(ctx, 'PAUSED', VIEW_W / 2, VIEW_H / 2 - 30, 44, '#ffd94d', 'center');
  goldText(ctx, 'Press P to keep running - the farmer is waiting...', VIEW_W / 2, VIEW_H / 2 + 30, 18, '#fff3d6', 'center');
}

function drawEndShell(ctx, title, titleColor, lines, G) {
  ctx.fillStyle = 'rgba(58, 31, 13, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 430, 120, 860, 300, 'rgba(58,31,13,0.92)');
  goldText(ctx, title, VIEW_W / 2, 180, 58, titleColor, 'center');
  let y = 236;
  for (const [text, color, size] of lines) {
    goldText(ctx, text, VIEW_W / 2, y, size || 22, color || '#fff3d6', 'center');
    y += 40;
  }
  // score strip
  panel(ctx, VIEW_W / 2 - 360, 440, 720, 90, 'rgba(122, 61, 12, 0.92)');
  goldText(ctx, 'DISTANCE  ' + Math.floor(G.world.distance) + ' m    |    SCORE  ' + G.score + '    |    BEST  ' + G.best + ' m', VIEW_W / 2, 468, 24, '#ffd94d', 'center');
  goldText(ctx, G.world.distance >= GOAL_DISTANCE ? 'NEW BEST ESCAPE!' : 'The oven is still warm... try again!', VIEW_W / 2, 504, 18, '#fff3d6', 'center');
  const bounce = Math.sin(performance.now() / 300) * 3;
  goldText(ctx, '>  PRESS R OR CLICK TO RUN AGAIN  <', VIEW_W / 2, 590 + bounce, 26, '#ffd94d', 'center');
}

export function drawCaught(ctx, G) {
  drawEndShell(ctx, 'CAUGHT!', '#ff6b5e', [
    ['The farmer got you - Thanksgiving dinner it is...', '#fff3d6', 22],
    ['Next time: jump the knives, hide in the hay, keep running!', '#ff9d00', 20],
    ['TIP: hold DOWN by a haystack - the farmer searches and loses you.', '#ffd94d', 18],
  ], G);
}

export function drawEscaped(ctx, G) {
  drawEndShell(ctx, 'ESCAPED!', '#ffd94d', [
    ['You reached the FOREST GATE at 1000 m - FREE at last!', '#fff3d6', 22],
    ['The farmer is still searching the haystacks. Gobble gobble!', '#ff9d00', 20],
    ['TIP: beat your best - grab more golden corn, hide less.', '#ffd94d', 18],
  ], G);
}
