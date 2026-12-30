// The opening: a quiet street, a loud basement, and a chair that turns round slowly.

import { CONFIG } from '../config.js';
import { drawFigure } from './scene-body.js';
import { drawFace } from './scene-face.js';
import { BOTTOM, TOP, backdrop, bigText, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, vignette, whip } from './scene-fx.js';
import { W, chance, clamp01, during, ease, easeIn, keep, mixNumber, oval, overshoot, sculpt, smooth, stamp, blob, tube } from './scene-kit.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { chair, squirrel } from './scene-props.js';

const PINK = '#ff2d62';
const CYAN = '#5cc8ff';
const night = () => backdrop('night', (ctx, r) => {
  gradient(ctx, ['#090a1d', '#0d0f28', '#121534', '#191c42', '#232653', '#33305f'], TOP, 190);
  for (let i = 0; i < 110; i++) r(Math.floor(chance(i) * W), 26 + Math.floor(chance(i, 1) * 110), 1, 1, i % 5 ? '#6f6da0' : '#ffffff');
});
const rooftops = () => backdrop('rooftops', (ctx, r) => {
  for (let i = 0; i < 9; i++) {
    const x = i * 74 - 20;
    const h = 36 + ((i * 17) % 26);
    for (let k = 0; k < 26; k++) r(x - 6 + k, 206 - h - k, 72 - k * 2, 1, '#15173a');
    r(x, 206 - h, 60, h, '#15173a');
    if (i % 3 === 1) { r(x + 12, 216 - h, 9, 8, '#4d4a6e'); r(x + 34, 216 - h, 9, 8, '#ffcf7a'); }
  }
}, 640);

const pictures = {
  home: () => backdrop('home', (ctx, r, box) => {
    for (let i = 0; i < 74; i++) { r(100 - i * 1.5, 8 + i, 104 + i * 3, 1, i % 6 ? '#2b2140' : '#3a2d52'); }
    r(-14, 82, 336, 5, '#14101c');
    r(-12, 82, 330, 3, '#4b3c66');
    box(6, 88, 290, 122, '#41395c');
    for (let y = 94; y < 210; y += 7) r(6, y, 290, 1, '#352e4d');
    r(6, 88, 290, 8, '#2c2643');
    box(120, 26, 36, 32, '#241d38'); r(136, 26, 3, 32, '#14101c'); // attic
    for (const x of [22, 226]) { box(x - 4, 110, 58, 46, '#5b507a'); box(x, 114, 50, 38, '#15132b'); r(x + 24, 114, 2, 38, '#5b507a'); r(x, 131, 50, 2, '#5b507a'); r(x + 4, 118, 10, 2, '#2f2b52'); r(x - 6, 157, 62, 4, '#6b5f8c'); }
    r(118, 104, 70, 7, '#2c2643'); r(114, 100, 78, 5, '#5b507a');
    box(130, 118, 42, 92, '#6e2f3a'); box(136, 126, 12, 26, '#8a4150', '#4d1f28'); box(154, 126, 12, 26, '#8a4150', '#4d1f28'); box(136, 162, 30, 38, '#7d3844', '#4d1f28'); r(163, 164, 4, 5, '#ffd36b');
    box(178, 128, 12, 8, '#f4eed2'); r(180, 131, 8, 1, '#8f2c3b'); // no soliciting
    r(104, 206, 96, 6, '#6b6480'); r(98, 212, 108, 6, '#565069');
  }, 330, 220),
};

function gnome(ctx, x, y) {
  for (let i = 0; i < 12; i++) rect(ctx, x - Math.floor(i / 3), y - 24 + i, 1 + Math.floor(i / 3) * 2, 1, '#c2374a');
  rect(ctx, x - 4, y - 12, 9, 5, '#f0c3a8'); rect(ctx, x - 5, y - 8, 11, 6, '#e8e6f0'); rect(ctx, x - 4, y - 4, 9, 6, '#3f74d1');
}

// 3:47 AM, and the whole house moves with the bass
function street(ctx, t, kick) {
  const push = smooth(t / 3);
  ctx.drawImage(night(), 0, 0);
  glow(ctx, 404 - push * 4, 66, 62, '#cfd6f2', 0.8);
  stamp(ctx, keep('small-moon', () => sculpt(60, 60, {}, ({ part, patch }) => { part(oval(0, 0, 22, 22), ['#cfc8a8', '#f4eed2', '#ffffff'], { deep: 7, shine: 3, edge: '#cfc8a8' }); for (const [x, y, s] of [[-7, -4, 4], [6, 7, 5], [5, -9, 2.6]]) patch(oval(x, y, s, s), '#e0d9b8'); })), 404 - push * 4, 66);
  for (let i = 0; i < 5; i++) { const x = ((i * 137 + t * (5 + i)) % 620) - 120; rect(ctx, Math.round(x), 52 + i * 13, 90 + i * 14, 3, 'rgba(60,58,104,0.6)'); rect(ctx, Math.round(x) + 16, 49 + i * 13, 50, 3, 'rgba(60,58,104,0.6)'); }
  ctx.drawImage(rooftops(), Math.round(-30 - push * 10), 0);
  // The neighbour has work tomorrow
  if (t > 1.5) { const nx = Math.round(-30 - push * 10) + 74 * 5 + 14; rect(ctx, nx + 32, 146, 14, 13, '#ffcf7a'); rect(ctx, nx + 37, 149, 5, 10, '#14101c'); rect(ctx, nx + 36 + (Math.sin(t * 22) > 0 ? 6 : -2), 147, 3, 6, '#14101c'); }
  rect(ctx, 0, 200, W, 70, '#101c22');
  for (let i = 0; i < 160; i++) rect(ctx, (i * 41) % W, 198 + ((i * 7) % 40), 1, 3, i % 3 ? '#1b2f33' : '#23403c');
  const hx = Math.round(112 - push * 40);
  const jump = kick > 0.6 ? 1 : 0;
  const hy = Math.round(4 - push * 6) - jump * 2;
  const on = Math.floor(t * 9) % 6 !== 0;
  ctx.drawImage(pictures.home(), hx, hy);
  if (jump) for (const dx of [40, 90, 210, 262]) rect(ctx, hx + dx, hy + 74, 5, 2, '#6b5f8c'); // roof tiles, briefly airborne
  // The basement window, and what it does to the lawn
  const wx = hx + 210;
  const wy = hy + 186;
  const hot = 0.55 + kick * 0.45;
  ctx.globalAlpha = 0.28 * hot;
  for (let i = 0; i < 40; i++) rect(ctx, wx - 4 - i * 2, wy + 24 + i, 84 + i * 4, 1, i % 8 < 4 && on ? PINK : '#a978ff');
  ctx.globalAlpha = 1;
  glow(ctx, wx + 36, wy + 12, 70, PINK, hot);
  rect(ctx, wx - 3, wy - 3, 82, 28, '#14101c'); rect(ctx, wx - 1, wy - 1, 78, 24, '#6b5f8c'); rect(ctx, wx, wy, 76, 22, on ? PINK : '#a978ff');
  rect(ctx, wx + 2, wy + 2, 72, 6, on ? '#ff8aa8' : '#cbb0ff'); rect(ctx, wx + 37, wy, 2, 22, '#14101c');
  stamp(ctx, keep('window-shadow', () => sculpt(40, 24, { origin: [20, 14], scale: 0.2 }, ({ part }) => { for (const s of [blob([[-40, 0], [-30, -50], [0, -64], [30, -50], [40, 0], [28, 40], [-28, 40]]), blob([[-90, 60], [-40, 40], [40, 40], [90, 60], [90, 100], [-90, 100]])]) part(s, '#3a0a1c', { edge: '#3a0a1c' }); })), wx + 56, wy + 13 - jump * 2);
  gnome(ctx, hx + 64, 214); gnome(ctx, hx + 80, 218);
  const [s, sy] = [squirrel({ s: 0.36 }), hy + 72];
  stamp(ctx, s, hx + 236, sy - 14);
  // You, passing close to the camera
  const walk = during(t, 1.3, 3.1);
  if (walk > 0) drawBigKnight(ctx, mixNumber(-150, 250, walk), 108 - Math.abs(Math.sin(t * 6)) * 5, { s: 0.95, pose: 'shoulder', tint: ['#05060f', 0.86], rim: { color: '#5a3f7c', width: 2, side: [1, -0.3] }, look: [1, 0] });
  if (t > 0.5) bigText(ctx, '3:47 AM', 24, 34, { scale: 4, align: 'left', colors: ['#ffffff', '#cfc8ff'], drop: '#ff2d62' });
  if (t > 1) drawText(ctx, 'A quiet street. One basement is not quiet.'.slice(0, Math.floor((t - 1) * 45)), 26, 64, '#b9b4d8');
  shade(ctx, '#000000', 1 - t / 0.6);
}

const stairwell = () => backdrop('stairwell', (ctx, r, box) => {
  gradient(ctx, ['#0b0912', '#120f1c', '#1a1526'], TOP, 216);
  for (let y = 30, row = 0; y < 240; y += 14, row++) for (let x = (row % 2) * 18; x < W; x += 36) { r(x, y, 34, 1, '#1f1a2e'); r(x, y, 1, 13, '#1f1a2e'); }
  for (let i = 0; i < 10; i++) {
    const w = 96 + i * i * 4.4 + i * 14;
    const y = 104 + i * i * 1.15 + i * 4;
    const h = 7 + i * 2.6;
    r(240 - w / 2, y, w, h + 8, i % 2 ? '#33263a' : '#2b2033');
    r(240 - w / 2, y, w, 2 + i / 3, '#7a6250');
    r(240 - w / 2, y + 2 + i / 3, w, 2, '#14101c');
  }
  for (const s of [-1, 1]) for (let k = 0; k < 190; k++) r(240 + s * (60 + k * 1.15) - 2, 84 + k * 0.82, 5, 5, k % 24 < 3 ? '#8a6246' : '#4a3426');
  box(60, 70, 74, 34, '#e8e0c8'); drawText(ctx, 'No moms', 97, 77, '#8f2c3b', { align: 'center', scale: 2 }); drawText(ctx, 'Knock first', 97, 92, '#8f2c3b', { align: 'center' });
  box(352, 66, 46, 58, '#251d3a'); r(356, 70, 38, 40, PINK); r(366, 76, 18, 22, '#14101c'); drawText(ctx, 'Gamer', 375, 114, '#ffffff', { align: 'center' });
});

// The door opens, light falls in, and so do you
function door(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(stairwell(), 0, 0);
  const open = overshoot((since - 0.25) / 0.3);
  const [x, y] = [240, 34];
  rect(ctx, x - 47, y - 2, 94, 74, '#14101c');
  rect(ctx, x - 44, y, 88, 70, '#3a2430');
  const gap = Math.round(clamp01(open) * 40);
  if (gap) {
    rect(ctx, x - gap, y, gap * 2, 70, '#ffe9b8');
    glow(ctx, x, 70, 120, '#ffdf9a', 0.75);
    ctx.globalAlpha = 0.17;
    for (let i = 0; i < 140; i++) rect(ctx, x - gap - i * 0.9, y + 70 + i, gap * 2 + i * 1.8, 1, '#ffdf9a');
    ctx.globalAlpha = 1;
    // Your shadow gets down the stairs first
    for (let i = 0; i < 120; i++) rect(ctx, x - 12 - i * 0.32, y + 72 + i, 24 + i * 0.64, 1, 'rgba(8,5,14,0.5)');
  }
  const step = Math.floor(during(since, 0.7, 2.7) * 4);
  const s = 0.4 + step * 0.05;
  if (gap) drawBigKnight(ctx, x, 66 + step * 9 - Math.abs(Math.sin(since * 5.2)) * 2, { s, full: true, pose: 'shoulder', tint: ['#0a0814', 0.62], rim: { color: '#ffe9b8', width: 1, side: [0, -1] }, squint: since > 1.6 && since < 2.5 ? 0.62 : 0, look: [0, 1] });
  motes(ctx, t, { color: '#ffe9b8', count: 26, from: 170, to: 310, alpha: 0.5, speed: 9 });
  // The smell has arrived
  for (let i = 0; i < 6; i++) {
    const rise = during(since, 0.9 + i * 0.13, 2.9 + i * 0.1);
    if (!rise) continue;
    const base = [40, 120, 185, 300, 372, 440][i];
    ctx.globalAlpha = 0.55 * Math.min(1, rise * 4);
    for (let k = 0; k < 40 * rise; k++) rect(ctx, Math.round(base + Math.sin(k * 0.22 + since * 4 + i) * 9), 238 - k * 3, 5 - Math.floor(k / 12), 3, k % 3 ? '#7fb24a' : '#b6e06a');
    ctx.globalAlpha = 1;
  }
  vignette(ctx);
  return { shift: shake(since - 0.3, 7) };
}

const lair = () => backdrop('lair', (ctx, r, box) => {
  r(0, 0, 640, 170, '#232232');
  for (let y = 24, row = 0; y < 160; y += 15, row++) { r(0, y, 640, 1, '#1a1926'); for (let x = (row % 2) * 20; x < 640; x += 40) r(x, y, 1, 15, '#1a1926'); }
  for (let i = 0; i < 40; i++) r(0, 60 + i, 640, 1, `rgba(255,30,90,${0.4 - i * 0.01})`);
  r(0, 56, 640, 4, PINK); r(0, 57, 640, 1, '#ffb0c4');
  r(0, 160, 640, 110, '#2b2a36');
  for (let i = 0; i < 34; i++) r(0, 160 + i, 640, 1, `rgba(255,45,98,${0.24 - i * 0.007})`);
  for (let x = -80; x < 720; x += 90) for (let k = 0; k < 80; k++) r(x + (x - 320) * k * 0.006, 160 + k, 1, 1, '#22212c');
  // A window with an audience, a flag, a poster and the shelf of unopened figures
  box(48, 66, 46, 24, '#0d1029'); r(70, 66, 2, 24, '#6b5f8c');
  box(120, 70, 54, 66, '#1d1836'); r(124, 74, 46, 44, '#5cc8ff'); r(138, 84, 18, 30, '#14101c'); r(134, 92, 26, 5, '#14101c'); drawText(ctx, 'Grind', 147, 124, '#ffffff', { align: 'center' });
  box(470, 74, 110, 5, '#5a4031'); box(470, 106, 110, 5, '#5a4031');
  for (let i = 0; i < 7; i++) { const x = 474 + i * 15; box(x, i % 2 ? 84 : 88, 9, i % 2 ? 22 : 18, ['#d1364b', '#3f74d1', '#8fe08a', '#ffd36b'][i % 4]); r(x + 2, 90, 5, 8, '#f0c3a8'); }
  for (let i = 0; i < 5; i++) { box(478 + i * 20, 60, 12, 14, '#2fd07a'); r(478 + i * 20, 60, 12, 3, '#dfe6ee'); }
  // The desk
  box(170, 146, 300, 10, '#5a4031'); r(170, 146, 300, 2, '#8a6246'); r(180, 156, 9, 40, '#3f2c22'); r(450, 156, 9, 40, '#3f2c22');
  for (const [x, y, c] of [[182, 132, '#2fd07a'], [193, 134, '#e5484d'], [448, 132, '#2fd07a'], [459, 133, '#2fd07a'], [437, 134, '#e5484d']]) { box(x, y, 8, 13, c); r(x, y, 8, 2, '#dfe6ee'); }
  // What the floor has been through
  for (const [x, y] of [[40, 196], [52, 188], [500, 202]]) { box(x, y, 64, 9, '#8f6f4c'); r(x, y, 64, 2, '#b58d60'); }
  for (const [x, y, c] of [[150, 214, '#2fd07a'], [560, 186, '#e5484d'], [470, 222, '#2fd07a'], [130, 190, '#2fd07a']]) { box(x, y, 14, 7, c); r(x, y, 3, 7, '#dfe6ee'); }
}, 640);

// Three screens, all of them losing
function screens(ctx, x, y, t) {
  const frame = (sx, w, h, color) => { rect(ctx, x + sx - 3, y - 3, w + 6, h + 6, '#14101c'); rect(ctx, x + sx, y, w, h, color); rect(ctx, x + sx + w / 2 - 6, y + h + 3, 12, 6, '#14101c'); };
  frame(0, 84, 50, '#1f2238');
  const chat = [['mom', 'It is 3 AM'], ['mom', 'Is that phonk'], ['mod', 'Banned: mom'], ['mom', 'I pay for this'], ['you', '1 viewer']];
  for (let i = 0; i < 4; i++) { const [who, text] = chat[(i + Math.floor(t * 1.6)) % chat.length]; drawText(ctx, who, x + 5, y + 5 + i * 11, who === 'mom' ? '#ff8ab0' : '#8fe08a'); drawText(ctx, text, x + 22, y + 5 + i * 11, '#dfe3ff'); }
  frame(92, 104, 56, '#0e1c33');
  for (let i = 0; i < 22; i++) { const h = 6 + Math.abs(Math.sin(t * 7 + i * 0.8)) * 22; rect(ctx, x + 96 + i * 4.4, y + 52 - h, 3, h, i % 2 ? CYAN : '#a978ff'); }
  drawText(ctx, Math.floor(t * 3) % 2 ? 'Defeat' : 'Rank: wood', x + 144, y + 8, '#ff5c8a', { align: 'center', scale: 2 });
  frame(204, 84, 50, '#33132a');
  drawText(ctx, 'To do', x + 246, y + 5, '#ffd36b', { align: 'center' });
  ['Shower', 'Laundry', 'Phonk'].forEach((text, i) => { rect(ctx, x + 212, y + 16 + i * 10, 5, 5, '#ffffff'); if (i === 2) rect(ctx, x + 213, y + 37, 3, 3, '#2fd07a'); drawText(ctx, text, x + 222, y + 16 + i * 10, '#ffffff'); });
}

// Over your shoulder
function room(ctx, t, from, kick) {
  const since = t - from;
  const pan = Math.round(mixNumber(-30, -58, smooth(since / 2.6)));
  ctx.drawImage(lair(), pan, 0);
  if (Math.sin(t * 3) > -0.8) stamp(ctx, squirrel({ s: 0.24, tint: ['#0d1029', 0.45] }), pan + 74, 80);
  screens(ctx, pan + 176, 80, t);
  glow(ctx, pan + 320, 118, 130, CYAN, 0.45 + kick * 0.3);
  const rock = Math.sin(since * 2.2) * 2;
  stamp(ctx, chair({ s: 0.52, back: true, tint: ['#07060f', 0.42], rim: { color: CYAN, width: 2, side: [0.8, -1] } }), pan + 322 + rock, 178);
  // Three pizza rolls, one at a time
  const reach = Math.max(0, Math.sin((since - 0.5) * 2.4));
  drawArm(ctx, pan + 366, 172, reach);
  motes(ctx, t, { color: '#ff8aa8', count: 24, alpha: 0.4, speed: 8 });
  const slide = ease(since / 0.7);
  drawBigKnight(ctx, mixNumber(-60, 62, slide), 116 + Math.sin(t * 2) * 1.5, { s: 1.15, back: true, tint: ['#07060f', 0.5], rim: { color: PINK, width: 2, side: [1, -0.5] } });
  vignette(ctx, 0.8);
}
function drawArm(ctx, x, y, reach) {
  const picture = keep('snack-arm', () => sculpt(90, 50, { origin: [10, 34], tint: ['#07060f', 0.3], rim: { color: CYAN, width: 1, side: [0, -1] } }, ({ part }) => {
    part(tube([[0, 0, 9], [30, 6, 8], [56, -8, 7]]), ['#20202c', '#30303f', '#4a4a60'], { deep: 4 });
    part(oval(66, -13, 8, 7), ['#c48f86', '#eac0ab', '#fbdccb'], { deep: 3 });
  }));
  stamp(ctx, picture, x + 20 + reach * 26, y - reach * 14);
}

// One click, right on the beat
function playlist(ctx, t, from, kick) {
  const since = t - from;
  rect(ctx, 0, 0, W, 270, '#12101f');
  rect(ctx, 0, TOP, 118, 216, '#0b0a15');
  drawText(ctx, 'Library', 12, 38, '#ffffff', { scale: 2 });
  ['Phonk', 'More phonk', 'Phonk (sad)', 'Boss music', 'Mom calling'].forEach((text, i) => { if (i === 3) rect(ctx, 6, 58 + i * 16, 106, 13, '#2c2847'); drawText(ctx, text, 12, 62 + i * 16, i === 3 ? '#ffffff' : '#8f8aa8'); });
  rect(ctx, 134, 40, 84, 84, PINK); rect(ctx, 138, 44, 76, 76, '#14101c');
  for (let i = 0; i < 9; i++) { const h = 8 + chance(i, Math.floor(t * 12)) * 46 * (since > 0.75 ? 1 : 0.12); rect(ctx, 144 + i * 7, 112 - h, 5, h, i % 2 ? PINK : CYAN); }
  drawText(ctx, 'Playlist', 232, 44, '#8f8aa8');
  bigText(ctx, 'Boss music', 232, 56, { scale: 4, align: 'left' });
  drawText(ctx, 'For when someone comes down the stairs', 233, 84, '#cfc8e6');
  drawText(ctx, '1 song. 10 hours.', 233, 94, '#8f8aa8');
  const pressed = since > 0.75;
  const down = pressed && since < 0.9 ? 2 : 0;
  rect(ctx, 134, 140 + down, 70, 26, pressed ? '#ffffff' : '#2fd07a');
  drawText(ctx, pressed ? 'Playing' : 'Play', 169, 148 + down, '#0b0a15', { align: 'center', scale: 2 });
  for (let i = 0; i < 80; i++) { const h = 3 + Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)) * 30; rect(ctx, 134 + i * 4, 222 - h, 3, h, pressed && i < (since - 0.75) * 60 ? PINK : '#3a3558'); }
  const go = ease(since / 0.65);
  const [cx, cy] = [mixNumber(420, 182, go), mixNumber(226, 156, go) + down];
  for (let i = 0; i < 15; i++) { rect(ctx, cx - 1, cy + i - 1, Math.max(2, 12 - Math.abs(i - 8)) + 2, 2, '#000000'); }
  for (let i = 0; i < 13; i++) rect(ctx, cx, cy + i, i < 9 ? i + 1 : 4, 1, '#ffffff');
  if (pressed) { shockwave(ctx, 169, 153, since - 0.75, { color: PINK, speed: 700 }); flash(ctx, since - 0.75, 0.2, PINK); }
  // Scan lines, because this is a close-up of a screen
  for (let y = TOP; y < BOTTOM; y += 3) rect(ctx, 0, y, W, 1, 'rgba(0,0,0,0.22)');
  vignette(ctx, 0.9);
  return { zoom: 1 + easeIn(during(since, 0.75, 1.3)) * 0.5, at: [169, 150], shift: shake(since - 0.75, 5) };
}

const blurred = () => backdrop('spin-room', (ctx, r) => {
  gradient(ctx, ['#1b1030', '#2a1138', '#3c1238', '#2a1030', '#170c22'], TOP, 216);
  for (let i = 0; i < 40; i++) { const y = 28 + i * 5.4; r((i * 97) % 420 - 60, y, 70 + ((i * 53) % 160), 4, ['#ff2d6233', '#5cc8ff22', '#a978ff26', '#0b0a1533'][i % 4]); }
});

// He turns round. He has practised this.
function throne(ctx, t, { spin, close }, line, cues, kick) {
  const since = t - spin;
  ctx.drawImage(blurred(), 0, 0);
  const beat = Math.floor((t - close) / CONFIG.music.chud.beat);
  const side = ((beat % 2) + 2) % 2;
  for (const [x, color] of [[60, PINK], [420, CYAN]]) glow(ctx, x, 120, 130, color, 0.5 + kick * 0.5);
  rays(ctx, 240, 90, t * 0.15, { color: side ? CYAN : PINK, count: 10, from: 90, alpha: 0.1 + kick * 0.12 });
  const turn = Math.PI + ease(since / 0.85) * Math.PI * 3;
  const facing = Math.cos(turn);
  const squash = Math.max(0.1, Math.abs(facing));
  const lift = Math.round(kick * 2);
  const [x, y] = [240, 98 - lift];
  const s = 1.02;
  const rim = { color: side ? CYAN : PINK, width: 2, side: [side ? 1 : -1, -0.4] };
  if (since < 0.85) {
    stamp(ctx, chair({ s, back: facing < 0 }), x, y + 80 * s, { scaleX: squash });
    if (facing > 0) stamp(ctx, seatedBlur(), x, y + 86, { scaleX: squash });
    whip(ctx, during(since, 0, 0.75) * 0.9 + 0.05, ['#ff2d6266', '#5cc8ff44', '#14101c55']);
  } else {
    stamp(ctx, chair({ s }), x, y + 80 * s);
    const open = mouthAt(cues, line, t);
    drawFigure(ctx, x, y, {
      form: 'chud', s, legs: false, rim,
      pose: { left: [[-88, 168], [-14, 150]], right: [[88, 168], [14, 150]], front: true },
      head: [0, open > 1 ? -1 : 0],
      face: { open, mood: 'smirk', lids: since < 1.1 ? 0.15 : 0.62, brow: { angry: 0.7, up: open > 2 ? 3 : 0 }, look: [0, 0.1] },
    });
  }
  motes(ctx, t, { color: side ? CYAN : PINK, count: 34, alpha: 0.6, speed: 26 });
  vignette(ctx, 0.9);
  return { shift: shake(since - 0.85, 5, 0.3), zoom: 1 + kick * 0.012 + during(since, 0.9, 4) * 0.05, at: [240, 100] };
}
const seatedBlur = () => keep('seated-blur', () => {
  const picture = document.createElement('canvas');
  Object.assign(picture, { width: 420, height: 300 });
  drawFigure(picture.getContext('2d'), 210, 64, { form: 'chud', s: 1.02, legs: false, pose: { left: [[-88, 168], [-14, 150]], right: [[88, 168], [14, 150]], front: true }, face: { lids: 0.1, mood: 'smirk' } });
  return picture;
});

function closeUp(ctx, t, from, line, cues, kick, card) {
  const since = t - from;
  rect(ctx, 0, 0, W, 270, '#160a22');
  const side = Math.floor(since / CONFIG.music.chud.beat) % 2;
  glow(ctx, side ? 440 : 40, 130, 200, side ? CYAN : PINK, 0.8);
  glow(ctx, side ? 40 : 440, 130, 160, side ? PINK : CYAN, 0.35);
  impact(ctx, 240, 130, t, side ? '#2c1b4a' : '#4a1236', 150);
  const open = mouthAt(cues, line, t);
  const s = 1.95;
  drawFace(ctx, 240, 118 - kick * 3, { form: 'chud', s, open, mood: 'smirk', lids: 0.85 + kick * 0.25, brow: { angry: 1.3, up: open }, rim: { color: side ? CYAN : PINK, width: 3, side: [side ? 1 : -1, -0.3] } });
  // Monitors in his eyes
  for (const ex of [-16, 16]) rect(ctx, Math.round(240 + ex * s - 6), Math.round(112 - kick * 3), 5, 4, CYAN);
  vignette(ctx, 0.8);
  const last = during(t, card - 0.4, card);
  if (last > 0) flash(ctx, 1 - last, 1, PINK);
  return { zoom: 1 + easeIn(last) * 0.7 + kick * 0.02, at: [240, 118], shift: shake(since, 5, 0.3) };
}

// Name card: a stream overlay having a bad day
function card(ctx, t, kick) {
  gradient(ctx, ['#12061c', '#2a0a2c', '#4a0d38', '#2a0a2c', '#12061c'], 0, 270);
  for (let i = 0; i < 16; i++) rect(ctx, 0, Math.round((i * 41 + t * 330) % 330) - 30, W, 3 + (i % 4) * 4, i % 2 ? '#ff2d6222' : '#5cc8ff18');
  rays(ctx, 130, 130, t * 0.5, { color: PINK, count: 9, alpha: 0.16 + kick * 0.14 });
  shockwave(ctx, 130, 130, t, { color: '#ffffff', speed: 700 });
  const rise = overshoot(t / 0.25);
  const shift = Math.round(2 + kick * 7);
  const pose = { left: [[-116, 90], [-104, 10]], right: [[104, 150], [70, 90]], fist: ['point', 'fist'] };
  const y = Math.round(94 + (1 - rise) * 160 - kick * 4);
  const s = 0.94;
  const ghost = (color) => keep(`chud-ghost/${color}`, () => {
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: 460, height: 360 });
    const c = canvas.getContext('2d');
    drawFigure(c, 230, 100, { form: 'chud', s, legs: false, pose });
    c.globalCompositeOperation = 'source-in';
    rect(c, 0, 0, 460, 360, color);
    return canvas;
  });
  for (const [dx, color] of [[-shift, PINK], [shift, CYAN]]) stamp(ctx, ghost(color), 130 + dx, y + 80, { alpha: 0.75 });
  drawFigure(ctx, 130, y, { form: 'chud', s, legs: false, pose, face: { mood: 'smirk', lids: 0.6, open: kick > 0.7 ? 2 : 0, brow: { angry: 1 } } });
  const x = 344;
  const glitch = chance(Math.floor(t * 16)) > 0.86 ? 6 : 0;
  rect(ctx, x - 122, 58, 40, 13, PINK); drawText(ctx, 'Live', x - 102, 62, '#ffffff', { align: 'center' });
  drawText(ctx, '1 viewer. It is his mom.', x - 76, 62, '#cfc8e6');
  bigText(ctx, 'Christian', x + 2, 82, { scale: 4, zoom: slam(t - 0.05), drop: '#5a1238' });
  if (t > 0.18) for (const [dx, colors] of [[-shift, [PINK]], [shift, [CYAN]], [glitch, ['#ffffff', '#ffd6e2', '#ff8aa8']]]) bigText(ctx, 'The Chud', x + dx, 112, { scale: 8, colors, zoom: slam(t - 0.18), drop: dx === glitch ? '#8a1238' : null, alpha: dx === glitch ? 1 : 0.8 });
  if (t > 0.18) rect(ctx, x - 124, 162, Math.round(248 * ease((t - 0.3) / 0.3)), 3, PINK);
  if (t > 0.7) drawText(ctx, 'Top Discord mod. Undefeated in his', x, 174, '#ffffff', { align: 'center' });
  if (t > 0.95) drawText(ctx, 'own basement.', x, 184, '#ffffff', { align: 'center' });
  if (t > 1.5) { caption(ctx, 'mom: Dinner at 6 tomorrow, sweetie', x, 210, { back: '#2c2847', color: '#ff8ab0' }); }
  for (let row = 0; row < 270; row += 3) rect(ctx, 0, row, W, 1, 'rgba(0,0,0,0.16)');
  flash(ctx, t, 0.3);
  return { shift: shake(t, 8, 0.4), zoom: 1 + kick * 0.015, at: [240, 135] };
}

export function chudIntro(ctx, t, { shots, cues }, line) {
  const kick = kickAt('chud', t, shots.card);
  if (t < shots.door) return street(ctx, t, kick);
  if (t < shots.room) return door(ctx, t, shots.door);
  if (t < shots.play) return room(ctx, t, shots.room, kick);
  if (t < shots.spin) return playlist(ctx, t, shots.play, kick);
  if (t < shots.close) return throne(ctx, t, shots, line, cues, kick);
  if (t < shots.card) return closeUp(ctx, t, shots.close, line, cues, kick, shots.card);
  return card(ctx, t - shots.card, kick);
}
