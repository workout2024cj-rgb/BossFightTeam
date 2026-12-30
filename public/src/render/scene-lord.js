// Lord Lark's intro: a very big castle, and the person it belongs to.

import { masonry } from './kj-stages.js';
import { backdrop, bigText, burst, caption, drawText, glow, gradient, motes, rays, rect, shade, shake, steam, tremor, vignette } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { nameCard } from './scene-kj-card.js';
import { drawBigKj } from './scene-kj-body.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt } from './scene-lips.js';
import { squirrel } from './scene-props.js';

const GOLD = '#ffcf5a';
const NIGHT_STONE = ['#22264a', '#343a66', '#4a5286'];
const FAR_STONE = ['#2a2c56', '#383c6c', '#474c80'];
const HALL_STONE = ['#2b2740', '#433d5e', '#5a5378'];
const flicker = (t, i) => 0.75 + Math.sin(t * 11 + i * 3) * 0.12 + Math.sin(t * 23 + i) * 0.08;

const sky = () => backdrop('lark-night', (ctx, r) => {
  gradient(ctx, ['#0d1030', '#141a44', '#1f2558', '#35306a', '#58407c', '#84527f'], 0, 210, 560);
  for (let i = 0; i < 130; i++) r(Math.floor(chance(i) * 560), 20 + Math.floor(chance(i, 1) * 120), i % 9 ? 1 : 2, 1, ['#ffffff', '#b8c4ff', '#ffe9c8'][i % 3]);
  for (let y = -46; y <= 46; y++) { const half = Math.round(Math.sqrt(46 * 46 - y * y)); r(392 - half, 86 + y, half * 2, 1, '#fff3d0'); }
  for (const [x, y, s] of [[376, 70, 9], [404, 96, 12], [388, 116, 6], [414, 66, 5], [366, 98, 5]]) fillShape(ctx, oval(x, y, s, s * 0.8), '#ecd9ae');
}, 560);

function tower(ctx, x, y, w, bottom, stone, roof, lit) {
  rect(ctx, x - 1, y, w + 2, bottom - y, '#14142e');
  masonry(ctx, x, y, x + w, bottom, stone, { w: 9, h: 5, seed: x });
  rect(ctx, x, y, Math.round(w * 0.2), bottom - y, '#ffffff14'); rect(ctx, x + Math.round(w * 0.62), y, Math.ceil(w * 0.38), bottom - y, '#0a0a2455');
  const wide = w / 2 + 4;
  const high = Math.round(w * 1.15);
  for (let k = 0; k < high; k++) { const half = Math.round(wide * (1 - k / high)); rect(ctx, x + (w >> 1) - half - 1, y - k, half * 2 + 3, 1, '#14142e'); rect(ctx, x + (w >> 1) - half, y - k, half * 2 + 1, 1, k % 5 === 4 ? roof[0] : roof[1]); rect(ctx, x + (w >> 1) - half, y - k, Math.max(1, half >> 1), 1, roof[2]); }
  for (let i = 0; i < lit; i++) { const wy = y + 8 + i * 17; rect(ctx, x + (w >> 1) - 2, wy - 1, 5, 9, '#14142e'); rect(ctx, x + (w >> 1) - 1, wy, 3, 7, i % 3 === 1 ? '#ffe9a8' : '#ffb85a'); }
}
const PLUM = ['#4a1a3e', '#6e2850', '#a04a70'];
const farCastle = () => backdrop('lark-castle', (ctx) => {
  for (const [x, y, w, n] of [[96, 118, 26, 3], [140, 84, 30, 5], [330, 92, 28, 4], [378, 122, 24, 3], [208, 34, 34, 7], [286, 58, 26, 6]]) tower(ctx, x, y, w, 220, FAR_STONE, PLUM, n);
  tower(ctx, 238, 74, 54, 230, NIGHT_STONE, PLUM, 4);
  for (const [x, y, w, n] of [[176, 104, 32, 5], [306, 112, 36, 5]]) tower(ctx, x, y, w, 230, NIGHT_STONE, PLUM, n);
  masonry(ctx, 70, 166, 440, 232, NIGHT_STONE, { w: 12, h: 6 });
  for (let x = 70; x < 440; x += 14) { rect(ctx, x, 158, 9, 9, '#14142e'); rect(ctx, x + 1, 159, 7, 8, NIGHT_STONE[1]); rect(ctx, x + 1, 159, 7, 1, NIGHT_STONE[2]); }
  // The gate, and a banner in case anyone forgets whose
  for (let i = 0; i < 26; i++) { const half = Math.round(Math.sqrt(26 * 26 - (26 - i) ** 2)); rect(ctx, 265 - half, 178 + i, half * 2, 1, '#14142e'); }
  rect(ctx, 239, 204, 52, 28, '#14142e'); for (let x = 243; x < 290; x += 8) rect(ctx, x, 190, 2, 42, '#5a4a66');
  glow(ctx, 265, 220, 40, '#ffb85a', 0.8);
  rect(ctx, 252, 108, 26, 42, '#14142e'); rect(ctx, 253, 109, 24, 40, '#b81f33'); rect(ctx, 253, 109, 2, 40, GOLD); rect(ctx, 275, 109, 2, 40, GOLD); drawText(ctx, 'L', 265, 119, GOLD, { align: 'center', scale: 3 });
}, 560);
const cliff = () => backdrop('lark-cliff', (ctx) => {
  fillShape(ctx, blob([[-20, 150], [60, 172], [150, 206], [230, 214], [330, 226], [440, 212], [580, 190], [580, 290], [-20, 290]]), '#120f26');
  // A road that winds up to it, and pines that have heard about him
  for (let i = 0; i < 60; i++) { const p = i / 60; rect(ctx, Math.round(236 + Math.sin(p * 6) * 26 * p - 5 - p * 20), 214 + Math.round(p * 50), Math.round(8 + p * 60), 1, '#332a4c'); }
  for (const [x, y, h] of [[16, 176, 70], [44, 184, 50], [500, 214, 80], [464, 224, 54], [536, 208, 60], [84, 194, 38], [420, 228, 34]]) for (let k = 0; k < h; k++) { const half = Math.round(((k % (h / 4)) / (h / 4)) * 6 + (k / h) * h * 0.24); rect(ctx, x - half, y - h + k, half * 2 + 1, 1, k % 3 ? '#0c0a1c' : '#1a1734'); }
}, 560);

function castle(ctx, t) {
  const push = smooth(t / 3.2);
  ctx.drawImage(sky(), Math.round(-50 - push * 8), 0);
  glow(ctx, 342 - push * 8, 86, 110, '#fff0c0', 0.75);
  for (let i = 0; i < 5; i++) { const x = ((i * 137 + t * (5 + i)) % 640) - 90; const y = 56 + i * 21; for (const [dx, dy, w] of [[0, 0, 110], [18, -5, 60], [30, 5, 74]]) { ctx.globalAlpha = 0.16; rect(ctx, x + dx, y + dy, w, 5, '#c0a0d0'); ctx.globalAlpha = 1; } }
  ctx.drawImage(farCastle(), Math.round(-26 - push * 20), Math.round(26 - push * 8));
  for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * 1.05; const [x, y] = [240 + Math.cos(a) * (70 + i * 9), 74 + Math.sin(a * 1.7) * 20]; const f = Math.sin(t * 16 + i) > 0 ? 2 : -1; rect(ctx, x, y, 2, 2, '#0c0a1c'); for (const s of [-1, 1]) { rect(ctx, x + s * 2, y - f, 2, 1, '#0c0a1c'); rect(ctx, x + s * 4, y - f + 1, 2, 1, '#0c0a1c'); } }
  steam(ctx, 100, 236, t, { color: '#8a70a8', alpha: 0.06, wide: 300, height: 50, count: 9 }); steam(ctx, 380, 236, t, { color: '#8a70a8', alpha: 0.06, wide: 240, height: 50, count: 9, seed: 4 });
  ctx.drawImage(cliff(), Math.round(-40 - push * 40), Math.round(push * 6));
  drawBigKnight(ctx, 150 - push * 40, 168 + push * 6, { s: 0.42, back: true, tint: ['#0a0820', 0.4], rim: { color: '#ffe9c0', width: 1, side: [1, -0.6] } });
  stamp(ctx, squirrel({ s: 0.3, tint: ['#0a0820', 0.5], rim: { color: '#ffe9c0', width: 1, side: [1, -0.6] } }), 60 - push * 40, 172);
  motes(ctx, t, { color: '#ffd98a', count: 16, alpha: 0.5, speed: 6 });
  vignette(ctx, 0.9);
  shade(ctx, '#000000', 1 - t / 0.7);
  const over = (screen) => {
    drawText(screen, 'The castle of Lord Lark'.slice(0, Math.max(0, Math.floor((t - 0.5) * 24))), 18, 36, '#ffffff', { scale: 2 });
    drawText(screen, 'Nine towers. One lord. No comment.'.slice(0, Math.max(0, Math.floor((t - 1.5) * 40))), 18, 52, '#c0b4e0');
  };
  return { over, zoom: 1 + push * 0.12 + easeIn(during(t, 2.6, 3)) * 0.8, at: [234, 200] };
}

const banner = (ctx, x, y, w, h, color) => {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, '#14101c'); rect(ctx, x, y, w, h, color); rect(ctx, x, y, 2, h, GOLD); rect(ctx, x + w - 2, y, 2, h, GOLD); rect(ctx, x + 2, y, Math.round(w * 0.2), h, '#ffffff22');
  for (let i = 0; i < w >> 1; i++) { rect(ctx, x + i, y + h - i, 1, i + 1, '#14101c'); rect(ctx, x + w - 1 - i, y + h - i, 1, i + 1, '#14101c'); }
  drawText(ctx, 'L', x + w / 2, y + h * 0.3, GOLD, { align: 'center', scale: Math.max(1, Math.round(w / 9)) });
};
const [VX, VY] = [240, 116]; // where the hall ends
const hallSet = () => backdrop('lark-hall', (ctx, r) => {
  const at = (x, y, d) => [VX + (x - VX) / d, VY + (y - VY) / d]; // d is depth, 1 or more
  r(0, 0, W, 270, '#161228');
  for (let i = 0; i < 154; i++) { const p = i / 154; const y = VY + 26 + i; r(0, y, W, 1, `rgb(${40 + p * 34},${34 + p * 30},${62 + p * 40})`); }
  for (let k = -12; k <= 12; k++) for (let i = 0; i < 154; i++) { const d = 154 / (26 + i); r(VX + (k * 62) / d, VY + 26 + i, Math.max(1, 1.6 / d), 1, '#241e3c'); }
  for (let d = 1; d < 6; d *= 1.22) r(0, VY + 154 / d, W, 1, '#241e3c');
  // The carpet
  for (let i = 0; i < 154; i++) { const half = (26 + i) * 0.52; r(VX - half, VY + 26 + i, half * 2, 1, i % 9 < 5 ? '#8f1a30' : '#a02038'); r(VX - half, VY + 26 + i, Math.max(1, half * 0.09), 1, GOLD); r(VX + half * 0.91, VY + 26 + i, Math.max(1, half * 0.09), 1, GOLD); }
  // Pillars, from far to near, with a banner between each pair
  for (const d of [4.4, 3.2, 2.35, 1.72, 1.24, 0.9]) for (const s of [-1, 1]) {
    const [x, top] = at(VX + s * 232, -170, d);
    const [, foot] = at(0, 290, d);
    const w = Math.round(46 / d);
    const left = Math.round(x - w / 2);
    masonry(ctx, left, Math.round(top), left + w, Math.round(foot), HALL_STONE, { w: Math.max(5, Math.round(26 / d)), h: Math.max(4, Math.round(15 / d)), seed: d * 10 });
    r(s < 0 ? left + w - Math.ceil(w * 0.2) : left, top, Math.ceil(w * 0.2), foot - top, '#ffb85a33'); r(s < 0 ? left : left + w - Math.ceil(w * 0.3), top, Math.ceil(w * 0.3), foot - top, '#0a081a77');
    r(left - w * 0.15, foot - w * 0.35, w * 1.3, w * 0.35, HALL_STONE[2]); r(left - w * 0.15, foot - 2, w * 1.3, 2, '#14101c');
    if (d > 1.1) banner(ctx, Math.round(VX + (s * 190) / d - 18 / d), Math.round(at(0, -40, d)[1]), Math.round(44 / d), Math.round(120 / d), s < 0 ? '#b81f33' : '#2444b8');
    ctx.globalAlpha = Math.max(0, (d - 1) * 0.16); r(left - 2, top, w + 4, foot - top, '#4a2f5e'); ctx.globalAlpha = 1;
  }
  // A very serious door
  for (let i = 0; i < 24; i++) { const half = Math.round(Math.sqrt(24 * 24 - (24 - i) ** 2)); r(VX - half - 3, VY - 42 + i, half * 2 + 6, 1, '#6a5f88'); r(VX - half, VY - 40 + i, half * 2, 1, '#5a3620'); }
  r(VX - 27, VY - 18, 54, 46, '#6a5f88'); r(VX - 24, VY - 18, 48, 46, '#5a3620'); r(VX, VY - 38, 1, 66, '#22130c');
  for (const x of [-18, -10, 6, 14]) r(VX + x, VY - 30, 1, 58, '#46281a'); for (const y of [-14, 12]) r(VX - 24, VY + y, 48, 3, '#2b2a3c'); r(VX - 5, VY + 2, 3, 4, GOLD); r(VX + 3, VY + 2, 3, 4, GOLD);
});
const TORCH = [[-148, 1.45], [148, 1.45], [-150, 2.0], [150, 2.0], [-152, 2.8], [152, 2.8]];

function hall(ctx, t, from) {
  const since = t - from;
  const walk = Math.abs(Math.sin(since * 5.4));
  ctx.drawImage(hallSet(), 0, 0);
  TORCH.forEach(([x, d], i) => {
    const [tx, ty] = [VX + x / d * 1.35, VY - 34 / d];
    rect(ctx, tx - 2 / d, ty, Math.max(2, 5 / d), 18 / d, '#2b1a10');
    const h = (16 + Math.sin(t * 17 + i) * 4) / d;
    fillShape(ctx, blob([[-5, 0], [-3, -8], [0, -h * d], [3, -8], [5, 0], [0, 4]]), '#ff8a2a', tx, ty, 1 / d); fillShape(ctx, blob([[-2.6, 0], [0, -h * d * 0.6], [2.6, 0], [0, 3]]), '#fff0b0', tx, ty, 1 / d);
    glow(ctx, tx, ty - 4, Math.round(74 / d), '#ff9a3a', flicker(t, i) * 0.85);
  });
  glow(ctx, VX, VY + 28, 46, GOLD, 0.5 + during(since, 1.2, 2.2) * 0.5); // light under the door
  motes(ctx, t, { color: '#ffd98a', count: 34, alpha: 0.6, speed: 12 });
  drawBigKnight(ctx, 240 + Math.sin(since * 5.4) * 2, 186 - walk * 3, { s: 0.6, back: true, tint: ['#120a20', 0.25], rim: { color: '#ffb85a', width: 1, side: [-1, -0.5] } });
  vignette(ctx);
  return { zoom: 1 + smooth(since / 2.2) * 0.42, at: [240, 128] };
}

// The doorway is much taller than the screen. He is not.
const DOOR = { l: 154, r: 326, top: 50, foot: 412 };
const throne = () => backdrop('lark-throne', (ctx, r) => {
  gradient(ctx, ['#ffe9a8', '#ffd98a', '#ffc870', '#f4a85a', '#d98548', '#b0603e'], 0, 470);
  // Stained glass of himself, winning
  const glass = (i) => (i < 40 ? Math.sqrt(40 * 40 - (40 - i) ** 2) : 40);
  for (let i = 0; i < 154; i++) r(240 - glass(i) - 3, 86 + i, glass(i) * 2 + 6, 1, '#7a4630');
  for (let i = 0; i < 150; i++) { const half = glass(i); r(240 - half, 88 + i, half * 2, 1, ['#5cc8ff', '#7fe0a8', '#ffb0c4', '#fff0b8'][Math.floor(i / 12 + (i % 24 > 12 ? 1 : 0)) % 4]); }
  for (const x of [214, 240, 266]) r(x - 1, 90, 2, 146, '#7a4630'); for (const y of [124, 160, 200]) r(200, y, 80, 2, '#7a4630');
  fillShape(ctx, poly([[224, 150], [256, 150], [262, 122], [218, 122]]), '#b81f33'); fillShape(ctx, oval(240, 162, 13, 14), '#ffe6d8'); fillShape(ctx, blob([[214, 182], [240, 174], [266, 182], [270, 232], [210, 232]]), '#2444b8');
  for (const x of [168, 298]) { r(x, 60, 16, 360, '#c98a58'); r(x, 60, 4, 360, '#ffe0a8'); r(x + 12, 60, 4, 360, '#9a5a40'); }
  // The throne, and the ladder he needs to sit on it
  r(202, 262, 76, 130, '#5a1a2a'); r(204, 264, 72, 126, '#8f1a30'); r(210, 270, 60, 66, '#b81f33'); for (const x of [200, 274]) { r(x, 252, 6, 142, GOLD); r(x - 1, 246, 8, 8, '#fff0b8'); } r(200, 340, 80, 8, GOLD);
  for (const x of [284, 298]) r(x, 330, 3, 72, '#7a4a2c'); for (let y = 338; y < 400; y += 11) r(284, y, 17, 3, '#a8703f');
  r(0, 396, W, 80, '#a8583e'); r(0, 396, W, 2, '#ffd98a');
}, W, 470);
const doorway = () => backdrop('lark-doorway', (ctx, r) => {
  masonry(ctx, 0, 0, W, 412, HALL_STONE, { w: 34, h: 18 });
  const { l, r: right, top, foot } = DOOR;
  const mid = (l + right) / 2;
  const arch = (grow, color) => { const R = (right - l) / 2 + grow; for (let i = 0; i < R; i++) { const half = Math.sqrt(R * R - (R - i) ** 2) ; r(mid - half, top + 60 - R * 0.7 + i * 0.7, half * 2, 1, color); } r(mid - R, top + 59, R * 2, foot - top - 59, color); };
  arch(18, '#14101c'); arch(16, '#6a6090'); arch(12, '#8a80ae'); arch(3, '#4a4268');
  ctx.globalCompositeOperation = 'destination-out'; arch(0, '#000000'); ctx.globalCompositeOperation = 'source-over';
  for (let y = 412; y < 470; y++) r(0, y, W, 1, y % 14 === 0 ? '#241e3c' : '#3a3354'); r(0, 412, W, 2, '#5a5378');
  for (let i = 0; i < 58; i++) { const half = 60 + i * 0.7; r(mid - half, 412 + i, half * 2, 1, '#a02038'); r(mid - half, 412 + i, 6, 1, GOLD); r(mid + half - 6, 412 + i, 6, 1, GOLD); }
  for (const x of [44, 384]) banner(ctx, x, 60, 52, 150, x < 200 ? '#b81f33' : '#2444b8');
}, W, 470);
const panel = () => backdrop('lark-panel', (ctx, r) => {
  r(0, 0, 86, 380, '#5a3620'); for (let x = 0; x < 86; x += 14) { r(x, 0, 1, 380, '#3a2014'); r(x + 1, 0, 2, 380, '#7a4c2e'); }
  for (const y of [70, 190, 310]) { r(0, y, 86, 12, '#2b2a3c'); r(0, y, 86, 2, '#5a5876'); for (let x = 8; x < 86; x += 18) r(x, y + 4, 4, 4, '#8f8cae'); }
  r(66, 236, 12, 18, GOLD); r(68, 240, 8, 10, '#a8741c');
}, 86, 380);

function door(ctx, t, S, line) {
  const since = t - S.door;
  const tilt = overshoot(during(t, S.down, S.down + 0.75));
  const y = Math.round(-6 - tilt * 190);
  const open = ease((since - 0.15) / 0.9);
  ctx.save();
  ctx.translate(0, y);
  ctx.drawImage(throne(), 0, 0);
  rays(ctx, 240, 180, t * 0.12, { color: '#fff6d8', count: 12, alpha: 0.28, to: 260 });
  const wait = t - S.nobody;
  if (wait > 0.15 && wait < 1.6) { // the only thing that moves
    const x = 130 + wait * 190; const bounce = Math.abs(Math.sin(wait * 9)) * 16;
    stamp(ctx, keep('tumbleweed', () => sculpt(34, 34, {}, ({ part, patch }) => { part(oval(0, 0, 13, 13), ['#7a5230', '#a8763f', '#d9ac6a'], { deep: 4 }); for (let i = 0; i < 9; i++) patch(tube([[Math.cos(i) * 11, Math.sin(i) * 11, 0.7], [Math.cos(i + 2) * 4, Math.sin(i + 2) * 4, 0.7], [Math.cos(i + 4) * 11, Math.sin(i + 4) * 11, 0.7]]), i % 2 ? '#5a3a20' : '#e8c88a'); })), x, 206 - bounce);
  }
  const small = { form: 'lord', s: 0.19, rim: { color: '#fff6d8', width: 1, side: [0, -1] } };
  const here = during(t, S.down + 0.6, S.down + 1);
  fillShape(ctx, oval(240, 412, 20, 4), '#7a3a2a');
  const hop = Math.abs(Math.sin(here * Math.PI)) * 5;
  drawBigKj(ctx, 240, 358 - hop, { ...small, pose: t > S.down + 0.75 ? { left: [[-84, 132], [-50, 156]], right: [[84, 132], [50, 156]] } : {}, face: { hat: [0, 0], open: talk(line, 'kj', t), lids: 0.9, brow: { angry: 1.2 } } });
  const side = Math.round(86 * (1 - open * 0.86));
  ctx.save(); ctx.beginPath(); ctx.rect(DOOR.l, 0, DOOR.r - DOOR.l, 412); ctx.clip();
  ctx.drawImage(panel(), DOOR.l, 34, side, 380); ctx.translate(DOOR.r, 34); ctx.scale(-1, 1); ctx.drawImage(panel(), 0, 0, side, 380);
  ctx.restore();
  ctx.drawImage(doorway(), 0, 0);
  // Light, over everything it reaches
  ctx.globalAlpha = open * 0.3; fillShape(ctx, poly([[180, 412], [300, 412], [430, 480], [50, 480]]), '#ffe9a8'); ctx.globalAlpha = 1;
  ctx.restore();
  glow(ctx, 240, 140, 200, '#ffd98a', open * (t < S.down ? 0.5 : 0.16));
  burst(ctx, 240, 220, since - 0.15, { colors: ['#a89cc0', '#6a6090', '#d8ccf0'], count: 40, speed: 240, size: 4, gravity: 200 });
  motes(ctx, t, { color: '#fff0c0', count: 44, alpha: 0.8 * open, speed: 14 });
  if (t < S.down) drawBigKnight(ctx, 86, 172, { s: 1.3, back: true, tint: ['#120a20', 0.4], rim: { color: '#ffe9a8', width: 2, side: [1, -0.6] } });
  if (wait > 0.55 && t < S.down) bigText(ctx, '?', 160, 60 + (1 - overshoot((wait - 0.55) / 0.2)) * 20, { scale: 6, colors: ['#ffffff'], drop: '#7a3a2a' });
  vignette(ctx, 0.8);
  const close = smooth(during(t, S.down + 0.95, S.boast - 0.1));
  return { shift: shake(since - 0.15, 4, 0.5), zoom: 1 + close * 0.75, at: [240, 200] };
}

const chart = () => backdrop('lark-chart', (ctx, r, box) => {
  masonry(ctx, 0, 0, W, 270, HALL_STONE, { w: 40, h: 22, seed: 3 });
  r(0, 0, W, 270, '#1a103055');
  box(334, 30, 108, 206, '#efe0b8', '#4a3020'); for (let i = 0; i < 34; i++) r(336, 32 + i * 6, i % 4 ? 8 : 16, 1, '#7a5a3a');
  for (const [y, name] of [[44, 'The door'], [88, 'A horse'], [128, 'A chair'], [160, 'Soup pot']]) { r(356, y + 8, 80, 1, '#c0a878'); drawText(ctx, name, 358, y, '#5a3a24'); }
});
function boast(ctx, t, from, line) {
  const since = t - from;
  ctx.drawImage(chart(), 0, 0);
  for (const x of [30, 470]) glow(ctx, x, 60, 120, '#ff9a3a', flicker(t, x) * 0.7);
  // On his toes, for as long as he can keep it up
  const toes = smooth(during(since, 1, 1.4)) * (1 - easeIn(during(since, 2.45, 2.7)));
  const strain = toes === 1 ? tremor(t, 1.5) : [0, 0];
  const up = toes * 26;
  const mark = Math.round(196 - up * 1.2 + strain[1]);
  rect(ctx, 344, mark - 6, 90, 13, '#14101c'); rect(ctx, 345, mark - 5, 88, 11, '#b81f33'); drawText(ctx, 'Lord Lark', 389, mark - 2, '#ffffff', { align: 'center' });
  fillShape(ctx, poly([[336, mark], [345, mark - 5], [345, mark + 6]]), '#b81f33');
  const sulk = since > 2.6;
  drawBigKj(ctx, 176 + strain[0], 176 - up + strain[1], { form: 'lord', s: 1.02, legs: false, rim: { color: '#ffb85a', width: 2, side: [-1, -0.4] }, pose: { left: [[-88, 138], [-52, 168]], right: [[88, 138], [52, 168]] }, face: { hat: [0, 0], open: talk(line, 'kj', t), mood: toes > 0.5 ? 'grit' : 'stern', lids: toes > 0.5 ? 1.2 : 0.75, look: [since > 1.2 && since < 2 ? 0.9 : sulk ? 0.8 : 0, 0], brow: { angry: 1.3, up: toes * 4 } } });
  if (toes === 1) for (let i = 0; i < 3; i++) { const p = (since * 2 + i / 3) % 1; rect(ctx, 176 + [-66, 62, 70][i], 150 - up + p * 40, 3, 5, '#8fd8ff'); }
  if (since > 1.5) caption(ctx, 'Hat not included', 389, 214, { back: '#5a3a24' });
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 3) * 0.1, at: [220, 150], shift: shake(since - 2.68, 3, 0.25) };
}

const keepWall = () => backdrop('lark-keep', (ctx, r) => {
  gradient(ctx, ['#141a44', '#2a2a62', '#58407c', '#a0587c', '#e08a6a'], 0, 230, W);
  for (let i = 0; i < 60; i++) r(chance(i) * W, chance(i, 1) * 100, 1, 1, '#ffffff');
  for (const [x, y, w, n] of [[20, 70, 34, 6], [424, 56, 36, 7]]) tower(ctx, x, y, w, 330, FAR_STONE, PLUM, n);
  masonry(ctx, 0, 176, W, 560, ['#3c4266', '#5a6290', '#7d86b8'], { w: 26, h: 13 });
  for (let x = 4; x < W; x += 34) { r(x - 1, 157, 22, 20, '#14142e'); masonry(ctx, x, 158, x + 20, 178, ['#3c4266', '#5a6290', '#7d86b8'], { w: 26, h: 13 }); }
  // His balcony
  r(166, 54, 148, 190, '#14142e'); masonry(ctx, 168, 56, 312, 244, ['#4a5078', '#6b74a4', '#949dcb'], { w: 24, h: 12, seed: 8 });
  for (let i = 0; i < 26; i++) { const half = Math.sqrt(26 * 26 - (26 - i) ** 2) * 2; r(240 - half, 72 + i, half * 2, 1, '#2a1030'); } r(188, 98, 104, 104, '#2a1030');
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) r(240 + s * (52 - i), 82, 1, 120, i % 8 < 3 ? '#7d1424' : i % 8 < 6 ? '#b81f33' : '#e2505c');
  r(180, 46, 120, 14, '#14142e'); r(182, 48, 116, 10, '#b81f33'); drawText(ctx, 'Lark', 240, 51, GOLD, { align: 'center' });
  for (let i = 0; i < 40; i++) r(166 - i * 0.2, 244 + i, 148 + i * 0.4 - i, 1, i % 12 ? '#4a5078' : '#3c4266');
  for (let y = 236; y < 560; y += 16) { r(222, y, 36, 4, '#14101c'); r(223, y, 34, 3, '#a8703f'); r(223, y, 34, 1, '#d9a56a'); } for (const x of [218, 258]) { r(x - 1, 224, 6, 340, '#14101c'); r(x, 224, 4, 340, '#7a4a2c'); r(x, 224, 1, 340, '#b8824f'); }
}, W, 560);
const rail = () => backdrop('lark-rail', (ctx, r) => {
  for (let x = 8; x < 164; x += 14) { r(x - 1, 10, 9, 28, '#14142e'); r(x, 10, 7, 28, '#8f98c4'); r(x, 10, 2, 28, '#d8def8'); r(x - 1, 20, 9, 7, '#aab3dc'); }
  r(0, 0, 168, 12, '#14142e'); r(1, 1, 166, 9, '#c9cfe8'); r(1, 1, 166, 2, '#ffffff'); r(1, 8, 166, 2, '#7d84a8');
  r(0, 34, 168, 12, '#14142e'); r(1, 35, 166, 9, '#a9b0d0'); r(1, 35, 166, 2, '#e0e5fa');
}, 168, 46);
const cannon = () => keep('lark-cannon', () => sculpt(110, 100, {}, ({ part, patch }) => {
  part(oval(0, 24, 40, 14), ['#4a2a18', '#7a4a2c', '#a8703f'], { deep: 5 });
  part(oval(0, 0, 28, 28), ['#1b1a28', '#343348', '#6a688a'], { deep: 9, shine: 4 }); part(oval(0, 4, 20, 20), ['#1b1a28', '#4a4966', '#8f8cb0'], { deep: 5, shine: 2 }); patch(oval(0, 5, 14, 14), '#07060c');
  for (const s of [-1, 1]) { part(oval(s * 36, 20, 15, 19), ['#4a2a18', '#8a5836', '#c08a54'], { deep: 5, shine: 2 }); part(oval(s * 36, 20, 5, 6), ['#a8741c', '#ffcf5a', '#fff0b8'], { deep: 1 }); }
}));

function balcony(ctx, t, S, line) {
  const since = t - S.balcony;
  const climb = during(since, 0.1, 1.25);
  const top = since > 1.25;
  const camera = mixNumber(-290, -4, smooth(during(since, 0.1, 1.35)));
  ctx.save();
  ctx.translate(0, Math.round(camera));
  ctx.drawImage(keepWall(), 0, 0);
  for (const [x, i] of [[100, 0], [380, 1], [6, 2], [474, 3]]) stamp(ctx, cannon(), x, 166 - Math.round(Math.max(0, Math.sin((since - 1.8 - i * 0.12) * 9)) * (since > 1.8 && since < 2.5 ? 7 : 0)));
  if (!top) {
    // Straight up a ladder, in boots, with a hat like that
    const step = Math.floor(since * 16) % 2;
    const y = mixNumber(500, 210, climb);
    drawBigKj(ctx, 240 + (step ? 3 : -3), y, { form: 'lord', s: 0.36, pose: step ? { left: [[-70, 60], [-42, 6]], right: [[74, 130], [44, 110]] } : { left: [[-74, 130], [-44, 110]], right: [[70, 60], [42, 6]] }, face: { hat: [step * 4 - 2, 0], mood: 'grit', lids: 1.2, brow: { angry: 1.5 } } });
    for (let i = 0; i < 5; i++) { const p = (since * 3 + i / 5) % 1; glow(ctx, 240 + (chance(i) - 0.5) * 60, y + 110 + p * 40, 14, '#c9cfe8', (1 - p) * 0.5); }
  } else {
    const pop = overshoot((since - 1.25) / 0.3);
    const laugh = line ? Math.abs(Math.sin(t * 16)) * 4 : 0;
    rays(ctx, 240, 140, t * 0.3, { count: 14, alpha: 0.18, to: 300 });
    ctx.save(); ctx.beginPath(); ctx.rect(170, 0, 140, 206); ctx.clip();
    drawBigKj(ctx, 240, 158 + (1 - pop) * 90 - laugh, { form: 'lord', s: 0.56, legs: false, rim: { color: '#ffe0a8', width: 1, side: [1, -0.5] }, pose: { left: [[-92, 70], [-84, 2]], right: [[92, 70], [84, 2]], fist: 'spread' }, face: { hat: [0, laugh * -0.6], open: line ? Math.max(1, talk(line, 'kj', t)) : 0, lids: line ? 0.1 : 1, brow: { up: 4, angry: -0.5 } } });
    ctx.restore();
  }
  ctx.drawImage(rail(), 156, 200);
  ctx.restore();
  if (top) { burst(ctx, 240, 180, since - 1.25, { colors: ['#ffcf5a', '#b81f33', '#2444b8', '#ffffff'], count: 34, speed: 260, size: 4 }); motes(ctx, t, { color: '#ffd98a', count: 26, alpha: 0.6 }); drawBigKnight(ctx, 76, 214, { s: 0.6, back: true, tint: ['#120a20', 0.35], rim: { color: '#ffb0a0', width: 1, side: [1, -0.5] } }); }
  vignette(ctx, 0.75);
  return { shift: top ? shake(since - 1.25, 5, 0.35) : tremor(t, 1), zoom: 1 + smooth(during(since, 1.6, 3.8)) * 0.18, at: [240, 140] };
}

// Name card: his coat of arms, all of it diamonds
const crest = () => backdrop('lark-crest', (ctx) => {
  for (let j = -1; j < 8; j++) for (let i = -1; i < 11; i++) {
    const [x, y] = [i * 52 + (j % 2) * 26, j * 42];
    fillShape(ctx, poly([[x, y - 42], [x + 26, y], [x, y + 42], [x - 26, y]]), ['#5a1024', '#17205c'][(i + j + 20) % 2]);
    fillShape(ctx, poly([[x, y - 34], [x + 20, y], [x, y + 34], [x - 20, y]]), ['#7a1830', '#1f2c78'][(i + j + 20) % 2]);
    rect(ctx, x - 2, y - 43, 4, 4, GOLD);
  }
});
function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 1, over: 'Lord', name: 'Lark', scale: 12, colors: ['#fff6d8', '#ffe08a', '#ffcf5a', '#d98f1a'], drop: '#5a1024', tint: GOLD,
    rows: [['Height', 'Classified'], ['Castle', 'Rented'], ['Hat', '40% of him']],
    back() {
      const d = Math.round((t * 16) % 84);
      ctx.drawImage(crest(), 0, d - 84); ctx.drawImage(crest(), 0, d + 168);
      shade(ctx, '#0a0618', 0.25);
      rays(ctx, 132, 130, t * 0.35, { count: 14, alpha: 0.16 + kick * 0.18 });
      for (const y of [0, 248]) { rect(ctx, 0, y, W, 22, '#14101c'); rect(ctx, 0, y ? y : 20, W, 2, GOLD); for (let x = -20; x < W + 20; x += 20) fillShape(ctx, poly([[0, -6], [6, 0], [0, 6], [-6, 0]]), x % 40 ? '#b81f33' : '#5676f0', x + ((t * 24) % 40), y + 11); }
    },
    who() {
      const p = overshoot(t / 0.28);
      for (const [x, s] of [[40, -1], [224, 1]]) stamp(ctx, cannon(), x + s * kick * 3, 210 + (1 - p) * 120);
      const beat = Math.floor(t / 0.9) % 2;
      drawBigKj(ctx, 132, 134 + (1 - p) * 190 - kick * 5, { form: 'lord', s: 0.7, legs: false, rim: { color: '#fff0b8', width: 2, side: [1, -0.5] }, pose: beat ? { left: [[-88, 138], [-52, 168]], right: [[92, 70], [78, 0]], fist: ['fist', 'point'] } : { left: [[-88, 138], [-52, 168]], right: [[88, 138], [52, 168]] }, face: { hat: [0, -kick * 4], mood: 'smirk', lids: 0.7, brow: { angry: 1, up: 2 } } });
    },
  });
}

export function lordIntro(ctx, t, { shots: S }, line) {
  if (t < S.hall) return castle(ctx, t);
  if (t < S.door) return hall(ctx, t, S.hall);
  if (t < S.boast) return door(ctx, t, S, line);
  if (t < S.balcony) return boast(ctx, t, S.boast, line);
  if (t < S.card) return balcony(ctx, t, S, line);
  return card(ctx, t - S.card, kickAt('lord', t, S.card));
}
