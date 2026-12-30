// The other three places Christian fights in, each drawn once. Scenery stays on the back
// wall; what lies on the floor is flat, at the edges, and below the markers.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, makeCanvas, rect as fill } from './pixels.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const CENTER = { align: 'center' };

function begin(back, floor, specks, edge) {
  const { canvas, ctx } = makeCanvas(width, height);
  const rect = (x, y, w, h, color) => fill(ctx, x, y, w, h, color);
  const box = (x, y, w, h, color) => { rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, color); };
  rect(0, 0, width, height, back);
  rect(left, top, right - left, bottom - top, floor);
  for (let i = 0; i < 420; i++) rect(left + ((i * 97) % (right - left)), top + ((i * 53) % (bottom - top)), 1 + (i % 2), 1, specks[i % specks.length]);
  const frame = () => {
    rect(left - 4, top - 3, right - left + 8, 3, edge);
    rect(left - 4, top, 4, bottom - top + 4, edge);
    rect(right, top, 4, bottom - top + 4, edge);
    rect(left - 4, bottom, right - left + 8, 4, edge);
  };
  return { canvas, ctx, rect, box, frame };
}

export function buildGym() {
  const { canvas, ctx, rect, box, frame } = begin('#0c0b10', '#2c2c33', ['#26262c', '#34343c', '#4d4526'], '#17161b');
  rect(left - 4, 0, right - left + 8, top, '#1d1c24');
  rect(left - 4, 38, right - left + 8, 2, '#ffb52e');
  // Mirrors, so he never has to be alone
  for (let x = 18; x < 104; x += 30) {
    box(x, 5, 26, 30, '#3d4a5c');
    for (let i = 0; i < 12; i++) rect(x + 5 + i, 24 - i, 3, 1, '#5c6f88');
  }
  box(386, 6, 72, 26, '#ffb52e');
  drawText(ctx, 'No pain', 422, 11, '#1d1c24', CENTER);
  drawText(ctx, 'No parking', 422, 20, '#1d1c24', CENTER);
  // Dumbbell rack
  box(24, 46, 92, 4, '#6b6f80');
  box(24, 57, 92, 4, '#6b6f80');
  for (let i = 0; i < 7; i++) for (const y of [41, 52]) {
    const x = 27 + i * 13;
    rect(x, y, 10, 6, OUTLINE);
    rect(x + 3, y + 2, 4, 2, '#c4c9d6');
    rect(x + 1, y + 1, 2, 4, i % 2 ? '#d1364b' : '#3f74d1'); rect(x + 7, y + 1, 2, 4, i % 2 ? '#d1364b' : '#3f74d1');
  }
  // Bench press, never wiped down
  box(170, 53, 46, 6, '#8f2c3b');
  for (const x of [173, 210]) rect(x, 59, 3, 5, '#6b6f80');
  rect(160, 45, 66, 2, '#c4c9d6');
  for (const x of [160, 222]) { rect(x - 1, 40, 5, 12, OUTLINE); rect(x, 41, 3, 10, '#d1364b'); }
  // Treadmill with laundry on it, like every treadmill
  box(262, 58, 40, 4, '#3a3b4a');
  rect(298, 42, 3, 16, '#6b6f80');
  box(292, 42, 13, 6, '#22222c');
  rect(294, 44, 5, 2, '#8fe08a');
  rect(266, 53, 9, 5, '#7a4b6b'); rect(272, 51, 8, 7, '#4468ad');
  // Tubs of powder in ascending ambition
  for (const [x, h, c] of [[330, 9, '#e5e3ee'], [343, 12, '#ffb52e'], [357, 15, '#d1364b']]) { box(x, 62 - h, 10, h, c); rect(x, 61 - h, 10, 3, '#22222c'); rect(x + 2, 62 - Math.floor(h / 2), 6, 1, '#22222c'); }
  // Punching bag
  rect(405, 40, 1, 5, '#c4c9d6');
  box(400, 44, 11, 18, '#8f2c3b');
  rect(400, 49, 11, 1, '#5d1f27');
  box(432, 44, 24, 18, '#3d4a5c');
  rect(434, 46, 20, 4, '#8fd8ff');
  // Rubber tiles and the painted ring
  for (const x of [91, 166, 240, 315, 390]) rect(x, top, 1, bottom - top, '#232329');
  for (const y of [109, 154, 199]) rect(left, y, right - left, 1, '#232329');
  for (const [x, y] of [[20, 214], [444, 86]]) { disc(ctx, x + 6, y + 6, 8, '#1c1c22'); disc(ctx, x + 6, y + 6, 5, '#7d2836'); disc(ctx, x + 6, y + 6, 2, '#1c1c22'); }
  for (const [x, y] of [[22, 100], [448, 206], [50, 234]]) { rect(x, y, 9, 4, '#1c1c22'); rect(x + 1, y + 1, 6, 2, '#8a8069'); }
  frame();
  return canvas;
}

export function buildWoods() {
  const { canvas, ctx, rect, frame } = begin('#070a16', '#1f3338', ['#1a2b30', '#26403f', '#2f4d45'], '#0e1622');
  ['#0b1024', '#10173a', '#182250', '#233066'].forEach((c, i) => rect(0, i * 16, width, 16, c));
  for (let i = 0; i < 46; i++) rect((i * 83) % width, (i * 29) % 44, 1, 1, i % 4 ? '#7f8cc4' : '#ffffff');
  disc(ctx, 426, 27, 25, '#c8d2f4');
  disc(ctx, 426, 27, 23, '#f4f6ff');
  for (const [x, y, r] of [[416, 18, 4], [434, 32, 5], [420, 36, 2], [436, 16, 2]]) disc(ctx, x, y, r, '#dde2f6');
  const pine = (x, base, h, color) => {
    for (let i = 0; i < h; i++) { const w = Math.round((i % 9) * 0.55 + i * 0.3) + 1; rect(x - w, base - h + i, w * 2 + 1, 1, color); }
    rect(x - 1, base, 3, 4, '#1b1418');
  };
  for (let i = 0; i < 26; i++) pine(8 + i * 19, 62, 24 + ((i * 13) % 14), '#141d3c');
  for (let i = 0; i < 17; i++) if (i !== 5) pine(20 + i * 28, 66, 30 + ((i * 17) % 18), i % 2 ? '#0f1a2a' : '#12222f');
  // The hole he left in the gym
  rect(34, 38, 58, 26, OUTLINE); rect(35, 39, 56, 25, '#3b3b46'); rect(35, 39, 56, 2, '#ffb52e');
  rect(52, 46, 22, 18, '#ffdf9a'); rect(49, 50, 4, 9, '#ffdf9a'); rect(73, 48, 4, 7, '#ffdf9a');
  // Grass, moonlight and mushrooms
  for (let i = 0; i < 230; i++) { const x = left + ((i * 71) % (right - left)); const y = top + ((i * 113) % (bottom - top)); rect(x, y, 1, 2, '#31524a'); rect(x + 2, y + 1, 1, 1, '#294640'); }
  for (let y = 0; y < 120; y += 2) { ctx.globalAlpha = 0.045; rect(300 - y * 0.7, top + y, 110 + y * 0.6, 2, '#cfe0ff'); }
  ctx.globalAlpha = 1;
  for (const [x, y] of [[24, 116], [448, 230], [30, 226]]) { rect(x, y, 5, 3, '#b8474f'); rect(x + 1, y, 1, 1, '#ffffff'); rect(x + 2, y + 3, 1, 2, '#d9cfc0'); }
  for (const [x, y] of [[440, 96], [18, 180], [420, 236]]) { rect(x, y, 14, 7, '#16242a'); rect(x + 1, y, 11, 5, '#4a5a66'); rect(x + 2, y, 7, 1, '#6d8090'); }
  for (const [x, y] of [[60, 232], [452, 150]]) { rect(x, y + 1, 9, 2, '#d9cfc0'); for (const d of [-1, 8]) rect(x + d, y, 2, 4, '#d9cfc0'); } // bones. Probably chicken.
  frame();
  return canvas;
}

export function buildBrunch() {
  const { canvas, ctx, rect, box, frame } = begin('#3b2a4a', '#5f5475', ['#584d6d', '#675c7e'], '#3a2f4c');
  ['#ff9fa8', '#ffb3a0', '#ffc79c', '#ffdba6', '#ffe9bd'].forEach((c, i) => rect(0, i * 13, width, 13, c));
  disc(ctx, 60, 40, 15, '#fff3cf');
  for (const [x, w, h, c] of [[0, 26, 26, 0], [24, 18, 38, 1], [44, 30, 20, 0], [76, 16, 33, 1], [150, 24, 24, 0], [176, 18, 36, 1], [198, 34, 18, 0], [236, 20, 31, 1], [258, 28, 22, 0], [290, 16, 40, 1], [310, 30, 25, 0], [344, 22, 34, 1], [370, 26, 20, 0], [398, 18, 44, 1], [420, 32, 28, 0], [454, 26, 37, 1]]) {
    rect(x, 64 - h, w, h, c ? '#c47f9b' : '#dc97a4');
    for (let wy = 66 - h; wy < 60; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 5) rect(wx, wy, 2, 2, '#ffe1b0');
  }
  // String lights
  for (let x = 0; x < width; x++) { const y = 4 + Math.round(((x % 96) - 48) ** 2 / -300 + 8); rect(x, y, 1, 1, '#6b4a6b'); if (x % 12 === 6) { rect(x - 1, y + 1, 3, 3, '#fff3b0'); rect(x, y + 4, 1, 1, '#ffd36b'); } }
  // Railing, tables, umbrellas and a sign with rules
  rect(left - 4, 52, right - left + 8, 2, '#f7f1ff');
  for (let x = left; x < right; x += 9) rect(x, 54, 1, 8, '#e3d8ee');
  const table = (x, c) => {
    rect(x + 11, 30, 2, 32, '#f7f1ff');
    for (let i = 0; i < 9; i++) rect(x + 12 - i * 2, 24 + i, i * 4 + 1, 1, i % 4 < 2 ? c : '#ffffff');
    box(x, 52, 25, 3, '#ffffff');
    rect(x + 4, 48, 3, 4, '#ffb347'); rect(x + 16, 47, 4, 5, '#a8703f'); rect(x + 9, 50, 5, 2, '#9ccc4f');
  };
  table(26, '#ff7ab8'); table(74, '#5cc8ff'); table(396, '#ff7ab8'); table(436, '#8fe08a');
  box(228, 44, 66, 14, '#33283f');
  drawText(ctx, 'Mimosas: yes', 261, 48, '#ffe08a', CENTER);
  for (const x of [186, 330]) { box(x, 52, 14, 10, '#c9705a'); for (let i = 0; i < 6; i++) disc(ctx, x + 1 + i * 2.4 | 0, 48 - (i % 3) * 3, 3, i % 2 ? '#4f9d6a' : '#69bb7c'); rect(x + 5, 42, 3, 3, '#ff7ab8'); }
  // Tiled terrace
  for (let y = top; y < bottom; y += 20) rect(left, y, right - left, 1, '#544968');
  for (let y = top, r = 0; y < bottom; y += 20, r++) for (let x = left + (r % 2) * 14; x < right; x += 28) rect(x, y, 1, 20, '#544968');
  for (let i = 0; i < 14; i++) rect(left, top + i, right - left, 1, `rgba(255,199,156,${0.2 - i * 0.014})`);
  for (const [x, y, c] of [[22, 222, '#ff7ab8'], [450, 90, '#ffe08a'], [446, 226, '#ff7ab8'], [20, 98, '#ffe08a'], [40, 236, '#ffffff'], [430, 238, '#ffffff']]) { rect(x, y, 3, 2, c); rect(x + 5, y + 3, 2, 2, c); rect(x - 2, y + 4, 2, 1, c); } // confetti from earlier. It was a big morning.
  frame();
  return canvas;
}
