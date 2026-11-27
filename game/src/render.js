// GOBBLE RUN — render.js
// One job: draw the background and ground for the current stage.
// Dense, saturated, golden-hour: big sun, layered hills, packed props,
// golden leaves, warm amber glow. Nothing pale, nothing empty.

import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';

function sky(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.55, stage.skyBottom);
  g.addColorStop(1, '#ffbe3d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  // big golden sun with glow
  const sunX = 1050, sunY = 110;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 214, 77, 0.95)');
  glow.addColorStop(0.5, 'rgba(255, 190, 60, 0.45)');
  glow.addColorStop(1, 'rgba(255, 190, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5b81d';
  ctx.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + time * 0.05;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 62, sunY + Math.sin(a) * 62);
    ctx.lineTo(sunX + Math.cos(a) * 80, sunY + Math.sin(a) * 80);
    ctx.stroke();
  }
  // fat warm clouds
  ctx.fillStyle = 'rgba(255, 244, 214, 0.95)';
  for (const [cx, cy, s] of [[220, 90, 1], [520, 150, 0.8], [820, 70, 0.9], [160, 200, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 40 * s, cy + 8, 44 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 42 * s, cy + 8, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hills(ctx, stage, scrollX) {
  // two rolling hill layers, warm saturated greens/golds
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + scrollX * 0.25) * 0.004) * 42);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8761f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin((x + scrollX * 0.4) * 0.006 + 2) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawTree(ctx, x, y, s) {
  ctx.fillStyle = '#7a4716';
  ctx.fillRect(x - 7 * s, y - 90 * s, 14 * s, 90 * s);
  ctx.fillStyle = '#e8701a';
  ctx.beginPath();
  ctx.arc(x, y - 110 * s, 46 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5b81d';
  ctx.beginPath();
  ctx.arc(x - 26 * s, y - 92 * s, 28 * s, 0, Math.PI * 2);
  ctx.arc(x + 26 * s, y - 92 * s, 28 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b3231b';
  ctx.beginPath();
  ctx.arc(x + 10 * s, y - 128 * s, 12 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarnFar(ctx, x, y, s) {
  ctx.fillStyle = '#b3231b';
  ctx.fillRect(x - 70 * s, y - 90 * s, 140 * s, 90 * s);
  ctx.fillStyle = '#7d140e';
  ctx.beginPath();
  ctx.moveTo(x - 80 * s, y - 88 * s);
  ctx.lineTo(x, y - 140 * s);
  ctx.lineTo(x + 80 * s, y - 88 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(x - 18 * s, y - 52 * s, 36 * s, 52 * s);
  ctx.strokeStyle = '#7d140e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 52 * s); ctx.lineTo(x, y);
  ctx.moveTo(x - 18 * s, y - 26 * s); ctx.lineTo(x + 18 * s, y - 26 * s);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x - 46 * s, y - 76 * s, 20 * s, 16 * s);
  ctx.fillRect(x + 26 * s, y - 76 * s, 20 * s, 16 * s);
}

function drawWindmill(ctx, x, y, s, time) {
  ctx.fillStyle = '#8a5a1d';
  ctx.beginPath();
  ctx.moveTo(x - 26 * s, y);
  ctx.lineTo(x - 12 * s, y - 150 * s);
  ctx.lineTo(x + 12 * s, y - 150 * s);
  ctx.lineTo(x + 26 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(x, y - 150 * s);
  ctx.rotate(time * 0.8);
  ctx.fillStyle = '#f5b81d';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10 * s, -52 * s);
    ctx.lineTo(22 * s, -52 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#b3231b';
  ctx.beginPath();
  ctx.arc(x, y - 150 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawSilo(ctx, x, y, s) {
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(x - 30 * s, y - 130 * s, 60 * s, 130 * s);
  ctx.fillStyle = '#b3231b';
  ctx.beginPath();
  ctx.ellipse(x, y - 130 * s, 30 * s, 18 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9a9a9a';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 30 * s, y - i * 26 * s);
    ctx.lineTo(x + 30 * s, y - i * 26 * s);
    ctx.stroke();
  }
}

function drawSunflower(ctx, x, y, s) {
  ctx.strokeStyle = '#4c7a34';
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 70 * s);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 20 * s, y - 70 * s + Math.sin(a) * 20 * s, 10 * s, 6 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a3d0c';
  ctx.beginPath();
  ctx.arc(x, y - 70 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx, x, y, s) {
  ctx.fillStyle = '#f5b81d';
  ctx.fillRect(x - 40 * s, y - 120 * s, 80 * s, 100 * s);
  ctx.fillStyle = '#7ec8f0';
  ctx.fillRect(x - 34 * s, y - 114 * s, 68 * s, 88 * s);
  ctx.strokeStyle = '#f5b81d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y - 114 * s); ctx.lineTo(x, y - 26 * s);
  ctx.moveTo(x - 34 * s, y - 70 * s); ctx.lineTo(x + 34 * s, y - 70 * s);
  ctx.stroke();
}

function drawShelf(ctx, x, y, s) {
  ctx.fillStyle = '#8a5a1d';
  ctx.fillRect(x - 60 * s, y - 60 * s, 120 * s, 10 * s);
  ctx.fillRect(x - 60 * s, y - 110 * s, 120 * s, 10 * s);
  const potCols = ['#b3231b', '#e8701a', '#f5b81d', '#3f6fb5'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = potCols[i];
    ctx.fillRect(x - 52 * s + i * 30 * s, y - 96 * s, 22 * s, 34 * s);
    ctx.fillRect(x - 52 * s + i * 30 * s, y - 46 * s, 22 * s, 34 * s);
  }
}

function drawClock(ctx, x, y, s, time) {
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x, y - 120 * s, 34 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b3231b';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#3a1f0d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 120 * s);
  ctx.lineTo(x, y - 120 * s - 20 * s);
  ctx.moveTo(x, y - 120 * s);
  const ma = time * 0.2;
  ctx.lineTo(x + Math.cos(ma) * 24 * s, y - 120 * s + Math.sin(ma) * 24 * s);
  ctx.stroke();
}

function drawBackProp(ctx, p, time) {
  const y = GROUND_Y - 40;
  switch (p.kind) {
    case 'tree': drawTree(ctx, p.x, y, p.scale); break;
    case 'barnfar': drawBarnFar(ctx, p.x, y, p.scale); break;
    case 'windmill': drawWindmill(ctx, p.x, y, p.scale, time); break;
    case 'silo': drawSilo(ctx, p.x, y, p.scale); break;
    case 'sunflower': drawSunflower(ctx, p.x, y, p.scale); break;
    case 'window': drawWindow(ctx, p.x, y, p.scale); break;
    case 'shelf': drawShelf(ctx, p.x, y, p.scale); break;
    case 'clock': drawClock(ctx, p.x, y, p.scale, time); break;
    case 'bush':
      ctx.fillStyle = '#4c7a34';
      ctx.beginPath();
      ctx.arc(p.x, y - 14 * p.scale, 30 * p.scale, 0, Math.PI * 2);
      ctx.arc(p.x + 26 * p.scale, y - 8 * p.scale, 20 * p.scale, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
}

function drawPumpkin(ctx, x, y, s) {
  ctx.fillStyle = '#e8701a';
  ctx.beginPath();
  ctx.ellipse(x, y - 16 * s, 26 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c24e0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y - 16 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#4c7a34';
  ctx.fillRect(x - 3 * s, y - 38 * s, 6 * s, 10 * s);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(x - 8 * s, y - 18 * s, 3 * s, 0, Math.PI * 2);
  ctx.arc(x + 8 * s, y - 18 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawCornstalk(ctx, x, y, s) {
  ctx.strokeStyle = '#4c9a34';
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 6 * s, y - 80 * s);
  ctx.stroke();
  ctx.fillStyle = '#f5b81d';
  ctx.beginPath();
  ctx.ellipse(x + 2 * s, y - 52 * s, 9 * s, 20 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4c9a34';
  ctx.beginPath();
  ctx.ellipse(x + 16 * s, y - 30 * s, 16 * s, 6 * s, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawMushroom(ctx, x, y, s) {
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x - 5 * s, y - 22 * s, 10 * s, 22 * s);
  ctx.fillStyle = '#b3231b';
  ctx.beginPath();
  ctx.ellipse(x, y - 22 * s, 20 * s, 12 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x - 8 * s, y - 28 * s, 3 * s, 0, Math.PI * 2);
  ctx.arc(x + 8 * s, y - 26 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawMidProp(ctx, p) {
  const y = GROUND_Y;
  switch (p.kind) {
    case 'pumpkin': drawPumpkin(ctx, p.x, y, p.scale); break;
    case 'cornstalk': drawCornstalk(ctx, p.x, y, p.scale); break;
    case 'fencepost':
      ctx.fillStyle = '#8a5a1d';
      ctx.fillRect(p.x - 5, y - 52, 10, 52);
      ctx.fillStyle = '#a86f24';
      ctx.fillRect(p.x - 22, y - 44, 44, 8);
      ctx.fillRect(p.x - 22, y - 26, 44, 8);
      break;
    case 'haystack':
      ctx.fillStyle = '#e8b93a';
      ctx.beginPath();
      ctx.ellipse(p.x, y - 26, 40, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'barrel':
      ctx.fillStyle = '#a86f24';
      ctx.fillRect(p.x - 16, y - 52, 32, 52);
      ctx.strokeStyle = '#5a3a12';
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x - 16, y - 52, 32, 52);
      break;
    case 'potplant':
      ctx.fillStyle = '#b3231b';
      ctx.beginPath();
      ctx.moveTo(p.x - 14, y - 30);
      ctx.lineTo(p.x + 14, y - 30);
      ctx.lineTo(p.x + 10, y);
      ctx.lineTo(p.x - 10, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4c9a34';
      ctx.beginPath();
      ctx.arc(p.x, y - 42, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'stool':
      ctx.fillStyle = '#8a5a1d';
      ctx.fillRect(p.x - 20, y - 34, 40, 8);
      ctx.fillRect(p.x - 16, y - 26, 6, 26);
      ctx.fillRect(p.x + 10, y - 26, 6, 26);
      break;
    case 'crate':
      ctx.fillStyle = '#b5772e';
      ctx.fillRect(p.x - 18, y - 36, 36, 36);
      ctx.strokeStyle = '#7a4716';
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x - 18, y - 36, 36, 36);
      break;
    case 'bush':
      ctx.fillStyle = '#4c7a34';
      ctx.beginPath();
      ctx.arc(p.x, y - 12, 24, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'mushroom': drawMushroom(ctx, p.x, y, p.scale); break;
    case 'tree': drawTree(ctx, p.x, y, p.scale * 0.6); break;
    case 'sunflower': drawSunflower(ctx, p.x, y, p.scale); break;
  }
}

function drawGround(ctx, stage, scrollX) {
  // kitchen: checker tiles; outdoors: warm dirt with golden grass tufts
  if (stage.id === 'kitchen') {
    const tile = 64;
    const off = -(scrollX % tile);
    for (let row = 0; row < 2; row++) {
      for (let x = off - tile; x < VIEW_W + tile; x += tile) {
        const odd = (Math.floor((x - off) / tile) + row) % 2 === 0;
        ctx.fillStyle = odd ? '#f2d8a8' : '#e8b93a';
        ctx.fillRect(x, GROUND_Y + row * 54, tile, 54);
      }
    }
    ctx.fillStyle = '#b3231b';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  } else {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
    // golden grass tufts + pebbles, scrolling
    const off = scrollX % 90;
    for (let x = -off; x < VIEW_W + 90; x += 90) {
      ctx.strokeStyle = '#f5b81d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 26);
      ctx.lineTo(x - 5, GROUND_Y + 14);
      ctx.moveTo(x + 8, GROUND_Y + 26);
      ctx.lineTo(x + 8, GROUND_Y + 12);
      ctx.moveTo(x + 16, GROUND_Y + 26);
      ctx.lineTo(x + 21, GROUND_Y + 14);
      ctx.stroke();
      ctx.fillStyle = '#e8701a';
      ctx.beginPath();
      ctx.ellipse(x + 44, GROUND_Y + 66, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // warm golden grass band on top of the dirt
    ctx.fillStyle = '#d9a83a';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  }
}

export function drawBackground(ctx, world, time) {
  const stage = world.stage;
  if (stage.id === 'kitchen') {
    // warm kitchen wall instead of sky
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, '#e8893a');
    g.addColorStop(1, '#f6c98a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
    // hanging golden lamps
    for (const lx of [180, 640, 1100]) {
      ctx.strokeStyle = '#7a4716';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, 70);
      ctx.stroke();
      const glow = ctx.createRadialGradient(lx, 92, 4, lx, 92, 70);
      glow.addColorStop(0, 'rgba(255, 217, 77, 0.9)');
      glow.addColorStop(1, 'rgba(255, 217, 77, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 70, 20, 140, 140);
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(lx, 92, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    sky(ctx, stage, time);
    hills(ctx, stage, world.scrollX);
  }
  for (const p of world.backProps) drawBackProp(ctx, p, time);
  for (const p of world.midProps) drawMidProp(ctx, p);
  drawGround(ctx, stage, world.scrollX);
  // golden falling leaves on top of everything
  for (const l of world.leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, l.size, l.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
