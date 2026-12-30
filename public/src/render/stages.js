// The other three places Christian fights in, each drawn once. Scenery stays on the back
// wall; what lies on the floor is flat, at the edges, and below the markers.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc } from './pixels.js';
import { createStage } from './stage-kit.js';

const { width } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const CENTER = { align: 'center' };
const FLOOR_WIDTH = right - left;
const FLOOR_HEIGHT = bottom - top;

export function buildGym() {
  const stage = createStage('#0c0b10');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  rect(0, 0, width, top, '#24222e');
  for (let y = 0, row = 0; y < 40; y += 6, row++) for (let x = (row % 2) * 9 - 18; x < width; x += 18) { rect(x, y, 17, 5, (x + row * 7) % 5 ? '#292733' : '#2f2c39'); rect(x, y, 17, 1, '#353241'); }
  rect(0, 38, width, 2, '#ffb52e'); rect(0, 40, width, 24, '#1b1a22'); rect(0, 40, width, 1, '#0f0e14');

  // Rubber tiles, worn where he paces, with the house logo in the middle
  stage.floor('#2f2f37', ['#292930', '#37373f', '#4d4526']);
  for (const x of [91, 166, 240, 315, 390]) { rect(x, top, 1, FLOOR_HEIGHT, '#232329'); rect(x + 1, top, 1, FLOOR_HEIGHT, '#36363f'); }
  for (const y of [109, 154, 199]) { rect(left, y, FLOOR_WIDTH, 1, '#232329'); rect(left, y + 1, FLOOR_WIDTH, 1, '#36363f'); }
  const radius = (x, y) => Math.hypot(x - 240, (y - 154) * 1.15);
  blend([104, 118, 150], (x, y) => { // a barbell in a circle: his coat of arms
    const d = radius(x, y);
    if (d > 60 && d < 64 || d > 54 && d < 55.5) return 0.34;
    const [dx, dy] = [Math.abs(x - 240), Math.abs(y - 154)];
    return dy < 2 && dx < 44 || dy < 14 && dx > 24 && dx < 30 || dy < 10 && dx > 32 && dx < 37 ? 0.34 : 0;
  }, { steps: 20 });
  blend([40, 40, 48], (x, y) => ((x * 31 + y * 17) % 23 < 9 && radius(x, y) < 66 ? 0.5 : 0), { steps: 20 }); // scuffed
  for (const x of [84, 240, 396]) pool(x, 118, 96, 86, [255, 236, 190], 0.17);
  blend([255, 181, 46], (x, y) => 0.14 * (1 - (y - top) / 20));
  stage.corners([10, 9, 16], 0.5);
  for (const x of [0, right + 4]) for (let y = top; y < 270; y += 14) rect(x, y, 12, 13, '#15141b');

  // Mirrors, so he never has to be alone
  for (let x = 18; x < 104; x += 30) {
    box(x, 5, 26, 30, '#3d4a5c');
    rect(x, 22, 26, 13, '#33404f');
    for (let i = 0; i < 12; i++) { rect(x + 5 + i, 24 - i, 3, 1, '#6d829c'); rect(x + 11 + i, 26 - i, 1, 1, '#5c6f88'); }
    rect(x, 5, 26, 1, '#7d92ac');
  }
  box(386, 6, 72, 26, '#ffb52e'); rect(386, 6, 72, 1, '#ffe08a'); rect(386, 30, 72, 2, '#c9821a');
  drawText(ctx, 'No pain', 422, 11, '#1d1c24', CENTER);
  drawText(ctx, 'No parking', 422, 20, '#1d1c24', CENTER);
  // Dumbbell rack
  box(24, 46, 92, 4, '#6b6f80'); box(24, 57, 92, 4, '#6b6f80');
  rect(24, 46, 92, 1, '#969bb0'); rect(24, 57, 92, 1, '#969bb0');
  for (let i = 0; i < 7; i++) for (const y of [41, 52]) {
    const x = 27 + i * 13;
    rect(x, y, 10, 6, OUTLINE);
    rect(x + 3, y + 2, 4, 2, '#c4c9d6');
    rect(x + 1, y + 1, 2, 4, i % 2 ? '#d1364b' : '#3f74d1'); rect(x + 7, y + 1, 2, 4, i % 2 ? '#d1364b' : '#3f74d1');
  }
  // Bench press, never wiped down
  box(170, 53, 46, 6, '#8f2c3b'); rect(170, 53, 46, 1, '#c24a5c');
  for (const x of [173, 210]) rect(x, 59, 3, 5, '#6b6f80');
  rect(160, 45, 66, 2, '#c4c9d6');
  for (const x of [160, 222]) { rect(x - 1, 40, 5, 12, OUTLINE); rect(x, 41, 3, 10, '#d1364b'); }
  // Treadmill with laundry on it, like every treadmill. Its belt is in ambience.js.
  box(262, 58, 40, 4, '#3a3b4a');
  rect(298, 42, 3, 16, '#6b6f80');
  box(292, 42, 13, 6, '#22222c');
  // Tubs of powder in ascending ambition
  for (const [x, h, c] of [[330, 9, '#e5e3ee'], [343, 12, '#ffb52e'], [357, 15, '#d1364b']]) { box(x, 62 - h, 10, h, c); rect(x, 62 - h, 2, h, '#ffffff55'); rect(x, 61 - h, 10, 3, '#22222c'); rect(x + 2, 62 - Math.floor(h / 2), 6, 1, '#22222c'); }
  box(432, 44, 24, 18, '#3d4a5c'); // the drinks cooler

  for (const [x, y] of [[20, 214], [444, 86]]) { disc(ctx, x + 6, y + 6, 8, '#1c1c22'); disc(ctx, x + 6, y + 6, 5, '#7d2836'); disc(ctx, x + 6, y + 6, 2, '#1c1c22'); }
  for (const [x, y] of [[22, 100], [448, 206], [50, 234]]) { rect(x, y, 9, 4, '#1c1c22'); rect(x + 1, y + 1, 6, 2, '#8a8069'); }
  stage.frame('#17161b');
  return canvas;
}

export function buildWoods() {
  const stage = createStage('#070a16');
  const { canvas, ctx, rect, blend, pool } = stage;
  blend([44, 58, 124], (x, y) => y / 74, { area: [0, 0, width, 72], steps: 9 });
  for (let i = 0; i < 46; i++) rect((i * 83) % width, (i * 29) % 44, 1, 1, i % 4 ? '#7f8cc4' : '#ffffff');
  pool(426, 27, 64, 56, [170, 186, 240], 0.55, { area: [350, 0, 130, 64] });
  disc(ctx, 426, 27, 25, '#c8d2f4');
  disc(ctx, 426, 27, 23, '#f4f6ff');
  for (const [x, y, r] of [[416, 18, 4], [434, 32, 5], [420, 36, 2], [436, 16, 2]]) disc(ctx, x, y, r, '#dde2f6');
  const pine = (x, base, h, color, lit) => {
    for (let i = 0; i < h; i++) { const w = Math.round((i % 9) * 0.55 + i * 0.3) + 1; rect(x - w, base - h + i, w * 2 + 1, 1, color); if (lit && i % 9 === 8) rect(x + w - 3, base - h + i, 3, 1, lit); }
    rect(x - 1, base, 3, 4, '#1b1418');
  };
  for (let i = 0; i < 26; i++) pine(8 + i * 19, 62, 24 + ((i * 13) % 14), '#1a254e');
  for (let i = 0; i < 17; i++) if (i !== 5) pine(20 + i * 28, 66, 30 + ((i * 17) % 18), i % 2 ? '#0f1a2a' : '#12222f', '#2b4657');
  // The hole he left in the gym
  rect(34, 38, 58, 26, OUTLINE); rect(35, 39, 56, 25, '#3b3b46'); rect(35, 39, 56, 2, '#ffb52e');
  for (let y = 43; y < 64; y += 5) rect(35, y, 56, 1, '#2f2f39');
  rect(52, 46, 22, 18, '#ffdf9a'); rect(49, 50, 4, 9, '#ffdf9a'); rect(73, 48, 4, 7, '#ffdf9a'); rect(56, 52, 14, 12, '#fff3cf');

  // Moss and grass in patches, with the moon in the middle of the clearing
  stage.floor('#1f3338', ['#1a2b30', '#26403f', '#2f4d45']);
  blend([44, 82, 66], (x, y) => 0.5 * Math.sin(x * 0.031 + Math.sin(y * 0.05) * 1.4) * Math.sin(y * 0.047 + 1) + 0.05);
  blend([20, 30, 40], (x, y) => 0.6 * Math.sin(x * 0.023 + 2) * Math.sin(y * 0.061 + x * 0.012) - 0.05);
  for (let i = 0; i < 300; i++) {
    const x = left + ((i * 71) % FLOOR_WIDTH);
    const y = top + ((i * 113) % FLOOR_HEIGHT);
    rect(x, y, 1, 2, i % 3 ? '#31524a' : '#3d6656'); rect(x + 2, y + 1, 1, 1, '#294640');
  }
  pool(290, 140, 170, 84, [170, 196, 240], 0.2);
  pool(62, 62, 60, 46, [255, 214, 140], 0.34);
  stage.corners([5, 8, 18], 0.75);

  // Big trunks on both sides
  for (const [x, w] of [[0, 9], [471, 9]]) { rect(x, 0, w, 270, '#130f16'); rect(x + (x ? 0 : w - 2), 0, 2, 270, '#2c2430'); for (let y = 6; y < 250; y += 17) rect(x + 2, y, 3, 6, '#1f1822'); }
  for (const [x, y] of [[24, 116], [448, 230], [30, 226]]) { rect(x, y, 5, 3, '#b8474f'); rect(x + 1, y, 1, 1, '#ffffff'); rect(x + 2, y + 3, 1, 2, '#d9cfc0'); }
  for (const [x, y] of [[440, 96], [18, 180], [420, 236]]) { rect(x, y, 14, 7, '#16242a'); rect(x + 1, y, 11, 5, '#4a5a66'); rect(x + 2, y, 7, 1, '#7f95a6'); rect(x + 3, y + 3, 4, 1, '#3f7058'); }
  for (const [x, y] of [[60, 232], [452, 150]]) { rect(x, y + 1, 9, 2, '#d9cfc0'); for (const d of [-1, 8]) rect(x + d, y, 2, 4, '#d9cfc0'); } // bones. Probably chicken.
  // Ferns lean in from the edges
  for (const [x, y, d] of [[18, 92, 1], [18, 146, 1], [18, 204, 1], [461, 120, -1], [461, 178, -1], [461, 214, -1]]) for (let i = 0; i < 4; i++) for (let k = 0; k < 9 - i; k++) rect(x + d * k, y - i * 3 + (k >> 1) * (i - 1), 1, 2, k % 2 ? '#2f5a48' : '#234538');
  stage.frame('#0e1622');
  return canvas;
}

export function buildBrunch() {
  const stage = createStage('#3b2a4a');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  rect(0, 0, width, 66, '#ff97a8');
  blend([255, 236, 184], (x, y) => y / 66, { area: [0, 0, width, 66], steps: 8 });
  pool(60, 40, 90, 44, [255, 246, 214], 0.7, { area: [0, 0, 160, 66] });
  disc(ctx, 60, 40, 15, '#fff8e2');
  // Two rows of city. The lit windows are in ambience.js.
  for (let i = 0; i < 24; i++) { const h = 22 + ((i * 17) % 21); rect(i * 21 - 4, 64 - h, 17, h, '#ecaeb0'); if (i % 4 === 0) rect(i * 21 + 4, 58 - h, 1, 6, '#ecaeb0'); }
  for (const [x, w, h, c] of SKYLINE) {
    rect(x, 64 - h, w, h, c ? '#c47f9b' : '#dc97a4');
    rect(x, 64 - h, w, 1, '#f3bdbb'); rect(x, 64 - h, 1, h, '#eaa9b0');
    for (let wy = 66 - h; wy < 60; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 5) rect(wx, wy, 2, 2, c ? WINDOW_COLORS[0] : WINDOW_COLORS[1]);
  }
  // Railing, tables, umbrellas and a sign with rules
  rect(0, 52, width, 2, '#f7f1ff'); rect(0, 54, width, 1, '#b9a4c9');
  for (let x = 4; x < width; x += 9) rect(x, 54, 1, 8, '#e3d8ee');
  const table = (x, c) => {
    rect(x + 11, 30, 2, 32, '#f7f1ff');
    for (let i = 0; i < 9; i++) for (let k = -i * 2; k <= i * 2; k++) rect(x + 12 + k, 24 + i, 1, 1, Math.floor((k + 40) / Math.max(1, i * 0.8)) % 2 ? c : '#ffffff');
    rect(x - 5, 33, 34, 1, '#a8638a');
    box(x, 52, 25, 3, '#ffffff'); rect(x, 54, 25, 1, '#d8c5dd');
    rect(x + 4, 48, 3, 4, '#ffb347'); rect(x + 16, 47, 4, 5, '#a8703f'); rect(x + 9, 50, 5, 2, '#9ccc4f');
  };
  table(26, '#ff7ab8'); table(74, '#5cc8ff'); table(396, '#ff7ab8'); table(436, '#8fe08a');
  box(228, 44, 66, 14, '#33283f'); rect(228, 44, 66, 1, '#6a5480');
  drawText(ctx, 'Mimosas: yes', 261, 48, '#ffe08a', CENTER);
  for (const x of [186, 330]) { box(x, 52, 14, 10, '#c9705a'); rect(x, 52, 14, 2, '#e8937c'); for (let i = 0; i < 6; i++) disc(ctx, x + 1 + i * 2.4 | 0, 48 - (i % 3) * 3, 3, i % 2 ? '#4f9d6a' : '#69bb7c'); rect(x + 5, 42, 3, 3, '#ff7ab8'); rect(x + 10, 46, 2, 2, '#ffe08a'); }

  // Tiled terrace in the last sun, with the shadows of the railing
  stage.floor('#5f5475', ['#584d6d', '#675c7e']);
  for (let y = top, r = 0; y < bottom; y += 20, r++) {
    for (let x = left - 14 + (r % 2) * 14, k = r; x < right; x += 28, k++) {
      const from = Math.max(left, x);
      if ((k * 7 + r * 3) % 5 < 2) rect(from, y, Math.min(right, x + 28) - from, 20, (k * 7 + r * 3) % 5 ? '#645979' : '#5a4f70');
      if (x > left) { rect(x, y, 1, 20, '#4f4463'); rect(x + 1, y + 1, 1, 19, '#6c6184'); }
    }
    rect(left, y, FLOOR_WIDTH, 1, '#4f4463'); rect(left, y + 1, FLOOR_WIDTH, 1, '#6c6184');
  }
  pool(110, 60, 240, 130, [255, 178, 140], 0.36);
  blend([255, 199, 156], (x, y) => 0.36 * (1 - (y - top) / 30));
  blend([70, 52, 92], (x, y) => ((x + (y - top) * 0.7) % 27 < 3 && y < top + 34 ? 0.3 * (1 - (y - top) / 34) : 0));
  stage.corners([38, 22, 58], 0.5);
  for (const x of [0, right + 4]) { rect(x, top, 12, 206, '#4a3860'); for (let y = top; y < 250; y += 24) { disc(ctx, x + 6, y + 14, 5, '#2f5e48'); disc(ctx, x + 4, y + 12, 3, '#4f9d6a'); rect(x + 7, y + 11, 2, 2, y % 48 ? '#ff7ab8' : '#ffe08a'); } }
  for (const [x, y, c] of [[22, 222, '#ff7ab8'], [450, 90, '#ffe08a'], [446, 226, '#ff7ab8'], [20, 98, '#ffe08a'], [40, 236, '#ffffff'], [430, 238, '#ffffff']]) { rect(x, y, 3, 2, c); rect(x + 5, y + 3, 2, 2, c); rect(x - 2, y + 4, 2, 1, c); } // confetti from earlier. It was a big morning.
  stage.frame('#3a2f4c');
  findWindows(ctx);
  return canvas;
}

// Windows that nothing stands in front of. ambience.js switches their lights on and off.
export const cityWindows = [];
const WINDOW_COLORS = ['#b06f8f', '#c98796'];

function findWindows(ctx) {
  const wanted = WINDOW_COLORS.map((c) => parseInt(c.slice(1), 16));
  const { data } = ctx.getImageData(0, 0, width, 60);
  const shows = (x, y) => { const i = (y * width + x) * 4; return x < width && wanted.includes(data[i] << 16 | data[i + 1] << 8 | data[i + 2]); };
  cityWindows.length = 0;
  for (const [x, w, h] of SKYLINE) for (let wy = 66 - h; wy < 50; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 5) {
    if (shows(wx, wy) && shows(wx + 1, wy + 1)) cityWindows.push([wx, wy]);
  }
}

// Each building is [x, width, height, dark]
const SKYLINE = [
  [0, 26, 26, 0], [24, 18, 38, 1], [44, 30, 20, 0], [76, 16, 33, 1], [150, 24, 24, 0], [176, 18, 36, 1], [198, 34, 18, 0], [236, 20, 31, 1], [258, 28, 22, 0],
  [290, 16, 40, 1], [310, 30, 25, 0], [344, 22, 34, 1], [370, 26, 20, 0], [398, 18, 44, 1], [420, 32, 28, 0], [454, 26, 37, 1],
];
