// The three places KJ Lark fights in, each drawn once. Scenery stays on the back wall.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc } from './pixels.js';
import { BALLS, drawCannon } from './kj-props.js';
import { createStage } from './stage-kit.js';

const { width } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const CENTER = { align: 'center' };

export const CANNONS = [96, 168, 312, 384]; // where they stand along the wall
export const BALCONY = 49; // he stands here, behind the railing
export const WEAK_WALL = { x: 214, y: 45, w: 52, h: 19 }; // the cracked part, under his balcony

// In front of him, so it is drawn again after him
export function drawRailing(ctx) {
  const bar = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  for (let x = 217; x < 264; x += 6) { bar(x - 1, 36, 5, 8, OUTLINE); bar(x, 36, 3, 8, '#a3a9c2'); }
  bar(214, 33, 52, 5, OUTLINE); bar(214, 34, 52, 3, '#dfe3f2'); bar(214, 36, 52, 1, '#8a8fa8');
  bar(214, 43, 52, 3, OUTLINE); bar(214, 44, 52, 1, '#c9826a');
}

export function buildCastle() {
  const stage = createStage('#1a2140');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  blend([255, 170, 120], (x, y) => y / 40, { area: [0, 0, width, 30], steps: 8 });
  for (const [x, w] of [[30, 34], [330, 46], [420, 28], [120, 24]]) rect(x, 9, w, 2, '#f5b79a');
  // The wall, with teeth
  const stone = (x0, y0, x1, y1, c, light, dark) => {
    rect(x0, y0, x1 - x0, y1 - y0, c);
    for (let y = y0, r = 0; y < y1; y += 7, r++) for (let x = x0 - (r % 2) * 8; x < x1; x += 16) {
      const a = Math.max(x0, x); const w = Math.min(x1, x + 15) - a;
      if (w > 0) { rect(a, y, w, 1, light); if ((x * 3 + r * 5) % 7 === 0) rect(a, y + 1, w, 5, light); }
      if (x + 15 < x1 && x + 15 >= x0) rect(x + 15, y, 1, 7, dark);
      if (w > 0) rect(a, y + 6, w, 1, dark);
    }
  };
  for (let x = 0; x < width; x += 22) if (x < 190 || x > 276) { rect(x - 1, 17, 15, 12, OUTLINE); stone(x, 18, x + 13, 28, '#8a8fa8', '#a3a9c2', '#6b7089'); }
  rect(0, 27, width, 1, OUTLINE); stone(0, 28, width, top, '#7d829c', '#9298b2', '#5f647d');
  // Two towers around the balcony he shouts from
  for (const x of [186, 266]) {
    rect(x - 1, 5, 30, 60, OUTLINE); stone(x, 6, x + 28, top, '#8a8fa8', '#a3a9c2', '#676c86');
    for (let k = 0; k < 3; k++) box(x + k * 10, 1, 7, 6, '#a3a9c2');
    box(x + 10, 16, 8, 13, '#1b1e33'); rect(x + 13, 16, 2, 13, '#ffcf5a'); rect(x + 10, 21, 8, 1, '#ffcf5a');
    rect(x + 6, 33, 16, 24, OUTLINE); rect(x + 7, 33, 14, 21, x < 200 ? '#b81f33' : '#2444b8'); for (let k = 0; k < 7; k++) rect(x + 7 + k * 2, 54 - (k % 2), 1, 2, OUTLINE);
    drawText(ctx, 'L', x + 14, 38, '#ffcf5a', { align: 'center', scale: 2 });
  }
  rect(214, 0, 52, 46, '#2a2f52'); rect(214, 0, 6, 46, '#7d1424'); rect(260, 0, 6, 46, '#7d1424'); rect(216, 0, 1, 46, '#c2374a'); rect(262, 0, 1, 46, '#c2374a');
  drawRailing(ctx);
  // The part of the wall nobody repaired
  const { x: wx, y: wy, w, h } = WEAK_WALL;
  stone(wx, wy, wx + w, top, '#9a8a80', '#b3a294', '#74665f');
  for (const [a, b, n, d] of [[28, 0, 7, 1], [32, 6, 6, -1], [28, 12, 6, 1], [16, 1, 5, -1], [38, 9, 8, 1]]) for (let i = 0; i < n; i++) rect(wx + a + Math.round(i * 0.8) * d, wy + b + i, 2, 1, '#2b2230');
  box(wx + 3, wy + h - 9, 21, 7, '#ffe08a'); drawText(ctx, 'Fix', wx + 14, wy + h - 8, '#7a2a20', CENTER);
  for (const x of [24, 442]) { rect(x + 4, 42, 4, 12, '#6b4a2c'); disc(ctx, x + 5, 40, 5, '#ff8a2a'); disc(ctx, x + 5, 39, 3, '#ffe08a'); }
  for (const x of CANNONS) drawCannon(ctx, x, 24);
  // Courtyard: cobbles, and grass where nobody walks
  stage.floor('#5e6256', ['#565a4f', '#676b5e', '#4f5a47']);
  for (let y = top, r = 0; y < bottom; y += 12, r++) for (let x = left - (r % 2) * 9; x < right; x += 18) { const a = Math.max(left, x); const q = Math.min(right, x + 16) - a; if (q > 0) { rect(a, y, q, 1, '#6b6f62'); rect(a, y + 11, q, 1, '#4b4f45'); } if (x + 17 < right && x + 17 > left) rect(x + 17, y, 1, 11, '#4e5248'); }
  for (let i = 0; i < 90; i++) { const x = left + ((i * 131) % 440); const y = i % 3 ? bottom - 2 - (i % 9) : top + (i % 5); rect(x, y, 2 + (i % 3), 1, i % 2 ? '#5f8a4c' : '#4a7040'); }
  // A red carpet, for one
  rect(218, top, 44, 74, '#7a2434'); rect(218, top, 2, 74, '#c9a24a'); rect(260, top, 2, 74, '#c9a24a'); for (let x = 219; x < 262; x += 3) rect(x, top + 74, 1, 3, '#c9a24a');
  pool(240, 150, 210, 90, [255, 214, 170], 0.14); blend([20, 22, 48], (x, y) => 0.4 * (1 - (y - top) / 16)); stage.corners([18, 20, 40], 0.45);
  for (const x of [0, right + 4]) for (let y = top; y < 270; y += 9) { rect(x, y, 12, 8, y % 2 ? '#4e6e3e' : '#456237'); rect(x + (y % 7), y + 2, 4, 1, '#6d9455'); }
  stage.frame('#3d4259'); rect(0, bottom + 4, width, 26, '#456237'); for (let i = 0; i < 80; i++) rect((i * 53) % width, bottom + 6 + ((i * 7) % 20), 3, 1, '#5f8a4c');
  return canvas;
}

export function buildBigTop() {
  const stage = createStage('#1d1230');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  for (let x = -480; x < 960; x += 24) for (let y = 0; y < 40; y++) { const k = 240 + (x - 240) * (0.35 + y / 62); if (((x + 480) / 24) % 2) rect(Math.round(k), y, Math.ceil(24 * (0.35 + y / 62)), 1, '#c7384a'); else rect(Math.round(k), y, Math.ceil(24 * (0.35 + y / 62)), 1, '#f2e3cf'); }
  blend([30, 14, 50], (x, y) => 0.75 - y / 90, { area: [0, 0, width, 40], steps: 10 });
  rect(0, 40, width, 24, '#2a1a3e');
  // A crowd that came for the snacks
  for (let r = 0; r < 2; r++) for (let i = 0; i < 44; i++) { const x = i * 11 + r * 5; const y = 45 + r * 8; disc(ctx, x, y, 4, ['#4a3566', '#3d2c57', '#574075'][(i * 5 + r) % 3]); if (i % 6 === r) { rect(x - 1, y - 6, 3, 3, '#ffd24a'); } }
  rect(0, 60, width, 4, '#8f2434'); rect(0, 60, width, 1, '#ffcf5a');
  for (let i = 0; i < 24; i++) { const x = i * 20 + 8; const y = 6 + Math.round(Math.sin((i / 23) * Math.PI) * 9); rect(x, y, 3, 3, '#fff3c0'); rect(x + 1, y - 2, 1, 2, '#6d5a3a'); }
  box(196, 20, 88, 22, '#ffcf5a'); rect(198, 22, 84, 18, '#7a1f36'); drawText(ctx, 'The amazing', 240, 24, '#ffe9a8', CENTER); drawText(ctx, 'LARK', 240, 32, '#ffffff', CENTER);
  for (let x = 199; x < 283; x += 6) { rect(x, 20, 2, 2, '#ffffff'); rect(x, 40, 2, 2, '#ffffff'); }
  stage.floor('#86623f', ['#7d5a39', '#93704b', '#75542f']);
  blend([190, 60, 70], (x, y) => { const d = Math.hypot(x - 240, (y - 154) * 2.35); return d > 196 && d < 206 ? 0.55 : d > 188 && d < 191 ? 0.3 : 0; }, { steps: 12 });
  const star = (x, y) => { const a = Math.atan2((y - 154) * 1.3, x - 240); const slice = (((a + Math.PI / 2) / (Math.PI * 0.4)) + 10) % 1; return Math.hypot(x - 240, (y - 154) * 1.3) < 74 * Math.cos(Math.PI * 0.4) / Math.cos(Math.PI * 0.4 - Math.min(slice, 1 - slice) * Math.PI * 0.4); };
  blend([238, 202, 110], (x, y) => (star(x, y) ? 0.3 : 0), { steps: 20 });
  for (const x of [120, 360]) pool(x, 150, 110, 80, [255, 240, 200], 0.2);
  blend([20, 10, 30], (x, y) => 0.45 * (1 - (y - top) / 14)); stage.corners([24, 10, 34], 0.6);
  for (const x of [0, right + 4]) for (let y = top; y < 270; y += 16) { rect(x, y, 12, 16, (y / 16) % 2 < 1 ? '#c7384a' : '#f2e3cf'); }
  stage.frame('#5a1c2c', '#ffcf5a');
  for (let i = 0; i < 26; i++) { rect(4 + i * 19, bottom + 8, 10, 8, i % 2 ? '#c7384a' : '#f2e3cf'); disc(ctx, 9 + i * 19, bottom + 20, 2, BALLS[i % 5]); }
  return canvas;
}

export function buildBeach() {
  const stage = createStage('#0e1626');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  blend([58, 92, 130], (x, y) => y / 44, { area: [0, 0, width, 36], steps: 10 });
  for (let i = 0; i < 40; i++) rect((i * 83) % width, (i * 7) % 24, 1, 1, i % 4 ? '#8fa8c8' : '#ffffff');
  disc(ctx, 402, 13, 8, '#f4efd8'); disc(ctx, 399, 11, 2, '#d8d0b4'); disc(ctx, 405, 16, 1, '#d8d0b4');
  // The sea, which is where the shark lives
  rect(0, 34, width, 30, '#1c4a66'); for (let i = 0; i < 90; i++) rect((i * 67) % width, 35 + ((i * 5) % 24), 5 + (i % 6), 1, i % 3 ? '#2a6684' : '#4d93ac');
  for (let i = 0; i < 12; i++) rect(388 + ((i * 7) % 22), 36 + i * 2, 12 - (i % 5), 1, '#cfd8c0');
  for (let i = 0; i < 9; i++) rect(150 - i, 40 + i, 3 + i, 1, '#142c40'); rect(136, 49, 26, 1, '#9fd0dc'); // just a fin
  // A destroyer, doing its best
  rect(262, 36, 84, 8, '#2b3546'); rect(268, 43, 72, 2, '#1a2230'); rect(284, 27, 32, 9, '#38445a'); rect(296, 17, 8, 10, '#2b3546'); rect(299, 8, 1, 9, '#6b7a94'); rect(326, 32, 9, 4, '#38445a'); rect(334, 33, 11, 1, '#6b7a94'); for (const x of [288, 294, 306]) rect(x, 30, 2, 2, '#ffd36b');
  for (let x = 0; x < width; x += 7) rect(x, 58 + (x % 3), 7, 6, '#9fc4c8'); for (let x = 0; x < width; x += 9) rect(x, 61 + (x % 2), 8, 3, '#e8f4ee');
  stage.floor('#8a7d63', ['#80735a', '#978a6e', '#776a52']);
  for (let i = 0; i < 70; i++) rect(left + ((i * 113) % 436), top + 8 + ((i * 37) % 166), 7 + (i % 6), 1, i % 2 ? '#7c6f57' : '#968970');
  blend([64, 84, 92], (x, y) => 0.55 * (1 - (y - top) / (13 + Math.sin(x / 17) * 4)));
  blend([214, 224, 200], (x, y) => { const d = Math.hypot(x - 240, (y - 154) * 1.2); return d > 58 && d < 61 || (Math.abs(x - 226) < 3 || Math.abs(x - 254) < 3 || Math.abs(y - 154) < 2.5) && Math.abs(x - 240) < 17 && Math.abs(y - 154) < 24 ? 0.28 : 0; }, { steps: 20 }); // a helipad, for the helicopter he does not have
  pool(390, top + 10, 120, 90, [200, 220, 235], 0.22); pool(240, 160, 200, 90, [226, 214, 176], 0.1); stage.corners([10, 18, 32], 0.55);
  for (const x of [0, right + 4]) { rect(x, top, 12, 206, '#6d6149'); for (let y = top; y < 262; y += 5) rect(x + (y % 4), y, 6, 1, '#80735a'); }
  for (const [x, y] of [[0, 90], [0, 104], [0, 118], [464, 180], [464, 194], [464, 208], [0, 214], [464, 84]]) { box(x + 1, y, 13, 10, '#a08f68'); rect(x + 1, y, 13, 2, '#bfae86'); rect(x + 3, y + 5, 9, 1, '#7d6d4c'); }
  box(20, 40, 30, 23, '#5c6b46'); rect(20, 40, 30, 3, '#7d8f60'); rect(33, 40, 3, 23, '#465336'); drawText(ctx, 'Snacks', 35, 48, '#dfe6c0', CENTER);
  rect(438, 20, 2, 44, '#6b7a94'); box(410, 22, 27, 14, '#1b2440'); drawText(ctx, 'KJ', 424, 26, '#e8dcc0', CENTER);
  stage.frame('#5d533e'); rect(0, bottom + 4, width, 26, '#6d6149'); for (let i = 0; i < 60; i++) rect((i * 59) % width, bottom + 6 + ((i * 11) % 18), 6, 1, '#80735a');
  return canvas;
}
