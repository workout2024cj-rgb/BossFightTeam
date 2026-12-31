// The Onewheeler to Mi-Cuh & Girlfriend. He is face down in a skate park, and it is about to get worse.

import { OUTLINE, makeCanvas } from './pixels.js';
import { backdrop, bigText, bolt, burst, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, steam, tremor, vignette } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mix, mixNumber, oval, overshoot, poly, sculpt, silhouette, smooth, stamp, tube } from './scene-kit.js';
import { nameCard } from './scene-kj-card.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { drawBigMi } from './scene-mi-body.js';
import { drawEar, loneHair } from './scene-mi-face.js';
import { drawBigHer, purse } from './scene-mi-girlfriend.js';
import { drawBigLeash, drawBoard } from './scene-mi-props.js';
import { park } from './scene-wheel.js';

const NIGHT = ['#1a1238', 0.3];
const RED_RIM = { color: '#ff8a7a', width: 2, side: [1, -0.4] };
const LAMP = { color: '#ffd9a0', width: 2, side: [-1, -0.5] };

// --- What is left of him ---

const ground = () => backdrop('mi-crash', (ctx, r) => {
  gradient(ctx, ['#241a4a', '#432a66', '#7a3a78', '#b85a78', '#e88a72'], 0, 132);
  for (let i = 0; i < 40; i++) { const h = 10 + chance(i, 2) * 30; r(i * 13, 128 - h, 12, h + 4, '#3a2050'); if (chance(i, 4) > 0.4) r(i * 13 + 4, 132 - h, 2, 3, '#ffc978'); }
  for (let y = 126; y < 270; y++) r(0, y, W, 1, mix('#8a7298', '#453a62', (y - 126) / 144)); r(0, 126, W, 2, '#d8a0a8');
  for (const [k, x0] of [[-1, 120], [0, 240], [1, 360]]) for (let y = 128; y < 270; y++) r(240 + (x0 - 240) * (0.5 + (y - 126) / 70), y, 1, 1, '#5b4c78');
  for (const y of [146, 176, 222]) r(0, y, W, 1, '#5b4c78');
  for (let i = 0; i < 150; i++) r(chance(i) * W, 130 + chance(i, 1) * 138, 5, 1, i % 2 ? '#9a86ac' : '#55486e');
  for (let i = 0; i < 300; i++) { const p = i / 300; const s = Math.sin(p * 9) * 3; r(470 - p * 190, 138 + p * p * 44 + s, 3 + p * 5, 2, '#2c2444'); } // how he got here
});
const faceDown = () => keep('mi-facedown', () => sculpt(330, 170, { origin: [165, 110], rim: { color: '#ffb0a0', width: 2, side: [0.8, -0.8] } }, ({ part, patch }) => {
  const [navy, camo, cloth, white, skin] = [['#1c2750', '#2f3f78', '#5468ab'], ['#55613f', '#7a8760', '#a3ae86'], ['#a2a5b6', '#cdd0db', '#f0f2f8'], ['#8a8ea4', '#f4f3fa', '#ffffff'], ['#d39b7e', '#f3cbae', '#ffe6d2']];
  // Shoes first: they are the farthest away, and one of them is still in the air
  for (const [k, up] of [[-1, 0], [1, 16]]) { part(tube([[k * 20, -24, 15], [k * 34, -44 - up, 12]]), cloth, { deep: 4 }); part(blob([[k * 24, -50 - up], [k * 46, -50 - up], [k * 48, -72 - up], [k * 38, -86 - up], [k * 26, -72 - up]]), white, { deep: 4, shine: 2 }); for (const y of [-60, -67, -74]) patch(tube([[k * 28, y - up, 0.9], [k * 45, y - up, 0.9]]), '#a2a5b6'); }
  part(oval(0, -20, 40, 24), cloth, { deep: 7, shine: 3 });
  part(blob([[-52, 34], [-50, 0], [-34, -18], [0, -24], [34, -18], [50, 0], [52, 34]]), camo, { deep: 8, shine: 3 });
  for (let i = 0; i < 12; i++) { const [x, y] = [(chance(i) - 0.5) * 90, -14 + chance(i, 1) * 40]; patch(blob([[x - 11, y], [x, y - 6], [x + 12, y], [x, y + 6]]), ['#4c5a3e', '#3a4632', '#6a5238'][i % 3]); }
  for (const k of [-1, 1]) {
    part(tube([[k * 48, 22, 15], [k * 92, 14, 13], [k * 128, 30, 10]]), navy, { deep: 5, shine: 2 });
    for (const [dx, dy] of [[20, -6], [24, 0], [22, 7], [12, 12]]) part(tube([[k * 134, 32, 5], [k * (130 + dx), 34 + dy, 4]]), skin, { deep: 1.4, shine: 1 }); part(oval(k * 136, 33, 11, 9), skin, { deep: 3, shine: 1.4 });
  }
}));
function wreck(ctx, t) {
  ctx.drawImage(ground(), 0, 0);
  const hit = t - 0.12;
  drawBigKnight(ctx, 66, 118, { s: 0.34, look: [0.8, 0.5], tint: NIGHT, rim: LAMP });
  fillShape(ctx, oval(232, 222, 150, 12), '#2c2444');
  const p = ease(during(t, 0, 0.3));
  drawBoard(ctx, mixNumber(300, 398, p), 176 - Math.sin(p * Math.PI) * 50, { s: 0.7, turn: Math.PI + 0.24 + (1 - p) * 3, spin: t * 22 * (1 - during(t, 0.6, 3) * 0.7) });
  steam(ctx, 398, 166, t, { color: '#c8b8d8', count: 9, height: 110, alpha: 0.13 });
  for (let i = 0; i < 10; i++) { const q = (t * 2.4 + chance(i)) % 1; if (Math.sin(t * 9) > 0.2) rect(ctx, 396 + (chance(i, 1) - 0.5) * 60 * q, 164 - Math.sin(q * 3) * 30, 2, 2, '#ffe08a'); }
  const slide = (1 - p) * 120;
  ctx.drawImage(faceDown(), Math.round(230 - 165 + slide), 82);
  // The one thing that is still up
  const ear = overshoot(during(t, 1.05, 1.25));
  drawEar(ctx, 256 + slide, 156, 0.95, { turn: 0.3 + Math.sin(t * 17) * 0.08, grow: ear });
  ctx.drawImage(loneHair(1.06, { rim: { color: '#ffb0a0', width: 2, side: [0.8, -0.8] } }), Math.round(230 - 69 + slide), 133);
  if (hit > 0) for (let i = 0; i < 12; i++) { const q = during(hit, 0, 1.3); glow(ctx, 230 + (chance(i) - 0.5) * (200 + q * 240), 222 - chance(i, 1) * 26, 24, '#b8a8cc', (1 - q) * 0.8); }
  burst(ctx, 260, 214, hit, { colors: ['#8a7298', '#ffe08a', '#d8a0a8'], count: 34, speed: 260, size: 4 });
  if (t > 0.9) caption(ctx, 'He meant to do that', 128, 48, { back: '#3a2050' });
  vignette(ctx, 0.8);
  return { shift: shake(hit, 13, 0.6), zoom: 1 + smooth(t / 2) * 0.12, at: [240, 190] };
}

// --- Click. Click. Click. ---

const bigHeel = () => keep('mi-big-heel', () => sculpt(190, 270, { origin: [80, 244], rim: { color: '#ffb0a0', width: 2, side: [1, -0.4] } }, ({ part, patch }) => {
  part(tube([[-6, -260, 33], [-10, -150, 25], [-14, -84, 17], [-12, -58, 17]]), ['#d79c80', '#f6cfb4', '#ffe9d8'], { deep: 9, shine: 5 });
  const red = ['#8f1a33', '#e5304f', '#ff93a4'];
  part(poly([[-36, -56], [-20, -46], [-26, 0], [-34, 0]]), red, { deep: 3, shine: 1.5 });
  part(blob([[-40, -78], [-28, -82], [-16, -60], [10, -48], [34, -22], [66, -14], [84, -4], [82, 3], [40, 3], [12, -10], [-10, -30], [-34, -44]]), red, { deep: 6, shine: 4 });
  patch(tube([[-30, -72, 1.4], [-18, -52, 1.8], [8, -38, 2], [30, -16, 1.4]]), '#ffd0d8'); patch(poly([[20, -1], [84, 0], [84, 5], [20, 5]]), '#5f1226');
}));
const STEPS = [0.2, 0.8, 1.4]; // when each one lands
function heels(ctx, t, S) {
  const since = t - S.heels;
  gradient(ctx, ['#2a1c50', '#6a3470', '#c06078', '#f0a080'], 0, 190); rect(ctx, 0, 190, W, 80, '#6a5684'); rect(ctx, 0, 190, W, 2, '#ffc0a8');
  for (let i = 0; i < 60; i++) rect(ctx, chance(i) * W, 196 + chance(i, 1) * 46, 7, 1, i % 2 ? '#8a72a4' : '#4c3e66');
  const n = STEPS.filter((at) => since >= at).length;
  const local = n ? since - STEPS[n - 1] : -1;
  const hop = local >= 0 ? Math.max(0, Math.sin(during(local, 0, 0.28) * Math.PI)) * 9 : 0;
  // His hand, still out there
  const fear = since > 1.42;
  const pull = ease(during(since, 1.44, 1.6)) * 44;
  for (const [dx, dy] of [[-34, -5], [-38, 2], [-34, 9]]) { const f = [[440 + pull, 214], [440 + dx + pull + (fear ? 16 : 0), 214 + dy - (fear ? 12 : 0)]]; fillShape(ctx, tube([[...f[0], 6], [...f[1], 5]]), OUTLINE); fillShape(ctx, tube([[...f[0], 5], [...f[1], 4]]), '#f3cbae'); }
  fillShape(ctx, tube([[446 + pull, 214, 14], [500 + pull, 208, 20]]), OUTLINE); fillShape(ctx, tube([[447 + pull, 214, 12.6]]), '#f3cbae'); fillShape(ctx, tube([[468 + pull, 211, 14], [500 + pull, 208, 18.6]]), '#2f3f78');
  // Everything on the floor jumps
  for (let i = 0; i < 26; i++) { const x = chance(i, 4) * W; rect(ctx, x, 212 + chance(i, 5) * 24 - hop * (0.6 + chance(i, 6)), 4, 3, i % 2 ? '#c8b0d8' : '#3a2c54'); }
  const X = [70, 190, 312];
  STEPS.forEach((at, i) => {
    const lift = i + 2 < STEPS.length ? easeIn(during(since, STEPS[i + 1] + 0.12, STEPS[i + 1] + 0.4)) : 0;
    const land = easeIn(during(since, at - 0.2, at));
    if (land <= 0 || lift >= 1) return;
    const y = 226 - (1 - land) * 150 - lift * 190;
    fillShape(ctx, oval(X[i] + 26, 228, 60 * land, 6), '#3a2c54');
    ctx.drawImage(bigHeel(), Math.round(X[i] - 80 + lift * 90 - (1 - land) * 40), Math.round(y - 244));
  });
  if (n) {
    const x = X[n - 1] + 10;
    shockwave(ctx, x, 226, local, { color: '#ffd0c0', speed: 420, length: 0.5, flat: 0.16 });
    burst(ctx, x, 224, local, { colors: ['#c8b0d8', '#8a72a4', '#ffd0c0'], count: 22, speed: 170, size: 4 });
    if (local < 0.42) bigText(ctx, 'Click', n === 3 ? 180 : x + 90, 56 + n * 12, { scale: 3 + n, zoom: slam(local, 0.1), colors: ['#ffffff', '#ff93a4'], drop: '#5f1226' });
  }
  vignette(ctx, 0.9);
  return { shift: n ? shake(local, 4 + n * 3, 0.4) : [0, 0], zoom: 1 + n * 0.03, at: [300, 220] };
}

// --- The shadow ---

const herShape = () => keep('mi-her-shape', () => {
  const { canvas, ctx } = makeCanvas(260, 330);
  drawBigHer(ctx, 120, 70, { s: 0.6, pose: { left: [[-72, 130], [-34, 180]], right: [[72, 130], [34, 180]] } });
  return canvas;
});
const HANDS_UP = { left: [[-74, 150], [-96, 196]], right: [[74, 150], [96, 196]], fist: 'spread' };
function shadow(ctx, t, S, line, cues) {
  const since = t - S.shadow;
  const fall = smooth(during(since, 0.1, 2));
  park(ctx, -330, t);
  shade(ctx, '#1a1238', 0.25 + fall * 0.3);
  stamp(ctx, silhouette('mi-her-shape', herShape(), '#120a24'), 346, mixNumber(330, 186, fall), { scale: 0.7 + fall * 0.2, alpha: 0.86 });
  const up = smooth(during(since, 0.7, 2));
  drawBigMi(ctx, 200, 146, { form: 'wheel', s: 1.02, legs: false, tint: ['#1a1238', 0.12 + fall * 0.2], rim: { color: '#ffb0a0', width: 2, side: [-1, -0.4] }, pose: HANDS_UP, head: [0, -up * 5], face: { open: mouthAt(cues, line, t), mood: 'sad', lids: 0.8 + up * 0.55, look: [up * 0.55, 0.2 - up * 1.2], brow: { up: 1 + up * 4, angry: -0.6 - up * 0.6 }, sweat: up > 0.6 ? 3 : 0, clock: t, big: 1.08 - up * 0.2 } });
  for (const [x, y] of [[-24, 26], [18, -28], [26, 24]]) fillShape(ctx, tube([[x, y, 1.6], [x + 8, y + 4, 1.6]]), '#a8685a', 200, 157, 1.1); // gravel
  if (since > 2.05) caption(ctx, 'Gulp', 318, 206, { back: '#5f1226' });
  vignette(ctx, 0.9);
  return { zoom: 1 + smooth(since / 2.5) * 0.18, at: [214, 130] };
}

// --- Her ---

export function flames(ctx, t, { y = 246, high = 70, count = 17, colors = ['#8f1a33', '#e5402f', '#ff8a2a', '#ffe08a'] } = {}) {
  colors.forEach((color, k) => {
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * (W / count) + Math.sin(t * 2 + i) * 6;
      const h = high * (1 - k * 0.22) * (0.6 + Math.abs(Math.sin(t * 5.3 + i * 1.9 + k * 0.4)) * 0.6);
      const w = (W / count) * (0.95 - k * 0.18);
      fillShape(ctx, blob([[x - w, y + 8], [x - w * 0.66, y - h * 0.4], [x + Math.sin(t * 9 + i) * 7, y - h], [x + w * 0.66, y - h * 0.4], [x + w, y + 8]]), color);
    }
  });
}
function reveal(ctx, t, S, line) {
  const since = t - S.reveal;
  const strike = [0, 0.75, 1.9].filter((at) => since >= at).at(-1);
  gradient(ctx, ['#120a24', '#2c1038', '#5a1838', '#a82c38', '#f0603a'], 0, 250);
  rays(ctx, 240, 180, -t * 0.25, { color: '#ff6a4a', count: 16, alpha: 0.22 });
  const age = since - strike;
  if (age < 0.4) { bolt(ctx, [70, 18], [130, 210], t, { seed: 1 + strike }); bolt(ctx, [420, 18], [352, 210], t, { seed: 4 + strike }); if (strike) bolt(ctx, [300, 18], [410, 150], t, { seed: 9 }); }
  flash(ctx, age, 0.3, '#ffd8d0', strike ? 0.26 : 0.7);
  flames(ctx, t, { high: 96 });
  const rise = ease(during(since, 0, 0.4));
  drawBigHer(ctx, 240, 92 + (1 - rise) * 60 + tremor(t, line ? 1 : 0)[1], { s: 0.88, low: 0.0012, rim: { color: '#ffb04a', width: 2, side: [1, -0.4] }, pose: { left: [[-74, 134], [-36, 184]], right: [[74, 134], [36, 184]] }, face: { open: talk(line, 'girlfriend', t), lids: 0.84, look: [0, 0.6], brow: { angry: 1.9 }, swing: Math.sin(t * 6) * 0.12 - 0.1 } });
  stamp(ctx, purse(0.8), 176, 262 + (1 - rise) * 60);
  // You are here
  const cower = Math.sin(t * 40) > 0 ? 1 : 0;
  flames(ctx, t + 3, { high: 30, y: 250 });
  ctx.drawImage(loneHair(0.82, { tint: ['#14081c', 0.55], rim: { color: '#ff9a4a', width: 1, side: [0, -1] } }), 366 + cower, 176);
  for (let i = 0; i < 30; i++) { const p = (t * 0.8 + chance(i)) % 1; rect(ctx, chance(i, 1) * W + Math.sin(t * 3 + i) * 12, 244 - p * 220, 2, 2, i % 2 ? '#ffe08a' : '#ff8a2a'); }
  vignette(ctx, 0.7);
  return { shift: age < 0.5 ? shake(age, strike ? 5 : 11, 0.5) : line ? tremor(t, 1) : [0, 0], zoom: 1 + smooth(since / 2.6) * 0.16, at: [240, 90] };
}

// --- An apology, of sorts ---

const dandelion = (gone) => keep(`mi-weed/${gone}`, () => sculpt(50, 100, { origin: [25, 30] }, ({ part, patch }) => {
  part(tube([[gone ? 10 : 0, gone ? 18 : 8, 2], [2, 34, 2], [-2, 62, 2]]), ['#2f6a3a', '#5fae4a', '#a8e07a'], { deep: 1 }); part(blob([[0, 40], [14, 30], [16, 38], [4, 48]]), ['#2f6a3a', '#5fae4a', '#a8e07a'], { deep: 2 });
  if (!gone) { part(oval(0, 0, 14, 13), ['#d98f1a', '#ffcf3a', '#fff0a0'], { deep: 4, shine: 2 }); for (let i = 0; i < 12; i++) { const a = i * 0.52; patch(tube([[Math.cos(a) * 5, Math.sin(a) * 5, 0.7], [Math.cos(a) * 12, Math.sin(a) * 11, 0.7]]), '#d98f1a'); } }
}));
function sorry(ctx, t, S, line, cues) {
  const since = t - S.sorry;
  gradient(ctx, ['#2c1038', '#5a1c44', '#a83a4a', '#f0784a'], 0, 250);
  flames(ctx, t, { high: 34, y: 250 });
  glow(ctx, 430, 80, 200, '#ff8a4a', 0.7);
  const wilt = since > 1.9;
  drawBigMi(ctx, 226, 136, { form: 'wheel', s: 1.18, legs: false, rim: { color: '#ffb04a', width: 3, side: [1, -0.4] }, pose: { left: [[-78, 146], [-60, 200]], right: [[84, 118], [98, 62]], fist: ['fist', 'fist'] }, head: [tremor(t, 1)[0], 3], face: { open: mouthAt(cues, line, t), mood: 'shy', lids: 1.12, look: [0.5, -0.7], brow: { angry: -1.4, up: 5 }, sweat: 7, clock: t * 1.3, big: 0.96 } });
  stamp(ctx, dandelion(wilt), 342, 188);
  drawBigFist(ctx, 342, 208);
  if (wilt) { const p = since - 1.9; stamp(ctx, keep('mi-weed-head', () => sculpt(34, 34, {}, ({ part }) => part(oval(0, 0, 14, 13), ['#d98f1a', '#ffcf3a', '#fff0a0'], { deep: 4, shine: 2 }))), 342 + p * 40, 174 - p * 60 + p * p * 330); }
  const wide = smooth(during(since, 1.5, 2.6));
  vignette(ctx, 0.7);
  return { zoom: 1 + wide * 0.14, at: [240, 130] };
}
// The hand that holds the flower, over its stem
const drawBigFist = (ctx, x, y) => stamp(ctx, keep('mi-fist', () => sculpt(50, 40, { rim: { color: '#ffb04a', width: 2, side: [1, -0.4] } }, ({ part }) => { const skin = ['#d39b7e', '#f3cbae', '#ffe6d2']; for (const dx of [-11, -4, 3, 10]) part(tube([[dx, -5, 4.6], [dx, 6, 4.4]]), skin, { deep: 1.6, shine: 1 }); part(tube([[-14, 9, 4.4], [6, 10, 4]]), skin, { deep: 1.6, shine: 1 }); })), x, y);

// --- The smell ---

export function stink(ctx, x, y, t, { count = 5, wide = 90, high = 100, alpha = 0.8 } = {}) {
  for (let i = 0; i < count; i++) {
    const p = (t * 0.35 + chance(i)) % 1;
    const cx = x + ((i + 0.5) / count - 0.5) * wide;
    ctx.globalAlpha = Math.sin(p * Math.PI) * alpha;
    const path = Array.from({ length: 26 }, (_, k) => [cx + Math.sin(k * 0.42 + t * 3 + i) * 6, y - p * high * 0.6 - k * 2, 2]);
    fillShape(ctx, { path: path.map(([a, b, r]) => [a, b, r + 1.4]) }, '#2f5a1c'); fillShape(ctx, { path }, '#a8e04a');
    ctx.globalAlpha = 1;
  }
}
const fly = (ctx, x, y, t) => { rect(ctx, x, y, 3, 2, OUTLINE); for (const k of [-1, 1]) rect(ctx, x + 1 + k * 2, y - (Math.sin(t * 60) > 0 ? 2 : 0), 2, 1, '#d8e4ff'); };
function sniff(ctx, t, S, line) {
  const since = t - S.sniff;
  const gone = ease(during(since, 0.55, 0.75)); // recoil
  gradient(ctx, ['#2a3a2c', '#4a5a34', '#7a8a3c', '#b8b04a'], 0, 250);
  for (let i = 0; i < 9; i++) glow(ctx, 60 + chance(i) * 260, 100 + chance(i, 1) * 120 + Math.sin(t + i) * 10, 60, '#a8e04a', 0.2);
  const nose = since < 0.5 ? Math.max(0, Math.sin(since * 26)) * 3 : 0;
  const x = mixNumber(286, 350, gone);
  drawBigHer(ctx, x, 128 - nose, { s: 1.24, legs: false, rim: { color: '#e0ff9a', width: 2, side: [-1, -0.4] }, pose: gone > 0.5 ? { left: [[-78, 118], [-66, 58]], right: [[74, 150], [50, 196]], fist: ['spread', 'fist'] } : {}, head: [gone * 9 - (1 - gone) * 10, 0], face: { open: since < 0.5 ? 0 : talk(line, 'girlfriend', t), mood: since < 0.3 ? 'calm' : 'ew', lids: since < 0.5 ? 0.05 : 0.6, look: [-0.9, 0.3], brow: { angry: since < 0.5 ? 0 : 1.5, up: since < 0.5 ? 2 : 0 }, swing: gone * -0.3 + Math.sin(t * 5) * 0.05 } });
  if (since < 0.5) for (let i = 0; i < 3; i++) { const q = (since * 4 + i / 3) % 1; fillShape(ctx, tube([[170 + q * 76, 170 + i * 8 - q * 10, 1], [186 + q * 76, 166 + i * 8 - q * 10, 1.4]]), '#e0ff9a'); }
  // The source
  drawBigMi(ctx, 92, 158, { form: 'wheel', s: 1.02, legs: false, rim: { color: '#e0ff9a', width: 2, side: [1, -0.4] }, face: { mood: since > 1.5 ? 'sad' : 'shy', lids: 0.9, look: [0.9, since > 1.5 ? 0.9 : -0.5], brow: { angry: -1.2, up: 3 }, ears: since > 1.7 ? [overshoot(during(since, 1.7, 1.82)), overshoot(during(since, 1.78, 1.9))] : undefined } });
  stink(ctx, 92, 96, t, { count: 6, wide: 130, high: 70 });
  for (let i = 0; i < 3; i++) fly(ctx, 92 + Math.cos(t * (3 + i) + i * 2) * (60 + i * 12), 100 + Math.sin(t * (4 + i) + i) * 40, t + i);
  if (since > 0.5) impact(ctx, x, 130, t, '#e0ff9a55', 170);
  vignette(ctx, 0.7);
  return { shift: shake(since - 0.55, 6, 0.35), zoom: 1 + smooth(since / 2.8) * 0.08, at: [260, 130] };
}

// --- Date night ---

export const street = () => backdrop('mi-street', (ctx, r, box) => {
  gradient(ctx, ['#14122e', '#1f1a44', '#33245a', '#503268'], 0, 150);
  for (let i = 0; i < 60; i++) r(chance(i) * W, chance(i, 1) * 80, 1, 1, i % 3 ? '#8f8ac0' : '#ffffff');
  for (const [x, w, h, c] of [[0, 110, 150, '#3b2f55'], [110, 130, 172, '#6a3a48'], [240, 120, 160, '#4c3452'], [360, 120, 176, '#3f4a68']]) {
    r(x, 196 - h, w, h, OUTLINE); r(x + 1, 197 - h, w - 2, h, c); for (let i = 0; i < 70; i++) r(x + 3 + chance(i, x) * (w - 14), 200 - h + chance(i, x + 5) * (h - 10), 9, 2, mix(c, '#000000', 0.2)); r(x, 196 - h, w, 3, mix(c, '#ffffff', 0.25));
  }
  // Warm windows, full of people being nice to each other
  for (const [x, a] of [[122, '#c2374a'], [180, '#c2374a'], [372, '#2f6a8a'], [428, '#2f6a8a']]) { box(x, 118, 46, 48, '#ffc873'); r(x, 118, 46, 12, '#ffe2a0'); for (const s of [12, 34]) { fillShape(ctx, oval(x + s, 146, 6, 7), '#5a2f3a'); r(x + s - 8, 154, 16, 12, '#5a2f3a'); } r(x + 17, 158, 13, 8, '#8a4a3a'); r(x + 22, 151, 3, 7, '#fff2b8'); r(x + 22, 118, 2, 34, '#7a4a36'); for (let i = 0; i < 54; i += 9) { r(x - 4 + i, 104, 9, 12, (i / 9) % 2 ? a : '#fdf0e0'); fillShape(ctx, oval(x + i, 116, 4.5, 4), (i / 9) % 2 ? a : '#fdf0e0'); } }
  box(262, 110, 78, 22, '#1b2a26'); drawText(ctx, 'I dont care', 301, 114, '#d6f0c8', { align: 'center' }); drawText(ctx, 'you pick', 301, 122, '#ff9ab0', { align: 'center' });
  box(280, 140, 40, 56, '#5a3426'); r(284, 144, 32, 24, '#ffb85a'); r(312, 172, 3, 4, '#ffd36b');
  for (let y = 196; y < 270; y += 9) for (let x = -((y / 9) % 2) * 12; x < W; x += 24) { const c = chance(y + x, 2); r(x, y, 23, 8, c > 0.7 ? '#5f5780' : c < 0.25 ? '#463f62' : '#534b72'); r(x, y, 23, 1, '#756ca0'); if (c > 0.82) r(x + 5, y + 3, 9, 1, '#ffd9a0'); }
  r(0, 194, W, 2, '#8d84b4');
});
export function lampPost(ctx, x, foot, t, high = 180) {
  rect(ctx, x - 4, foot - high, 9, high, OUTLINE); rect(ctx, x - 3, foot - high, 7, high, '#39465e'); rect(ctx, x - 3, foot - high, 2, high, '#7288ab');
  rect(ctx, x - 9, foot - 14, 19, 14, OUTLINE); rect(ctx, x - 8, foot - 13, 17, 12, '#4c5b78');
  rect(ctx, x - 13, foot - high - 26, 27, 28, OUTLINE); rect(ctx, x - 11, foot - high - 24, 23, 24, '#ffe9a8'); rect(ctx, x - 5, foot - high - 20, 11, 16, '#ffffff'); rect(ctx, x - 14, foot - high - 30, 29, 5, '#39465e'); rect(ctx, x - 1, foot - high - 24, 2, 24, '#39465e');
  glow(ctx, x, foot - high - 12, 110, '#ffd28a', 0.8 + Math.sin(t * 9) * 0.03);
}

const HOLD = { left: [[-70, 130], [-34, 176]], right: [[70, 130], [34, 176]] };
function leash(ctx, t, S, line, cues) {
  const since = t - S.leash;
  if (since < 0.3) { // the smallest, worst sound in the world
    gradient(ctx, ['#3a0f22', '#8f1a33', '#d8344f'], 24, 216);
    impact(ctx, 240, 140, t, '#ffd36b', 120);
    ctx.save(); ctx.scale(2, 2); drawBigMi(ctx, 120, -151, { form: 'couple', s: 1.5, legs: false }); ctx.restore(); // half the size, for speed
    bigText(ctx, 'Click', 240, 46, { scale: 11, zoom: slam(since, 0.1), colors: ['#ffffff', '#ffd36b'], drop: '#5f1226' });
    return { shift: shake(since, 9, 0.3) };
  }
  ctx.drawImage(street(), 0, 0);
  lampPost(ctx, 30, 236, t);
  flash(ctx, since - 0.3, 0.3, '#fff0c8', 0.8);
  const tug = Math.max(0, Math.sin(during(since, 2.45, 2.75) * Math.PI)) * 34;
  const down = since < 0.8;
  const [x, y] = [196 + tug, 112];
  const strap = [x + 40, y + 122];
  const held = [372, 182 - tug * 0.2];
  drawBigHer(ctx, 404, 88, { s: 0.92, legs: false, rim: LAMP, pose: { left: [[-66, 122], [-38, 110]], right: [[70, 130], [36, 176]] }, face: { open: 0, mood: tug ? 'smile' : 'mad', lids: 0.5, look: [-0.9, 0], brow: { angry: 0.8, up: tug ? 3 : 0 }, swing: Math.sin(t * 2) * 0.04 } });
  drawBigMi(ctx, x, y, { form: 'couple', s: 0.98, legs: false, rim: LAMP, pose: { left: [[-78, 140], [-70, 192]], right: down ? [[78, 140], [70, 192]] : [[86, 128], [62, 74]], fist: ['fist', down ? 'fist' : 'point'] }, head: [tug ? -9 : 0, down ? 4 : 0], face: { open: down ? 0 : mouthAt(cues, line, t), mood: tug ? 'gasp' : 'stern', lids: down ? 1.1 : 0.9, look: down ? [0, 0.95] : [since > 2.2 ? 0.9 : 0, 0], brow: { up: 2, angry: down ? -1 : 0.8 } } });
  drawBigLeash(ctx, strap, held, { sag: tug > 3 ? 0 : 26 + Math.sin(t * 2) * 2, shiver: tug > 3 ? 2 : 0, t });
  if (since > 1 && since < 2.4) caption(ctx, '(It is a leash)', 300, 46, { back: '#5f1226' });
  motes(ctx, t, { color: '#ffd28a', count: 18, alpha: 0.5 });
  vignette(ctx, 0.7);
  return { zoom: 1 + smooth(since / 3) * 0.08, at: [240, 110] };
}

// --- Orders ---

const pointing = () => keep('mi-pointing', () => sculpt(170, 170, { rim: { color: '#ffd9a0', width: 2, side: [-1, -0.5] } }, ({ part, patch }) => {
  const skin = ['#d79c80', '#f6cfb4', '#ffe9d8'];
  part(tube([[62, 74, 24], [34, 40, 28]]), skin, { deep: 7 });
  for (const [x, y] of [[34, 24], [22, 38], [6, 44]]) part(oval(x, y, 17, 15), skin, { deep: 5, shine: 2 });
  part(oval(14, 14, 32, 28), skin, { deep: 7, shine: 3 }); part(tube([[34, 0, 11], [14, 26, 10], [-2, 30, 8]]), skin, { deep: 3, shine: 2 });
  // One finger, getting closer
  part(tube([[6, 2, 18], [-10, -10, 21], [-22, -18, 24]]), skin, { deep: 5, shine: 3 }); part(oval(-26, -20, 25, 24), skin, { deep: 6, shine: 4 });
  part(blob([[-44, -34], [-28, -46], [-10, -40], [-10, -26], [-28, -20], [-42, -22]]), ['#a02038', '#e5304f', '#ff93a4'], { deep: 3, shine: 3 }); patch(oval(-34, -35, 5, 2.4), '#ffe0e4');
}));
function orders(ctx, t, S, line) {
  const since = t - S.orders;
  const get = since - 1.55; // "Get him."
  ctx.drawImage(street(), 0, 0);
  if (get > 0) { shade(ctx, '#8f1a33', 0.5); impact(ctx, 240, 130, t, '#ff93a4', 140); }
  lampPost(ctx, 452, 236, t);
  drawBigMi(ctx, 92, 126, { form: 'couple', s: 0.74, legs: false, rim: LAMP, pose: get > 0 ? { left: [[-84, 116], [-76, 60]], right: [[84, 116], [76, 60]], fist: 'fist' } : {}, head: [0, get > 0 ? 0 : Math.max(0, Math.sin(t * 7)) * 5], face: { mood: get > 0 ? 'grit' : 'sad', lids: get > 0 ? 0.9 : 1, look: [get > 0 ? 0 : 0.9, 0], brow: { angry: get > 0 ? 1.6 : -1 } } });
  drawBigLeash(ctx, [122, 218], [206, 226], { sag: 14, t });
  const thrust = overshoot(during(get, 0, 0.16));
  drawBigHer(ctx, 268, 108, { s: 1.16, legs: false, rim: LAMP, pose: { left: [[-72, 134], [-34, 184]], right: [[78, 128], [92, 100]] }, head: [0, get > 0 ? 4 : 0], face: { open: talk(line, 'girlfriend', t), lids: get > 0 ? 0.8 : 0.6, look: get > 0 ? [0, 0] : [-0.8, 0.2], brow: { angry: get > 0 ? 2 : 1.2 }, swing: thrust * -0.2 + Math.sin(t * 4) * 0.05 } });
  if (get > -0.1) stamp(ctx, pointing(), 366 - thrust * 8, 176, { scale: 0.7 + thrust * 0.55 });
  vignette(ctx, 0.7);
  const last = during(t, S.card - 0.12, S.card);
  flash(ctx, 1 - last, 1, '#ffd0d8', last);
  return { shift: get > 0 ? shake(get, 8, 0.4) : [0, 0], zoom: 1 + smooth(since / 1.5) * 0.06 + thrust * 0.05, at: [270, 120] };
}

const heart = (s, c) => [blob([[0, 15], [-15, 0], [-15, -10], [-7, -14], [0, -7], [7, -14], [15, -10], [15, 0]]), c, s];
function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 3, over: 'Mi-Cuh &', overScale: 5, name: 'Girlfriend', scale: 5, colors: ['#ffffff', '#ffd0d8', '#ff7a8c', '#c02848'], drop: '#3a0a1e', tint: '#ff9ab0',
    rows: [['Status', 'Complicated'], ['Reservation', '7:30. It is 9'], ['Leash', 'Safety strap']],
    back() {
      gradient(ctx, ['#2a0a22', '#5a1230', '#9a2040', '#d8405a'], 0, 270);
      rays(ctx, 126, 140, t * 0.24, { color: '#ff93a4', count: 14, alpha: 0.2 + kick * 0.16 });
      for (let i = 0; i < 15; i++) { const [shape, color, s] = heart(0.6 + chance(i) * 1.1 + kick * 0.12, i % 3 ? '#c02848' : '#ff7a8c'); const y = 290 - ((chance(i, 1) * 330 + t * (26 + (i % 4) * 12)) % 330); const x = chance(i, 2) * W; fillShape(ctx, shape, '#3a0a1e', x, y, s * 1.12); fillShape(ctx, shape, color, x, y, s); if (i % 3 === 0) fillShape(ctx, tube([[2, -8, 1.2], [-4, -2, 1.2], [3, 3, 1.2], [-1, 10, 1.2]]), '#3a0a1e', x, y, s); }
      ctx.globalAlpha = 0.6; fillShape(ctx, poly([[258, 0], [W, 0], [W, 270], [236, 270]]), '#1c0616'); ctx.globalAlpha = 1;
      for (const y of [0, 250]) { rect(ctx, 0, y, W, 20, '#fdf0e0'); for (let x = -20; x < W; x += 20) { rect(ctx, x + ((t * 18) % 20), y, 10, 10, '#d8344f'); rect(ctx, x + 10 + ((t * 18) % 20), y + 10, 10, 10, '#d8344f'); } } // the tablecloth
    },
    who() {
      const p = overshoot(t / 0.28); const q = overshoot((t - 0.08) / 0.3);
      const rim = { color: '#fff0c8', width: 2, side: [-1, -0.5] };
      drawBigMi(ctx, 68 - (1 - p) * 220, 124 - kick * 4, { form: 'couple', s: 0.8, legs: false, rim, pose: { left: [[-82, 116], [-60, 58]], right: [[70, 146], [30, 164]], fist: ['point', 'fist'], turn: [0.5, 0] }, head: [-3, 0], face: { mood: 'smirk', lids: 0.7, look: [-0.5, 0], brow: { angry: 0.9, up: 1 } } });
      drawBigLeash(ctx, [94, 232], [142, 226], { sag: 18, t });
      drawBigHer(ctx, 174 + (1 - q) * 100, 108 + (1 - q) * 180 - kick * 4, { s: 0.84, legs: false, rim: { color: '#fff0c8', width: 2, side: [1, -0.5] }, pose: { left: [[-60, 140], [20, 146]], right: [[64, 142], [-14, 162]] }, head: [3, 0], face: { lids: 0.62, look: [0.3, 0], brow: { angry: 1.5 }, swing: kick * 0.1 } });
    },
  });
}

export function toCouple(ctx, t, { shots: S, cues }, line) {
  if (t < S.heels) return wreck(ctx, t);
  if (t < S.shadow) return heels(ctx, t, S);
  if (t < S.reveal) return shadow(ctx, t, S, line, cues);
  if (t < S.sorry) return reveal(ctx, t, S, line);
  if (t < S.sniff) return sorry(ctx, t, S, line, cues);
  if (t < S.leash) return sniff(ctx, t, S, line);
  if (t < S.orders) return leash(ctx, t, S, line, cues);
  if (t < S.card) return orders(ctx, t, S, line);
  return card(ctx, t - S.card, kickAt('couple', t, S.card));
}
