// What KJ Lark fights with, and who helps him. Origins are noted per thing.

import { OUTLINE, disc, limb, makeCanvas, rect } from './pixels.js';
import { BLUE, GOLD, RED, SHADE, SKIN } from './kj-head.js';

export const BALLS = ['#ff5a5f', '#ffd24a', '#4fc3ff', '#6fdc7a', '#c77dff'];

export function drawJugglingBall(ctx, x, y, i = 0, r = 4) {
  disc(ctx, x, y, r, OUTLINE); disc(ctx, x, y, r - 1, BALLS[i % BALLS.length]);
  rect(ctx, x - r + 2, y, r * 2 - 3, 1, '#ffffff');
  rect(ctx, x - 1, y - r + 2, 1, 1, '#ffffff');
}

// Balls going round above his hands
export function juggle(ctx, clock, n, { width = 17, height = 34, base = -26 } = {}) {
  for (let i = 0; i < n; i++) {
    const t = (clock * 0.8 + i / n) % 1;
    const over = t < 0.72;
    const k = over ? t / 0.72 : (t - 0.72) / 0.28;
    drawJugglingBall(ctx, Math.round((over ? -1 + 2 * k : 1 - 2 * k) * width), Math.round(base - (over ? 4 * k * (1 - k) * height : 0)), i, 3);
  }
}

export function drawCannonball(ctx, x, y, hot) {
  if (hot) { disc(ctx, x, y, 7, '#ff9b3d'); disc(ctx, x, y, 6, '#ffd36b'); }
  disc(ctx, x, y, 5, OUTLINE); disc(ctx, x, y, 4, '#3c3e4c'); rect(ctx, x - 2, y - 2, 2, 1, '#a5a9bb'); rect(ctx, x - 2, y - 1, 1, 1, '#a5a9bb');
}

// Points down at you. (x, y) is the wheel axle; `kick` 0 to 1 is the recoil.
export function drawCannon(ctx, x, y, { kick = 0, flash = false } = {}) {
  const d = y - Math.round(kick * 4);
  rect(ctx, x - 6, d - 9, 13, 17, OUTLINE); rect(ctx, x - 7, d + 5, 15, 5, OUTLINE); disc(ctx, x, d - 9, 5, OUTLINE);
  disc(ctx, x, d - 9, 4, '#4b4e5e'); rect(ctx, x - 5, d - 9, 11, 16, '#4b4e5e'); rect(ctx, x - 4, d - 9, 2, 15, '#8088a0');
  rect(ctx, x - 5, d - 3, 11, 1, GOLD); rect(ctx, x - 6, d + 6, 13, 3, '#666b80'); rect(ctx, x - 3, d + 7, 7, 2, '#0d0b12');
  for (const s of [-10, 8]) { rect(ctx, x + s - 1, y - 6, 5, 12, OUTLINE); rect(ctx, x + s, y - 5, 3, 10, '#9a6236'); rect(ctx, x + s, y - 1, 3, 2, '#5f3a20'); }
  if (flash) { disc(ctx, x, d + 15, 7, '#ff9b3d'); disc(ctx, x, d + 14, 5, '#ffe08a'); disc(ctx, x, d + 13, 2, '#ffffff'); }
}

// A guard in a big helmet and a small amount of armour. Origin: floor.
export function drawMinion(ctx, x, y, { step = 0, stab = 0 } = {}) {
  for (const s of [-1, 1]) { const up = Math.max(0, s * step); rect(ctx, x + s * 3 - 2, y - 5 - up, 5, 6, OUTLINE); rect(ctx, x + s * 3 - 1, y - 4 - up, 3, 4, '#5a6078'); }
  rect(ctx, x - 7, y - 15, 15, 12, OUTLINE); rect(ctx, x - 6, y - 14, 13, 10, BLUE); rect(ctx, x, y - 14, 7, 10, RED);
  rect(ctx, x - 2, y - 11, 5, 5, GOLD); rect(ctx, x - 1, y - 10, 1, 3, RED); rect(ctx, x - 1, y - 8, 3, 1, RED); // L, for Lark
  disc(ctx, x, y - 19, 7, OUTLINE); disc(ctx, x, y - 19, 6, '#aeb6ca'); rect(ctx, x - 4, y - 23, 3, 1, '#ffffff');
  rect(ctx, x - 6, y - 19, 13, 3, OUTLINE); rect(ctx, x - 4, y - 18, 2, 1, '#ffffff'); rect(ctx, x + 2, y - 18, 2, 1, '#ffffff');
  rect(ctx, x, y - 16, 1, 4, OUTLINE); rect(ctx, x - 1, y - 29, 3, 4, OUTLINE); rect(ctx, x, y - 29, 1, 3, RED);
  const h = Math.round(stab * 6);
  rect(ctx, x + 8 + h, y - 32, 3, 31, OUTLINE); rect(ctx, x + 9 + h, y - 27, 1, 25, '#9a6236'); rect(ctx, x + 8 + h, y - 31, 3, 5, '#dfe6ee');
  rect(ctx, x + 6, y - 12, 4 + h, 3, SKIN);
}

// `pressed` is the key that is down. Origin: the middle of its front edge.
export function drawKeyboard(ctx, x, y, { pressed = -1, bow = false } = {}) {
  rect(ctx, x - 25, y - 12, 51, 14, OUTLINE); rect(ctx, x - 24, y - 11, 49, 12, '#34324a'); rect(ctx, x - 24, y - 11, 49, 1, '#6d6a90');
  for (let i = 0; i < 12; i++) { const down = i === pressed; rect(ctx, x - 24 + i * 4 + 1, y - 7 + (down ? 1 : 0), 3, 7, down ? BALLS[i % 5] : '#ffffff'); }
  for (let i = 0; i < 11; i++) if (i % 7 !== 2 && i % 7 !== 6) rect(ctx, x - 20 + i * 4, y - 7, 2, 4, OUTLINE);
  for (let i = 0; i < 4; i++) rect(ctx, x - 20 + i * 4, y - 9, 2, 1, BALLS[i]);
  rect(ctx, x + 8, y - 10, 13, 2, '#8fe08a');
  if (bow) { rect(ctx, x - 1, y - 12, 4, 14, '#e5263c'); disc(ctx, x - 4, y - 14, 3, '#e5263c'); disc(ctx, x + 6, y - 14, 3, '#e5263c'); rect(ctx, x - 1, y - 15, 4, 4, '#ff7a86'); }
}

// Stilts from the floor up to `top`
export function drawStilts(ctx, top, { left = 0, right = 0 } = {}) {
  for (const [s, foot] of [[-1, left], [1, right]]) {
    const x = s * 6;
    limb(ctx, x, top, x + foot, 0, 5, OUTLINE); limb(ctx, x, top, x + foot, -1, 3, '#c98a4c');
    for (let k = 0.15; k < 1; k += 0.2) rect(ctx, Math.round(x + foot * k) - 1, Math.round(top * (1 - k)), 3, 2, k % 0.4 < 0.2 ? RED : BLUE);
    rect(ctx, x + foot - 4, -2, 9, 4, OUTLINE); rect(ctx, x + foot - 3, -1, 7, 2, '#15141c');
    rect(ctx, x - 4, top - 1, 9, 3, OUTLINE); rect(ctx, x - 3, top, 7, 1, GOLD);
  }
}

// A toy, unmistakably: bright plastic, orange tip, a hopper of gel. Grip at (x, y), points along `dir`.
export function drawGelBlaster(ctx, x, y, dir = 1) {
  const r = (dx, dy, w, h, c) => rect(ctx, dir > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, c);
  r(-7, -6, 26, 7, OUTLINE); r(-2, -12, 9, 8, OUTLINE); r(-2, 0, 6, 7, OUTLINE); r(17, -6, 5, 6, OUTLINE);
  r(-6, -5, 23, 5, '#2fa8ff'); r(-6, -5, 23, 1, '#9fdcff'); r(4, -3, 11, 2, '#ffffff'); r(-1, 0, 4, 6, '#1f6fc0'); r(18, -5, 3, 4, '#ff8a2a');
  r(-1, -11, 7, 6, '#c8f5ff'); for (const [a, b] of [[0, -8], [2, -9], [4, -8], [1, -7], [3, -7]]) r(a, b, 1, 1, '#35d07a');
}

export function drawGel(ctx, x, y, i = 0) { disc(ctx, x, y, 2, i % 2 ? '#1f9f5c' : '#1f7fc0'); rect(ctx, x - 1, y - 1, 2, 2, i % 2 ? '#7dffb0' : '#9fe6ff'); }

export function drawGrenade(ctx, x, y) {
  disc(ctx, x, y, 4, OUTLINE); disc(ctx, x, y, 3, '#5f7a3f'); rect(ctx, x - 1, y - 3, 1, 6, '#3f552a'); rect(ctx, x - 3, y, 6, 1, '#3f552a');
  rect(ctx, x - 1, y - 7, 4, 4, OUTLINE); rect(ctx, x, y - 6, 2, 2, '#c4c9d6'); rect(ctx, x + 3, y - 6, 2, 1, GOLD);
}

// Santa, with the keyboard he should not have brought. Origin: floor.
export function drawSanta(ctx, x, y, { clock = 0, gift = true } = {}) {
  const bob = Math.sin(clock * 6) > 0 ? 1 : 0;
  for (const s of [-1, 1]) { rect(ctx, x + s * 7 - 5, y - 9, 11, 11, OUTLINE); rect(ctx, x + s * 7 - 4, y - 8, 9, 9, '#23222e'); }
  const t = y + bob;
  disc(ctx, x, t - 24, 18, OUTLINE); disc(ctx, x, t - 24, 17, '#d42a3a'); rect(ctx, x - 16, t - 15, 33, 5, OUTLINE); rect(ctx, x - 15, t - 14, 31, 3, '#23222e');
  rect(ctx, x - 4, t - 16, 9, 7, OUTLINE); rect(ctx, x - 3, t - 15, 7, 5, GOLD); rect(ctx, x - 1, t - 13, 3, 1, '#23222e');
  rect(ctx, x - 2, t - 40, 5, 25, '#ffffff'); rect(ctx, x + 2, t - 40, 1, 24, '#d8dbe8');
  disc(ctx, x, t - 47, 10, OUTLINE); disc(ctx, x, t - 47, 9, SKIN);
  disc(ctx, x, t - 40, 10, OUTLINE); disc(ctx, x, t - 40, 9, '#ffffff'); disc(ctx, x, t - 33, 5, '#ffffff'); rect(ctx, x - 6, t - 34, 3, 1, '#d8dbe8'); rect(ctx, x + 3, t - 36, 4, 1, '#d8dbe8');
  rect(ctx, x - 6, t - 46, 13, 3, '#ffffff'); rect(ctx, x - 3, t - 42, 7, 3, '#8f2f3a'); disc(ctx, x, t - 47, 2, '#f0918a');
  for (const e of [-5, 3]) { rect(ctx, x + e, t - 51, 3, 1, OUTLINE); rect(ctx, x + e + 1, t - 52, 1, 1, OUTLINE); rect(ctx, x + e - 1, t - 54, 4, 1, '#ffffff'); }
  // Hat
  for (let i = 0; i < 12; i++) { const h = 10 - Math.floor(i * 0.7); const dx = Math.floor(i * i / 16); rect(ctx, x - h + dx - 1, t - 57 - i, h * 2 + 3, 2, OUTLINE); rect(ctx, x - h + dx, t - 57 - i, h * 2 + 1, 2, '#d42a3a'); }
  disc(ctx, x + 12, t - 66, 4, OUTLINE); disc(ctx, x + 12, t - 66, 3, '#ffffff');
  rect(ctx, x - 12, t - 59, 25, 6, OUTLINE); rect(ctx, x - 11, t - 58, 23, 4, '#ffffff');
  for (const s of [-1, 1]) { limb(ctx, x + s * 15, t - 31, x + s * 21, t - 18, 9, OUTLINE); limb(ctx, x + s * 15, t - 31, x + s * 21, t - 18, 7, '#d42a3a'); disc(ctx, x + s * 21, t - 16, 4, OUTLINE); disc(ctx, x + s * 21, t - 16, 3, '#2f7a44'); }
  if (gift) drawKeyboard(ctx, x, t - 14, { bow: true });
}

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
