// The Amazing Lark to Petty Officer Lark. It is mostly about the hair.

import { backdrop, bigText, burst, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, steam, tremor, vignette } from './scene-fx.js';
import { W, blob, chance, during, easeIn, fillShape, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { sharkArt } from './kj-shark.js';
import { tent } from './scene-juggler.js';
import { nameCard } from './scene-kj-card.js';
import { drawBigKj } from './scene-kj-body.js';
import { HAIR, talk } from './scene-kj-face.js';
import { kickAt } from './scene-lips.js';
import { squirrel } from './scene-props.js';

const GOLD = '#ffcf5a';
const DAWN = ['#241a44', '#4a2658', '#8a3a5c', '#d2605a', '#f59a5a', '#ffd08a'];

function bow(ctx, t) {
  tent(ctx, t, 0, { dark: 0.55, arms: false });
  ctx.globalAlpha = 0.17; fillShape(ctx, poly([[232, 0], [248, 0], [322, 236], [158, 236]]), '#fff6d0'); ctx.globalAlpha = 0.4; fillShape(ctx, oval(240, 232, 82, 14), '#fff0b8'); ctx.globalAlpha = 1;
  const dip = Math.sin(during(t, 0.25, 1.35) * Math.PI);
  drawBigKj(ctx, 240, 120 + dip * 16, { form: 'juggler', s: 0.48, rim: { color: '#fff6d0', width: 1, side: [0, -1] }, pose: { left: [[-90, 124], [-40, 150]], right: [[104, 110], [130, 70]], fist: ['fist', 'spread'], front: true }, head: [0, dip * 12], face: { mood: t > 1.5 ? 'sad' : 'grin', lids: dip > 0.4 ? 0.05 : 1, look: t > 1.5 ? [Math.sin(t * 7), 0] : [0, 0], brow: { up: 3, angry: t > 1.5 ? -1 : 0 } } });
  stamp(ctx, squirrel({ s: 0.5, tint: ['#1a0a24', 0.3] }), 420, 208 - Math.abs(Math.sin(t * 12)) * 3); // somebody is clapping
  if (t > 0.6) caption(ctx, '(One person claps)', 398, 160, { back: '#14101c' });
  motes(ctx, t, { color: '#fff6d0', count: 24, alpha: 0.4, speed: 8, from: 170, to: 310 });
  vignette(ctx);
  shade(ctx, '#000000', 1 - t / 0.35);
  return { zoom: 1 + t * 0.06, at: [240, 150] };
}

function enough(ctx, t, from, line) {
  const since = t - from;
  gradient(ctx, ['#0a0612', '#1c0a1e', '#3a0f26', '#1c0a1e'], 24, 216);
  glow(ctx, 240, 60, 190, '#b81f33', 0.35 + Math.sin(t * 3) * 0.06);
  const snap = since > 1.95;
  drawBigKj(ctx, 240, 140, { form: 'juggler', s: 1.7, legs: false, tint: ['#0c0414', snap ? 0.1 : 0.36], rim: { color: '#ff5a5a', width: 4, side: [1, -0.5] }, head: [0, snap ? -2 : 5], face: { mood: 'stern', open: Math.min(1, talk(line, 'kj', t)), lids: snap ? 1 : 0.42, look: [0, snap ? 0 : 0.7], brow: { angry: snap ? 2.2 : 1.3 } } });
  if (snap) impact(ctx, 240, 130, t, '#ff8a7a', 150);
  vignette(ctx);
  return { zoom: 1 + smooth(since / 2.6) * 0.16, at: [240, 140], shift: snap ? shake(since - 1.95, 5, 0.4) : [0, 0] };
}

const clippers = (s = 1) => keep(`clippers/${s}`, () => sculpt(Math.round(110 * s), Math.round(150 * s), { origin: [55 * s, 50 * s], scale: s }, ({ part, patch }) => {
  part(tube([[2, 78, 3], [8, 96, 3]]), ['#0f0e15', '#23222f', '#4a4860']);
  part(blob([[-20, -14], [20, -14], [23, 20], [18, 74], [0, 82], [-18, 74], [-23, 20]]), ['#1a1d2a', '#343a52', '#7a86aa'], { deep: 7, shine: 4 });
  part(blob([[-8, 6], [8, 6], [9, 40], [-9, 40]]), ['#7d1424', '#cf2b38', '#ff8a8a'], { deep: 3, shine: 2 });
  part(poly([[-24, -30], [24, -30], [21, -12], [-21, -12]]), ['#7f8aa3', '#c4c9d6', '#ffffff'], { deep: 4, shine: 2 });
  for (let x = -21; x <= 21; x += 6) part(poly([[x - 2, -42], [x + 2, -42], [x + 2.4, -28], [x - 2.4, -28]]), ['#7f8aa3', '#e4e8f0', '#ffffff'], { deep: 1, shine: 1 });
  patch(tube([[-11, 52, 1], [11, 52, 1]]), '#8f9ac0'); patch(tube([[-10, 58, 1], [10, 58, 1]]), '#8f9ac0');
}));
const mirrorSet = () => backdrop('seal-mirror', (ctx, r, box) => {
  gradient(ctx, ['#2a0c24', '#4a1434', '#5a1a3a', '#3a1030'], 0, 270);
  for (let x = 0; x < W; x += 22) r(x, 0, 11, 270, '#00000022');
  // Posters from a career
  for (const [x, y, c, word] of [[18, 46, '#b81f33', 'Sold out'], [404, 60, '#2444b8', '(by him)']]) { box(x, y, 60, 82, '#efe0b8', '#14101c'); r(x + 4, y + 4, 52, 54, c); fillShape(ctx, oval(x + 30, y + 30, 13, 15), '#f6cdb8'); fillShape(ctx, blob([[x + 15, y + 24], [x + 22, y + 12], [x + 40, y + 12], [x + 45, y + 26], [x + 30, y + 20]]), HAIR[1]); r(x + 23, y + 36, 14, 4, '#ffffff'); drawText(ctx, word, x + 30, y + 68, '#5a3a24', { align: 'center' }); }
  box(106, 28, 268, 190, '#a8741c'); r(108, 30, 264, 186, GOLD); r(114, 36, 252, 174, '#7a5a1c'); r(116, 38, 248, 170, '#3a4a6a');
  for (let i = 0; i < 170; i++) r(116, 38 + i, 248, 1, `rgba(150,180,230,${0.28 - i * 0.0014})`);
  for (const [x, w] of [[136, 26], [170, 8]]) for (let i = 0; i < 170; i++) r(x + (170 - i) * 0.4, 38 + i, w, 1, '#ffffff12');
});
function mirror(ctx, t, from, line) {
  const since = t - from;
  ctx.drawImage(mirrorSet(), 0, 0);
  const raise = overshoot((since - 1.2) / 0.35);
  ctx.save(); ctx.beginPath(); ctx.rect(116, 38, 248, 170); ctx.clip();
  drawBigKj(ctx, 240, 128, { form: 'juggler', s: 0.94, legs: false, rim: { color: '#ffe9a8', width: 2, side: [-1, -0.4] }, pose: since > 1.2 ? { left: [[-80, 150], [-60, 200]], right: [[104, 110], [82, 40]] } : {}, face: { mood: since > 1.2 ? 'smirk' : 'sad', open: talk(line, 'kj', t), lids: 0.95, look: [since > 1.2 ? 0.8 : 0, since < 0.8 ? -0.8 : 0], brow: { angry: since > 1.2 ? 1.6 : -1, up: 2 } } });
  if (since > 1.2) stamp(ctx, clippers(0.7), 318, 138 + (1 - raise) * 90);
  ctx.restore();
  for (let i = 0; i < 8; i++) for (const x of [111, 369]) { const y = 46 + i * 22; const on = !(i === 3 && x > 200 && Math.sin(t * 31) > 0); fillShape(ctx, oval(x, y, 6, 6), '#14101c'); fillShape(ctx, oval(x, y, 5, 5), on ? '#fff6d0' : '#7a5a3a'); if (on) glow(ctx, x, y, 26, '#ffe08a', 0.8); }
  rect(ctx, 0, 214, W, 56, '#14101c'); rect(ctx, 0, 216, W, 54, '#5a3620'); rect(ctx, 0, 216, W, 3, '#a8703f');
  for (const [x, c, h] of [[130, '#2f9f6a', 22], [148, '#5cc8ff', 16], [344, '#ff7ab8', 20], [326, '#ffd36b', 13]]) { rect(ctx, x - 1, 217 - h, 13, h + 1, '#14101c'); rect(ctx, x, 218 - h, 11, h - 1, c); rect(ctx, x, 218 - h, 3, h - 1, '#ffffff66'); rect(ctx, x + 3, 214 - h, 5, 4, '#efe0b8'); }
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 2.2) * 0.32, at: [240, 118] };
}

// A tuft: strands that leave the same root and disagree about where to go
const lock = (i) => keep(`lock/${i}`, () => {
  const a = i * 0.8;
  const turn = ([x, y, r]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), r];
  return sculpt(90, 90, { rim: { color: '#ffd8a0', width: 1, side: [0.6, -1] } }, ({ part, patch }) => {
    const strands = [-9, -3, 4, 11, 0].map((d, k) => [[-24, 6, 2.2], [-10, -5 + d * 0.3, 3], [6, -7 + d * 0.7, 2.6], [20 + (k % 3) * 4, 2 + d * 1.2, 0.7]].map(turn));
    for (const strand of strands) part(tube(strand), HAIR, { deep: 1.6, shine: 1 });
    for (const strand of strands) patch(tube(strand.map(([x, y, r]) => [x, y - 1, r * 0.3])), HAIR[2], { clip: false });
  });
});

// Bzzzz
function buzz(ctx, t, from) {
  const since = t - from;
  gradient(ctx, ['#14101c', '#2a1a34', '#4a2438', '#7a3a34'], 24, 216);
  rays(ctx, 240, 140, t * 0.4, { color: '#ffb050', count: 12, alpha: 0.13 });
  const cut = during(since, 0.35, 2.35);
  const step = Math.round(cut * 12) / 12;
  const running = cut > 0 && cut < 1;
  const w = tremor(t * 1.3, running ? 1.6 : 0);
  const s = 1.75;
  const x = 240 + (-46 + cut * 92) * s;
  const y = 116 - Math.sin(cut * Math.PI) * 26;
  drawBigKj(ctx, 240 + w[0], 172 + w[1], { form: 'juggler', s: s / 1.18, legs: false, rim: { color: '#ffb050', width: 3, side: [-1, -0.4] }, face: { shaved: step, mood: cut >= 1 ? 'smirk' : cut > 0.5 ? 'grit' : 'stern', lids: running ? 0.9 : 1.1, look: [mixNumber(-1, 1, cut), -0.9], brow: { angry: 1.5, up: running ? 3 : 0 } } });
  ctx.save(); ctx.translate(Math.round(x + w[1]), Math.round(y + w[0])); ctx.rotate(Math.round((-0.9 + cut * 1.8) * 8) / 8 + Math.PI); ctx.drawImage(clippers(1), -55, -8); ctx.restore();
  for (let i = 0; i < 16; i++) { // tufts, thrown off the comb
    const born = 0.35 + (i / 16) * 2;
    const age = since - born;
    if (age < 0 || age > 1.4) continue;
    const bx = 240 + (-46 + (i / 16) * 92) * s;
    stamp(ctx, lock((i + Math.floor(age * 9)) % 8), bx + (chance(i) - 0.5) * 420 * age, 84 - 130 * age + 330 * age * age, { scale: 0.55 + chance(i, 1) * 0.3, scaleX: 0.55 + chance(i, 1) * 0.3 });
  }
  if (running) for (let i = 0; i < 3; i++) bigText(ctx, 'bz'.repeat(1 + ((i + Math.floor(t * 6)) % 3)), [70, 410, 100][i], [70, 96, 128][i] + ((i * 7 + Math.floor(t * 12) * 3) % 14), { scale: 2, colors: ['#ffffff'], drop: '#7d1424' });
  vignette(ctx, 0.6);
  return { shift: running ? tremor(t, 1) : [0, 0], zoom: 1.04, at: [240, 140] };
}

// Slow motion, and a choir if there were one
function falling(ctx, t, from) {
  const since = t - from;
  gradient(ctx, ['#1c1230', '#3a1c40', '#7a3448', '#c8684a', '#ffb060'], 24, 216);
  rays(ctx, 330, 40, 0.3 + t * 0.05, { color: '#fff0c8', count: 12, alpha: 0.24 });
  glow(ctx, 330, 40, 190, '#ffe0a0', 0.8);
  rect(ctx, 0, 218, W, 30, '#2a1226'); rect(ctx, 0, 218, W, 2, '#ffb060');
  for (let i = 0; i < 9; i++) stamp(ctx, lock(i % 8), 60 + i * 44 + chance(i) * 20, 220 + chance(i, 1) * 6, { scale: 0.6, scaleX: 0.7 });
  for (let i = 0; i < 9; i++) {
    const near = i % 3 === 0 ? 1.7 : i % 3 === 1 ? 1 : 0.6;
    const y = -40 + chance(i) * 180 + since * 52 * near;
    if (y > 214 && near < 1.5) continue;
    const sway = Math.sin(since * 2 + i * 1.3);
    stamp(ctx, lock(Math.floor(i * 2 + sway * 1.5 + 8) % 8), 40 + chance(i, 2) * 400 + sway * 26 * near, y, { scale: near, scaleX: near, alpha: near < 0.8 ? 0.7 : 1 });
  }
  const worn = since > 0.9;
  stamp(ctx, squirrel({ s: 0.9, nut: false, rim: { color: '#ffe0a8', width: 1, side: [1, -0.6] } }), 396, 180);
  const drop = easeIn(during(since, 0.35, 0.95));
  stamp(ctx, lock(0), 383, mixNumber(20, 176, drop), { scale: 0.42, scaleX: 0.42 }); // a moustache, at last
  motes(ctx, t, { color: '#ffe0a8', count: 40, alpha: 0.7, speed: 7 });
  vignette(ctx, 0.8);
  return { zoom: 1 + since * 0.03, at: [240, 140], over: (screen) => { if (since > 0.25) { drawText(screen, 'Hair', 40, 44, '#ffffff', { scale: 3 }); drawText(screen, 'Swept to one side. Now to the other.', 40, 66, '#ffd8b0'); } if (worn) caption(screen, 'Sir', 396, 126, { back: '#14101c' }); } };
}

function paint(ctx, t, from) {
  const since = t - from;
  const second = since > 0.8;
  const local = second ? since - 0.8 : since;
  gradient(ctx, ['#0c140e', '#1a2a1c', '#2f4430', '#1a2a1c'], 24, 216);
  impact(ctx, 240, 130, t, second ? '#a8c890' : '#5f7a54', 170);
  const swipe = during(local, 0.02, 0.24);
  const on = second ? 2 + swipe * 3 : swipe * 2;
  drawBigKj(ctx, 240, 128, { form: 'seal', s: 1.5, legs: false, rim: { color: '#c8f0a8', width: 3, side: [second ? 1 : -1, -0.4] }, face: { shaved: 1, paint: on, mood: 'stern', lids: 0.75, look: [second ? 0.4 : -0.4, 0], brow: { angry: 1.8 } } });
  if (swipe < 1) for (const d of [0, 17]) { const k = second ? 1 : -1; fillShape(ctx, tube([[k * (12 + swipe * 24), 14 + d * 0.6, 5.5], [k * (40 + swipe * 24), 26 + d * 0.6, 6], [k * 90, 60 + d, 7]]), '#14101c', 240, 137, 1.7); fillShape(ctx, tube([[k * (12 + swipe * 24), 14 + d * 0.6, 4.7], [k * (40 + swipe * 24), 26 + d * 0.6, 5.2], [k * 90, 60 + d, 6]]), '#23222f', 240, 137, 1.7); }
  flash(ctx, local, 0.14, '#d8ffc0', 0.28);
  vignette(ctx, 0.8);
  return { shift: shake(local - 0.05, 5, 0.3), zoom: 1 + (second ? 0.12 : 0) + local * 0.05, at: [240, 140] };
}

const boot = () => keep('big-boot', () => sculpt(190, 240, { origin: [80, 210], rim: { color: '#ffb060', width: 2, side: [1, -0.4] } }, ({ part, patch }) => {
  part(poly([[-40, -230], [40, -230], [38, -110], [-42, -110]]), ['#36422b', '#4e5f3a', '#71854f'], { deep: 10, shine: 4 });
  part(blob([[-44, -126], [40, -126], [40, -60], [66, -40], [92, -26], [94, 0], [-48, 0], [-50, -60]]), ['#0f0e15', '#2a2836', '#5a5876'], { deep: 10, shine: 5 });
  for (let i = 0; i < 5; i++) { patch(tube([[8, -112 + i * 16, 2], [40, -104 + i * 16, 2]]), '#c8b890'); patch(tube([[8, -104 + i * 16, 2], [40, -112 + i * 16, 2]]), '#a89870'); }
  part(poly([[-52, -6], [98, -6], [96, 10], [-50, 10]]), ['#07060c', '#1b1926', '#3a3850'], { deep: 4 });
}));
function boots(ctx, t, from) {
  const since = t - from;
  const second = since > 0.6;
  const local = second ? since - 0.6 : since;
  gradient(ctx, ['#3a1c40', '#8a3a4c', '#e0704a', '#ffc070'], 24, 176);
  rect(ctx, 0, 196, W, 74, '#6a4a34'); rect(ctx, 0, 196, W, 3, '#c89058'); for (let i = 0; i < 90; i++) rect(ctx, chance(i) * W, 200 + chance(i, 1) * 40, 4, 1, i % 2 ? '#7a583e' : '#5a3c2a');
  const land = (at) => mixNumber(-250, 0, easeIn(during(since, at - 0.02, at + 0.1)));
  stamp(ctx, boot(), 180, 104 + land(0.02) + 12);
  // The other one needs something to stand on
  rect(ctx, 262, 196, 118, 34, '#14101c'); rect(ctx, 264, 198, 114, 30, '#a8703f'); for (const x of [264, 302, 340]) { rect(ctx, x, 198, 36, 30, '#b8824f'); rect(ctx, x, 198, 36, 2, '#d9a56a'); } if (second) drawText(ctx, 'This side up', 321, 211, '#5a3620', { align: 'center' });
  stamp(ctx, boot(), 330, 92 + land(0.6));
  for (let i = 0; i < 12; i++) { const p = during(local, 0.08, 0.8); if (local > 0.08) glow(ctx, (second ? 320 : 190) + (chance(i) - 0.5) * (100 + p * 260), 214 - chance(i, 1) * 24 * p, 24, '#e8c8a0', (1 - p) * 0.8); }
  burst(ctx, second ? 320 : 190, 206, local - 0.08, { colors: ['#c89058', '#6a4a34', '#ffd08a'], count: 26, speed: 200, size: 5 });
  vignette(ctx, 0.7);
  return { shift: shake(local - 0.08, 9, 0.35) };
}

const seaSet = () => backdrop('seal-sea', (ctx, r) => {
  gradient(ctx, DAWN, 0, 150, 560);
  for (let y = -40; y <= 40; y++) { const half = Math.round(Math.sqrt(1600 - y * y)); if (y < 14) r(280 - half, 134 + y, half * 2, 1, y > -8 && (y + 8) % 7 < 2 ? '#ffc070' : '#fff6d0'); }
  for (let i = 0; i < 8; i++) { const x = (i * 141) % 560; const y = 40 + (i * 17) % 70; r(x, y, 80, 3, '#ffb08a88'); r(x + 16, y - 3, 40, 3, '#ffd0a088'); }
  for (let y = 148; y < 270; y++) { const p = (y - 148) / 122; r(0, y, 560, 1, `rgb(${Math.round(150 - p * 120)},${Math.round(96 + p * 6)},${Math.round(110 + p * 20)})`); }
}, 560);
function sea(ctx, t, { x = -40, from = 152, to = 240 } = {}) {
  ctx.drawImage(seaSet(), x, 0);
  glow(ctx, 280 + x, 130, 130, '#ffe0a0', 0.7);
  for (let i = 0; i < 60; i++) { const y = from + chance(i) * (to - from); const wide = 6 + (y - from) * 0.4; const near = Math.abs(chance(i, 1) - 0.5) < 0.2; rect(ctx, 280 + x + (chance(i, 1) - 0.5) * (near ? 160 : 760) + Math.sin(t * 1.6 + i) * 6, y, wide * (0.6 + Math.sin(t * 3 + i) * 0.4), y > 200 ? 2 : 1, near ? '#ffe0a0' : i % 3 ? '#4f9aa8' : '#bfe8e8'); }
}
const bigShark = (tilt, wag, size = 330) => keep(`big-shark/${tilt}/${wag}/${size}`, () => sharkArt({ size, scale: size / 118, tilt: tilt / 10, wag, rim: { color: '#ffe0a0', width: 2, side: [1, -0.5] } }));

// He has a friend
function shark(ctx, t, from) {
  const since = t - from;
  sea(ctx, t);
  const rise = overshoot(during(since, 0.05, 0.4));
  const y = mixNumber(330, 142, rise) + Math.sin(t * 5) * 3;
  stamp(ctx, bigShark(-9, Math.round(Math.sin(t * 14))), 232, y);
  // A salute, with what he has
  const up = overshoot((since - 0.45) / 0.2);
  if (up > 0) { const fin = [[mixNumber(150, 190, up), mixNumber(210, 128, up), 13], [mixNumber(190, 224, up), mixNumber(200, 82, up), 11], [mixNumber(210, 252, up), mixNumber(210, 62, up), 5]]; fillShape(ctx, tube(fin.map(([x, fy, r]) => [x, fy, r + 2])), '#14101c'); fillShape(ctx, tube(fin), '#266c94'); fillShape(ctx, tube(fin.map(([x, fy, r]) => [x - 3, fy - 2, r * 0.4])), '#5fb0d0'); }
  for (let i = 0; i < 7; i++) fillShape(ctx, oval(i * 80 + Math.sin(t * 2 + i) * 10, 236 + Math.sin(t * 3 + i * 2) * 4, 60, 18), i % 2 ? '#2a6a86' : '#347c96');
  burst(ctx, 230, 214, since - 0.05, { colors: ['#ffffff', '#bfe8e8', '#5fb0d0', '#ffe0a0'], count: 80, speed: 420, size: 7, up: 180, gravity: 620 });
  if (since > 0.55) caption(ctx, 'KJ Shark, reporting', 392, 60, { back: '#1f5a80' });
  vignette(ctx, 0.6);
  return { shift: shake(since - 0.05, 6, 0.4), zoom: 1 + since * 0.05, at: [240, 130] };
}

// It fires jelly. He has not told anyone.
const bigBlaster = () => keep('big-blaster', () => sculpt(260, 150, { rim: { color: '#ffe0a0', width: 1, side: [1, -0.5] }, warp: ([x, y]) => [x * 0.95 + y * 0.3, y * 0.95 - x * 0.3] }, ({ part, patch }) => {
  const blue = ['#1a4f9a', '#2f86e0', '#8fd0ff'];
  const white = ['#c0c8dc', '#f4f6ff', '#ffffff'];
  part(poly([[-96, -8], [-60, -14], [-58, 16], [-92, 30]]), blue, { deep: 5, shine: 3 });
  part(blob([[-26, 12], [-4, 12], [-10, 48], [-32, 46]]), ['#1b1926', '#2b2a3c', '#5a5876'], { deep: 4 });
  part(poly([[60, -8], [104, -8], [104, 8], [60, 8]]), white, { deep: 4, shine: 2 }); part(poly([[98, -12], [116, -12], [116, 12], [98, 12]]), ['#c4501a', '#ff8a2a', '#ffc070'], { deep: 4, shine: 3 });
  part(poly([[-64, -18], [66, -16], [72, 12], [-60, 16]]), blue, { deep: 6, shine: 4 }); part(poly([[-40, -8], [40, -8], [46, 4], [-36, 5]]), white, { deep: 2, shine: 1 });
  part(blob([[-26, -50], [16, -50], [20, -20], [-30, -20]]), ['#1f8a5a', '#4fe08a', '#d8ffe4'], { deep: 6, shine: 4 }); for (const [x, y] of [[-16, -34], [-4, -42], [6, -32], [-8, -26], [10, -44]]) patch(oval(x, y, 3, 3), '#b8ffd0');
  part(poly([[-20, -58], [10, -58], [12, -48], [-22, -48]]), ['#c4501a', '#ff8a2a', '#ffc070'], { deep: 2, shine: 1 });
}));
const grip = () => keep('blaster-grip', () => sculpt(44, 40, {}, ({ part }) => { const black = ['#0f0e15', '#2a2836', '#5a5876']; part(oval(0, 0, 15, 12), black, { deep: 4, shine: 2 }); for (const x of [-9, -3, 3, 9]) part(tube([[x, -6, 3.4], [x, 6, 3.4]]), black, { deep: 1.4, shine: 1 }); }));

const beach = () => backdrop('seal-beach', (ctx, r) => {
  for (let y = 0; y < 90; y++) r(0, y, 560, 1, y < 2 ? '#fff0d0' : y < 5 ? '#8fd0d0' : y < 14 ? '#a87850' : '#c08c5c');
  for (let i = 0; i < 160; i++) r(chance(i) * 560, 16 + chance(i, 1) * 74, 3, 1, i % 2 ? '#d8a470' : '#a47448');
}, 560, 90);
const palm = (flip) => keep(`palm/${flip}`, () => sculpt(220, 260, { origin: [110, 90], tint: ['#1a0c28', 0.55], rim: { color: '#ffb060', width: 1, side: [flip ? -1 : 1, -0.4] } }, ({ part }) => {
  part(tube([[0, 0, 5], [flip ? 12 : -12, 80, 6.5], [flip ? 6 : -6, 170, 8]]), ['#4a2f20', '#7a5236', '#a8764f'], { deep: 4 });
  for (const [x, y] of [[-88, 24], [-70, -34], [-20, -62], [40, -56], [84, -14], [78, 38], [-50, 54]]) part(blob([[0, -4], [x * 0.5, y * 0.7 - 20], [x, y], [x * 0.5, y * 0.5 - 4], [0, 6]]), ['#1f4a34', '#2f6a44', '#5a9a5c'], { deep: 4, shine: 2 });
}));
// One line, from below, with the sun in the right place
function reveal(ctx, t, from, line, S) {
  const since = t - from;
  sea(ctx, t, { x: -40 - since * 3, to: 196 });
  ctx.drawImage(beach(), -20 - Math.round(since * 8), 184);
  stamp(ctx, palm(false), 40 - since * 10, 150); stamp(ctx, palm(true), 452 - since * 14, 138);
  for (let i = 0; i < 3; i++) { const gx = 60 + i * 34 + since * 16; const gy = 56 + i * 9; const f = Math.sin(t * 8 + i) > 0 ? 3 : -1; for (const k of [-1, 1]) { rect(ctx, gx + k * 3, gy - f, 4, 1, '#2a1838'); rect(ctx, gx + k * 6, gy - f - 1, 3, 1, '#2a1838'); } }
  rays(ctx, 238, 130, t * 0.1, { color: '#ffe0a0', count: 14, alpha: 0.16 });
  const up = smooth(during(since, 0, 0.7));
  const cock = since > 2.75;
  steam(ctx, 240, 240, t, { color: '#ffe0b0', alpha: 0.08, wide: 300, height: 60 });
  drawBigKj(ctx, 240, 108 + (1 - up) * 90, { form: 'seal', s: 0.9, legs: false, low: 0.001, rim: { color: '#ffe0a0', width: 2, side: [1, -0.5] }, pose: { left: [[-84, 142], [-36, 152]], right: [[86, 140], [44, 170]], front: true }, face: { shaved: 1, paint: 5, mood: cock ? 'smirk' : 'stern', open: Math.min(2, talk(line, 'kj', t)), lids: 0.68, brow: { angry: 1.7 } } });
  stamp(ctx, bigBlaster(), 246, 212 + (1 - up) * 90 - (cock ? 6 : 0));
  for (const [gx, gy] of [[208, 224], [276, 206]]) stamp(ctx, grip(), gx, gy + (1 - up) * 90 - (cock ? 6 : 0));
  motes(ctx, t, { color: '#ffe0a0', count: 40, alpha: 0.7, speed: 16 });
  vignette(ctx, 0.7);
  const last = during(t, S.card - 0.25, S.card);
  flash(ctx, 1 - last, 1, '#ffe9c0', last);
  return { zoom: 1 + smooth(since / 3) * 0.12 + easeIn(last) * 0.4, at: [240, 120], shift: shake(since - 2.75, 3, 0.2) };
}

const camo = () => backdrop('seal-camo', (ctx, r) => {
  r(0, 0, 560, 270, '#3f4d30');
  for (let i = 0; i < 46; i++) { const [x, y] = [chance(i) * 560, chance(i, 1) * 270]; const s = 22 + chance(i, 2) * 30; fillShape(ctx, blob([[x - s, y], [x - s * 0.4, y - s * 0.5], [x + s * 0.5, y - s * 0.35], [x + s, y + s * 0.1], [x + s * 0.3, y + s * 0.5], [x - s * 0.5, y + s * 0.4]]), ['#2c3823', '#566842', '#1f2919', '#6a7c50'][i % 4]); }
}, 560);
function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 3, over: 'Petty Officer', overScale: 4, name: 'Lark', scale: 12, colors: ['#f4ffe0', '#c8f0a0', '#7fc86a', '#3f8a4a'], drop: '#14240f', tint: '#a8e07a',
    rows: [['Training', 'Four videos'], ['Ammo', 'Water based'], ['Height', 'Redacted']],
    back() {
      ctx.drawImage(camo(), -Math.round((t * 10) % 80), 0);
      ctx.globalAlpha = 0.6; fillShape(ctx, poly([[232, 0], [W, 0], [W, 270], [262, 270]]), '#0c140a'); ctx.globalAlpha = 1;
      // Somebody is being tracked by satellite
      for (let r = 34; r < 130; r += 32) for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; rect(ctx, 132 + Math.cos(a) * r, 130 + Math.sin(a) * r, 1, 1, '#a8e07a'); }
      const a = t * 2.2; ctx.globalAlpha = 0.28 + kick * 0.2; fillShape(ctx, poly([[132, 130], [132 + Math.cos(a) * 150, 130 + Math.sin(a) * 150], [132 + Math.cos(a - 0.5) * 150, 130 + Math.sin(a - 0.5) * 150]]), '#a8e07a'); ctx.globalAlpha = 1;
      for (const y of [0, 246]) { rect(ctx, 0, y, W, 24, '#14101c'); rect(ctx, 0, y ? y : 22, W, 2, '#a8e07a'); drawText(ctx, 'Top secret   '.repeat(8), 8 - ((t * 20) % 52), y + 9, '#7fc86a'); }
    },
    who() {
      const p = overshoot(t / 0.28);
      const fin = overshoot((t - 0.5) / 0.4);
      stamp(ctx, bigShark(-6, Math.round(Math.sin(t * 9)), 220), 56, 236 + (1 - fin) * 160 - kick * 4);
      drawBigKj(ctx, 142, 112 + (1 - p) * 190 - kick * 5, { form: 'seal', s: 0.8, legs: false, rim: { color: '#e8ffd0', width: 2, side: [1, -0.5] }, pose: { left: [[-84, 142], [-44, 160]], right: [[96, 100], [46, 22]], fist: ['fist', 'point'], turn: [0, -0.9], front: true }, face: { shaved: 1, paint: 5, mood: 'stern', lids: 0.7, brow: { angry: 1.7 } } });
    },
  });
}

export function toSeal(ctx, t, { shots: S }, line) {
  if (t < S.enough) return bow(ctx, t);
  if (t < S.mirror) return enough(ctx, t, S.enough, line);
  if (t < S.buzz) return mirror(ctx, t, S.mirror, line);
  if (t < S.hair) return buzz(ctx, t, S.buzz);
  if (t < S.paint) return falling(ctx, t, S.hair);
  if (t < S.boots) return paint(ctx, t, S.paint);
  if (t < S.shark) return boots(ctx, t, S.boots);
  if (t < S.reveal) return shark(ctx, t, S.shark);
  if (t < S.card) return reveal(ctx, t, S.reveal, line, S);
  return card(ctx, t - S.card, kickAt('seal', t, S.card));
}
