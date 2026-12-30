// KJ's ending: a truce, a lift home, and a shark who does not want to be left behind.

import { backdrop, bigText, burst, caption, confetti, flash, glow, motes, rays, rect, shade, shake, slam, twinkle, vignette } from './scene-fx.js';
import { W, blob, chance, during, fillShape, keep, mixNumber, oval, overshoot, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { sharkArt } from './kj-shark.js';
import { bigBall } from './scene-juggler.js';
import { cascade } from './scene-kj-card.js';
import { drawBigKj } from './scene-kj-body.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt } from './scene-lips.js';
import { squirrel } from './scene-props.js';
import { drawBigSanta } from './scene-santa.js';

const WARM = { rim: { color: '#ffe6a8', width: 2, side: [1, -0.5] }, tint: ['#ff9a6a', 0.1] };
const SEAL = { shaved: 1, paint: 5 };
const SHADOW = '#5a3050';

const evening = () => backdrop('truce-sky', (ctx, r) => {
  const bands = ['#33245e', '#5a3274', '#8c4480', '#c25c7c', '#ee8272', '#ffb074', '#ffd894'];
  bands.forEach((c, i) => { r(0, i * 24, 640, 25, c); if (i) for (let row = 0; row < 6; row++) for (let x = row % 2; x < 640; x += row < 3 ? 2 : 4) r(x, i * 24 - 1 - row, 1, 1, c); });
  for (let i = 0; i < 40; i++) r(chance(i) * 640, chance(i, 1) * 50, 1, 1, '#ffe9f4');
  for (let y = -44; y < 18; y++) { const half = Math.round(Math.sqrt(44 * 44 - y * y)); r(320 - half, 150 + y, half * 2, 1, y > -4 && (y + 4) % 7 < 2 ? '#ffc890' : '#fff8dc'); }
  for (let i = 0; i < 9; i++) { const x = (i * 157) % 640; const y = 52 + (i * 23) % 70; r(x, y, 100, 3, '#ffb0a088'); r(x + 20, y - 3, 56, 3, '#ffd0b088'); r(x + 34, y + 3, 40, 2, '#c25c7c88'); }
  // A ship going home without him
  r(500, 156, 64, 9, '#5a3468'); r(516, 148, 26, 8, '#5a3468'); r(526, 138, 3, 10, '#5a3468'); r(508, 165, 50, 3, '#4a2858');
  for (let y = 168; y < 212; y++) { const p = (y - 168) / 44; r(0, y, 640, 1, `rgb(${Math.round(190 - p * 116)},${Math.round(104 + p * 30)},${Math.round(116 + p * 24)})`); }
  for (let y = 206; y < 270; y++) { const p = (y - 206) / 64; r(0, y, 640, 1, `rgb(${Math.round(226 - p * 60)},${Math.round(158 - p * 50)},${Math.round(112 - p * 30)})`); }
  for (let i = 0; i < 190; i++) r(chance(i) * 640, 214 + chance(i, 1) * 54, 4, 1, i % 2 ? '#f0b882' : '#b87a5c');
}, 640);
// Sky, sea, a wave that comes and goes. `x` slides the lot sideways.
function shore(ctx, t, x = -80) {
  ctx.drawImage(evening(), Math.round(x), 0);
  glow(ctx, 320 + x, 146, 140, '#ffe6a8', 0.7);
  for (let i = 0; i < 46; i++) { const y = 169 + chance(i) * 34; const near = i % 3 === 0; rect(ctx, 320 + x + (chance(i, 1) - 0.5) * (near ? 110 : 660) + Math.sin(t * 1.5 + i) * 5, y, (5 + (y - 168) * 0.35) * (0.7 + Math.sin(t * 3 + i) * 0.4), 1, near ? '#fff0c0' : i % 2 ? '#e8a08a' : '#8ac0c4'); }
  const tide = Math.sin(t * 1.1) * 4;
  for (let i = 0; i < W; i += 4) { const y = 207 + tide + Math.sin(i * 0.05 + t) * 1.6 + Math.sin(i * 0.13) * 1.2; rect(ctx, i, 204, 4, y - 203, '#5a9aa4'); rect(ctx, i, y, 4, 2, '#fff6e8'); rect(ctx, i, y + 2, 4, 3, '#c89078'); }
  for (let i = 0; i < 4; i++) { const gx = ((90 + i * 90 + t * 12) % 560) - 40; const gy = 58 + (i * 17) % 40; const f = Math.sin(t * 7 + i * 2) > 0 ? 2 : -1; for (const k of [-1, 1]) { rect(ctx, gx + k * 3, gy - f, 3, 1, '#5a3468'); rect(ctx, gx + k * 6, gy - f + 1, 2, 1, '#5a3468'); } rect(ctx, gx, gy, 2, 1, '#5a3468'); }
}

const friend = (tilt, bend, wag, face, size) => keep(`friend/${tilt}/${bend}/${wag}/${face}/${size}`, () => sharkArt({ size, scale: size / 118, tilt: tilt / 10, bend, wag, face, rim: { color: '#ffe6a8', width: 1, side: [1, -0.6] } }));
// On land he only knows one step
function flopping(ctx, x, y, t, { size = 130, left = false } = {}) {
  const beat = (t * 2.6) % 1;
  const hop = Math.abs(Math.sin(beat * Math.PI)) * size * 0.13;
  const up = beat < 0.5;
  fillShape(ctx, oval(x, y + size * 0.13, size * (0.34 - hop * 0.004), 4), SHADOW);
  stamp(ctx, friend(up ? -2 : 2, up ? 3 : -2, up ? 1 : -1, 'gasp', size), x, y - hop, { flipped: left });
  if (beat < 0.24) for (let i = 0; i < 6; i++) rect(ctx, x + (i - 2.5) * size * 0.12, y + size * 0.1 - beat * 40 * chance(i), 3, 2, '#fff0d0');
}

function sunset(ctx, t) {
  shore(ctx, t, -80 - t * 4);
  flopping(ctx, 366, 212, t, { size: 124, left: true });
  // He has surrendered, in his own way
  const wave = Math.floor(t * 5) % 2;
  drawBigKnight(ctx, 118, 128, { s: 0.42, full: true, pose: 'ground', ...WARM, look: [0.8, 0.3], squint: 0.3 });
  fillShape(ctx, oval(236, 236, 34, 5), SHADOW);
  drawBigKj(ctx, 236, 158, { form: 'seal', s: 0.42, legs: false, ...WARM, pose: { left: [[-84, 142], [-70, 190]], right: [[92, 80], [82, 10]] }, face: { ...SEAL, mood: 'sad', lids: 0.8, look: [-0.8, -0.4], brow: { up: 3, angry: -1.3 } } });
  rect(ctx, 270, 118, 3, 46, '#14101c'); rect(ctx, 271, 118, 1, 46, '#c8a070');
  for (let i = 0; i < 26; i++) { const y = 116 + Math.sin(i * 0.4 + t * 9) * 2 + wave; rect(ctx, 273 + i, y - 1, 1, 20, '#14101c'); rect(ctx, 273 + i, y, 1, 18, i % 7 < 3 ? '#e4dcf0' : '#ffffff'); }
  for (let i = 0; i < 8; i++) fillShape(ctx, oval(212 + chance(i) * 52, 172 + chance(i, 1) * 30, 3, 3.6), i % 2 ? '#4fe08a' : '#5cc8ff'); // a good deal of gel
  motes(ctx, t, { color: '#ffe6a8', count: 26, alpha: 0.6, speed: 9 });
  vignette(ctx, 0.7);
  shade(ctx, '#000000', 1 - t / 0.6);
  return { zoom: 1 + smooth(t / 2.6) * 0.14, at: [236, 170] };
}

function truce(ctx, t, from, line) {
  const since = t - from;
  shore(ctx, t, -60);
  const shy = since > 1.35;
  drawBigKj(ctx, 236, 138 + Math.sin(t * 2) * 1.5, { form: 'seal', s: 1.36, legs: false, rim: { color: '#ffe6a8', width: 3, side: [1, -0.5] }, tint: ['#ff9a6a', 0.1], pose: since < 1.5 ? { left: [[-104, 100], [-92, 26]], right: [[104, 100], [92, 26]], fist: 'spread' } : {}, face: { ...SEAL, paint: 3, mood: shy ? 'smirk' : 'sad', open: talk(line, 'kj', t), lids: 1.05, big: 1.2, look: [shy ? 0.7 : 0, shy ? 0.6 : 0], tears: during(since, 1.4, 2) * 0.8, clock: t, brow: { up: 4, angry: -1.3 } } });
  // It takes a while to run off
  for (const [x, y, c, light] of [[-26, -44, '#2fae68', '#8fffc0'], [30, -36, '#2f86e0', '#a8e4ff'], [34, 22, '#2fae68', '#8fffc0']]) {
    const long = 10 + since * 4;
    // a round splat, with two runs of different lengths
    const parts = (grow) => [oval(x, y, 8 + grow, 5 + grow), tube([[x - 4, y, 2.6 + grow], [x - 4, y + long * 0.55, 2 + grow]]), tube([[x + 2, y, 2.8 + grow], [x + 2, y + long, 2.4 + grow]])];
    for (const part of parts(1)) fillShape(ctx, part, '#14101c', 236, 146, 1.36);
    for (const part of parts(0)) fillShape(ctx, part, c, 236, 146, 1.36);
    fillShape(ctx, oval(x - 3, y - 3, 2.4, 1.4), light, 236, 146, 1.36);
  }
  motes(ctx, t, { color: '#ffe6a8', count: 30, alpha: 0.7, speed: 12 });
  vignette(ctx, 0.6);
  return { zoom: 1 + smooth(since / 3) * 0.1, at: [236, 130] };
}

// It turns out this is all he ever wanted
function lesson(ctx, t, from) {
  const since = t - from;
  shore(ctx, t, -100);
  const bonk = since - 1.95;
  const throws = since < 1.9;
  const swap = Math.floor(t * 5) % 2;
  for (const x of [148, 336]) fillShape(ctx, oval(x, 236, 44, 6), SHADOW);
  drawBigKj(ctx, 148, 130, { form: 'seal', s: 0.62, ...WARM, legs: false, pose: { left: [[-84, 130], [-74, swap ? 88 : 102]], right: [[84, 130], [74, swap ? 102 : 88]], fist: 'spread' }, face: { ...SEAL, paint: 3, mood: bonk > 0 ? 'gasp' : 'grin', lids: bonk > 0 ? 1.3 : 1.05, look: [bonk > 0 ? 0.9 : 0, bonk > 0 ? 0 : -0.7], brow: { up: 4 } } });
  cascade(t, 3, [104, 184], [194, 184], 118, 1.3).forEach(([x, y], i) => stamp(ctx, bigBall(i, 9), x, y));
  drawBigKnight(ctx, 336, 126 + (bonk > 0 && bonk < 0.2 ? 4 : 0), { s: 0.78, ...WARM, look: [throws ? -0.4 : 0, throws ? -0.8 : 0.4], squint: bonk > 0 ? (bonk < 0.7 ? 1 : 0.45) : 0 });
  // One ball. He has got this.
  const up = during(since, 0.7, 1.95);
  const [bx, by] = bonk < 0 ? [mixNumber(384, 338, up), 196 - Math.sin(up * Math.PI * 0.74) * 170 + up * 14] : [338 + bonk * 90, 80 - bonk * 130 + bonk * bonk * 330];
  if (by < 260) stamp(ctx, bigBall(3, 9), bx, by);
  if (bonk > 0) { bigText(ctx, 'Bonk', 398, 58, { scale: 4, zoom: slam(bonk), colors: ['#ffffff', '#ffe08a'], drop: '#8c4480' }); for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; twinkle(ctx, 336 + Math.cos(a) * 44, 74 + Math.sin(a) * 9, 4, '#fff0b8'); } }
  stamp(ctx, squirrel({ s: 0.44, ...WARM }), 440, 216);
  vignette(ctx, 0.6);
  return { shift: shake(bonk, 4, 0.25), zoom: 1 + smooth(since / 3) * 0.08, at: [250, 150] };
}

function trick(ctx, t, from) {
  const since = t - from;
  shore(ctx, t, -40);
  const sit = overshoot(since / 0.3);
  const wag = Math.round(Math.sin(t * 9));
  fillShape(ctx, oval(240, 236, 90, 8), SHADOW);
  const proud = since < 2;
  const sway = Math.sin(t * 5) * 5;
  const drop = since - 2.05;
  stamp(ctx, friend(proud ? -8 : -5, 1, wag, proud ? 'grin' : 'gasp', 270), 226, 170 + (1 - sit) * 60);
  // On the end of what would be his nose
  if (drop < 0) stamp(ctx, bigBall(0, 17), 318 + sway, 66 + Math.abs(Math.sin(t * 6)) * -10 + (1 - sit) * 60);
  else stamp(ctx, bigBall(0, 17), 322 + drop * 150, 66 - drop * 60 + drop * drop * 620);
  if (since > 0.5 && proud) for (const [x, i] of [[84, 0], [406, 1]]) { const p = overshoot((since - 0.5 - i * 0.15) / 0.2); rect(ctx, x - 17, 138 - 16 * p, 34, 32, '#14101c'); rect(ctx, x - 16, 139 - 16 * p, 32, 30, '#ffffff'); bigText(ctx, i ? '10' : '9', x, 146 - 16 * p, { scale: 3, colors: [i ? '#cf2b38' : '#2f4ab0'], edge: '#ffffff' }); rect(ctx, x - 2, 170 - 16 * p, 5, 70, '#a8703f'); }
  confetti(ctx, t, proud ? 40 : 0);
  if (drop > 0.1) caption(ctx, 'He tried', 240, 214, { back: '#1f5a80' });
  vignette(ctx, 0.6);
  return { zoom: 1 + since * 0.03, at: [260, 130], shift: shake(drop - 0.35, 3, 0.2) };
}

// What you see of him from the front: arms round the neck, boots sticking out at the hips
const clinging = () => keep('clinging', () => sculpt(100, 90, { rim: WARM.rim, tint: WARM.tint }, ({ part }) => {
  const [olive, black] = [['#36422b', '#4e5f3a', '#71854f'], ['#0f0e15', '#2a2836', '#5a5876']];
  for (const k of [-1, 1]) {
    part(tube([[k * 23, -33, 5.5], [k * 14, -26, 5.5], [k * 5, -19, 5]]), olive, { deep: 2 });
    part(oval(k * 3, -17, 6, 5.5), black, { deep: 2, shine: 1 });
    part(tube([[k * 18, 8, 7], [k * 29, 13, 7.5], [k * 28, 24, 6]]), olive, { deep: 3 });
    part(blob([[k * 22, 22], [k * 35, 22], [k * 40, 33], [k * 21, 33]]), black, { deep: 3, shine: 2 });
  }
}));

// The long way back
function carry(ctx, t, from, line) {
  const since = t - from;
  shore(ctx, t, -20 - since * 22);
  const step = since * 5.2;
  const bob = Math.abs(Math.sin(step)) * 4;
  const x = 214 + since * 10;
  for (let i = 0; i < 9; i++) { const fx = x - 24 - i * 26 - ((since * 32) % 26); rect(ctx, fx, 236 + (i % 2) * 5, 10, 3, '#b87a5c'); } // one set of footprints
  fillShape(ctx, oval(x, 238, 52, 5), SHADOW);
  const ky = 108 - bob;
  drawBigKj(ctx, x + 12, ky - 20 + Math.sin(step) * 1.5, { form: 'seal', s: 0.42, legs: false, ...WARM, pose: { left: [[-46, 130], [-20, 150]], right: [[46, 130], [20, 150]] }, face: { ...SEAL, paint: 2, mood: 'grin', open: talk(line, 'kj', t), lids: since > 2.7 ? 0.05 : 0.6, look: [0.4, 0.2], brow: { up: 3, angry: -0.6 } } });
  drawBigKnight(ctx, x - 6, ky + 34, { s: 0.42, full: true, ...WARM, look: [0.7, 0.1], squint: 0.4, happy: since > 2.75 });
  stamp(ctx, clinging(), x - 6, ky + 90);
  flopping(ctx, x - 124 - Math.sin(since) * 6, 214, t, { size: 92 });
  stamp(ctx, squirrel({ s: 0.34, ...WARM }), x + 96, 222 - Math.abs(Math.sin(step * 1.4)) * 6, { flipped: true });
  motes(ctx, t, { color: '#ffe6a8', count: 34, alpha: 0.7, speed: 10 });
  if (since > 1.4 && line) caption(ctx, 'He walked for nine seconds', 366, 48, { back: '#5a3468' });
  vignette(ctx, 0.7);
  return { zoom: 1 + smooth(since / 3.4) * 0.12, at: [220, 160] };
}

const sledge = () => keep('truce-sledge', () => sculpt(330, 130, { origin: [140, 60], rim: { color: '#ffe6a8', width: 2, side: [1, -0.6] } }, ({ part, patch }) => {
  const wood = ['#7d1424', '#b81f33', '#e2505c'];
  const gold = ['#a8741c', '#ffcf5a', '#fff0b8'];
  part(tube([[-90, 52, 4], [70, 54, 4], [100, 44, 4], [112, 24, 3.4], [104, 14, 3]]), gold, { deep: 1.6, shine: 1.4 }); for (const x of [-60, 0, 56]) part(tube([[x, 30, 3], [x + 4, 52, 3]]), gold, { deep: 1 });
  part(blob([[-96, -30], [-78, -36], [-66, -8], [40, -4], [66, -22], [92, -28], [98, -14], [84, 20], [60, 36], [-70, 36], [-94, 14]]), wood, { deep: 9, shine: 5 });
  part(tube([[-94, -30, 4], [-78, -33, 4], [-66, -8, 4], [0, -5, 4], [42, -4, 4], [68, -20, 4], [94, -26, 4]]), gold, { deep: 1.6, shine: 1.4 });
  for (const x of [-52, -14, 24]) { part(oval(x, 14, 9, 9), gold, { deep: 3, shine: 2 }); patch(oval(x, 14, 4, 4), wood[1]); }
}));
function flyby(ctx, t, from, line) {
  const since = t - from;
  shore(ctx, t, -90 - since * 18);
  const [x, y] = [mixNumber(-190, 236, overshoot(since / 0.9)) + Math.max(0, since - 2.6) ** 2 * 420, 142 + Math.sin(t * 2.6) * 6 - Math.max(0, since - 2.6) ** 2 * 80];
  for (let i = 0; i < 50; i++) { const back = i * 7; rect(ctx, x - 90 - back - chance(i) * 8, y + 60 + Math.sin(t * 5 + i * 0.4) * 5 + chance(i, 1) * 12, 3, 3, ['#ffe08a', '#ffffff', '#ffb0c4'][(i + Math.floor(t * 8)) % 3]); }
  drawBigSanta(ctx, x - 6, y - 44, { s: 0.74, rim: { color: '#ffe6a8', width: 2, side: [1, -0.5] }, open: talk(line, 'santa', t), lids: since > 2 ? 0.1 : 0.9, look: [0.2, 0.8], brow: 2, pose: { left: [[-120, 170], [-60, 196]], right: [[126, 100], [130, 30 + Math.round(Math.sin(t * 10) * 2) * 4]], fist: ['fist', 'spread'] } });
  stamp(ctx, sledge(), x + 25, y + 72);
  // The two of them, a long way down
  drawBigKj(ctx, 414, 198, { form: 'seal', s: 0.15, legs: false, tint: ['#5a3050', 0.4], face: SEAL }); drawBigKnight(ctx, 410, 214, { s: 0.15, tint: ['#5a3050', 0.4] });
  for (let i = 0; i < 24; i++) { const p = (t * 0.3 + chance(i)) % 1; rect(ctx, chance(i, 1) * W + Math.sin(t + i) * 10, p * 240, 2, 2, '#ffffff'); } // snow, in July
  vignette(ctx, 0.6);
  return { zoom: 1 + since * 0.02, at: [240, 130], shift: [0, Math.round(Math.sin(t * 2.6) * 2)] };
}

// Everyone he has been, everyone he met
function theEnd(ctx, t, kick) {
  shore(ctx, t, -80);
  rays(ctx, 240, 150, t * 0.25, { color: '#fff0c0', count: 16, alpha: 0.14 + kick * 0.12 });
  const pop = (i) => (1 - overshoot((t - 0.1 - i * 0.12) / 0.3)) * 190;
  const beat = Math.floor(t / 0.47);
  const up = { left: [[-92, 80], [-84, 8]], right: [[92, 80], [84, 8]], fist: 'spread' };
  const look = { rim: { color: '#ffffff', width: 1, side: [1, -0.6] } };
  for (let i = 0; i < 5; i++) fillShape(ctx, oval([58, 140, 236, 332, 424][i], 241, 36, 5), SHADOW);
  drawBigSanta(ctx, 424, 146 + pop(4) - (beat % 2 ? kick * 6 : 0), { s: 0.24, ...look, open: beat % 2 ? 2 : 0, lids: beat % 2 ? 0.05 : 1, pose: beat % 2 ? { left: [[-140, 90], [-130, 10]], right: [[140, 90], [130, 10]], fist: 'spread' } : {} });
  ['lord', 'juggler', 'seal'].forEach((form, i) => {
    const on = (beat + i) % 2;
    drawBigKj(ctx, [58, 140, 332][i], 146 + pop([0, 1, 3][i]) - (on ? kick * 9 : 0), { form, s: 0.31, ...look, pose: on ? up : {}, face: { mood: 'grin', open: on ? 2 : 0, lids: on ? 0.05 : 1.05, ...(form === 'lord' ? { hat: [0, on ? -kick * 7 : 0] } : form === 'seal' ? SEAL : {}) } });
  });
  drawBigKnight(ctx, 236, 126 + pop(2) - (beat % 4 === 3 ? 3 : 0), { s: 0.27, full: true, ...look, happy: beat % 4 === 3 });
  flopping(ctx, 282, 252 + pop(3), t, { size: 70 });
  stamp(ctx, squirrel({ s: 0.36 }), 184, 236 + pop(4));
  confetti(ctx, t, 90);
  bigText(ctx, 'The end', 240, 22, { scale: 10, zoom: slam(t - 0.05) * (1 + kick * 0.03), colors: ['#ffffff', '#fff3cf', '#ffd36b'], drop: '#6a1a58' });
  if (t > 0.7) caption(ctx, 'Starring KJ, KJ, KJ and a shark', 240, 88, { back: '#6a1a58' });
  if (t > 2.6) caption(ctx, 'No larks were shortened in the making of this fight', 240, 258, { back: '#ffffff', color: '#6a1a58' });
  burst(ctx, 240, 120, t, { colors: ['#ffffff', '#ffd36b', '#ff7ab8'], count: 60, speed: 420, size: 5 });
  flash(ctx, t, 0.35, '#ffe9f4');
  shade(ctx, '#000000', during(t, 5, 5.5));
  return { shift: shake(t, 7, 0.4), zoom: 1 + kick * 0.01 };
}

export function kjEnding(ctx, t, { shots: S }, line) {
  if (t < S.truce) return sunset(ctx, t);
  if (t < S.juggle) return truce(ctx, t, S.truce, line);
  if (t < S.shark) return lesson(ctx, t, S.juggle);
  if (t < S.carry) return trick(ctx, t, S.shark);
  if (t < S.santa) return carry(ctx, t, S.carry, line);
  if (t < S.card) return flyby(ctx, t, S.santa, line);
  return theEnd(ctx, t - S.card, kickAt('juggler', t, S.card));
}
