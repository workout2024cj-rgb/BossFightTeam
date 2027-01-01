// Cameron's two rooms, painted once: a coffee shop on open mic night, and a temple in the clouds that is also a gym.
// What moves in them is in cam-ambience.js, which finds the panes, cups and bowls through the lists below.

import { CONFIG } from '../config.js';
import { drawMicStand, drawPlate } from './cam-props.js';
import { drawText } from './font.js';
import { OUTLINE, disc, limb, makeCanvas, rect as fill } from './pixels.js';
import { chance } from './scene-kit.js';
import { createStage } from './stage-kit.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;

export const CAFE_WINDOWS = [{ x: 24, y: 14, w: 25, h: 32 }, { x: 52, y: 14, w: 25, h: 32 }];
export const CAFE_STEAM = [{ x: 343, y: 33 }, { x: 374, y: 38 }, { x: 384, y: 38 }];
export const CAFE_STAGE = { x: 240, y: 92 };
export const BOWLS = [{ x: 168, y: 41 }, { x: 312, y: 41 }];

const planks = (rect, tones, seam) => {
  for (let y = top, r = 0; y < bottom; y += 9, r++) {
    for (let x = left - ((r * 41) % 74); x < right;) {
      const w = 62 + ((r * 17 + Math.abs(x)) % 30);
      const [a, b] = [Math.max(left, x), Math.min(right, x + w)];
      if (b > a) {
        const t = chance(r * 9 + x, 1);
        rect(a, y, b - a, 8, t > 0.68 ? tones[2] : t < 0.3 ? tones[0] : tones[1]); rect(a, y + 8, b - a, 1, seam); rect(b - 1, y, 1, 8, seam);
        if (t > 0.5) rect(a + 8, y + 3, Math.min(20, b - a - 9), 1, tones[0]);
      }
      x += w;
    }
  }
};
function plant(rect, x, y, size = 1) { // a monstera. It gets more light than he does.
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.36;
    const r = (9 + (i % 3) * 3) * size;
    const [lx, ly] = [Math.round(x + Math.cos(a) * r), Math.round(y - 3 + Math.sin(a) * r)];
    rect(lx - 4, ly - 2, 8, 5, OUTLINE); rect(lx - 3, ly - 3, 6, 7, OUTLINE); rect(lx - 3, ly - 1, 6, 3, i % 2 ? '#3f8a58' : '#2f6e4a'); rect(lx - 2, ly - 2, 4, 5, i % 2 ? '#4fa468' : '#3a8052'); rect(lx - 2, ly - 1, 2, 1, '#8ad48c');
  }
  rect(x - 6, y - 1, 13, 10, OUTLINE); rect(x - 5, y, 11, 8, '#d9785a'); rect(x - 5, y, 11, 2, '#f09a78'); rect(x + 3, y + 2, 3, 6, '#b0553e');
}

export function buildCoffeeShop() {
  const { canvas, ctx, rect, box, blend, pool, corners } = createStage('#3a2030');
  // Brick, painted over twice, and wood below it
  for (let y = 0, r = 0; y < 50; y += 5, r++) for (let x = -((r % 2) * 6); x < width; x += 12) { const t = chance(r * 50 + x, 3); rect(x, y, 11, 4, t > 0.75 ? '#8a4a4c' : t < 0.25 ? '#6a343e' : '#7a3f46'); rect(x, y, 11, 1, t > 0.6 ? '#a05c58' : '#86494c'); }
  rect(0, 46, width, 18, OUTLINE); rect(0, 47, width, 17, '#5a3530'); rect(0, 47, width, 2, '#8f5c44'); for (let x = 4; x < width; x += 20) { rect(x, 51, 16, 11, '#462824'); rect(x + 1, 52, 14, 9, '#64403a'); }

  // Two windows with a wet street in them
  box(21, 11, 59, 38, '#d9a468'); rect(21, 11, 59, 1, '#f5cd92'); rect(19, 49, 63, 4, OUTLINE); rect(20, 49, 61, 3, '#b87f4c');
  for (const { x, y, w, h } of CAFE_WINDOWS) {
    rect(x - 1, y - 1, w + 2, h + 2, OUTLINE);
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, ['#1c2450', '#24305f', '#2f3f72', '#3d4f82'][Math.floor((i / h) * 4)]);
    for (let k = 0; k < 5; k++) { const bx = x + k * 5; const t = 10 + Math.floor(chance(k, x) * 9); rect(bx, y + h - t, 5, t, '#141a3a'); for (let i = 2; i < t - 2; i += 3) if (chance(k * 7 + i, x) > 0.5) rect(bx + 1 + (i % 2) * 2, y + h - t + i, 1, 1, '#ffd36b'); }
    disc(ctx, x + 6, y + 23, 2, '#ff9fcb'); disc(ctx, x + 19, y + 20, 2, '#ffe08a'); rect(x, y + h - 2, w, 2, '#4a5a92');
  }
  // The menu. He wrote it. There was a vote.
  box(91, 9, 72, 40, '#c08a52'); rect(91, 9, 72, 1, '#e8b87e'); rect(93, 11, 68, 36, '#22332f'); rect(93, 11, 68, 1, '#31473f');
  drawText(ctx, 'MENU', 127, 13, '#ffe08a', { align: 'center' });
  [['OAT LATTE', '7', '#f4f0e4'], ['DECAF', 'NO', '#ff9fb0'], ['TAP WATER', '4', '#f4f0e4'], ['MY POEM', 'FREE', '#8fe0ff']].forEach(([item, price, color], i) => { drawText(ctx, item, 96, 20 + i * 7, color); drawText(ctx, price, 158, 20 + i * 7, '#ffe08a', { align: 'right' }); });

  // The stage: velvet, one microphone, and room for exactly one ego
  for (let x = 176; x < 304; x++) { const f = Math.sin(x * 0.55) + Math.sin(x * 0.23) * 0.4; rect(x, 0, 1, 54, f > 0.7 ? '#4b4a9c' : f > 0 ? '#3c3a82' : f > -0.7 ? '#2d2a66' : '#201d4e'); }
  for (const x of [173, 303]) { rect(x, 0, 4, 56, OUTLINE); rect(x + 1, 0, 2, 55, '#d9a468'); }
  rect(172, 0, 136, 5, OUTLINE); rect(172, 0, 136, 3, '#b87f4c'); rect(172, 0, 136, 1, '#e8b87e');
  box(206, 3, 68, 11, '#1a1230'); drawText(ctx, 'OPEN MIC', 241, 7, '#8a2f6a', { align: 'center' }); drawText(ctx, 'OPEN MIC', 240, 6, '#ff8fd0', { align: 'center' }); rect(206, 3, 68, 1, '#4fd8ff'); rect(206, 13, 68, 1, '#4fd8ff');
  pool(240, 52, 58, 46, [255, 226, 160], 0.5, { area: [177, 22, 126, 32] });
  rect(168, 53, 144, 12, OUTLINE); rect(169, 54, 142, 4, '#d09a60'); rect(169, 54, 142, 1, '#f2c68c'); rect(169, 58, 142, 6, '#7a4a30'); for (let x = 176; x < 308; x += 12) { rect(x, 58, 1, 6, '#5a3424'); disc(ctx, x + 5, 61, 1, '#ffe08a'); }
  drawMicStand(ctx, 240, 54);
  rect(260, 42, 13, 3, OUTLINE); rect(261, 42, 11, 2, '#c97a54'); for (const x of [261, 270]) rect(x, 45, 2, 9, OUTLINE); // the stool, for the sad ones
  rect(196, 40, 17, 14, OUTLINE); rect(197, 41, 15, 12, '#33303f'); disc(ctx, 204, 47, 4, '#1b1924'); disc(ctx, 204, 47, 2, '#5a566c'); rect(209, 42, 1, 1, '#ff5a5f'); // the amp is always on

  // The espresso bar
  for (const y of [13, 25]) { rect(318, y, 104, 3, OUTLINE); rect(319, y, 102, 2, '#c08a52'); }
  for (let i = 0; i < 12; i++) { const x = 322 + i * 8; const h = 6 + (i % 3); rect(x - 1, 13 - h, 7, h, OUTLINE); rect(x, 14 - h, 5, h - 1, ['#f2c94c', '#6fc3a0', '#e5788a', '#f4ead8', '#7a90d8'][i % 5]); rect(x, 14 - h, 1, h - 1, '#ffffff'); rect(x + 1, 16 - h, 3, 2, '#5a3530'); }
  for (let i = 0; i < 11; i++) { const x = 323 + i * 9; rect(x - 1, 19, 7, 6, OUTLINE); rect(x, 20, 5, 4, ['#ffffff', '#ffb0cf', '#a8e0f0'][i % 3]); rect(x + 6, 21, 1, 2, '#ffffff'); }
  rect(314, 44, 122, 21, OUTLINE); rect(315, 45, 120, 4, '#e8b87e'); rect(315, 45, 120, 1, '#ffe0ae'); rect(315, 49, 120, 15, '#3f6e68'); for (let x = 318; x < 434; x += 13) { rect(x, 51, 10, 11, '#2f5650'); rect(x + 1, 52, 8, 9, '#4d827a'); }
  rect(324, 29, 38, 16, OUTLINE); rect(325, 30, 36, 14, '#d8dce8'); rect(325, 30, 36, 2, '#ffffff'); rect(325, 40, 36, 4, '#9298ae'); rect(329, 34, 28, 5, '#3a3c4a'); for (const x of [333, 343, 353]) { rect(x - 1, 36, 3, 4, OUTLINE); rect(x, 40, 2, 3, '#ffffff'); } rect(327, 33, 2, 2, '#ff5a5f'); rect(357, 33, 2, 2, '#6dff9a');
  for (const x of [371, 381]) { rect(x - 1, 39, 8, 6, OUTLINE); rect(x, 40, 6, 4, '#ffffff'); rect(x, 40, 6, 1, '#8a5632'); }
  rect(396, 31, 36, 14, OUTLINE); rect(397, 32, 34, 12, '#bfe0e8'); rect(397, 38, 34, 1, '#e8f6fa'); for (let i = 0; i < 4; i++) { rect(399 + i * 8, 40, 6, 3, ['#d99a50', '#8a5632', '#ff9fc0', '#d99a50'][i]); rect(400 + i * 8, 34, 5, 3, ['#ffd3e0', '#d99a50', '#f0d080', '#8a5632'][i]); } rect(398, 33, 2, 9, '#ffffff');
  // Books nobody has finished
  box(443, 6, 36, 56, '#8a5632'); for (let s = 0; s < 4; s++) { const y = 8 + s * 14; rect(445, y, 32, 11, '#3a2024'); for (let x = 446, i = s * 9; x < 474; i++) { const w = 2 + Math.floor(chance(i, 7) * 3); const h = 7 + Math.floor(chance(i, 8) * 4); rect(x, y + 11 - h, w, h, ['#c2485a', '#4a7fb0', '#e0b04a', '#5a9a6a', '#8d6ac0', '#e8dcc8'][i % 6]); rect(x, y + 12 - h, w, 1, '#fff0d0'); x += w + 1; } }

  // The floor: warm, quiet and swept once a week
  planks(rect, ['#93643f', '#9d6c45', '#a6754c'], '#84573a');
  for (let y = 88; y <= 222; y++) { // a rug somebody's aunt made
    const half = Math.round(Math.sqrt(1 - ((y - 155) / 68) ** 2) * 146);
    const ring = (k) => Math.round(Math.sqrt(Math.max(0, 1 - ((y - 155) / (68 * k)) ** 2)) * 146 * k);
    if (!half) continue;
    for (const [k, c] of [[1, '#7e4e50'], [0.96, '#a6705e'], [0.88, '#8f5a58'], [0.84, '#9c6659'], [0.5, '#8f5a58'], [0.47, '#a26c5c']]) { const h = ring(k); if (h) rect(240 - h, y, h * 2, 1, c); }
    if (y % 3 === 0) { rect(240 - half - 2, y, 2, 1, '#c9a080'); rect(240 + half, y, 2, 1, '#c9a080'); }
  }
  pool(240, 100, 92, 52, [255, 220, 160], 0.24); pool(60, 78, 60, 40, [120, 140, 210], 0.16);
  blend([40, 16, 30], (x, y) => 0.5 * (1 - (y - top) / 7), { area: [left, top, right - left, 8] });

  // Round the edges: benches, a low wall, tables and too many plants
  for (const x of [0, right]) { rect(x, top, 16, height - top, '#4a2a2c'); for (let y = top; y < height; y += 22) { rect(x + 2, y + 1, 12, 19, OUTLINE); rect(x + 3, y + 2, 10, 17, '#a8506a'); rect(x + 3, y + 2, 10, 3, '#cc7288'); rect(x + 7, y + 9, 2, 2, '#7a3450'); } }
  rect(left - 1, top, 1, bottom - top, OUTLINE); rect(right, top, 1, bottom - top, OUTLINE);
  rect(0, bottom, width, height - bottom, '#4a2a2c'); rect(0, bottom, width, 1, OUTLINE); rect(0, bottom + 1, width, 2, '#c08a52'); rect(0, bottom + 3, width, 1, '#7a4a30');
  for (let x = 30; x < 460; x += 70) { rect(x - 1, 252, 50, 20, OUTLINE); rect(x, 253, 48, 18, '#4f8a88'); rect(x, 253, 48, 3, '#7cbab2'); rect(x + 23, 256, 2, 15, '#35645f'); for (const k of [6, 40]) { rect(x + k, 257, 6, 6, ['#f2c94c', '#ff9fc0'][(x / 70 + k) & 1]); } }
  for (const [x, c] of [[88, '#ffffff'], [158, '#ffb0cf'], [298, '#a8e0f0'], [368, '#ffffff']]) { disc(ctx, x + 1, 259, 9, OUTLINE); disc(ctx, x + 1, 258, 8, '#c08a52'); disc(ctx, x, 257, 6, '#d9a468'); rect(x - 2, 254, 6, 5, OUTLINE); rect(x - 1, 255, 4, 3, c); rect(x - 1, 255, 4, 1, '#8a5632'); }
  for (const [x, y] of [[8, 246], [472, 246], [240, 258], [172, 47], [308, 47]]) plant(rect, x, y, x === 172 || x === 308 ? 0.7 : 1);
  corners([46, 18, 36], 0.42);
  return canvas;
}

// --- The temple ---

const MARBLE = ['#6f6a94', '#9a95bd', '#c4c0dc', '#e9e6f4', '#ffffff'];
const AU = ['#7a4a14', '#a86a14', '#d9972a', '#f4bf45', '#ffe08a', '#fff6cc'];
const IRON = ['#22222e', '#3d3f50', '#6a6e84'];

function cloudBank(rect, seed, y, tones, n = 16, big = 1) {
  for (const [k, tone] of tones.entries()) for (let i = 0; i < n; i++) {
    const [cx, r] = [Math.round(((i + chance(i, seed)) / n) * (width + 60) - 30), Math.round((7 + chance(i, seed + 1) * 9) * big) - k * 2];
    const cy = y + Math.round(chance(i, seed + 2) * 6) - k * 2;
    for (let d = -r; d <= r; d++) { const half = Math.round(Math.sqrt(r * r - d * d) * 1.5); rect(cx - half - k, cy + d, half * 2, 1, tone); }
  }
}

// Lit per pixel, like the museum would. Six golds, no apologies.
function statue(ctx, cx, y0) {
  const H = 48;
  const width = (v) => (v < 0.06 ? 7 + v * 60 : v < 0.2 ? 22 + (v - 0.06) * 30 : v < 0.45 ? 26.5 - (v - 0.2) * 18 : v < 0.8 ? 22 - (v - 0.45) * 9 : 19 + (v - 0.8) * 10);
  const bump = (x, y, bx, by, rx, ry, h) => { const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2; return d < 1 ? h * Math.sqrt(1 - d) : 0; };
  const z = (x, y) => {
    const w = width(y / H);
    if (Math.abs(x) > w) return -9;
    let h = 8 * Math.sqrt(1 - (x / (w + 1)) ** 2);
    for (const s of [-1, 1]) {
      h += bump(x, y, s * 10, 12, 10, 6.5, 5); // pectorals
      h += bump(x, y, s * 22, 7, 6, 7, 3); // what is left of the shoulders
      for (let r = 0; r < 4; r++) h += bump(x, y, s * 5, 22.5 + r * 6.2, 4.8, 3.3, 3.6); // THE abs
      for (let r = 0; r < 3; r++) h += bump(x, y, s * 15.5, 23 + r * 6, 4.5, 3.2, 2); // the ones beside the abs
    }
    return h;
  };
  for (let y = 0; y < H; y++) for (let x = -31; x <= 31; x++) {
    const h = z(x, y);
    if (h < -8) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => y + b >= 0 && y + b < H && z(x + a, y + b) > -8)) fill(ctx, cx + x, y0 + y, 1, 1, OUTLINE); continue; }
    const near = (v) => (v < -8 ? h - 3 : v);
    const [dx, dy] = [near(z(x + 1, y)) - near(z(x - 1, y)), near(z(x, y + 1)) - near(z(x, y - 1))];
    const n = Math.hypot(dx, dy, 2);
    const light = (dx * 0.5 + dy * 0.62 + 2 * 0.6) / n;
    fill(ctx, cx + x, y0 + y, 1, 1, AU[light < 0 ? 0 : light < 0.3 ? 1 : light < 0.55 ? 2 : light < 0.78 ? 3 : light < 0.93 ? 4 : 5]);
  }
}

function column(rect, x, y0, y1) {
  rect(x - 9, y0, 19, y1 - y0, OUTLINE);
  for (let i = -7; i <= 8; i++) rect(x + i - 0, y0, 1, y1 - y0, i < -5 ? MARBLE[2] : i > 5 ? MARBLE[0] : (i + 20) % 4 === 0 ? MARBLE[1] : i < 0 ? MARBLE[4] : i < 4 ? MARBLE[3] : MARBLE[2]);
  rect(x - 11, y0, 23, 6, OUTLINE); rect(x - 10, y0 + 1, 21, 4, MARBLE[3]); rect(x - 10, y0 + 1, 21, 1, MARBLE[4]); rect(x - 9, y0 + 6, 19, 2, AU[3]); rect(x - 9, y0 + 6, 19, 1, AU[5]);
  rect(x - 11, y1 - 7, 23, 8, OUTLINE); rect(x - 10, y1 - 6, 21, 3, MARBLE[3]); rect(x - 10, y1 - 6, 21, 1, MARBLE[4]); rect(x - 10, y1 - 3, 21, 3, MARBLE[1]);
}
function dumbbells(rect, x, w) {
  for (const y of [36, 48, 60]) {
    rect(x - 1, y, w + 2, 4, OUTLINE); rect(x, y + 1, w, 2, IRON[2]);
    const size = y === 60 ? 5 : y === 48 ? 4 : 3;
    for (let k = x + 2; k + size * 2 + 5 <= x + w; k += size * 2 + 6) { rect(k - 1, y - size * 2 + 1, size * 2 + 6, size * 2 - 1, OUTLINE); rect(k, y - size * 2 + 2, size, size * 2 - 3, IRON[1]); rect(k + size + 4, y - size * 2 + 2, size, size * 2 - 3, IRON[1]); rect(k, y - size * 2 + 2, size, 1, AU[3]); rect(k + size + 4, y - size * 2 + 2, size, 1, AU[3]); rect(k + size, y - size, 4, 2, '#c9cede'); }
  }
  for (const s of [x - 2, x + w]) { rect(s - 1, 28, 4, 36, OUTLINE); rect(s, 29, 2, 35, IRON[2]); }
}

export function buildTemple() {
  const { canvas, ctx, rect, blend, pool, corners } = createStage('#8f8ac0');
  const sky = ['#6a78c8', '#7f8ad2', '#9a9cdc', '#bcaee0', '#dcc0dc', '#f2d0d0'];
  sky.forEach((c, i) => { rect(0, i * 9, width, 20, c); if (i) for (let x = 0; x < width; x += 2) rect(x, i * 9 - 1, 1, 1, c); });
  cloudBank(rect, 3, 50, ['#a79ccc', '#d4c8e6', '#fff4f0'], 17);

  // Marble underfoot: mid-tone and quiet, because somebody has to read the floor
  const tile = 32;
  rect(left, top, right - left, bottom - top, '#7f7a9c');
  for (let y = top, r = 0; y < bottom; y += tile, r++) for (let x = left, c = 0; x < right; x += tile, c++) {
    const [w, h] = [Math.min(tile, right - x) - 1, Math.min(tile, bottom - y) - 1];
    rect(x, y, w, h, (r + c) % 2 ? '#8984a6' : '#8f8aab'); rect(x, y, w, 1, '#9994b4'); rect(x, y, 1, h, '#9994b4');
    let vx = x + 4 + chance(r * 20 + c, 1) * 20; // veins
    for (let k = 3; k < h - 3; k++) { vx += (chance(r * 9 + c * 31 + k, 4) - 0.4) * 2.2; if (vx > x + 1 && vx < x + w - 2 && k % 7) rect(Math.round(vx), y + k, 1, 1, (r + c) % 2 ? '#7f7a9e' : '#9893b3'); }
  }
  for (let i = 0; i < 260; i++) { const a = (i / 260) * Math.PI * 2; for (const [rx, ry, c] of [[92, 58, '#a89468'], [88, 55, '#7a7598']]) rect(Math.round(240 + Math.cos(a) * rx), Math.round(154 + Math.sin(a) * ry), 2, 1, c); }
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; const [x, y] = [Math.round(240 + Math.cos(a) * 80), Math.round(154 + Math.sin(a) * 49)]; rect(x - 1, y, 4, 2, '#7a7598'); rect(x + 1, y - 1, 2, 1, '#9c97b6'); } // laurels, of course
  for (const [x0, y0, x1, y1] of [[left + 5, top + 5, right - 6, top + 5], [left + 5, bottom - 6, right - 6, bottom - 6]]) { rect(x0, y0, x1 - x0, 1, '#a89468'); for (let x = x0 + 3; x < x1 - 6; x += 9) { rect(x, y0 + 2, 6, 1, '#a89468'); rect(x, y0 + 2, 1, 3, '#a89468'); rect(x + 3, y1 + 4, 3, 1, '#a89468'); } }
  for (const x of [left + 5, right - 6]) rect(x, top + 5, 1, bottom - top - 10, '#a89468');
  pool(240, 150, 190, 92, [200, 190, 214], 0.2);
  blend([44, 36, 80], (x, y) => 0.55 * (1 - (y - top) / 8), { area: [left, top, right - left, 9] });

  // The world ends at the balustrade. It is a long way down.
  for (const x of [0, right]) { for (let y = top; y < height; y++) rect(x, y, 16, 1, y < 130 ? '#dcc0dc' : y < 200 ? '#bcaee0' : '#9a9cdc'); for (let i = 0; i < 12; i++) { const cy = top + i * 18 + Math.round(chance(i, x) * 8); for (const [r, c] of [[8, '#a79ccc'], [7, '#d4c8e6'], [5, '#fff4f0']]) for (let d = -r; d <= r; d++) { const h = Math.round(Math.sqrt(r * r - d * d)); const cx = x + 4 + Math.round(chance(i, 9) * 8); const a = Math.max(x, cx - h); rect(a, cy + d, Math.min(x + 16, cx + h) - a, 1, c); } } }
  rect(0, bottom, width, height - bottom, '#9a9cdc'); cloudBank(rect, 8, bottom + 24, ['#a79ccc', '#d4c8e6', '#fff4f0'], 20);
  const rail = (x, y, w, h) => { rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, MARBLE[2]); rect(x, y, w, 1, MARBLE[4]); rect(x, y + h - 1, w, 1, MARBLE[0]); };
  for (let x = 18; x < 470; x += 12) { rect(x - 1, bottom + 4, 7, 9, OUTLINE); rect(x, bottom + 4, 5, 8, MARBLE[1]); rect(x + 1, bottom + 5, 2, 6, MARBLE[3]); }
  rail(8, bottom, 464, 4); rail(8, bottom + 12, 464, 4);
  rail(left - 5, top, 4, bottom - top); rail(right + 1, top, 4, bottom - top);
  for (const x of [13, 467]) for (const y of [bottom + 2, 150]) { disc(ctx, x, y, 6, OUTLINE); disc(ctx, x, y, 5, AU[2]); disc(ctx, x - 1, y - 1, 3, AU[4]); rect(x - 2, y - 3, 2, 1, AU[5]); }
  corners([48, 40, 92], 0.4);
  return canvas;
}

// Stands in front of the clouds that drift by, so renderer.js draws it after them
export function buildTempleFront() {
  const { canvas, ctx } = makeCanvas(width, top + 2);
  const rect = (x, y, w, h, color) => fill(ctx, x, y, w, h, color);
  for (const x of [20, 91, 155, 325, 389, 460]) column(rect, x, 5, 63);
  dumbbells(rect, 34, 44); dumbbells(rect, 402, 44);
  // The altar. People have left offerings.
  for (const x of [103, 139]) { rect(x - 1, 14, 6, 50, OUTLINE); rect(x, 15, 4, 49, AU[2]); rect(x, 15, 1, 49, AU[4]); for (let y = 20; y < 60; y += 5) rect(x + 2, y, 1, 2, AU[0]); rect(x - 2, 29, 9, 4, OUTLINE); rect(x - 1, 30, 7, 2, AU[4]); }
  rect(103, 13, 41, 5, OUTLINE); rect(104, 14, 39, 3, AU[3]); rect(104, 14, 39, 1, AU[5]);
  rect(80, 26, 86, 4, OUTLINE); rect(81, 27, 84, 2, '#dfe4f2'); for (const x of [89, 157]) for (const [d, h] of [[x < 120 ? -4 : 4, 7], [0, 11]]) { rect(x + d - 2, 28 - h, 5, h * 2 + 1, OUTLINE); rect(x + d - 1, 29 - h, 3, h * 2 - 1, IRON[1]); rect(x + d - 1, 29 - h, 1, h * 2 - 1, IRON[2]); rect(x + d - 1, 31 - h, 3, 1, AU[3]); }
  rect(106, 53, 35, 11, OUTLINE); rect(107, 54, 33, 9, MARBLE[2]); rect(107, 54, 33, 2, MARBLE[4]); rect(107, 60, 33, 3, MARBLE[1]); for (const [x, c] of [[111, '#ffffff'], [121, '#8a5632'], [131, '#ff9fc0']]) { rect(x - 1, 46, 7, 8, OUTLINE); rect(x, 48, 5, 5, c); rect(x + 1, 47, 3, 1, '#e5364f'); }
  // A tree that grows plates, and kettlebells under it
  rect(354, 12, 5, 52, OUTLINE); rect(355, 13, 3, 51, IRON[2]); rect(355, 13, 1, 51, '#a5acc4');
  for (const [x, y, r] of [[344, 24, 8], [369, 24, 8], [343, 44, 9], [370, 44, 9]]) drawPlate(ctx, x, y, x, r);
  for (const x of [338, 356, 374]) { rect(x - 3, 50, 7, 5, OUTLINE); rect(x - 2, 51, 5, 1, IRON[2]); disc(ctx, x, 58, 5, OUTLINE); disc(ctx, x, 58, 4, IRON[1]); rect(x - 2, 55, 2, 2, IRON[2]); rect(x - 4, 58, 9, 1, AU[3]); }

  rect(0, 0, width, 6, OUTLINE); rect(0, 0, width, 5, MARBLE[2]); rect(0, 4, width, 1, AU[3]); for (let x = 2; x < width; x += 8) { rect(x, 1, 4, 2, MARBLE[3]); rect(x + 4, 1, 1, 2, MARBLE[0]); }

  // What everybody came for
  for (let i = 0; i < 18; i++) { const a = Math.PI + (i / 17) * Math.PI; limb(ctx, 240 + Math.cos(a) * 34, 34 + Math.sin(a) * 26, 240 + Math.cos(a) * (i % 2 ? 44 : 54), 34 + Math.sin(a) * (i % 2 ? 32 : 38), 2, i % 2 ? AU[2] : AU[4]); } // rays, in gold, obviously
  rect(203, 51, 75, 14, OUTLINE); rect(204, 52, 73, 12, MARBLE[2]); rect(204, 52, 73, 2, MARBLE[4]); rect(204, 61, 73, 3, MARBLE[0]);
  statue(ctx, 240, 4);
  rect(219, 54, 43, 9, OUTLINE); rect(220, 55, 41, 7, AU[2]); rect(220, 55, 41, 1, AU[5]); drawText(ctx, 'THE ABS', 241, 56, '#4a2a08', { align: 'center' });

  for (const { x, y } of BOWLS) { // chalk bowls, on fire, as the gods intended
    for (const s of [-1, 1]) { limb(ctx, x + s * 2, y + 7, x + s * 7, 63, 3, OUTLINE); limb(ctx, x + s * 2, y + 7, x + s * 7, 63, 1, AU[3]); }
    for (let i = 0; i < 8; i++) { const h = Math.round(Math.sqrt(1 - (i / 8.5) ** 2) * 10); rect(x - h - 1, y + i, h * 2 + 3, 2, OUTLINE); rect(x - h, y + i, h * 2 + 1, 1, i < 2 ? AU[4] : i < 5 ? AU[3] : AU[1]); rect(x - h + 1, y + i, 2, 1, AU[5]); }
    rect(x - 8, y - 1, 17, 2, '#f4f0ff'); rect(x - 5, y - 2, 9, 1, '#ffffff');
  }
  return canvas;
}
