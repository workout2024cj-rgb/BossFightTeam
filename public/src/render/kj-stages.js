// The three places KJ Lark fights in, each drawn once. Scenery stays on the back wall. Whatever moves is in
// kj-ambience.js. Two have surroundings as well, for when the camera steps back to show him up on the wall.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, makeCanvas, rect as fill } from './pixels.js';
import { BALLS } from './kj-props.js';
import { mix } from './scene-kit.js';
import { createStage } from './stage-kit.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const CENTER = { align: 'center' };
const GOLD = '#ffcf5a';
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

export const CANNONS = [96, 168, 312, 384]; // where they stand along the wall
export const BALCONY = 49; // he stands here, behind the railing
export const WEAK_WALL = { x: 214, y: 45, w: 52, h: 19 }; // the cracked part, under his balcony
export const TORCHES = [24, 442];
export const AROUND = { x: 60, y: 64 }; // how far the surroundings reach beyond the room

// In front of him, so it is drawn again after him
export function drawRailing(ctx) {
  const bar = (x, y, w, h, c) => fill(ctx, x, y, w, h, c);
  for (let x = 217; x < 264; x += 6) { bar(x - 1, 36, 5, 8, OUTLINE); bar(x, 36, 3, 8, '#8f96b2'); bar(x, 36, 1, 8, '#c9cfe4'); bar(x, 39, 3, 2, '#c9cfe4'); }
  bar(212, 32, 56, 6, OUTLINE); bar(213, 33, 54, 4, '#c9cfe4'); bar(213, 33, 54, 1, '#f4f6ff'); bar(213, 36, 54, 1, '#7d84a0');
  bar(212, 43, 56, 3, OUTLINE); bar(213, 44, 54, 1, '#a9b0ca');
}

// Blocks of stone, some lighter and some chipped
export function masonry(ctx, x0, y0, x1, y1, [dark, base, light], { w = 16, h = 7, seed = 0 } = {}) {
  fill(ctx, x0, y0, x1 - x0, y1 - y0, dark);
  for (let y = y0, r = 0; y < y1; y += h, r++) for (let x = x0 - (r % 2) * (w >> 1), i = 0; x < x1; x += w, i++) {
    const a = Math.max(x0, x);
    const wide = Math.min(x1, x + w - 1) - a;
    const tall = Math.min(y1, y + h - 1) - y;
    if (wide <= 0 || tall <= 0) continue;
    const tone = noise(r * 31 + i * 7 + seed);
    fill(ctx, a, y, wide, tall, tone > 0.8 ? mix(base, light, 0.45) : tone < 0.2 ? mix(base, dark, 0.35) : base);
    fill(ctx, a, y, wide, 1, light);
    if (tone > 0.6 && wide > 7) fill(ctx, a + 3, y + 3, 3, 1, mix(base, dark, 0.5));
  }
}
const STONE = ['#4f5470', '#737993', '#9097b2'];
const TOWER = ['#565b78', '#7f86a2', '#a4abc6'];
const RED_ROOF = ['#7d1424', '#b81f33', '#dc4a55'];
const BLUE_ROOF = ['#182f86', '#2444b8', '#4a6ae8'];

// Dusk, and hills that belong to him, he says
function eveningSky(ctx, x0, x1) {
  const bands = ['#141a3c', '#1d2350', '#2c2b62', '#47336f', '#6d3f73', '#99506f', '#c96d68', '#ec9a68'];
  fill(ctx, x0, -AROUND.y, x1 - x0, 20, bands[0]);
  bands.forEach((c, i) => {
    const y = Math.round(-50 + i * 10.3);
    fill(ctx, x0, y, x1 - x0, 11, c);
    if (i) for (let x = x0; x < x1; x += 2) fill(ctx, x, y - 1, 1, 1, c);
  });
  for (let x = x0; x < x1; x++) { const y = 24 - Math.round(Math.sin(x * 0.021) * 4 + Math.sin(x * 0.07 + 1) * 2); fill(ctx, x, y, 1, 14, '#5a3a6a'); fill(ctx, x, y + 3 + Math.round(Math.sin(x * 0.05) * 2), 1, 10, '#3d2f5c'); }
  // The rest of the castle, which is just very big
  for (const [x, y, w] of [[-44, -14, 30], [128, -26, 30], [318, -26, 34], [404, -12, 28], [500, -18, 32]]) {
    fill(ctx, x - 1, y, w + 2, 80, '#1d1b3c'); masonry(ctx, x, y, x + w, 40, ['#3a3a62', '#4b4c78', '#5d5f8c'], { w: 12, h: 6, seed: x });
    for (let k = 0; k < 18; k++) { const half = Math.round((w / 2 + 3) * (1 - k / 18)); fill(ctx, x + (w >> 1) - half, y - k, half * 2 + 1, 1, k % 5 === 4 ? '#5a2148' : '#7a2c54'); }
    fill(ctx, x + (w >> 1) - 2, y + 9, 5, 8, '#ffb85a');
  }
}

function hedge(ctx, x0, x1) {
  fill(ctx, x0, top, x1 - x0, 260, '#2f4a35');
  for (let i = 0; i < (x1 - x0) * 9; i++) fill(ctx, Math.round(x0 + noise(i * 1.3 + x0) * (x1 - x0 - 3)), Math.round(top + noise(i * 2.7 + x0) * 215), 3, 2, ['#3d6140', '#4f7a4c', '#253b2e'][i % 3]);
}

export function buildCastle() {
  const stage = createStage('#1a2140');
  const { canvas, ctx, rect, blend, pool } = stage;
  eveningSky(ctx, 0, width);
  for (const [x, y, w] of [[16, 8, 40], [24, 10, 22], [330, 7, 52], [344, 9, 30], [428, 12, 34], [128, 11, 26]]) rect(x, y, w, 2, '#e79a80');
  // The wall, with teeth
  for (let x = 0; x < width; x += 24) if (x < 178 || x > 288) { rect(x - 1, 16, 16, 13, OUTLINE); masonry(ctx, x, 17, x + 14, 28, STONE, { w: 14, h: 6 }); rect(x, 17, 14, 1, '#c3c9de'); }
  rect(0, 27, width, 1, OUTLINE); masonry(ctx, 0, 28, width, top, STONE); rect(0, 28, width, 1, '#b4bbd2');
  for (const x of CANNONS) { rect(x - 17, 12, 35, 17, OUTLINE); rect(x - 16, 13, 33, 16, '#2a2740'); rect(x - 16, 27, 33, 2, '#8a5a32'); rect(x - 16, 29, 33, 1, OUTLINE); } // gun ports
  for (const x of [58, 130, 350, 422]) { rect(x - 4, 38, 9, 13, OUTLINE); disc(ctx, x, 39, 3, '#ffb85a'); rect(x - 3, 39, 7, 11, '#ffb85a'); rect(x, 36, 1, 14, OUTLINE); rect(x - 3, 43, 7, 1, OUTLINE); rect(x - 2, 45, 2, 4, '#ffe2a0'); }
  for (let i = 0; i < 90; i++) { const x = ((i * 71) % 180) + (i % 2 ? 300 : 0); if (noise(Math.floor(x / 22)) > 0.55) rect(x, Math.round(28 + noise(i) * 34 * noise(i + 9)), 3, 2, i % 3 ? '#4b7a4a' : '#6fa35c'); } // ivy
  // Two towers around the balcony he shouts from
  for (const x of [184, 268]) {
    const inner = x < 200;
    rect(x - 1, 0, 30, 65, OUTLINE); masonry(ctx, x, 0, x + 28, top, TOWER, { w: 14 });
    for (let k = 0; k < 8; k++) rect(x + (inner ? 27 - k : k), 0, 1, 64, `rgba(20,18,50,${0.32 - k * 0.04})`);
    rect(x + 9, 5, 11, 16, OUTLINE); disc(ctx, x + 14, 9, 4, '#ffb85a'); rect(x + 10, 9, 9, 11, '#ffb85a'); rect(x + 14, 4, 1, 16, OUTLINE); rect(x + 10, 13, 9, 1, OUTLINE);
  }
  // Behind him: a throne room that is mostly curtains
  rect(214, 0, 52, 46, '#1d1b3c'); for (let i = 0; i < 12; i++) rect(226 + i, 8 + i, 28 - i * 2, 40, i % 2 ? '#2a2552' : '#332b60');
  for (const s of [0, 1]) for (let k = 0; k < 11; k++) rect(s ? 265 - k : 214 + k, 0, 1, 46 - (k > 7 ? 4 : 0), ['#5d0f1e', '#8f1b30', '#c2374a', '#8f1b30'][k % 4]);
  rect(214, 28, 11, 2, GOLD); rect(255, 28, 11, 2, GOLD);
  drawRailing(ctx);
  // The part of the wall nobody repaired
  const { x: wx, y: wy, w, h } = WEAK_WALL;
  masonry(ctx, wx, wy, wx + w, top, ['#5a4a52', '#8d7a78', '#b39f94'], { w: 13, h: 6, seed: 4 });
  for (const x of [wx, wx + w - 2]) rect(x, wy, 2, h, '#4a3d48');
  for (let y = 0; y < 8; y++) rect(0, 63 - y, width, 1, `rgba(18,16,44,${0.4 - y * 0.05})`);
  for (const x of TORCHES) { rect(x + 1, 43, 9, 3, OUTLINE); rect(x + 3, 44, 5, 13, OUTLINE); rect(x + 4, 44, 3, 12, '#6b4a2c'); rect(x + 2, 44, 7, 1, '#a8703f'); }
  // Courtyard: worn flagstones, quiet enough to fight on
  stage.floor('#575b61', ['#535760', '#5e626a', '#4d525a']);
  for (let y = top, r = 0; y < bottom; y += 15, r++) for (let x = left - noise(r) * 26, i = 0; x < right; i++) {
    const wide = 20 + Math.floor(noise(r * 13 + i) * 14);
    const a = Math.max(left, Math.round(x));
    const q = Math.min(right, Math.round(x + wide - 1)) - a;
    const tall = Math.min(15, bottom - y) - 1;
    if (q > 0) {
      const tone = noise(r * 7 + i * 3);
      rect(a, y, q, tall, tone > 0.7 ? '#5f646b' : tone < 0.25 ? '#51555d' : '#595d64');
      rect(a, y, q, 1, '#686d74'); rect(a, y + tall, q, 1, '#454951');
      if (x + wide < right) rect(a + q, y, 1, tall + 1, '#454951');
      if (tone > 0.86) { rect(a + 5, y + 5, 4, 1, '#474b54'); rect(a + 8, y + 6, 1, 3, '#474b54'); }
      if (tone < 0.1) rect(a, y + tall - 1, 4, 2, '#567050');
    }
    x += wide;
  }
  for (let i = 0; i < 120; i++) { // weeds along the edges
    const side = i % 4;
    const x = side < 2 ? left + noise(i) * 445 : side === 2 ? left + noise(i) * 9 : right - 3 - noise(i) * 9;
    const y = side < 2 ? bottom - 2 - noise(i + 5) ** 2 * 9 : top + noise(i + 7) * 178;
    rect(Math.round(x), Math.round(y), 2 + (i % 2), 1, i % 2 ? '#63884f' : '#4a6c44');
  }
  // A red carpet, for one
  rect(217, top, 46, 77, '#3c1a2c'); rect(218, top, 44, 76, '#7c2738'); for (let y = top; y < top + 74; y += 2) for (let x = 224 + (y % 4 ? 2 : 0); x < 256; x += 8) rect(x, y, 2, 1, '#8c3143');
  rect(220, top, 2, 76, '#c9a24a'); rect(258, top, 2, 76, '#c9a24a'); for (let x = 218; x < 262; x += 3) rect(x, top + 76, 1, 3, '#d9b45c');
  for (const y of [88, 118]) { disc(ctx, 240, y, 7, '#6b1f30'); drawText(ctx, 'L', 241, y - 4, '#c9a24a', { align: 'center', scale: 2 }); }
  for (const x of TORCHES) pool(x + 5, top + 4, 100, 74, [255, 170, 90], 0.24);
  pool(240, 160, 200, 90, [190, 200, 235], 0.12);
  blend([16, 16, 44], (x, y) => 0.55 * (1 - (y - top) / 20)); stage.corners([14, 14, 40], 0.5);
  hedge(ctx, 0, left - 4); hedge(ctx, right + 4, width);
  stage.frame('#343850', '#6d7390'); rect(0, bottom + 4, width, 26, '#2f4a35');
  for (let i = 0; i < 160; i++) rect(Math.floor(noise(i) * width), bottom + 5 + Math.floor(noise(i + 3) * 20), 3, 1, i % 2 ? '#456a45' : '#253b2e');
  return canvas;
}

const TENT = ['#a82c42', '#cbb4a4'];
const NIGHT = '#180b28';
// Tent cloth, in stripes that meet far above
function cloth(ctx, x0, y0, x1, y1) {
  for (let y = y0; y < y1; y++) {
    const wide = 22 * (0.4 + (y + 80) / 120);
    const dark = 0.72 * (1 - Math.max(0, y + 40) / 260) + 0.12;
    for (let k = Math.floor((x0 - 240) / wide); 240 + k * wide < x1; k++) fill(ctx, Math.round(240 + k * wide), y, Math.ceil(wide) + 1, 1, mix(TENT[k & 1], NIGHT, Math.min(0.85, dark + (Math.abs(k * 7) % 3) * 0.04)));
  }
}
function tentSide(ctx, x0, x1) { for (let y = top; y < 320; y++) fill(ctx, x0, y, x1 - x0, 1, mix(TENT[Math.floor(y / 16) % 2], NIGHT, 0.35 + (y % 16) / 60)); }
// Who sits there is in kj-ambience.js
function seats(ctx, x0, x1) {
  for (let r = 0; r < 3; r++) { fill(ctx, x0, 40 + r * 7, x1 - x0, 7, ['#170d28', '#1d1130', '#241539'][r]); fill(ctx, x0, 46 + r * 7, x1 - x0, 1, '#38224f'); }
  fill(ctx, x0, 58, x1 - x0, 6, OUTLINE); for (let x = x0; x < x1; x += 16) { fill(ctx, x, 59, 8, 4, '#c7384a'); fill(ctx, x + 8, 59, 8, 4, '#e9d9c4'); } fill(ctx, x0, 59, x1 - x0, 1, GOLD);
}

export function buildBigTop() {
  const stage = createStage('#1d1230');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  cloth(ctx, 0, 0, width, 40);
  for (const x of [64, 416]) { rect(x - 3, 0, 7, 62, OUTLINE); rect(x - 2, 0, 5, 62, '#7d5a3a'); rect(x - 2, 0, 1, 62, '#b98a58'); for (let y = 2; y < 60; y += 8) rect(x - 2, y, 5, 3, '#c7384a'); }
  seats(ctx, 0, width);
  // Curtains, and the sign he paid for himself
  for (let k = 0; k < 96; k++) { rect(192 + k, 14, 1, 48, ['#5d1026', '#8a1c38', '#b52b4a', '#8a1c38', '#6d142c'][k % 5]); rect(192 + k, 58 + Math.round(Math.abs(Math.sin(k * 0.2)) * 2), 1, 2, GOLD); }
  rect(191, 14, 1, 49, OUTLINE); rect(288, 14, 1, 49, OUTLINE);
  box(188, 8, 104, 24, '#c98a2a'); rect(188, 8, 104, 1, '#ffe08a'); rect(191, 11, 98, 18, '#4a1030'); drawText(ctx, 'The amazing', 240, 12, '#ffd98a', CENTER); drawText(ctx, 'Lark', 240, 19, '#ffffff', { align: 'center', scale: 2 });
  // Sawdust
  stage.floor('#7a5a45', ['#74543f', '#83624b', '#6d4e3c']);
  for (let i = 0; i < 260; i++) rect(left + Math.floor(noise(i) * 444), top + Math.floor(noise(i + 50) * 178), 2 + (i % 3), 1, i % 2 ? '#836149' : '#70503d');
  blend([150, 44, 70], (x, y) => { const d = Math.hypot(x - 240, (y - 154) * 2.4); return d > 196 && d < 207 ? 0.6 : d > 187 && d < 190 ? 0.35 : 0; }, { steps: 12 });
  const star = (x, y, size) => { const slice = (((Math.atan2((y - 154) * 1.3, x - 240) + Math.PI / 2) / (Math.PI * 0.4)) + 10) % 1; return Math.hypot(x - 240, (y - 154) * 1.3) < size * Math.cos(Math.PI * 0.4) / Math.cos(Math.PI * 0.4 - Math.min(slice, 1 - slice) * Math.PI * 0.4); };
  blend([220, 176, 100], (x, y) => (star(x, y, 78) ? (star(x, y, 70) ? 0.2 : 0.42) : 0), { steps: 20 });
  pool(240, 150, 210, 86, [255, 216, 170], 0.2);
  blend([22, 10, 36], (x, y) => 0.6 * (1 - (y - top) / 18)); stage.corners([26, 10, 42], 0.62);
  tentSide(ctx, 0, left - 4); tentSide(ctx, right + 4, width);
  stage.frame('#5a1c2c', GOLD); rect(0, bottom + 4, width, 26, '#1d0f2a');
  for (let i = 0; i < 26; i++) { rect(4 + i * 19, bottom + 8, 10, 8, i % 2 ? '#8f2a3c' : '#a89484'); disc(ctx, 9 + i * 19, bottom + 20, 2, mix(BALLS[i % 5], '#1d0f2a', 0.35)); }
  return canvas;
}

function sandSide(ctx, x0, x1) { fill(ctx, x0, top, x1 - x0, 206, '#7d6450'); for (let y = top; y < 270; y += 5) fill(ctx, x0 + (y % 4), y, 6, 1, '#8d725a'); }

export function buildBeach() {
  const stage = createStage('#3a2a4c');
  const { canvas, ctx, rect, box, blend, pool } = stage;
  // The last of the sun
  ['#4a3a78', '#7a4a86', '#b25f86', '#e0807a', '#f7a86c', '#ffd07a'].forEach((c, i) => { rect(0, i * 6, width, 7, c); if (i) for (let x = i % 2; x < width; x += 2) rect(x, i * 6 - 1, 1, 1, c); });
  disc(ctx, 96, 34, 17, '#ffd98a'); disc(ctx, 96, 34, 14, '#fff0b8');
  for (const [x, y, w] of [[20, 12, 60], [36, 14, 70], [150, 8, 44], [396, 10, 66], [410, 12, 36], [130, 20, 30]]) { rect(x, y, w, 2, '#ffc79a'); rect(x + 5, y + 2, w - 12, 1, '#c96f86'); }
  // The sea, which is where the shark lives
  for (let y = 35; y < 64; y++) rect(0, y, width, 1, mix('#2f6f8f', '#2aa7a4', (y - 35) / 28));
  rect(0, 35, width, 1, '#ffe6b0');
  // A destroyer, doing its best
  rect(384, 28, 78, 9, OUTLINE); for (let i = 0; i < 7; i++) rect(385 + i, 29 + i, 76 - i * 2, 1, i < 2 ? '#77809a' : '#4c5570');
  rect(400, 20, 34, 9, OUTLINE); rect(401, 21, 32, 8, '#5d6782'); rect(401, 21, 32, 1, '#9aa5c0'); rect(412, 12, 11, 9, OUTLINE); rect(413, 13, 9, 8, '#4c5570'); rect(417, 4, 1, 9, '#2f3650'); rect(438, 24, 9, 5, '#5d6782'); rect(446, 25, 12, 1, '#2f3650');
  // Sand, wet first
  stage.floor('#a08560', ['#9a7f5b', '#a88d67', '#957a57']);
  for (let i = 0; i < 90; i++) { const x = Math.round(left + noise(i) * 430); const y = top + 16 + noise(i + 30) * 160; for (let k = 0; k < 14; k++) if (x + k < right) rect(x + k, Math.round(y + Math.sin(k * 0.45) * 1.2), 1, 1, i % 2 ? '#947955' : '#ad926c'); }
  blend([70, 78, 100], (x, y) => 0.62 * (1 - (y - top) / (15 + Math.sin(x / 17) * 4 + Math.sin(x / 41) * 3)));
  const helipad = (x, y) => { const d = Math.hypot(x - 240, (y - 154) * 1.2); return (d > 57 && d < 61) || ((Math.abs(x - 226) < 3 || Math.abs(x - 254) < 3 || Math.abs(y - 154) < 2.5) && Math.abs(x - 240) < 17 && Math.abs(y - 154) < 24); };
  blend([238, 226, 190], (x, y) => (helipad(x, y) && noise(x * 3 + y * 7) > 0.24 ? 0.26 : 0), { steps: 20 }); // for the helicopter he does not have
  for (const [x, y, c] of [[60, 96, '#f2c9c0'], [420, 128, '#fff0dc'], [150, 226, '#f2c9c0'], [330, 84, '#fff0dc'], [396, 222, '#e8a08a']]) { disc(ctx, x, y, 2, mix(c, '#a08560', 0.25)); rect(x - 1, y - 1, 1, 3, '#b98a78'); rect(x + 1, y - 1, 1, 3, '#b98a78'); }
  pool(96, top, 190, 130, [255, 200, 130], 0.3); pool(260, 170, 220, 90, [255, 224, 170], 0.1); stage.corners([52, 26, 60], 0.5);
  sandSide(ctx, 0, left - 4); sandSide(ctx, right + 4, width);
  for (const [x, y] of [[0, 92], [0, 106], [0, 120], [464, 180], [464, 194], [464, 208], [0, 214], [464, 84]]) { box(x + 1, y, 13, 11, '#9a8458'); rect(x + 1, y, 13, 2, '#c9b078'); rect(x + 1, y + 9, 13, 2, '#75623f'); rect(x + 6, y + 3, 2, 5, '#75623f'); }
  // Snacks, and a pole for his flag
  box(18, 40, 34, 23, '#5c6b46'); rect(18, 40, 34, 3, '#8fa26a'); rect(18, 52, 34, 1, '#3d4a30'); rect(33, 40, 4, 23, '#465336'); drawText(ctx, 'Snacks', 35, 46, '#f1f4cf', CENTER);
  rect(341, 12, 3, 52, OUTLINE); rect(342, 12, 1, 52, '#b9c2d6'); disc(ctx, 342, 11, 1, GOLD);
  stage.frame('#6b4f42', '#c9a878'); rect(0, bottom + 4, width, 26, '#7d6450');
  for (let i = 0; i < 90; i++) rect(Math.floor(noise(i) * width), bottom + 5 + Math.floor(noise(i + 4) * 20), 6, 1, i % 2 ? '#8d725a' : '#6d5546');
  return canvas;
}

// What lies around a room. The room's own corner is at AROUND.
function surroundings(paint) {
  const { canvas, ctx } = makeCanvas(width + AROUND.x * 2, height + AROUND.y + 20);
  ctx.translate(AROUND.x, AROUND.y);
  paint(ctx, -AROUND.x, width + AROUND.x);
  return canvas;
}

const castleAround = () => surroundings((ctx, x0, x1) => {
  eveningSky(ctx, x0, x1);
  for (let i = 0; i < 40; i++) fill(ctx, Math.round(x0 + noise(i) * 600), Math.round(-50 + noise(i + 9) * 40), 1, 1, i % 4 ? '#9aa4d8' : '#ffffff');
  disc(ctx, 74, -24, 13, '#4a4a88'); disc(ctx, 74, -24, 11, '#fff3d0'); disc(ctx, 70, -27, 3, '#e6d6b0'); disc(ctx, 78, -20, 2, '#e6d6b0');
  // The two towers go on, and end in hats of their own
  for (const x of [184, 268]) {
    fill(ctx, x - 1, -20, 30, 30, OUTLINE); masonry(ctx, x, -20, x + 28, 4, TOWER, { w: 14 });
    fill(ctx, x - 5, -24, 38, 7, OUTLINE); masonry(ctx, x - 4, -23, x + 32, -18, TOWER, { w: 9 });
    const [dark, base, lit] = x < 200 ? RED_ROOF : BLUE_ROOF;
    for (let k = 0; k < 24; k++) { const half = Math.round(20 * (1 - k / 24) ** 0.9); fill(ctx, x + 13 - half, -24 - k, half * 2 + 3, 1, OUTLINE); fill(ctx, x + 14 - half, -24 - k, half * 2 + 1, 1, k % 6 === 5 ? dark : base); fill(ctx, x + 14 - half, -24 - k, Math.ceil(half * 0.6), 1, k % 6 === 5 ? base : lit); }
  }
  // Over the balcony: his initial, in gold, for modesty
  fill(ctx, 211, -14, 58, 15, OUTLINE); masonry(ctx, 212, -13, 268, 0, TOWER, { w: 14 }); fill(ctx, 212, -13, 56, 2, '#c9cfe4');
  disc(ctx, 240, -10, 8, OUTLINE); disc(ctx, 240, -10, 7, '#8a5a1f'); disc(ctx, 240, -10, 6, GOLD); drawText(ctx, 'L', 241, -14, '#8a2030', { align: 'center', scale: 2 });
  for (let x = -72; x < x1; x += 24) if (x < 0 || x >= width) { fill(ctx, x - 1, 16, 16, 13, OUTLINE); masonry(ctx, x, 17, x + 14, 28, STONE, { w: 14, h: 6 }); }
  for (const [a, b] of [[x0, 0], [width, x1]]) { fill(ctx, a, 27, b - a, 1, OUTLINE); masonry(ctx, a, 28, b, top, STONE); fill(ctx, a, 28, b - a, 1, '#b4bbd2'); hedge(ctx, a, b); }
  fill(ctx, x0, 248, x1 - x0, 60, '#2f4a35');
});

const bigTopAround = () => surroundings((ctx, x0, x1) => {
  cloth(ctx, x0, -AROUND.y, x1, 40);
  disc(ctx, 240, -50, 14, OUTLINE); disc(ctx, 240, -50, 12, GOLD);
  for (const [a, b] of [[x0, 0], [width, x1]]) { seats(ctx, a, b); tentSide(ctx, a, b); }
  // A trapeze nobody is brave enough for
  for (const x of [120, 360]) { for (const dx of [-12, 12]) fill(ctx, x + dx, -AROUND.y, 1, 58, '#8d7a8a'); fill(ctx, x - 14, -7, 29, 3, OUTLINE); fill(ctx, x - 13, -6, 27, 1, GOLD); }
  fill(ctx, x0, 248, x1 - x0, 60, '#1d0f2a');
});

export const KJ_AROUND = { lord: castleAround, juggler: bigTopAround };
