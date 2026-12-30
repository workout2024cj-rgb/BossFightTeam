// The ending: a sunset, a Sunday, a bill, and someone who was there all along.

import { CONFIG } from '../config.js';
import { drawFigure } from './scene-body.js';
import { cafe, heart } from './scene-bestie.js';
import { BOTTOM, TOP, backdrop, bigText, bolt, burst, caption, confetti, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, slam, tremor, vignette } from './scene-fx.js';
import { blob, chance, during, ease, fillShape, H, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube, W } from './scene-kit.js';
import { drawBigKnight, sword } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { chair, latte, receipt, squirrel, tennisBall } from './scene-props.js';

const PINK = '#ff7ab8';
const DRESS = ['#191528', '#2b2640', '#4b4468'];
const WARM = ['#ff9a6a', 0.12];

const sunset = () => backdrop('sunset', (ctx, r) => {
  gradient(ctx, ['#3a2a6a', '#6a3a80', '#a84c86', '#e06a7c', '#ff9a72', '#ffc47e', '#ffe6a8'], TOP, 176, 560);
  for (let i = 0; i < 40; i++) r(Math.floor(chance(i) * 560), 26 + Math.floor(chance(i, 1) * 46), 1, 1, '#ffe9f4');
  for (let y = -46; y <= 46; y++) { const half = Math.round(Math.sqrt(46 * 46 - y * y)); r(280 - half, 146 + y, half * 2, 1, y > 14 && y % 9 < 3 ? '#ffb27a' : '#fff6d0'); }
  for (let i = 0; i < 9; i++) { const x = (i * 131) % 560; const y = 54 + (i * 19) % 76; r(x, y, 90, 4, '#ffb08a99'); r(x + 18, y - 4, 48, 4, '#ffc9a099'); }
  for (let i = 0; i < 34; i++) { const x = i * 18 - 10; const h = 18 + ((i * 37) % 58); r(x, 200 - h, 17, h, '#7a3a72'); for (let wy = 204 - h; wy < 196; wy += 6) for (let wx = x + 3; wx < x + 14; wx += 5) if ((wx * 7 + wy) % 5 < 2) r(wx, wy, 2, 3, '#ffd08a'); }
  for (let i = 0; i < 20; i++) { const x = i * 32 - 14; const h = 8 + ((i * 23) % 34); r(x, 206 - h, 30, h, '#4f2a5e'); for (let wy = 210 - h; wy < 202; wy += 6) for (let wx = x + 4; wx < x + 27; wx += 6) if ((wx * 5 + wy) % 4 < 2) r(wx, wy, 3, 3, '#ffb86a'); }
  r(0, 206, 560, 64, '#3a2050'); r(0, 206, 560, 2, '#ffb27a'); for (let x = 0; x < 560; x += 34) r(x, 212, 1, 58, '#2e1840');
}, 560);

// The two of you from behind, legs over the edge
const pair = () => keep('pair', () => sculpt(300, 170, { origin: [150, 150], scale: 1, tint: ['#3a1a4a', 0.5], rim: { color: '#ffe6a8', width: 1, side: [0.3, -1] } }, ({ part, patch }) => {
  const steel = ['#5b6785', '#8390b0', '#c3cde4'];
  part(blob([[-84, 0], [-80, -40], [-66, -56], [-36, -56], [-22, -40], [-18, 0]]), ['#6e1f2c', '#a83444', '#d5525f'], { deep: 7, shine: 3 });
  for (const x of [-79, -23]) part(oval(x, -45, 12, 10), steel, { deep: 4, shine: 2 });
  part(blob([[-68, -62], [-66, -86], [-51, -94], [-36, -86], [-34, -62], [-51, -54]]), steel, { deep: 6, shine: 3 });
  part(tube([[-68, -66, 2], [-51, -62, 2], [-34, -66, 2]]), ['#8a5a1f', '#d9a441', '#ffe08a'], { deep: 1 });
  part(blob([[-52, -92], [-48, -106], [-36, -112], [-40, -98], [-46, -90]]), ['#6e1f2c', '#a83444', '#d5525f'], { deep: 3 });
  part(blob([[12, 0], [14, -44], [26, -58], [54, -58], [66, -44], [68, 0]]), DRESS, { deep: 7, shine: 3 });
  for (const k of [-1, 1]) { part(blob([[40, -16], [40 + k * 20, -26], [40 + k * 22, -8]]), ['#d8c5dd', '#ffffff', '#ffffff'], { deep: 3 }); part(poly([[40 + k * 2, -14], [40 + k * 12, 0], [40 + k * 4, 0]]), ['#d8c5dd', '#f1e4f0', '#ffffff'], { deep: 2 }); } // the big bow
  part(tube([[16, -44, 7], [-8, -38, 6], [-40, -44, 6]]), ['#d0917b', '#f0c3a8', '#ffdcc6'], { deep: 3 }); // an arm round you
  part(oval(16, -46, 11, 10), DRESS, { deep: 3, shine: 2 });
  part(oval(40, -62, 8, 10), ['#d0917b', '#d0917b', '#f0c3a8'], { deep: 3 });
  for (const k of [-1, 1]) part(poly([[40 + k * 6, -100], [40 + k * 20, -118], [40 + k * 21, -92]]), ['#33201a', '#4b3222', '#7a5539'], { deep: 3 });
  for (const [x, y, r] of [[26, -76, 9], [54, -76, 9], [28, -90, 9], [52, -90, 9], [40, -96, 10], [40, -80, 11], [32, -68, 8], [48, -68, 8]]) { part(oval(x, y, r, r), ['#33201a', '#4b3222', '#7a5539'], { deep: r * 0.5, shine: 1.5, edge: '#33201a' }); patch(tube([[x - 3, y - 1, 0.8], [x, y - 4, 0.8], [x + 3, y, 0.8]]), '#7a5539'); }
}));

function together(ctx, t) {
  const push = smooth(t / 2);
  ctx.drawImage(sunset(), Math.round(-40 - push * 6), 0);
  glow(ctx, 240 - push * 6, 146, 150, '#ffe6a8', 0.7);
  for (let i = 0; i < 5; i++) { const x = 80 + i * 26 + t * 14; const y = 70 + Math.sin(i * 2) * 10; const f = Math.sin(t * 9 + i) > 0 ? 2 : 0; for (const s of [-1, 1]) rect(ctx, x + s * 3, y - f, 3, 1, '#4f2a5e'); rect(ctx, x, y, 2, 1, '#4f2a5e'); }
  rect(ctx, 0, 212, W, 58, '#2c1a3c'); rect(ctx, 0, 212, W, 3, '#ffb27a'); for (let x = 0; x < W; x += 34) rect(ctx, x, 216, 1, 40, '#231430');
  stamp(ctx, keep('sword-in-roof', () => sculpt(60, 130, { origin: [30, 40], scale: 0.55, tint: ['#3a1a4a', 0.4], rim: { color: '#ffe6a8', width: 1, side: [1, -0.4] } }, (tools) => sword(tools, [0, 0], Math.PI / 2))), 396, 180);
  stamp(ctx, pair(), 240, 154 + Math.round(Math.sin(t * 2.4)));
  stamp(ctx, squirrel({ s: 0.32, tint: ['#3a1a4a', 0.5], rim: { color: '#ffe6a8', width: 1, side: [0, -1] } }), 92, 200);
  confetti(ctx, t, 24);
  vignette(ctx, 0.7);
  shade(ctx, '#000000', 1 - t / 0.5);
  return { zoom: 1 + push * 0.14, at: [240, 150] };
}

function proud(ctx, t, from, line, cues) {
  const since = t - from;
  ctx.drawImage(sunset(), -60, 0);
  const open = mouthAt(cues, line, t);
  const wink = since > 2.15;
  glow(ctx, 380, 120, 170, '#ffe6a8', 0.6);
  drawFigure(ctx, 262, 116 + Math.sin(t * 2) * 1.5, { form: 'bestie', s: 1.45, legs: false, tint: WARM, rim: { color: '#ffe6a8', width: 3, side: [1, -0.4] }, pose: wink ? { left: [[-96, 150], [-90, 70]], right: [[84, 160], [60, 220]], fist: ['point', 'fist'] } : {}, face: { open, mood: 'smile', lids: 1.05 - (Math.sin(t * 2.6) > 0.985 ? 0.9 : 0), big: 1.25, look: [-0.6, 0], brow: { up: 3, angry: -0.8 }, wink } });
  const eye = [262, 116];
  if (!wink) for (const k of [-1, 1]) rect(ctx, eye[0] + k * 23 + 6, eye[1] + 7, 3, 2, '#bfe8ff'); // not crying. It is the ketchup.
  if (wink) heart(ctx, 330 + (since - 2.15) * 60, 100 - (since - 2.15) * 30, 4);
  motes(ctx, t, { color: '#ffe6a8', count: 26, alpha: 0.7, speed: 12 });
  vignette(ctx, 0.6);
  return { zoom: 1 + smooth(since / 3) * 0.1, at: [262, 116] };
}

// A long look. A petal. A decision.
function visor(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(sunset(), -20, 0);
  const fall = during(since, 0, 0.8);
  const soft = since > 1.05;
  drawBigKnight(ctx, 240, 132, { s: 2.15, tint: WARM, rim: { color: '#ffe6a8', width: 3, side: [-1, -0.4] }, look: [fall < 1 ? 0.1 : 0.4, fall < 1 ? -0.5 + fall : -0.2], squint: since > 0.86 && since < 0.98 ? 1 : 0.12, happy: soft });
  const [px, py] = [mixNumber(330, 262, fall) + Math.sin(since * 7) * 12 * (1 - fall), mixNumber(20, 48, fall)];
  fillShape(ctx, blob([[-7, 0], [0, -5], [8, -1], [2, 5]]), '#14101c', px, py, 1.25); fillShape(ctx, blob([[-7, 0], [0, -5], [8, -1], [2, 5]]), PINK, px, py, 1); fillShape(ctx, oval(-1, -1, 3, 1), '#ffc2de', px, py, 1);
  if (soft) for (let i = 0; i < 2; i++) heart(ctx, 356 + i * 26, 110 - (since - 1.05) * 40 - i * 16, 2 + i);
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 1.7) * 0.06, at: [240, 120] };
}

const PHOTOS = [
  { text: 'Co-op. He carried.', paint(c) {
    gradient(c, ['#2a1138', '#4a1236', '#2a1030'], 0, 130, 210); glow(c, 105, 40, 90, '#5cc8ff', 0.8);
    drawFigure(c, 66, 54, { form: 'chud', s: 0.6, legs: false, pose: { left: [[-80, 150], [-16, 130]], right: [[80, 150], [16, 130]], front: true }, face: { open: 3, mood: 'smile', lids: 1.2, brow: { up: 3 } } });
    drawBigKnight(c, 150, 60, { s: 0.62, squint: 0.3 });
    rect(c, 42, 118, 48, 10, '#14101c'); rect(c, 128, 118, 48, 10, '#14101c');
  } },
  { text: 'Leg day. Once.', paint(c) {
    gradient(c, ['#17151f', '#332a2c', '#4a3410'], 0, 130, 210);
    drawFigure(c, 148, 50, { form: 'alpha', s: 0.5, legs: false, pose: { left: [[-150, 96], [-126, 18]], right: [[150, 96], [126, 18]] }, face: { open: 2, mood: 'smile', lids: 0.05 } });
    rect(c, 6, 38, 100, 4, '#c4c9d6'); for (const x of [2, 100]) { rect(c, x - 1, 13, 12, 54, '#14101c'); rect(c, x, 14, 10, 52, '#d1364b'); }
    drawBigKnight(c, 54, 82, { s: 0.55, squint: 0.7 });
    for (const s of [-1, 1]) rect(c, 54 + s * 30, 52, 2, 5, '#8fd8ff');
  } },
  { text: 'Fetch. Four hours.', paint(c) {
    gradient(c, ['#101636', '#1f2c66', '#2f5a6a', '#2f6a4a'], 0, 130, 210); stamp(c, tennisBall(0.9), 112, 26);
    drawFigure(c, 152, 62, { form: 'wolf', s: 0.62, legs: false, face: { mood: 'smile', open: 1, lids: 1.3, big: 1.6, look: [-1, -0.8], brow: { up: 4, angry: -1 } } });
    drawBigKnight(c, 52, 66, { s: 0.62, pose: 'offer', squint: 0.5, look: [1, -0.5] });
  } },
  { text: 'Matching.', paint(c) {
    gradient(c, ['#ff7ab8', '#ffa0b0', '#ffd9a0'], 0, 130, 210);
    for (const k of [-1, 1]) { const ear = (g) => poly([[k * (4 - g), -44], [k * 30, -76 - g], [k * (38 + g), -36]]); fillShape(c, ear(3), '#14101c', 146, 68, 0.7); fillShape(c, ear(0), '#8390b0', 146, 68, 0.7); fillShape(c, poly([[k * 13, -46], [k * 28, -66], [k * 33, -42]]), '#ff9fcb', 146, 68, 0.7); }
    drawFigure(c, 70, 66, { form: 'bestie', s: 0.64, legs: false, pose: { left: [[-100, 90], [-66, 40]], right: [[96, 150], [60, 96]], front: true }, face: { open: 1, wink: true, mood: 'smile' } });
    drawBigKnight(c, 146, 68, { s: 0.7, squint: 0.5 });
  } },
];
const photo = (i) => keep(`photo/${i}`, () => {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: 226, height: 166 });
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  rect(c, 0, 0, 226, 166, '#14101c'); rect(c, 1, 1, 224, 164, '#fdf9f0'); rect(c, 1, 160, 224, 5, '#e3dccb');
  c.save(); c.beginPath(); c.rect(8, 8, 210, 130); c.clip(); c.translate(8, 8); PHOTOS[i].paint(c); c.restore();
  drawText(c, PHOTOS[i].text, 113, 145, '#3a1420', { align: 'center', scale: 2 });
  return canvas;
});
const PILE = [[132, 118], [338, 124], [170, 142], [286, 126]];
function photos(ctx, t, from) {
  const since = t - from;
  const shown = Math.min(3, Math.floor(since / 0.8));
  const local = since - shown * 0.8;
  gradient(ctx, ['#7a4a2c', '#8a5636', '#9a6240', '#8a5636'], TOP, 216);
  for (let y = 30; y < 240; y += 27) { rect(ctx, 0, y, W, 1, '#6a3e24'); for (let i = 0; i < 9; i++) rect(ctx, (i * 71 + y * 3) % W, y + 8 + (i % 3) * 5, 26, 1, '#7a4a2c'); }
  for (let i = 0; i <= shown; i++) {
    const drop = i === shown ? 1 + (1 - ease(local / 0.13)) * 0.7 : 1;
    rect(ctx, PILE[i][0] - 109, PILE[i][1] - 77, 226, 166, 'rgba(20,10,16,0.35)');
    stamp(ctx, photo(i), ...PILE[i], { scale: drop, scaleX: drop });
  }
  flash(ctx, local, 0.18, '#ffffff', 0.5);
  vignette(ctx, 0.5);
  return { shift: shake(local - 0.1, 3, 0.2) };
}

const cloth = () => backdrop('tablecloth', (ctx, r) => {
  r(0, 186, W, 84, '#14101c'); r(0, 188, W, 82, '#ffffff');
  for (let x = 0; x < W; x += 24) for (let y = 188; y < 262; y += 12) if ((x / 24 + (y - 188) / 12) % 2) r(x, y, 24, 12, '#ffd6e4');
  r(0, 188, W, 3, '#fff6fa');
  for (const [x, w] of [[106, 74], [316, 74]]) { r(x - 1, 205, w + 2, 11, '#14101c'); r(x, 206, w, 9, '#f4f1fa'); r(x + 8, 207, w - 16, 5, '#dcd2ea'); }
  for (const x of [128, 338]) { r(x, 194, 34, 13, '#14101c'); r(x + 1, 195, 32, 11, '#ffd24a'); r(x + 3, 195, 26, 2, '#ffe98a'); r(x + 13, 198, 3, 2, '#e5263c'); r(x + 18, 198, 3, 2, '#e5263c'); r(x + 13, 200, 8, 2, '#e5263c'); r(x + 15, 202, 4, 1, '#e5263c'); }
});
function sunday(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(cafe(), -48, 0);
  const cheers = Math.sin(during(since, 0.45, 1.5) * Math.PI);
  const hit = since - 0.9;
  // His plate has a visitor
  const grab = during(since, 1.2, 1.8);
  drawBigKnight(ctx, 122, 98, { s: 0.98, look: [0.6, 0.2], squint: 0.2, happy: since > 1.1 });
  drawFigure(ctx, 356, 100, { form: 'bestie', s: 0.88, legs: false, rim: { color: '#fff3cf', width: 2, side: [1, -0.5] }, face: { open: hit > 0 && hit < 0.5 ? 2 : 0, mood: 'smile', lids: hit > 0 ? 0.05 : 1, look: [-0.7, 0.1] } });
  ctx.drawImage(cloth(), 0, 0);
  stamp(ctx, squirrel({ s: 0.62, nut: false }), mixNumber(520, 412, ease(grab)), 172);
  if (grab > 0.6) { rect(ctx, 392, 172, 28, 8, '#14101c'); rect(ctx, 393, 173, 26, 6, '#ffd24a'); rect(ctx, 402, 174, 8, 3, '#e5263c'); }
  for (const [x, s] of [[184, 1], [294, -1]]) stamp(ctx, latte(0.72), x + s * cheers * 43, 172 - cheers * 42);
  if (hit > 0) { burst(ctx, 240, 106, hit, { colors: ['#b98050', '#e8d2b8', '#ffffff'], count: 26, size: 4, speed: 150, seed: 2 }); if (hit < 0.4) for (let i = 0; i < 8; i++) { const a = i * 0.785; rect(ctx, 240 + Math.cos(a) * (16 + hit * 60), 104 + Math.sin(a) * (16 + hit * 60), 3, 3, '#ffffff'); } }
  if (since > 0.1) bigText(ctx, 'Sunday', 238, 44, { scale: 5, zoom: slam(since - 0.1), colors: ['#ffffff', '#ffe0ee'], drop: '#a0308c' });
  flash(ctx, since, 0.25, '#ffe9f4', 0.8);
  return { shift: shake(hit, 3, 0.25), zoom: 1 + since * 0.015 };
}

const ROWS = [['Latte', '18'], ['Omurice', '24'], ['Omurice, stolen', '24'], ['Cuteness fee', '99'], ['Headband rental', '35'], ['Slay x10', '100']];
function theBill(ctx, t, from, line, cues) {
  const since = t - from;
  ctx.drawImage(cafe(), -66, 0);
  // The most adorable robbery you have ever seen
  const asking = since > 0.9;
  const sway = asking ? Math.sin(since * 7) * 5 : 0;
  drawFigure(ctx, 356 + sway, 112, { form: 'bestie', s: 0.95, legs: false, rim: { color: '#fff3cf', width: 2, side: [1, -0.5] }, pose: asking ? { left: [[-90, 160], [-14, 132]], right: [[90, 160], [14, 132]], front: true } : { left: [[-120, 130], [-110, 60]], right: [[86, 160], [60, 220]], fist: ['point', 'fist'], front: true }, face: { open: mouthAt(cues, line, t), mood: 'smile', lids: 1.3, big: 1.45, look: [-0.8, 0], brow: { up: 4, angry: -1.2 }, wink: since > 1.9 } });
  if (asking) for (let i = 0; i < 6; i++) { const p = (since * 0.7 + i / 6) % 1; heart(ctx, 290 + i * 30 + Math.sin(since * 4 + i) * 5, 200 - p * 150, 2 + (i % 2)); }
  const drop = overshoot(since / 0.28);
  const shown = (since - 0.25) / 0.16;
  receipt(ctx, 60, Math.round(-130 + drop * 164), 172, { title: 'Maid cafe, table for two', rows: ROWS, total: '300', shown: Math.floor(shown) });
  if (since > 1.7) caption(ctx, 'Tip not included', 356, 214, { back: '#c2374a' });
  return { shift: shake(since - 0.2, 4, 0.3) };
}

function regret(ctx, t, from) {
  const since = t - from;
  gradient(ctx, ['#2a1030', '#4a1a3a', '#6a2a44', '#4a1a3a'], TOP, 216);
  impact(ctx, 240, 130, t, '#8a3a5a', 130);
  const s = since < 0.12 ? 1.2 : since < 0.24 ? 1.9 : 2.7;
  drawBigKnight(ctx, 240, 128, { s, squint: since > 0.95 ? 0.55 : 0, look: [0, since > 0.6 ? 0.8 : 0], rim: { color: '#ff9a9a', width: 3, side: [1, -0.4] } });
  vignette(ctx, 0.8);
  return { shift: shake(since - 0.24, 7, 0.4), zoom: 1 + since * 0.05 };
}

// Everyone he has been, and you
function theEnd(ctx, t, kick) {
  gradient(ctx, ['#3a1856', '#6a2470', '#a83c86', '#e8688c', '#ffa08a', '#ffd9a0'], 0, H);
  rays(ctx, 240, 84, t * 0.3, { color: '#ffffff', count: 16, alpha: 0.12 + kick * 0.12 });
  for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.35 + kick * 0.4; rect(ctx, i * 40, 236, 40, 34, PALETTE[(i + Math.floor(t / 0.47)) % 5]); ctx.globalAlpha = 1; }
  const count = Math.floor(t / CONFIG.music.bestie.beat);
  const up = { left: [[-100, 80], [-90, 0]], right: [[100, 80], [90, 0]] };
  const wide = { left: [[-150, 90], [-126, 14]], right: [[150, 90], [126, 14]] };
  CONFIG.story.forEach((form, i) => {
    const on = (count + i) % 2;
    const big = form === 'alpha' || form === 'wolf';
    const p = overshoot((t - 0.1 - i * 0.1) / 0.3);
    drawFigure(ctx, 58 + i * 92, 122 + (1 - p) * 170 - (on ? kick * 9 : 0), { form, s: 0.27, pose: on ? (big ? wide : up) : {}, rim: { color: '#ffffff', width: 1, side: [1, -0.6] }, face: { mood: 'smile', open: on ? 2 : 0, lids: on ? 0.05 : 1 } });
  });
  // The knight's idea of dancing
  drawBigKnight(ctx, 434, 140 + (1 - overshoot((t - 0.55) / 0.3)) * 150 - (count % 4 === 3 ? 2 : 0), { s: 0.27, full: true, rim: { color: '#ffffff', width: 1, side: [1, -0.6] }, happy: count % 4 === 3 });
  stamp(ctx, squirrel({ s: 0.4, nut: true }), 384, 300 - ease((t - 1.8) / 0.4) * 66);
  confetti(ctx, t, 90);
  bigText(ctx, 'The end', 240, 22, { scale: 10, zoom: slam(t - 0.05) * (1 + kick * 0.03), colors: ['#ffffff', '#fff3cf', '#ffd36b'], drop: '#6a1a58' });
  if (t > 0.6) caption(ctx, 'Starring Christian, Christian, Christian and Christian', 240, 90, { back: '#6a1a58' });
  if (t > 2.4) caption(ctx, 'Omurice paid for by: you', 240, 256, { back: '#ffffff', color: '#6a1a58' });
  flash(ctx, t, 0.35, '#ffe9f4');
  shade(ctx, '#000000', during(t, 4.1, 4.5));
  return { shift: shake(t, 7, 0.4), zoom: 1 + kick * 0.01 };
}
const PALETTE = ['#ff7ab8', '#ffd36b', '#5cc8ff', '#8fe08a', '#a978ff'];

// Much later, downstairs
function stinger(ctx, t, S) {
  const since = t - S.cardEnd;
  if (t < S.chair) {
    if (since > 0.25) bigText(ctx, '3:47 AM', 240, 110, { scale: 5, colors: ['#ffffff', '#cfc8ff'], drop: '#ff2d62' });
    if (since > 0.6) drawText(ctx, 'Again.', 240, 146, '#b9b4d8', { align: 'center' });
    return undefined;
  }
  const shown = t >= S.reveal;
  const hit = t - S.reveal;
  gradient(ctx, shown ? ['#1a0826', '#3a0d3a', '#6a1446', '#3a0d3a'] : ['#07060f', '#0b0a18', '#100e20'], TOP, 216);
  const screen = 0.5 + Math.sin(t * 11) * 0.08;
  glow(ctx, 240, 120, 150, shown ? '#ff2d62' : '#5cc8ff', shown ? 1 : screen);
  if (shown) { rays(ctx, 240, 120, t * 0.5, { color: '#ff2d62', count: 12, alpha: 0.25 }); for (const x of [60, 420]) bolt(ctx, [x, TOP], [x + 20, BOTTOM], t, { halo: '#ff8aa8', seed: x }); }
  const spin = during(t, S.reveal - 0.85, S.reveal);
  const facing = Math.cos(Math.PI + ease(spin) * Math.PI);
  const w = shown ? tremor(hit > 0.5 ? 0 : t, 2) : [0, 0];
  stamp(ctx, chair({ s: 0.94, back: facing < 0, rim: { color: shown ? '#ff2d62' : '#5cc8ff', width: 2, side: [0.5, -1] } }), 240 + w[0], 178, { scaleX: Math.max(0.1, Math.abs(facing)) });
  if (facing > 0) {
    // It was in every scene. Nobody said anything.
    stamp(ctx, squirrel({ s: 1.7, headset: true, rim: { color: '#ff8aa8', width: 2, side: [1, -0.6] } }), 252 + w[0], 156, { scaleX: Math.max(0.1, facing) });
    if (shown && hit < 1.6) for (const x of [222, 251]) glow(ctx, x, 150, 14, '#ff2d62', 1 - hit / 1.6);
  } else if (t > S.chair + 0.15) {
    // A small paw takes a pizza roll
    const reach = Math.sin(during(t, S.chair + 0.15, S.chair + 0.65) * Math.PI);
    rect(ctx, 330, 190, 60, 4, '#5a4031'); rect(ctx, 352, 182, 12, 8, reach < 0.95 && t < S.chair + 0.4 ? '#d99a4a' : '#0b0a18');
    fillShape(ctx, tube([[300, 176, 6], [300 + reach * 52, 182, 4]]), '#14101c'); fillShape(ctx, tube([[300, 176, 4.6], [300 + reach * 52, 182, 2.8]]), '#b8693a');
  }
  vignette(ctx, shown ? 0.6 : 1);
  if (shown) {
    if (hit > 0.35) bigText(ctx, 'The Squirrel', 240, 184, { scale: 6, zoom: slam(hit - 0.35), colors: ['#ffffff', '#ffd6e2', '#ff8aa8'], drop: '#8a1238' });
    if (hit > 0.9) caption(ctx, 'Final final stage. Coming never.', 240, 222, { back: '#8a1238' });
    flash(ctx, hit, 0.25, '#ff8aa8', 0.8);
  }
  shade(ctx, '#000000', during(hit, 2.05, 2.4));
  return { shift: shake(hit, 9, 0.5) };
}

export function ending(ctx, t, { shots: S, cues }, line) {
  if (t < S.close) return together(ctx, t);
  if (t < S.visor) return proud(ctx, t, S.close, line, cues);
  if (t < S.photos) return visor(ctx, t, S.visor);
  if (t < S.table) return photos(ctx, t, S.photos);
  if (t < S.bill) return sunday(ctx, t, S.table);
  if (t < S.regret) return theBill(ctx, t, S.bill, line, cues);
  if (t < S.card) return regret(ctx, t, S.regret);
  if (t < S.cardEnd) return theEnd(ctx, t - S.card, kickAt('bestie', t, S.card));
  return stinger(ctx, t, S);
}
