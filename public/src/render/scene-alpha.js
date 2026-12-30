// Chud to Alpha: one push-up, and everything that follows from it.

import { arm, drawFigure } from './scene-body.js';
import { drawFace, SKIN } from './scene-face.js';
import { FAINT, TOP, backdrop, bigText, bolt, burst, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, steam, tremor, vignette } from './scene-fx.js';
import { W, blob, during, ease, easeIn, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { makeCanvas } from './pixels.js';
import { notice, receipt, squirrel } from './scene-props.js';

const GOLD = '#ffd36b';
const HOODIE = ['#20202c', '#30303f', '#4a4a60'];
const SHREDS = ['#30303f', '#4a4a60', '#20202c', '#ffb83d', '#d8432f'];

const wall = () => backdrop('alpha-wall', (ctx, r, box) => {
  r(0, 0, W, 270, '#201f2c');
  for (let y = 24, row = 0; y < 176; y += 17, row++) { r(0, y, W, 1, '#181722'); for (let x = (row % 2) * 22; x < W; x += 44) r(x, y, 1, 17, '#181722'); }
  for (let i = 0; i < 50; i++) r(0, 44 + i, W, 1, `rgba(255,30,90,${0.34 - i * 0.0068})`);
  r(0, 40, W, 4, '#ff2d62'); r(0, 41, W, 1, '#ffb0c4');
  r(0, 176, W, 94, '#2b2a36');
  for (let x = -200; x < 700; x += 80) for (let k = 0; k < 64; k++) r(x + (x - 240) * k * 0.012, 176 + k, 1, 1, '#22212c');
  box(24, 70, 72, 84, '#d5d7e2'); r(24, 70, 72, 12, '#aeb2c4'); r(30, 73, 14, 5, '#5cc8ff'); // the washing machine
  for (let i = 0; i < 24; i++) { const half = Math.round(Math.sqrt(24 * 24 - (i * 2 - 24) ** 2)); r(60 - half, 94 + i * 2, half * 2, 2, i > 11 ? '#4468ad' : '#26324a'); }
  for (const [x, y, c] of [[130, 196, '#2fd07a'], [380, 206, '#e5484d'], [420, 190, '#2fd07a'], [70, 214, '#2fd07a']]) { box(x, y, 16, 8, c); r(x, y, 4, 8, '#dfe6ee'); }
});

// His life's work, going back to zero
function streak(ctx, t, line, cues) {
  ctx.drawImage(wall(), 0, 0);
  shade(ctx, '#0a0814', 0.35);
  const [x, y] = [40, 54];
  rect(ctx, x - 6, y - 6, 188, 118, '#14101c'); rect(ctx, x, y, 176, 104, '#0f1a33'); rect(ctx, x + 70, y + 112, 36, 10, '#14101c');
  glow(ctx, x + 88, y + 52, 130, '#5c7cff', 0.6);
  const lost = during(t, 0.5, 1.7);
  drawText(ctx, 'Win streak', x + 88, y + 12, '#8fb0ff', { align: 'center', scale: 2 });
  const count = Math.round(412 * (1 - easeIn(lost)));
  bigText(ctx, String(count).padStart(3, '0'), x + 88, y + 32, { scale: 8, colors: count ? ['#ffffff', '#ffd36b'] : ['#ff8aa8', '#ff2d62'], drop: '#14101c' });
  if (lost >= 1) caption(ctx, 'Lost to: a man in a hat', x + 88, y + 86, { back: '#ff2d62' });
  const s = 1.45;
  const sob = Math.abs(Math.sin(t * 8)) * 2;
  drawFigure(ctx, 350, 118 + sob, { form: 'chud', s: 1.15, legs: false, rim: { color: '#7d9bff', width: 2, side: [-1, -0.2] }, face: { open: mouthAt(cues, line, t), mood: 'wobble', lids: 1.05, big: 1.35, look: [-0.7, -0.1], brow: { angry: -1.6, up: 3 }, crying: during(t, 0.2, 1.2), clock: t } });
  vignette(ctx);
  shade(ctx, '#000000', 1 - t / 0.35);
  return { zoom: 1 + smooth(t / 2.4) * 0.07 * s, at: [330, 120] };
}

const BILL = [['1 wall', '90'], ['Stairs', '40'], ['Smell removal', '300'], ['My feelings', '0']];
function bill(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(wall(), 460, 0);
  ctx.drawImage(wall(), -20, 0);
  shade(ctx, '#0a0814', 0.45);
  rays(ctx, 150, 30, 0.4 + since * 0.03, { color: '#8fb0ff', count: 7, alpha: 0.09 });
  const rise = ease(since / 0.4);
  drawBigKnight(ctx, 132, 112 + (1 - rise) * 60 + Math.sin(t * 2), { s: 1.3, pose: 'offer', tint: ['#0a0814', 0.12], rim: { color: '#ff5c86', width: 2, side: [-1, -0.3] }, look: [0.8, 0.4], squint: since > 1.3 && since < 1.45 ? 1 : 0.15 });
  const drop = Math.round((1 - overshoot((since - 0.35) / 0.3)) * 120);
  if (since > 0.35) receipt(ctx, 292 + drop, 44, 140, { title: "To: his mom", rows: BILL, total: '430', shown: Math.floor((since - 0.45) / 0.22) });
  vignette(ctx, 0.8);
}

const floor = () => backdrop('floor-level', (ctx, r) => {
  gradient(ctx, ['#15121f', '#1f1829', '#3a1a30'], TOP, 130);
  r(0, 150, W, 120, '#34333f'); r(0, 150, W, 2, '#4d4b5c');
  for (let i = 0; i < 26; i++) r(0, 150 + i * i * 0.16, W, 1, '#2b2a36');
  for (let x = -400; x < 900; x += 70) for (let k = 0; k < 120; k += 1) r(x + (x - 240) * k * 0.02, 150 + k, 2, 1, '#2b2a36');
  // Under the desk: what a camera should never see
  r(0, 92, 90, 10, '#3f2c22'); r(20, 102, 10, 50, '#2f2018');
  for (const [x, y, w] of [[360, 132, 80], [368, 124, 64], [374, 116, 58]]) { r(x - 1, y - 1, w + 2, 10, '#14101c'); r(x, y, w, 8, '#6b5238'); r(x, y, w, 2, '#8f6f4c'); }
});
const pushUp = (step) => keep(`push-up/${step}`, () => sculpt(420, 240, { origin: [210, 200], rim: { color: GOLD, width: 1, side: [0, -1] } }, (tools) => {
  const { part } = tools;
  const up = step * 9;
  part(blob([[-70, -34 - up], [0, -58 - up], [70, -34 - up], [84, 2 - up * 0.6], [0, 10 - up * 0.4], [-84, 2 - up * 0.6]]), HOODIE, { deep: 10, shine: 4 });
  for (const s of [-1, 1]) {
    const elbow = [s * (140 - up * 0.5), -20 - up * 0.45];
    arm(tools, s, [s * 62, -20 - up], elbow, [s * 112, 18], { ramp: HOODIE, girth: 1.15, handSize: 1.2, fist: 'spread', turn: 0 });
  }
}));

// Seen from the floor. It is a very small push-up.
function oneRep(ctx, t, from, line, cues) {
  const since = t - from;
  ctx.drawImage(floor(), 0, 0);
  const height = smooth(during(since, 0.75, 1.75));
  const strain = height > 0 && height < 1 ? tremor(t, 1.4) : [0, 0];
  const step = Math.round(height * 5);
  const y = 170 - height * 50 + strain[1];
  glow(ctx, 240, 150, 170, GOLD, during(since, 1.7, 2.4) * 0.7);
  ctx.drawImage(pushUp(step), 30 + strain[0], 8);
  drawFace(ctx, 240 + strain[0], y, {
    form: 'chud', s: 0.92, open: mouthAt(cues, line, t), mood: height === 1 ? 'smirk' : 'grit', lids: since < 0.25 ? 0.05 : height === 1 ? 1.25 : 0.6, brow: { angry: height && height < 1 ? 1.6 : -0.6, up: height === 1 ? 4 : 0 }, look: [height === 1 ? -0.8 : 0, height === 1 ? 0.6 : 0.1],
    rim: { color: GOLD, width: 1, side: [0, -1] },
  });
  for (let i = 0; i < 3; i++) { const p = (since * 1.4 + i / 3) % 1; if (height > 0.1) rect(ctx, 240 + [-34, 38, -20][i], y + 30 + p * 60, 2, 4, '#8fd8ff'); }
  if (since > 1.75) for (let i = 0; i < 4; i++) bolt(ctx, [350 + i * 4, 150], [330 + i * 26, 196 + (i % 2) * 14], t, { color: '#ffffff', halo: GOLD, jag: 7, seed: i });
  const over = (screen) => notice(screen, overshoot((since - 1.7) / 0.25), 34, { title: 'Achievement unlocked', text: 'One push-up. Rarity: everyone', icon: (c, x, iy) => { rect(c, x - 9, iy - 1, 18, 3, '#14101c'); rect(c, x - 9, iy - 6, 4, 13, '#14101c'); rect(c, x + 5, iy - 6, 4, 13, '#14101c'); } });
  vignette(ctx, 0.9);
  return { zoom: 1.04 + smooth(since / 2.5) * 0.08, at: [240, 160], shift: shake(since - 1.75, 3), over };
}

const JUNK = [['#2fd07a', 8, 14], ['#8f6f4c', 40, 7], ['#e5484d', 8, 14], ['#ffffff', 16, 10], ['#7a4b6b', 14, 10], ['#2fd07a', 8, 14], ['#8f6f4c', 34, 6], ['#22212d', 18, 12]];
// Over your shoulder: he floats, and so does the recycling
function aura(ctx, t, from) {
  const since = t - from;
  const power = during(since, 0, 1.6);
  ctx.drawImage(wall(), 470, 0);
  ctx.drawImage(wall(), -10, 0);
  shade(ctx, '#0a0612', 0.45);
  const [x, y] = [304, 96 - smooth(power) * 14 + Math.sin(t * 5) * 2];
  rays(ctx, x, 140, t * 0.6, { color: GOLD, count: 14, alpha: 0.1 + power * 0.22 });
  glow(ctx, x, 140, 150, '#ffb52e', 0.5 + power * 0.5);
  JUNK.forEach(([color, w, h], i) => {
    const a = (i / JUNK.length) * Math.PI * 2 + t * 0.9;
    const [jx, jy] = [x + Math.cos(a) * (104 + (i % 3) * 16), 160 - power * 40 + Math.sin(a) * 34 + Math.sin(t * 3 + i) * 5];
    if (Math.sin(a) > 0) return;
    rect(ctx, jx - 1, jy - 1, w + 2, h + 2, '#14101c'); rect(ctx, jx, jy, w, h, color); rect(ctx, jx, jy, w, 2, '#ffffff66');
  });
  const wobble = tremor(t, power * 1.6);
  drawFigure(ctx, x + wobble[0], y, { form: 'chud', s: 0.42, pose: { left: [[-96, 140], [-120, 190]], right: [[96, 140], [120, 190]], fist: 'spread' }, rim: { color: '#ffe9a8', width: 1, side: [-1, -1] }, tint: [GOLD, 0.16], face: { open: 1, lids: 1.3, brow: { up: 5, angry: -1 }, look: [0, 0.9] } });
  JUNK.forEach(([color, w, h], i) => {
    const a = (i / JUNK.length) * Math.PI * 2 + t * 0.9;
    if (Math.sin(a) <= 0) return;
    const [jx, jy] = [x + Math.cos(a) * (104 + (i % 3) * 16), 160 - power * 40 + Math.sin(a) * 34 + Math.sin(t * 3 + i) * 5];
    rect(ctx, jx - 1, jy - 1, w + 2, h + 2, '#14101c'); rect(ctx, jx, jy, w, h, color); rect(ctx, jx, jy, w, 2, '#ffffff66');
  });
  shockwave(ctx, x, 210, since % 0.8, { color: GOLD, speed: 260, flat: 0.25 });
  motes(ctx, t, { color: '#ffe9a8', count: 44, speed: 130, alpha: 0.8, from: 180, to: 440, sway: 2 });
  drawBigKnight(ctx, 84, 122, { s: 1.25, back: true, tint: ['#07060f', 0.45], rim: { color: GOLD, width: 2, side: [1, -0.3] } });
  if (since > 0.5) bigText(ctx, '?', 158, 40, { scale: 5, zoom: slam(since - 0.5), colors: ['#ffffff'] });
  vignette(ctx, 0.7);
  return { shift: tremor(t, power * 1.2) };
}

const growth = (step) => keep(`growing-arm/${step}`, () => sculpt(400, 250, { origin: [200, 210], scale: 1.25, rim: { color: '#ffe9a8', width: 2, side: [1, -0.6] } }, (tools) => {
  const { part, patch } = tools;
  const girth = [1, 1.35, 1.8, 2.3][step];
  const wrist = [58, -112];
  arm(tools, 1, [-88, -24 - step * 5], [62, -14], wrist, { ramp: step < 2 ? HOODIE : SKIN, girth, handSize: 1.3 + step * 0.16, fur: step < 2 });
  if (step === 1) for (const [x, y] of [[-30, -40], [4, -48], [40, -30], [58, -70]]) part(poly([[x, y], [x + 14, y + 6], [x + 6, y + 22], [x - 4, y + 10]]), SKIN, { deep: 2 });
  if (step > 1) for (const [x, y] of [[-96, -78], [-70, -84], [-104, 14], [-78, 22]]) part(poly([[x, y], [x + 26, y - 4], [x + 18, y + 22], [x + 6, y + 12], [x - 4, y + 24]]), HOODIE, { deep: 3 });
  if (step === 3) { part(oval(-10, -74, 17, 13), SKIN, { deep: 6, shine: 3, edge: SKIN[0] }); patch(oval(-15, -79, 5, 2.4), SKIN[2]); } // a biceps of its own
}));

// First the arm
function armShot(ctx, t, from) {
  const since = t - from;
  const step = since < 0.12 ? 0 : since < 0.45 ? 1 : since < 0.8 ? 2 : 3;
  const at = [0, 0.12, 0.45, 0.8][step];
  gradient(ctx, ['#2a1406', '#4a2608', '#7a430c', '#4a2608', '#2a1406'], TOP, 216);
  rays(ctx, 230, 160, t * 0.9, { count: 16, alpha: 0.2 + step * 0.08 });
  const pop = 1 + Math.max(0, 1 - (since - at) / 0.16) * 0.14;
  const w = tremor(t, 1 + step);
  stamp(ctx, growth(step), 226 + w[0], 142 + w[1], { scale: pop, scaleX: pop });
  if (step > 0) burst(ctx, 230, 150, since - at, { colors: SHREDS, seed: step * 7, count: 26, size: 9, speed: 320 });
  impact(ctx, 236, 130, t, step > 1 ? '#fff0b8' : '#8a5a1f', 165);
  if (step === 3) { caption(ctx, 'Biceps has biceps', 108, 66, { back: '#14101c', color: GOLD }); rect(ctx, 146, 66, 50, 1, GOLD); rect(ctx, 196, 66, 1, 34, GOLD); }
  flash(ctx, since - at, 0.12, '#fff0b8', FAINT);
  vignette(ctx, 0.7);
  return { shift: shake(since - at, 7, 0.3) };
}

// Then the shoulders, one at a time
function shoulderShot(ctx, t, from) {
  const since = t - from;
  const big = since > 0.4;
  gradient(ctx, ['#1c0d18', '#3a1a1c', '#6a3412', '#8a4c12'], TOP, 216);
  rays(ctx, 240, 150, -t * 0.8, { count: 18, alpha: 0.3 });
  const at = big ? 0.4 : 0;
  const w = tremor(t, 2);
  if (big) burst(ctx, 240, 130, since - 0.4, { colors: SHREDS, count: 46, size: 10, speed: 420 });
  const pop = Math.max(0, 1 - (since - at) / 0.14);
  drawFigure(ctx, 240 + w[0], 92 - pop * 8, {
    form: big ? 'swole' : 'chud', s: 1.02, legs: false, rim: { color: '#ffe9a8', width: 2, side: [1, -0.5] },
    pose: big ? { left: [[-140, 158], [-118, 226]], right: [[140, 158], [118, 226]] } : { left: [[-84, 160], [-66, 206]], right: [[84, 160], [66, 206]] },
    face: { open: 3, lids: 1.35, brow: { up: 5, angry: -0.6 }, look: [big ? 0.9 : -0.9, 0.9] },
  });
  impact(ctx, 240, 130, t, '#fff0b8', 180);
  if (big) caption(ctx, 'Size: S', 398, 186, { color: '#14101c', back: '#f4efe9' });
  flash(ctx, since - at, 0.12, '#fff0b8', FAINT);
  return { shift: shake(since - at, 8, 0.35) };
}

// Then so much jaw
function jawShot(ctx, t, from) {
  const since = t - from;
  const step = Math.min(3, Math.floor(since / 0.27));
  gradient(ctx, ['#1c0d18', '#5a2a12', '#b06a14', '#5a2a12'], TOP, 216);
  impact(ctx, 240, 130, t, GOLD, 150);
  const local = since - step * 0.27;
  const s = 1.6;
  const w = tremor(t, 2);
  drawFace(ctx, 240 + w[0], 112 + w[1], { form: step === 3 ? 'alpha' : 'chud', s, jaw: [0, 0.4, 0.75, 1][step], open: 3, lids: 1.35 - step * 0.2, brow: { angry: -1 + step, up: 4 - step }, rim: { color: '#fff0b8', width: 3, side: [1, -0.4] } });
  if (step === 3) burst(ctx, 240, 70, local, { colors: ['#23222f', '#4a4860', '#8fe08a'], count: 26, size: 9, speed: 380 }); // so long, headset
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) rect(ctx, 240 + k * (92 + step * 8 + i * 9), 150 + i * 8, k * 22, 3, '#ffffff');
  flash(ctx, local, 0.1, '#fff0b8', FAINT);
  vignette(ctx, 0.6);
  return { shift: shake(local, 6, 0.27), zoom: 1 + step * 0.05, at: [240, 150] };
}

// The shirt gives up. Everything stops, out of respect.
const farewell = () => keep('farewell', () => {
  const { canvas, ctx } = makeCanvas(W, 270);
  gradient(ctx, ['#fff6d8', '#ffe9a8', '#ffd36b', '#ffb52e'], 0, 270);
  impact(ctx, 240, 130, 1, '#ffffff', 120);
  drawFigure(ctx, 240, 86, { form: 'alpha', s: 0.95, legs: false, rim: { color: '#ffffff', width: 3, side: [-1, -0.6] }, pose: { left: [[-150, 70], [-160, -20]], right: [[150, 70], [160, -20]] }, face: { open: 3, lids: 0.1, brow: { angry: 1 } } });
  // One sleeve, the other sleeve, the hood, the pocket
  const piece = (x, y, paint) => ctx.drawImage(sculpt(150, 130, {}, paint), x - 75, y - 65);
  const torn = (x, y, d = 1) => poly([[x, y - 16], [x + 9 * d, y - 10], [x + 2 * d, y - 4], [x + 12 * d, y + 3], [x + 3 * d, y + 8], [x + 8 * d, y + 17], [x - 4 * d, y + 14]]);
  piece(70, 74, ({ part }) => { part(torn(26, 4), HOODIE, { deep: 2 }); part(tube([[-40, 18, 11], [-10, -6, 14], [24, 4, 16]]), HOODIE, { deep: 6, shine: 3 }); part(tube([[-48, 14, 9], [-44, 28, 9]]), ['#15151d', '#252532', '#3a3a4a'], { deep: 3 }); });
  piece(404, 62, ({ part }) => { part(torn(-26, 8, -1), HOODIE, { deep: 2 }); part(tube([[42, -24, 11], [12, -18, 14], [-22, 8, 16]]), HOODIE, { deep: 6, shine: 3 }); part(tube([[46, -32, 9], [52, -18, 9]]), ['#15151d', '#252532', '#3a3a4a'], { deep: 3 }); });
  piece(66, 178, ({ part, patch }) => { part(blob([[-30, 14], [-26, -22], [2, -34], [30, -18], [32, 14], [16, 22], [0, 12], [-14, 24]]), HOODIE, { deep: 8, shine: 4 }); part(blob([[-16, 8], [-12, -14], [3, -21], [18, -10], [18, 8], [2, 2]]), ['#0d0d14', '#15151d', '#20202c'], { deep: 3 }); for (const x of [-8, 12]) patch(tube([[x, 10, 1.2], [x + 6, 26, 1.2], [x + 2, 40, 1.2]]), '#e8e6f0', { clip: false }); });
  piece(424, 176, ({ part }) => { part(poly([[-34, -18], [30, -22], [38, 18], [24, 12], [14, 22], [0, 12], [-12, 24], [-24, 12], [-40, 20]]), HOODIE, { deep: 7, shine: 3 }); part(poly([[-20, -10], [18, -12], [26, 8], [-28, 10]]), ['#1a1a24', '#282835', '#3c3c4e'], { deep: 3 }); });
  ctx.drawImage(sculpt(100, 100, { scale: 1.4 }, ({ part, patch }) => { part(poly([[-22, -18], [24, -10], [-6, 28]]), ['#d98f1a', '#ffb83d', '#ffd982'], { deep: 3 }); part(tube([[-24, -19, 4], [26, -11, 4]]), ['#8a4f26', '#b5703c', '#d9965a']); for (const [x, y] of [[-10, -8], [6, -4], [-4, 8]]) patch(oval(x, y, 4, 3.4), '#d8432f', { clip: false }); }), 336, 96);
  return canvas;
});
function shirtShot(ctx, t, from) {
  const since = t - from;
  const drift = 1 + since * 0.05;
  ctx.drawImage(farewell(), 0, 0);
  const p = since - 0.16;
  if (p > 0) {
    rect(ctx, 92, 176, 296, 50, '#14101c');
    rect(ctx, 92, 176, 296, 2, '#8a5a1f'); rect(ctx, 92, 224, 296, 2, '#8a5a1f');
    drawText(ctx, 'Hoodie', 240, 183, '#ffffff', { align: 'center', scale: 3 });
    drawText(ctx, '2019 - just now. It did its best.', 240, 208, '#ffd36b', { align: 'center' });
  }
  flash(ctx, since, 0.14);
  return { zoom: drift, at: [240, 120] };
}

const gym = () => backdrop('gym-low', (ctx, r, box) => {
  gradient(ctx, ['#0c0b12', '#17151f', '#231f2a', '#332a2c'], 0, 236);
  // Rafters and lamps, leaning together overhead
  for (let i = 0; i < 9; i++) { const x = i * 60; for (let k = 0; k < 60; k++) r(x + (240 - x) * k * 0.006, k, 3, 1, '#2f2b38'); }
  for (const x of [96, 384]) { box(x - 24, 34, 48, 7, '#fff0b8', '#5a4031'); for (let i = 0; i < 150; i++) r(x - 26 - i * 0.5, 42 + i, 52 + i, 1, 'rgba(255,224,140,0.05)'); }
  // Mirrors
  for (const x of [8, 402]) { box(x, 62, 70, 110, '#3d4a5c'); for (let i = 0; i < 40; i++) r(x + 14 + i, 140 - i, 8, 1, '#5c6f88'); }
  // His own face, employee of the month every month
  box(98, 78, 52, 68, '#ffb52e'); r(103, 83, 42, 46, '#2b2418'); drawText(ctx, 'Employee', 124, 133, '#14101c', { align: 'center' }); drawText(ctx, 'of my life', 124, 140, '#14101c', { align: 'center' });
  drawFace(ctx, 124, 112, { form: 'alpha', s: 0.32, mood: 'smirk' });
  box(326, 80, 62, 42, '#ffb52e'); drawText(ctx, 'No pain', 357, 90, '#1d1c24', { align: 'center', scale: 2 }); drawText(ctx, 'No parking', 357, 107, '#1d1c24', { align: 'center' });
  // The rack
  box(0, 178, 480, 7, '#6b6f80');
  for (let i = 0; i < 13; i++) { const x = 6 + i * 38; box(x, 162, 8, 18, i % 2 ? '#d1364b' : '#3f74d1'); box(x + 18, 162, 8, 18, i % 2 ? '#d1364b' : '#3f74d1'); r(x + 9, 169, 9, 4, '#c4c9d6'); }
  r(0, 206, W, 64, '#1c1b22'); r(0, 206, W, 3, '#ffb52e');
  for (let x = -300; x < 800; x += 60) for (let k = 0; k < 60; k++) r(x + (x - 240) * k * 0.03, 209 + k, 2, 1, '#29272f');
});

const BICEPS = { left: [[-150, 96], [-126, 18]], right: [[150, 96], [126, 18]] };
const CURL = { left: [[-150, 96], [-126, 18]], right: [[128, 170], [112, 236]] };
const POINT = { left: [[-128, 168], [-96, 226]], right: [[140, 140], [84, 96]], fist: ['fist', 'fist'] };
const LIGHT = { rim: { color: GOLD, width: 1, side: [1, -0.6] } };

// The camera starts at his shoes and takes its time
function reveal(ctx, t, from, line, cues, kick) {
  const since = t - from;
  const tilt = smooth(since / 0.95);
  const down = Math.round((1 - tilt) * 150);
  ctx.drawImage(gym(), 0, 24 + down * -0.35);
  glow(ctx, 240, 120, 170, '#ffb52e', 0.6 + kick * 0.2);
  rays(ctx, 240, 80, t * 0.2, { count: 12, alpha: 0.13, from: 60 });
  // Someone else is training too
  const press = Math.abs(Math.sin(t * 4)) * 9;
  stamp(ctx, squirrel({ s: 0.5, nut: false }), 420, 186 - down * 0.35);
  rect(ctx, 394, 166 - press - down * 0.35, 42, 3, '#c4c9d6'); for (const x of [392, 432]) rect(ctx, x, 160 - press - down * 0.35, 5, 15, '#d1364b');
  const words = Math.floor((t - from - 1) / 0.8);
  const pose = since < 1.7 ? BICEPS : [CURL, BICEPS, POINT][((words % 3) + 3) % 3];
  const breathe = Math.sin(t * 6) > 0 ? 1 : 0;
  drawFigure(ctx, 240, 84 - down + breathe, { form: 'alpha', s: 0.62, low: 0.0013, pose, ...LIGHT, head: [0, breathe], face: { open: mouthAt(cues, line, t), mood: 'smirk', lids: 0.6, brow: { angry: 0.9 }, look: [0, 0.8] } });
  for (const x of [120, 360]) steam(ctx, x, 236, t, { color: '#ffe9c8', alpha: 0.1, height: 120, wide: 60, seed: x });
  twinkles(ctx, t);
  motes(ctx, t, { color: GOLD, count: 40, alpha: 0.7, speed: 24 });
  shockwave(ctx, 240, 210, since, { color: GOLD, speed: 640, flat: 0.4 });
  flash(ctx, since, 0.4, '#fff6d8');
  vignette(ctx, 0.85);
  return { shift: shake(since, 9, 0.6) };
}
const twinkles = (ctx, t) => { for (const [x, y, k] of [[142, 96, 0], [338, 92, 1.3], [270, 150, 2.1]]) { const p = Math.sin(t * 3 + k * 2); if (p > 0.6) { rect(ctx, x - 5, y, 11, 1, '#ffffff'); rect(ctx, x, y - 5, 1, 11, '#ffffff'); } } };

function unimpressed(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(gym(), -420, 10);
  ctx.drawImage(gym(), 60, 10);
  shade(ctx, '#0a0612', 0.5);
  const s = 2.1;
  drawBigKnight(ctx, 240, 126, { s, rim: { color: GOLD, width: 3, side: [-1, -0.4] }, squint: since > 0.2 && since < 0.34 ? 1 : 0.25, look: [0, since > 0.36 ? -0.5 : 0] });
  vignette(ctx);
  return { zoom: 1 + since * 0.04 };
}

function nose(ctx, t, from, line, cues, card) {
  const since = t - from;
  gradient(ctx, ['#14101c', '#2a1c10', '#4a2f0e', '#2a1c10'], TOP, 216);
  rays(ctx, 240, 120, -t * 0.3, { count: 10, alpha: 0.16, from: 100 });
  for (const x of [40, 440]) glow(ctx, x, 200, 120, '#ffb52e', 0.5);
  const open = mouthAt(cues, line, t);
  const s = 1.75;
  drawFigure(ctx, 240, 108, { form: 'alpha', s, legs: false, rim: { color: GOLD, width: 3, side: [1, -0.3] }, tint: ['#2a1408', 0.12], pose: { left: [[-150, 130], [-128, 200]], right: [[150, 130], [128, 200]] }, face: { open, mood: 'smirk', lids: 0.55, brow: { angry: 1.4, up: open > 2 ? 3 : 0 } } });
  // Glistening
  for (let i = 0; i < 3; i++) { const p = (since * 0.7 + i / 3) % 1; rect(ctx, 240 + [-46, 50, 40][i], 90 + p * 90, 3, 6, '#8fd8ff'); rect(ctx, 240 + [-46, 50, 40][i], 90 + p * 90, 1, 3, '#ffffff'); }
  steam(ctx, 90, 230, t, { color: '#ffd9a0', alpha: 0.1, height: 150 }); steam(ctx, 390, 230, t, { color: '#ffd9a0', alpha: 0.1, height: 150, seed: 5 });
  vignette(ctx, 0.8);
  const last = during(t, card - 0.35, card);
  flash(ctx, 1 - last, 1, '#ffb52e');
  return { zoom: 1 + smooth(since / 2.6) * 0.12 + easeIn(last) * 0.6, at: [240, 118] };
}

const plate = (color) => keep(`plate/${color}`, () => sculpt(150, 150, {}, ({ part, patch }) => {
  part(oval(0, 0, 70, 70), color, { deep: 14, shine: 6, line: 2 });
  part(oval(0, 0, 54, 54), [color[0], color[0], color[1]], { deep: 6, shine: 3, edge: color[0] });
  part(oval(0, 0, 18, 18), ['#7f8aa3', '#c4c9d6', '#ffffff'], { deep: 5 });
  patch(oval(0, 0, 7, 7), '#14101c');
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; patch(oval(Math.cos(a) * 38, Math.sin(a) * 38, 6, 6), color[2], { clip: false }); }
}));

// Name card: the front of a gym that charges too much
function card(ctx, t, kick) {
  gradient(ctx, ['#1a1208', '#3a270a', '#6a450c', '#3a270a', '#1a1208'], 0, 270);
  const slide = (t * 46) % 48;
  for (const y of [0, 238]) { rect(ctx, 0, y, W, 32, '#ffb52e'); for (let x = -48; x < W + 48; x += 48) for (let i = 0; i < 32; i++) rect(ctx, x + i + (y ? slide : -slide), y + i, 24, 1, '#14101c'); }
  stamp(ctx, plate(['#7d1f2e', '#d1364b', '#ff6d7f']), 62 - kick * 3, 72, { alpha: 0.8 }); stamp(ctx, plate(['#274a8a', '#3f74d1', '#79a8f5']), 214 + kick * 3, 190, { alpha: 0.8 });
  rays(ctx, 132, 120, t * 0.4, { count: 12, alpha: 0.16 + kick * 0.18 });
  shockwave(ctx, 132, 130, t, { color: '#fff0b8', speed: 700 });
  const pump = Math.floor(t / 0.8) % 2 ? CURL : BICEPS;
  drawFigure(ctx, 132, 88 + (1 - overshoot(t / 0.28)) * 160 - kick * 5, { form: 'alpha', s: 0.78, legs: false, pose: pump, rim: { color: '#fff0b8', width: 2, side: [1, -0.5] }, face: { mood: 'smirk', lids: 0.6, brow: { angry: 1.1 } } });
  for (const y of [0, 238]) if (y) { rect(ctx, 0, y, W, 32, '#ffb52e'); for (let x = -48; x < W + 48; x += 48) for (let i = 0; i < 32; i++) rect(ctx, x + i + slide, y + i, 24, 1, '#14101c'); }
  const x = 358;
  drawText(ctx, 'Stage 2', x, 58, '#ffb52e', { align: 'center', scale: 2 });
  bigText(ctx, 'The', x, 74, { scale: 5, zoom: slam(t - 0.05), colors: ['#ffffff', '#ffe9c8'], drop: '#5a3a08' });
  if (t > 0.16) bigText(ctx, 'Alpha', x, 104, { scale: 10, zoom: slam(t - 0.16) * (1 + kick * 0.05), colors: ['#fff6d8', '#ffe08a', '#ffb52e', '#c47a18'], drop: '#5a2a08' });
  [['Bench', '315, he says'], ['Up at', '3 AM'], ['Asked', 'Nobody']].forEach(([what, value], i) => {
    const p = ease((t - 0.7 - i * 0.22) / 0.2);
    if (p <= 0) return;
    const y = 176 + i * 15;
    rect(ctx, x - 104 + (1 - p) * 240, y - 3, 208, 12, i % 2 ? '#14101ccc' : '#2a1c10cc');
    drawText(ctx, what, x - 98 + (1 - p) * 240, y, '#ffb52e'); drawText(ctx, value, x + 98 + (1 - p) * 240, y, '#ffffff', { align: 'right' });
  });
  flash(ctx, t, 0.35, '#fff6d8');
  return { shift: shake(t, 10, 0.45), zoom: 1 + kick * 0.012 };
}

export function toAlpha(ctx, t, { shots: S, cues }, line) {
  const kick = kickAt('alpha', t, S.card);
  if (t < S.bill) return streak(ctx, t, line, cues);
  if (t < S.pushup) return bill(ctx, t, S.bill);
  if (t < S.glow) return oneRep(ctx, t, S.pushup, line, cues);
  if (t < S.arm) return aura(ctx, t, S.glow);
  if (t < S.shoulders) return armShot(ctx, t, S.arm);
  if (t < S.jaw) return shoulderShot(ctx, t, S.shoulders);
  if (t < S.shirt) return jawShot(ctx, t, S.jaw);
  if (t < S.reveal) return shirtShot(ctx, t, S.shirt);
  if (t < S.look) return reveal(ctx, t, S.reveal, line, cues, kick);
  if (t < S.close) return unimpressed(ctx, t, S.look);
  if (t < S.card) return nose(ctx, t, S.close, line, cues, S.card);
  return card(ctx, t - S.card, kick);
}
