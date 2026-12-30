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

export function buildCafe() {
  const stage = createStage('#4a2c48');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  const heart = (x, y, c) => { rect(x, y, 2, 1, c); rect(x + 3, y, 2, 1, c); rect(x, y + 1, 5, 1, c); rect(x + 1, y + 2, 3, 1, c); rect(x + 2, y + 3, 1, 1, c); };
  // Striped wallpaper with hearts, and white panels
  for (let x = 0; x < width; x += 12) { rect(x, 0, 6, 52, '#f7a8c8'); rect(x + 6, 0, 6, 52, '#f29bbf'); }
  for (let y = 4; y < 48; y += 11) for (let x = (y % 2) * 12; x < width; x += 24) heart(x, y, '#ffc6dc');
  rect(0, 50, width, 2, '#ffffff'); rect(0, 52, width, 14, '#f6e6f0'); rect(0, 64, width, 2, '#c9a6c4');
  for (let x = 6; x < width; x += 24) { rect(x, 54, 18, 1, '#d8bfd4'); rect(x, 54, 1, 9, '#d8bfd4'); rect(x + 17, 55, 1, 8, '#ffffff'); rect(x, 62, 18, 1, '#ffffff'); }

  // A cake counter with an espresso machine
  box(10, 40, 92, 25, '#a8607c'); rect(10, 40, 92, 3, '#ffe3ee'); rect(10, 43, 92, 1, '#7c4460');
  box(14, 45, 60, 16, '#ffe9c8'); rect(14, 53, 60, 1, '#c9a27a');
  for (let i = 0; i < 6; i++) { const x = 17 + i * 10; rect(x, 48, 7, 3, '#fff6fa'); rect(x, 51, 7, 2, ['#e88aa8', '#a8703f', '#9ccc7f'][i % 3]); rect(x + 3, 46, 2, 2, '#e5263c'); rect(x + 1, 56, 5, 4, ['#ffd24a', '#ffb3d4', '#c98a4c'][i % 3]); rect(x + 1, 56, 5, 1, '#ffffff'); }
  rect(15, 46, 1, 14, '#ffffff');
  box(80, 27, 18, 13, '#c4c9d6'); rect(80, 27, 18, 2, '#ffffff'); rect(83, 32, 4, 4, '#2b2640'); rect(91, 32, 4, 4, '#2b2640'); rect(84, 37, 3, 3, '#ffffff'); rect(92, 37, 3, 3, '#ffffff');
  // The menu. There is one real item.
  box(18, 6, 56, 28, '#33283f'); rect(18, 6, 56, 1, '#6a5480');
  drawText(ctx, 'Omurice 24', 46, 10, '#ffe08a', CENTER);
  drawText(ctx, 'Latte 18', 46, 18, '#ffffff', CENTER);
  drawText(ctx, 'Nyaa 10 ea.', 46, 26, '#ff9fcb', CENTER);
  // Window with the evening outside
  box(112, 8, 34, 34, '#ffffff'); rect(114, 10, 30, 30, '#6a4a98');
  blend([255, 170, 150], (x, y) => (y - 10) / 34, { area: [114, 10, 30, 30], steps: 6 });
  for (const [x, h] of [[114, 9], [121, 14], [129, 7], [136, 12]]) { rect(x, 40 - h, 8, h, '#4a2c5a'); rect(x + 2, 42 - h, 2, 2, '#ffd36b'); }
  rect(128, 10, 2, 30, '#ffffff'); rect(114, 24, 30, 2, '#ffffff');
  for (const x of [110, 141]) { rect(x, 6, 7, 38, '#ff7ab8'); rect(x + 2, 6, 1, 38, '#ffa8d0'); }
  // Two tables, each with a regular
  const plush = (x, y, c, dark) => { rect(x, y, 10, 9, OUTLINE); rect(x + 1, y + 1, 8, 7, c); for (const e of [0, 7]) { rect(x + e, y - 3, 3, 4, OUTLINE); rect(x + e + 1, y - 1, 1, 2, dark); } rect(x + 3, y + 3, 1, 2, OUTLINE); rect(x + 6, y + 3, 1, 2, OUTLINE); rect(x + 4, y + 5, 2, 1, dark); };
  for (const [x, c, d] of [[338, '#ffffff', '#ff9fcb'], [388, '#8a8398', '#ffb3d4']]) {
    plush(x + 13, 38, c, d);
    box(x, 47, 36, 4, '#ffffff'); rect(x, 50, 36, 2, '#ffc6dc'); for (let i = 1; i < 36; i += 4) rect(x + i, 52, 2, 2, '#ffc6dc');
    rect(x + 16, 51, 4, 13, '#c98a9c'); rect(x + 10, 63, 16, 2, '#a8607c');
    rect(x + 4, 43, 5, 4, '#ffffff'); rect(x + 4, 43, 5, 1, '#b98050'); rect(x + 25, 45, 8, 2, '#ffd24a'); rect(x + 28, 44, 2, 1, '#e5263c');
  }
  // Shelf of trophies: a photo of the werewolf, a dumbbell, a controller
  box(434, 24, 38, 3, '#a8607c');
  box(438, 13, 9, 10, '#ffd36b'); rect(440, 15, 5, 6, '#6e5240'); rect(441, 17, 1, 1, '#ffd84a'); rect(443, 17, 1, 1, '#ffd84a');
  rect(452, 18, 3, 6, '#3a3a4a'); rect(455, 20, 4, 2, '#9aa3ba'); rect(459, 18, 3, 6, '#3a3a4a'); rect(465, 20, 6, 4, '#22212d');
  box(436, 34, 34, 11, '#ffffff'); drawText(ctx, 'No wolves', 453, 37, '#c2374a', CENTER);
  for (const x of [156, 318]) { box(x, 54, 11, 9, '#ffffff'); rect(x, 56, 11, 1, '#ff9fcb'); for (let i = 0; i < 5; i++) disc(ctx, x + 1 + i * 2, 50 - (i % 3) * 3, 3, i % 2 ? '#4f9d6a' : '#69bb7c'); rect(x + 3, 44, 3, 3, '#ff7ab8'); rect(x + 7, 48, 3, 3, '#ffffff'); }

  // Checkered floor, mopped this morning. It never looks away from the markers.
  stage.floor('#6b5273', ['#634b6b', '#745a7c']);
  for (let y = top, r = 0; y < bottom; y += 20, r++) for (let x = left, k = r; x < right; x += 20, k++) {
    const w = Math.min(20, right - x);
    const h = Math.min(20, bottom - y);
    if (k % 2) rect(x, y, w, h, '#594463');
    rect(x, y, w, 1, k % 2 ? '#644d6e' : '#7a6083'); rect(x, y, 1, h, k % 2 ? '#644d6e' : '#7a6083');
    if ((k * 7 + r * 5) % 11 === 0) heart(x + 8, y + 8, k % 2 ? '#6b5273' : '#7f6488');
  }
  pool(130, top + 6, 70, 60, [255, 178, 170], 0.3);
  pool(240, 150, 190, 90, [255, 190, 214], 0.16);
  blend([255, 199, 220], (x, y) => 0.3 * (1 - (y - top) / 26));
  stage.corners([44, 18, 52], 0.5);
  for (const x of [0, right + 4]) { rect(x, top, 12, 206, '#a8607c'); for (let y = top; y < 262; y += 12) { rect(x, y, 12, 6, '#c2788f'); if (y % 24 < 12) heart(x + 3, y + 7, '#ffc6dc'); } }
  for (const [x, y, c] of [[22, 222, '#ff9fcb'], [450, 90, '#ffffff'], [446, 226, '#ff9fcb'], [20, 98, '#ffffff'], [40, 238, '#ffd24a'], [430, 238, '#ffffff']]) { rect(x, y, 3, 2, c); rect(x + 5, y + 3, 2, 2, c); } // a cake was dropped here
  stage.frame('#4a2c48');
  return canvas;
}
