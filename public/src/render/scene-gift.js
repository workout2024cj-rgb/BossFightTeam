// The middle of the Amazing Lark's fight. Its clock is boss.time, and nobody on the team can explain it.

import { bigText, burst, caption, confetti, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, steam, tremor, twinkle, vignette, backdrop } from './scene-fx.js';
import { W, blob, chance, during, easeIn, fillShape, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { bulbs, tent } from './scene-juggler.js';
import { drawBigKj } from './scene-kj-body.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { squirrel } from './scene-props.js';
import { bigKeyboard, drawBigSanta, present } from './scene-santa.js';

const GOLD = '#ffcf5a';
const BEAT = 0.42;
const beatOf = (t) => Math.max(0, 1 - (t % BEAT) / 0.16);

function snow(ctx, t, count = 90, wind = 20) {
  for (let i = 0; i < count; i++) {
    const near = i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
    const y = (chance(i) * 280 + t * (26 + near * 22)) % 280;
    const x = (chance(i, 1) * 520 + t * wind * near + Math.sin(t * 2 + i) * 8) % 520;
    rect(ctx, x - 20, y, near, near, near === 1 ? '#a8b8e8' : '#ffffff');
  }
}
const roofSet = () => backdrop('gift-roof', (ctx, r) => {
  gradient(ctx, ['#0b1030', '#121a4a', '#1c2a66', '#2f4080', '#4a5a98'], 0, 270);
  for (let i = 0; i < 90; i++) r(chance(i) * W, chance(i, 1) * 150, i % 8 ? 1 : 2, 1, '#ffffff');
  for (let y = -58; y <= 58; y++) { const half = Math.round(Math.sqrt(58 * 58 - y * y)); r(338 - half, 92 + y, half * 2, 1, '#fff6dc'); }
  for (const [x, y, s] of [[318, 74, 11], [352, 104, 15], [334, 126, 7], [366, 72, 7]]) fillShape(ctx, oval(x, y, s, s * 0.8), '#e8dcb8');
  // The big top, snowed on
  for (let x = 0; x < W; x++) { const top = 176 + Math.abs(x - 170) * 0.22 + Math.sin(x * 0.1) * 1.5; const s = Math.floor((x - 170) / (16 + Math.abs(x - 170) * 0.05)); r(x, top, 1, 100, s % 2 ? '#8f1a34' : '#c8b0b8'); r(x, top, 1, 9 + Math.sin(x * 0.23) * 3 + Math.sin(x * 0.07) * 3, '#eef3ff'); r(x, top + 8 + Math.sin(x * 0.23) * 3 + Math.sin(x * 0.07) * 3, 1, 3, '#a8b8e8'); }
  r(168, 132, 3, 48, '#14101c'); for (let i = 0; i < 24; i++) r(171, 134 + i * 0.5, 24 - i, 1, '#b81f33');
  // Tents do not have chimneys. This one had one put in, for the scene.
  r(77, 142, 40, 64, '#14101c'); for (let y = 0; y < 60; y += 7) for (let x = 0; x < 3; x++) r(79 + ((y / 7) % 2 ? -4 : 0) + x * 14, 146 + y, 12, 6, y % 3 ? '#9a4a40' : '#b05a4a'); r(72, 136, 50, 10, '#14101c'); r(73, 135, 48, 6, '#eef3ff');
});
const sleigh = () => keep('sleigh', () => sculpt(250, 90, { origin: [40, 50] }, ({ part, patch }) => {
  const dark = '#0c1030';
  const flat = { deep: 1, shine: 1, line: 0 };
  part(blob([[-30, -8], [-26, 16], [18, 18], [30, -2], [20, 2], [-10, 2], [-20, -16]]), dark, flat); part(tube([[-32, 24, 1.6], [24, 24, 1.6], [34, 16, 1.4]]), dark, flat);
  part(oval(-14, -14, 12, 13), dark, flat); part(oval(4, -10, 8, 11), dark, flat); part(oval(4, -24, 6, 6), dark, flat); part(poly([[-2, -26], [10, -27], [-4, -38]]), dark, flat);
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 44; const y = -6 - i * 5;
    part(oval(x, y, 14, 6), dark, flat); part(tube([[x + 11, y - 2, 4], [x + 18, y - 14, 3], [x + 24, y - 15, 3]]), dark, flat);
    for (const [dx, k] of [[-10, -8], [-6, -2], [8, 4], [11, 11]]) part(tube([[x + dx, y + 3, 1.6], [x + dx + k * 0.5, y + 14, 1.2], [x + dx + k, y + 20, 1]]), dark, flat);
    for (const k of [-1, 1]) part(tube([[x + 18, y - 17, 1], [x + 16 + k * 3, y - 26, 0.8], [x + 18 + k * 7, y - 30, 0.8]]), dark, flat);
    patch(tube([[x - 26, y + 6, 0.6], [x - 12, y - 2, 0.6]]), dark, { clip: false });
  }
  patch(oval(184, -31, 2.4, 2.4), '#ff3a4a', { clip: false });
}));

function roof(ctx, t) {
  ctx.drawImage(roofSet(), 0, 0);
  glow(ctx, 338, 92, 120, '#fff0c8', 0.6);
  const p = during(t, 0.1, 1.9);
  const [x, y] = [mixNumber(560, -60, p), 96 - Math.sin(p * Math.PI) * 26 + Math.sin(t * 6) * 3];
  for (let i = 0; i < 40; i++) { const back = i * 5; rect(ctx, x + 20 + back + chance(i) * 6, y + 16 + chance(i, 1) * 14 + back * 0.05, 2, 2, ['#ffe08a', '#ffffff', '#ffb0c4'][i % 3]); }
  stamp(ctx, sleigh(), x, y, { flipped: true });
  if (p > 0.72 && p < 1) { const q = during(p, 0.72, 0.98); fillShape(ctx, oval(mixNumber(110, 97, q), mixNumber(80, 132, q * q), 6, 8), '#b81f33'); }
  snow(ctx, t);
  stamp(ctx, squirrel({ s: 0.42, tint: ['#1c2a66', 0.35] }), 254, 178);
  steam(ctx, 97, 134, t, { color: '#c0c8e8', alpha: 0.12, height: 50 });
  vignette(ctx, 0.8);
  shade(ctx, '#000000', 1 - t / 0.3);
  const over = (screen) => { if (t > 0.5) caption(screen, 'Meanwhile, in July', 74, 40, { back: '#b81f33' }); };
  return { zoom: 1 + easeIn(during(t, 1.7, 2.2)) * 1.4, at: [97, 160], over };
}

const hearth = () => backdrop('gift-hearth', (ctx, r) => {
  r(150, 0, 180, 214, '#14101c');
  for (let y = 0; y < 210; y += 13) for (let x = -1; x < 7; x++) { const at = 152 + x * 28 + ((y / 13) % 2) * 14; const a = Math.max(152, at); const b = Math.min(328, at + 26); if (b > a) { r(a, y, b - a, 11, (x * 7 + y) % 5 ? '#9a4a40' : '#b05a4a'); r(a, y, b - a, 2, '#c87060'); } }
  r(136, 96, 208, 16, '#14101c'); r(138, 98, 204, 12, '#7a4a2c'); r(138, 98, 204, 3, '#b8824f');
  r(186, 132, 108, 82, '#14101c'); r(190, 136, 100, 78, '#0a0612');
  for (const [x, c] of [[156, '#b81f33'], [306, '#2f9f6a']]) { r(x, 110, 14, 22, c); r(x - 5, 126, 19, 10, c); r(x - 1, 108, 16, 6, '#eef3ff'); }
});
function chimney(ctx, t, from, kick) {
  const since = t - from;
  const near = during(since, 0.5, 2.3);
  tent(ctx, t, kick * 0.4, { dark: 0.3 });
  const w = tremor(t, near * 3);
  ctx.drawImage(hearth(), w[0], w[1]);
  glow(ctx, 240, 172, 90, '#ff9a3a', 0.3 + near * 0.5);
  for (let i = 0; i < 26; i++) { const p = (since * (1 + chance(i)) + chance(i, 1)) % 1; if (chance(i, 2) < near) rect(ctx, 192 + chance(i, 3) * 96, 134 + p * 84, 3, 3, i % 3 ? '#4a3a40' : '#8a7a80'); }
  for (let i = 0; i < 9; i++) glow(ctx, 196 + i * 11, 216 - chance(i) * 10, 20, '#8a7a88', near * 0.7);
  const look = since < 1.2 ? 0.9 : [0.9, 0.9, 0, 0.9][Math.floor((since - 1.2) * 3) % 4];
  drawBigKj(ctx, 84 + (since > 0.5 ? Math.sin(t * 40) * near : 0), 132, { form: 'juggler', s: 0.72, legs: false, rim: { color: '#ffb85a', width: 2, side: [1, -0.4] }, face: { mood: 'gasp', lids: 1 + near * 0.35, big: 1 + near * 0.25, look: [look, 0], brow: { up: 2 + near * 4, angry: -1 } } });
  drawBigKnight(ctx, 404, 140, { s: 0.92, look: [-0.9, 0], rim: { color: '#ffb85a', width: 2, side: [-1, -0.4] }, squint: 0.15 });
  vignette(ctx, 0.8);
  const over = (screen) => { if (since > 0.3) caption(screen, 'Was that always there?', 396, 48, { back: '#14101c' }); };
  return { zoom: 1 + smooth(near) * 0.16, at: [240, 160], over };
}

function arrival(ctx, t, from, line, kick) {
  const since = t - from;
  tent(ctx, t, kick, { dark: 0.2 });
  rays(ctx, 240, 120, t * 0.4, { color: '#ffe9a8', count: 16, alpha: 0.24 });
  ctx.drawImage(hearth(), 0, 0);
  fillShape(ctx, blob([[176, 100], [206, 84], [240, 92], [276, 82], [306, 104], [312, 160], [318, 218], [164, 218], [172, 160]]), '#0a0612'); // so much for the fireplace
  const land = overshoot(during(since, 0, 0.18));
  const jolly = line ? Math.abs(Math.sin(t * 13)) * 3 : 0;
  const s = 0.62;
  drawBigSanta(ctx, 240, 96 + (1 - land) * 90 - jolly, { s, rim: { color: '#ffe9a8', width: 2, side: [1, -0.6] }, open: talk(line, 'santa', t), lids: line ? 0.35 : 1, brow: 2, pose: since > 0.35 ? { left: [[-136, 130], [-150, 62]], right: [[126, 190], [84, 226]], fist: ['spread', 'fist'] } : { left: [[-150, 120], [-190, 90]], right: [[150, 120], [190, 90]], fist: 'spread' } });
  for (const [x, y, z] of [[116, 206, 0.8], [150, 220, 0.6], [364, 212, 0.74]]) stamp(ctx, present(z), x, y + (1 - land) * -120);
  burst(ctx, 240, 150, since, { colors: ['#9a4a40', '#c87060', '#5a2a28', '#ffffff'], count: 70, speed: 420, size: 11, life: 1.6 });
  for (let i = 0; i < 14; i++) { const p = during(since, 0, 1.2); glow(ctx, 240 + (chance(i) - 0.5) * (160 + p * 400), 216 - chance(i, 1) * 80 * p, 34, '#c8b8c0', (1 - p) * 0.9); }
  shockwave(ctx, 240, 190, since, { color: '#ffffff', speed: 620, flat: 0.4 });
  for (let i = 0; i < 30; i++) { const p = (t * 0.5 + chance(i)) % 1; rect(ctx, chance(i, 1) * W, p * 240, 2, 2, '#ffffff'); }
  flash(ctx, since, 0.3, '#fff6d8');
  vignette(ctx, 0.6);
  return { shift: shake(since, 13, 0.7), zoom: 1 + smooth(since / 3) * 0.12, at: [240, 110] };
}

const glove = () => keep('piano-glove', () => sculpt(56, 48, {}, ({ part }) => {
  const white = ['#cfc6dd', '#f4f1fa', '#ffffff'];
  part(oval(0, -12, 13, 9), ['#a8741c', '#ffcf5a', '#fff0b8'], { deep: 3, shine: 2 });
  for (const x of [-13, -5, 4, 12]) part(tube([[x * 0.7, 0, 4.4], [x, 14, 3.8]]), white, { deep: 1.6, shine: 1 });
  part(oval(0, -2, 15, 9), white, { deep: 4, shine: 2 });
}));

// A believer
function believer(ctx, t, from, line) {
  const since = t - from;
  gradient(ctx, ['#3a1a5a', '#6a2a7a', '#a84c86', '#e08a9a', '#ffd0a8'], 24, 216);
  rays(ctx, 240, 130, t * 0.3, { color: '#fff0c8', count: 16, alpha: 0.22 });
  for (let i = 0; i < 26; i++) { const p = Math.sin(t * 4 + i * 1.7); twinkle(ctx, chance(i) * W, 30 + chance(i, 1) * 200, Math.max(0, p * (3 + chance(i, 2) * 6)), i % 2 ? '#ffffff' : '#ffe08a'); }
  const w = tremor(t, since < 1.2 ? 1.6 : 0);
  const happy = since > 1.25;
  drawBigKj(ctx, 240 + w[0], 146 + w[1] - (happy ? Math.abs(Math.sin(t * 9)) * 8 : 0), { form: 'juggler', s: 1.5, legs: false, rim: { color: '#ffffff', width: 3, side: [1, -0.5] }, pose: { left: [[-90, 126], [-44, 62]], right: [[90, 126], [44, 62]], fist: 'fist', front: true }, face: { mood: happy ? 'grin' : 'gasp', open: line && !happy ? 0 : happy ? 1 : 0, lids: 1.35, big: 1.4, tears: during(since, 0.4, 1), clock: t, brow: { up: 6, angry: -1.2 } } });
  if (since > 0.15 && since < 1.3) impact(ctx, 240, 130, t, '#ffffff', 170);
  vignette(ctx, 0.4);
  return { zoom: 1 + (since < 0.18 ? (since / 0.18) * 0.2 : 0.2 + since * 0.03), at: [240, 140] };
}

function gift(ctx, t, from, S) {
  const since = t - from;
  const opened = S.keyboard - from - 1.1;
  const local = since - opened;
  gradient(ctx, ['#1a0a34', '#3a1450', '#5a1c5a', '#3a1450'], 24, 216);
  const shine = during(local, 0, 0.5);
  rays(ctx, 240, 150, t * 0.5, { color: GOLD, count: 18, alpha: 0.12 + shine * 0.35 });
  glow(ctx, 240, 150, 170, GOLD, 0.4 + shine * 0.6);
  // Two very large gloves lower it into the light
  const y = mixNumber(-90, 156, overshoot(since / 0.5));
  const rattle = local < 0 && since > 0.6 ? tremor(t, during(since, 0.6, opened) * 4) : [0, 0];
  if (local > 0) { const rise = overshoot(local / 0.5); stamp(ctx, bigKeyboard({ s: 1, bow: true, rim: { color: '#fff0b8', width: 1, side: [0, -1] } }), 240, mixNumber(150, 88, rise) + Math.sin(t * 4) * 3); }
  stamp(ctx, present(1.5), 240 + rattle[0], y + rattle[1]);
  const lid = Math.max(0, local);
  if (lid < 1) stamp(ctx, present(1.5, true), 240 + rattle[0] + lid * 240, y - 46 + rattle[1] - lid * 420 + lid * lid * 300);
  for (const k of [-1, 1]) { const away = during(since, 0.5, 0.9) * 240; const [gx, gy] = [240 + k * (78 + away), y + 8]; stamp(ctx, keep(`gift-glove/${k}`, () => sculpt(180, 90, {}, ({ part }) => { part(tube([[k * 90, -14, 24], [k * 30, -4, 20]]), ['#8f1524', '#cf2b38', '#f2646a'], { deep: 8, shine: 4 }); part(oval(k * 22, -2, 14, 24), ['#c9cfe4', '#f4f6ff', '#ffffff'], { deep: 5, shine: 3 }); part(blob([[k * 14, -16], [k * -10, -18], [k * -18, 0], [k * -8, 20], [k * 14, 18]]), ['#0f0e15', '#23222f', '#4a4860'], { deep: 6, shine: 4 }); })), gx, gy); }
  burst(ctx, 240, 120, local, { colors: [GOLD, '#ffffff', '#7fe0a8', '#f2646a'], count: 60, speed: 340, size: 6 });
  flash(ctx, local, 0.3, '#fff6d8', 0.9);
  motes(ctx, t, { color: '#ffe9a8', count: 40, alpha: 0.7, speed: 40 });
  vignette(ctx, 0.7);
  const over = (screen) => { if (since > 0.5 && since < opened) caption(screen, 'To: KJ. From: nobody asked', 240, 40, { back: '#b81f33' }); };
  return { shift: shake(local, 5, 0.4), zoom: 1 + easeIn(during(since, 0.6, opened)) * 0.12, at: [240, 150], over };
}

function hug(ctx, t, from, line, kick) {
  const since = t - from;
  tent(ctx, t, kick, { dark: 0.1 });
  rays(ctx, 240, 130, t * 0.6, { color: '#ffe9a8', count: 16, alpha: 0.28 });
  const hop = Math.abs(Math.sin(t * 8)) * 16;
  const lean = Math.sin(t * 8) * 6;
  drawBigSanta(ctx, 408, 118, { s: 0.6, rim: { color: '#ffe9a8', width: 1, side: [-1, -0.5] }, look: [-0.8, 0.3], lids: 0.7 });
  drawBigKnight(ctx, 76, 146, { s: 0.8, look: [0.8, 0], squint: 0.45, rim: { color: '#ffe9a8', width: 1, side: [1, -0.5] } });
  drawBigKj(ctx, 230 + lean, 122 - hop, { form: 'juggler', s: 0.96, legs: false, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, face: { mood: 'grin', open: talk(line, 'kj', t), lids: Math.sin(t * 8) > 0.3 ? 0.05 : 1.3, big: 1.2, brow: { up: 5, angry: -1 } } });
  stamp(ctx, bigKeyboard({ s: 0.96, bow: true }), 230 + lean, 218 - hop);
  for (const k of [-1, 1]) stamp(ctx, keep('hug-hand', () => sculpt(40, 40, {}, ({ part }) => { part(oval(0, 0, 14, 13), ['#cfc6dd', '#f4f1fa', '#ffffff'], { deep: 4, shine: 2 }); for (const y of [-7, 0, 7]) part(tube([[-10, y, 4], [4, y, 4]]), ['#cfc6dd', '#f4f1fa', '#ffffff'], { deep: 1.4, shine: 1 }); })), 230 + lean + k * 92, 220 - hop, { flipped: k < 0 });
  for (let i = 0; i < 6; i++) { const p = (since * 0.6 + i / 6) % 1; const x = 120 + i * 48 + Math.sin(t * 3 + i) * 8; const y = 190 - p * 150; const c = ['#ff7ab8', '#ffd36b', '#5cc8ff'][i % 3]; rect(ctx, x, y, 5, 4, c); rect(ctx, x + 4, y - 10, 2, 12, c); rect(ctx, x + 6, y - 10, 4, 2, c); }
  confetti(ctx, t, 50);
  flash(ctx, since, 0.2, '#fff6d8', 0.7);
  vignette(ctx, 0.5);
  return { zoom: 1 + since * 0.03, at: [230, 130] };
}

// Between you and him
function aside(ctx, t, from, line) {
  const since = t - from;
  tent(ctx, t, 0, { dark: 0.45, x: -10 });
  const hop = Math.abs(Math.sin(t * 8)) * 9;
  drawBigKj(ctx, 82, 136 - hop, { form: 'juggler', s: 0.44, tint: ['#2a0c34', 0.35], face: { mood: 'grin', lids: 0.05, brow: { up: 5 } } });
  stamp(ctx, bigKeyboard({ s: 0.44, tint: ['#2a0c34', 0.35] }), 82, 180 - hop);
  const slide = overshoot(since / 0.35);
  const wink = since > 2.45;
  drawBigSanta(ctx, 296 + (1 - slide) * 260, 118 + Math.sin(t * 3), { s: 1.32, rim: { color: '#ffe0a8', width: 3, side: [1, -0.4] }, open: talk(line, 'santa', t), look: [since > 0.9 && since < 1.5 ? -1 : 0, 0.1], lids: since > 0.9 && since < 1.5 ? 0.6 : 0.9, brow: since > 1.5 ? 4 : 0, wink, pose: { left: [[-116, 120], [-70, 44]], right: [[126, 180], [100, 230]], fist: ['spread', 'fist'], front: true } });
  if (wink) twinkle(ctx, 330, 110, Math.sin(during(since, 2.45, 2.6) * Math.PI) * 12);
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 2.4) * 0.08, at: [290, 130] };
}

function recital(ctx, t, from, line, kick) {
  const since = t - from;
  const drop = since > 2.1; // C major, at volume
  gradient(ctx, drop ? ['#2a0418', '#5a0a24', '#a01a30', '#d9503e', '#ffb050'] : ['#0a0414', '#140824', '#241038', '#140824'], 24, 216);
  if (drop) rays(ctx, 240, 120, t * 0.9, { color: '#ffe08a', count: 20, alpha: 0.3 + kick * 0.2 });
  bulbs(ctx, 40, drop ? t * 2 : 0);
  if (!drop) { ctx.globalAlpha = 0.14; fillShape(ctx, poly([[234, 24], [246, 24], [370, 240], [110, 240]]), '#fff6d0'); fillShape(ctx, poly([[237, 24], [243, 24], [320, 240], [160, 240]]), '#fff6d0'); ctx.globalAlpha = 1; }
  const under = { color: drop ? '#ffe08a' : '#ff5a6a', width: 3, side: [0, 1] };
  const swap = Math.floor(t * (drop ? 11 : 3)) % 2;
  drawBigKj(ctx, 240, 104 - kick * (drop ? 6 : 0), { form: 'juggler', s: 1.12, legs: false, rim: under, sun: [0, 1], face: { mood: drop ? 'grin' : 'smirk', open: drop ? 2 : talk(line, 'kj', t), lids: drop ? 1.3 : 0.55, look: [0, 0.2], brow: { angry: 1.7, up: drop ? 4 : 0 } } });
  const down = drop ? [Math.floor(t * 11) % 16, (Math.floor(t * 11) * 5) % 16] : swap ? [4, 6, 8] : [];
  stamp(ctx, bigKeyboard({ s: 1.3, down, rim: { color: '#ffe08a', width: 1, side: [0, -1] } }), 240, 200 - kick * 2);
  for (const k of [-1, 1]) { const run = drop ? Math.round(Math.sin(t * 7 + k) * 5) * 6 : 0; stamp(ctx, glove(), 240 + k * 66 + run, 206 + (swap === (k > 0 ? 1 : 0) ? 5 : 0)); }
  if (drop) for (let i = 0; i < 12; i++) { const p = ((since - 2.1) * 1.3 + chance(i)) % 1; const x = 240 + (chance(i, 1) - 0.5) * (200 + p * 380); const y = 200 - p * 190; const c = ['#ff7ab8', '#ffd36b', '#5cc8ff', '#8fe08a'][i % 4]; rect(ctx, x - 1, y - 13, 5, 19, '#14101c'); rect(ctx, x - 7, y, 10, 8, '#14101c'); rect(ctx, x, y - 12, 3, 16, c); rect(ctx, x - 6, y + 1, 8, 6, c); rect(ctx, x + 3, y - 12, 6, 3, c); }
  burst(ctx, 240, 200, since - 2.1, { colors: ['#ffffff', GOLD, '#ff7ab8'], count: 60, speed: 400, size: 6 });
  flash(ctx, since - 2.1, 0.3, '#fff6d8', 0.8);
  vignette(ctx, drop ? 0.5 : 1);
  const end = during(since, 2.8, 3);
  flash(ctx, 1 - end, 1, '#ffffff', end);
  return { shift: shake(since - 2.1, 8, 0.5), zoom: 1 + smooth(since / 2.1) * 0.1 + easeIn(end) * 0.5, at: [240, 150], over: (screen) => { if (since > 0.9 && !drop) bigText(screen, 'Your Funeral', 240, 34, { scale: 4, zoom: slam(since - 0.9), colors: ['#ffffff', '#ffb0b8', '#e2505c'], drop: '#3a0818' }); } };
}

export function kjSanta(ctx, t, { shots: S }, line) {
  const kick = beatOf(t);
  if (t < S.chimney) return roof(ctx, t);
  if (t < S.santa) return chimney(ctx, t, S.chimney, kick);
  if (t < S.face) return arrival(ctx, t, S.santa, line, kick);
  if (t < S.gift) return believer(ctx, t, S.face, line);
  if (t < S.keyboard) return gift(ctx, t, S.gift, S);
  if (t < S.aside) return hug(ctx, t, S.keyboard, line, kick);
  if (t < S.play) return aside(ctx, t, S.aside, line);
  return recital(ctx, t, S.play, line, kick);
}
