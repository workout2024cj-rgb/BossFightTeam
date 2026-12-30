// KJ SHARK. Half shark, half petty officer, all commitment.

import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { SHADE, SKIN } from './kj-head.js';

// KJ SHARK. Swims to the right from (x, y), its middle; `flop` 0 to 1 is how badly it is going on land.
let tank;
export function drawKjShark(ctx, x, y, { clock = 0, flop = 0, dir = 1 } = {}) {
  // Drawn upright first, so that he stays in one piece when he tips over
  tank ??= makeCanvas(120, 80);
  tank.ctx.clearRect(0, 0, 120, 80);
  tank.ctx.save();
  tank.ctx.translate(66, 42);
  paintShark(tank.ctx, clock, flop);
  tank.ctx.restore();
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y - Math.round(Math.abs(Math.sin(clock * 11)) * 9 * flop));
  ctx.scale(dir, 1);
  if (flop) ctx.rotate(Math.round(Math.sin(clock * 11) * 3) * 0.13 * flop);
  ctx.drawImage(tank.canvas, -66, -42);
  ctx.restore();
}

function paintShark(ctx, clock, flop) {
  const TOP = '#2f7fa8'; const DARK = '#1f5a80'; const BELLY = '#bfe6ee'; const LIGHT = '#6fc0dc';
  const wag = Math.round(Math.sin(clock * 16) * 4);
  const shape = (grow, color) => { // the body tapers off towards the tail
    ctx.fillStyle = color;
    for (let i = -34; i <= 14; i++) { const h = Math.round(3 + 13 * Math.sin(((i + 38) / 58) * Math.PI * 0.62) ** 1.2) + grow; ctx.fillRect(i, -h + 1, 1, h * 2 - 1); }
  };
  for (const [g, c] of [[1, OUTLINE], [0, DARK]]) { // tail and fins
    for (let i = 0; i < 16; i++) { const w = 3 + Math.floor(i / 3) + g * 2; rect(ctx, -36 - Math.floor(i * 0.7) - g, -i - 1 + wag * (i / 15) - g, w, 1 + g * 2, c); rect(ctx, -36 - Math.floor(i * 0.55) - g, i * 0.8 + wag * (i / 15) - g, w - 1, 1 + g * 2, c); }
    for (let i = 0; i < 16; i++) rect(ctx, -12 - Math.floor(i * 0.6) - g, -13 - i - g, 14 - Math.floor(i * 0.8) + g * 2, 1 + g * 2, c);
  }
  shape(1, OUTLINE); shape(0, TOP);
  ctx.save(); ctx.beginPath(); ctx.rect(-40, 4, 60, 20); ctx.clip(); shape(0, BELLY); ctx.restore();
  for (const [a, b, w] of [[-26, -4, 9], [-14, -9, 12], [-20, -1, 7], [-6, -6, 6], [-31, 0, 5]]) rect(ctx, a, b, w, 1, LIGHT);
  for (const k of [-4, -1, 2]) rect(ctx, k, -4, 1, 9, DARK); // gills
  for (const [g, c] of [[1, OUTLINE], [0, DARK]]) for (let i = 0; i < 13; i++) rect(ctx, -6 - Math.floor(i * 0.7) - g, 9 + i - g, 12 - Math.floor(i * 0.7) + g * 2, 1 + g * 2, c);
  // The front half is KJ
  const hx = 17;
  disc(ctx, hx, 0, 17, OUTLINE); disc(ctx, hx, 0, 16, SKIN);
  ctx.save(); ctx.beginPath(); ctx.rect(hx - 17, -18, 35, 11); ctx.clip(); disc(ctx, hx, 0, 16, '#7a5c48'); ctx.restore();
  for (let i = 0; i < 40; i++) rect(ctx, hx - 11 + ((i * 11) % 23), -14 + (i % 6), 1, 1, '#a07d64');
  rect(ctx, hx - 8, -7, 19, 1, SKIN); rect(ctx, hx - 13, -7, 2, 5, '#7a5c48');
  rect(ctx, hx - 15, -2, 4, 7, OUTLINE); rect(ctx, hx - 14, -1, 3, 5, SHADE);
  for (const e of [-6, 5]) { rect(ctx, hx + e, -5, 6, 1, '#6b4730'); rect(ctx, hx + e, -2, 5, 3, '#ffffff'); rect(ctx, hx + e, -3, 5, 1, SHADE); rect(ctx, hx + e + 2, -2, 2, 3, '#34506e'); }
  rect(ctx, hx + 2, -1, 1, 5, SHADE); rect(ctx, hx + 1, 4, 4, 1, SHADE);
  if (flop) { rect(ctx, hx - 1, 7, 7, 5, '#c9656a'); rect(ctx, hx, 8, 5, 3, '#5d1f27'); } else { // the small, knowing smile, then every tooth he has
    rect(ctx, hx - 7, 6, 17, 6, '#5d1f27'); for (let i = 0; i < 8; i++) { rect(ctx, hx - 7 + i * 2, 6, 1, 2, '#fffaf0'); rect(ctx, hx - 6 + i * 2, 10, 1, 2, '#fffaf0'); } rect(ctx, hx - 8, 5, 1, 2, '#c9656a'); rect(ctx, hx + 10, 5, 1, 2, '#c9656a');
  }
}
