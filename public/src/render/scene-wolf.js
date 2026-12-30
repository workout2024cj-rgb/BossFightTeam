// Alpha to werewolf: an itch he can't reach, a moon, and a very good hole in the roof.

import { arm, drawFigure, hand } from './scene-body.js';
import { drawFace, FUR, GOLD as BAND, HAIR, SKIN } from './scene-face.js';
import { BOTTOM, FAINT, TOP, backdrop, bigText, bolt, burst, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, steam, tremor, vignette } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { squirrel, tail, tennisBall } from './scene-props.js';

const MOON = '#cfe0ff';
const BLUE = '#9db7ff';
const NIGHT = ['#0a1030', 0.28];

const bigMoon = (r) => keep(`moon/${r}`, () => sculpt(r * 2 + 8, r * 2 + 8, { scale: r / 100 }, ({ part, patch }) => {
  part(oval(0, 0, 99, 99), ['#b4c0e6', '#eef1ff', '#ffffff'], { deep: 22, shine: 8, edge: '#cfd6f2' });
  for (const [x, y, s] of [[-38, -34, 16], [30, 22, 22], [16, -54, 10], [-50, 28, 12], [-10, 60, 14], [58, -20, 9], [-8, -6, 8]]) { patch(oval(x, y, s, s * 0.92), '#c9d2f0'); patch(oval(x + s * 0.18, y + s * 0.2, s * 0.8, s * 0.72), '#dde3f8'); }
}));

const gymNight = () => backdrop('gym-night', (ctx, r, box) => {
  gradient(ctx, ['#0b0e1f', '#11152b', '#181d38', '#1c2140'], 0, 200);
  for (const x of [20, 372]) { box(x, 60, 88, 104, '#2b3856'); for (let i = 0; i < 50; i++) r(x + 14 + i, 146 - i, 10, 1, '#3f5278'); }
  box(134, 50, 212, 96, '#0d1230', '#39406a'); // the window
  for (let i = 0; i < 30; i++) r(136 + Math.floor(chance(i) * 206), 52 + Math.floor(chance(i, 1) * 84), 1, 1, '#ffffff');
  r(238, 50, 4, 96, '#39406a'); r(134, 96, 212, 3, '#39406a');
  for (let x = 134; x < 346; x += 3) { const h = 14 + ((x * 7) % 19); r(x, 146 - h, 3, h, '#080b1c'); }
  box(0, 172, 480, 6, '#3d4568');
  for (let i = 0; i < 13; i++) { const x = 6 + i * 38; box(x, 157, 8, 17, '#472a48'); box(x + 18, 157, 8, 17, '#28386a'); }
  r(0, 200, W, 70, '#11142a'); r(0, 200, W, 2, '#8a6a2a');
  for (let x = -300; x < 800; x += 60) for (let k = 0; k < 60; k++) r(x + (x - 240) * k * 0.03, 202 + k, 2, 1, '#1b1f3a');
});

function beam(ctx, x, wide, alpha) {
  ctx.globalAlpha = alpha;
  for (let y = TOP; y < BOTTOM; y += 1) rect(ctx, Math.round(x - wide / 2 - (y - TOP) * 0.22), y, Math.round(wide + (y - TOP) * 0.44), 1, MOON);
  ctx.globalAlpha = 1;
}

// A lone wolf, in his own words
function brooding(ctx, t, line, cues) {
  ctx.drawImage(gymNight(), 0, 0);
  const x = Math.round(mixNumber(222, 238, t / 2.6));
  stamp(ctx, bigMoon(24), 298, 78);
  beam(ctx, 330, 60, 0.12);
  const s = 1.3;
  const open = mouthAt(cues, line, t);
  drawFigure(ctx, x, 116, {
    form: 'alpha', s, legs: false, tint: NIGHT, rim: { color: MOON, width: 2, side: [1, -0.5] },
    pose: { left: [[-140, 158], [-118, 226]], right: [[140, 158], [118, 226]] },
    face: { open, mood: 'pout', lids: 0.5, look: [0.9, -0.5], brow: { angry: 0.5, up: 1 } },
  });
  // A single manly tear, or sweat
  if (t > 1.2) rect(ctx, x + 27, 128 + Math.min(1, (t - 1.2) * 0.8) * 34, 3, 6, '#8fd8ff');
  motes(ctx, t, { color: MOON, count: 30, alpha: 0.5, speed: 8 });
  vignette(ctx);
  shade(ctx, '#000000', 1 - t / 0.4);
  return { zoom: 1 + smooth(t / 2.6) * 0.1, at: [240, 110] };
}

// His back, as wide as a door. Three tries at reaching the middle of it.
const REACH = [[[[-150, 90], [-118, 160]], [[150, 90], [118, 160]]], [[[-150, 60], [-92, 18]], [[142, 170], [96, 208]]], [[[-140, 176], [-98, 214]], [[150, 60], [92, 22]]], [[[-146, 52], [-84, 34]], [[146, 52], [84, 34]]]];
const backView = (pose, fur) => keep(`alpha-back/${pose}/${fur}`, () => sculpt(420, 290, { origin: [210, 60], scale: 0.98, tint: NIGHT, rim: { color: MOON, width: 2, side: [1, -0.4] } }, (tools) => {
  const { part, patch } = tools;
  part(blob([[-26, 58], [-52, 72], [-84, 82], [-100, 108], [-94, 146], [-74, 190], [-58, 250], [58, 250], [74, 190], [94, 146], [100, 108], [84, 82], [52, 72], [26, 58]]), SKIN, { deep: 12, shine: 4 });
  for (const s of [-1, 1]) { patch(blob([[s * 12, 92], [s * 46, 96], [s * 70, 130], [s * 40, 150], [s * 16, 138]]), SKIN[2]); patch(blob([[s * 16, 96], [s * 44, 101], [s * 63, 130], [s * 38, 145], [s * 19, 134]]), SKIN[1]); patch(tube([[s * 20, 160, 1.4], [s * 46, 172, 2], [s * 74, 156, 1.4]]), SKIN[0]); }
  part(blob([[-40, 68], [-30, 72], [-20, 128], [0, 150], [20, 128], [30, 72], [40, 68], [36, 130], [50, 190], [54, 256], [-54, 256], [-50, 190], [-36, 130]]), ['#12173a', '#1c2350', '#2f3a78'], { deep: 8, shine: 2 });
  patch(tube([[0, 84, 1.4], [0, 146, 1.4]]), SKIN[0], { clip: false });
  if (fur) {
    // The itch, spreading
    const spikes = Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * Math.PI * 2; const d = (8 + fur * 9) * (i % 2 ? 1.25 + chance(i) * 0.4 : 0.85); return [Math.cos(a) * d * 1.15, 122 + Math.sin(a) * d + (i % 2 ? 4 : 0)]; });
    part(poly(spikes), FUR, { deep: 5, shine: 3 });
    for (let i = 0; i < fur * 7; i++) { const a = chance(i) * 6.3; const d = chance(i, 1) * (5 + fur * 6); const [x, y] = [Math.cos(a) * d, 120 + Math.sin(a) * d]; patch(poly([[x - 3, y], [x + 3, y], [x + 1, y + 9]]), i % 2 ? FUR[2] : FUR[0]); }
  }
  // The back of his head
  part(blob([[-27, 28], [27, 28], [35, 70], [0, 84], [-35, 70]]), [SKIN[0], SKIN[0], SKIN[1]], { deep: 5 });
  part(blob([[-34, -20], [0, -44], [34, -20], [34, 26], [20, 44], [-20, 44], [-34, 26]]), HAIR, { deep: 5 });
  const mop = [[-36, 0, 10], [36, 0, 10], [-38, -16, 11], [38, -16, 11], [-32, -34, 12], [32, -34, 12], [-16, -46, 13], [17, -46, 13], [0, -30, 13], [-20, -14, 12], [20, -14, 12], [0, -4, 12], [-26, 14, 11], [26, 14, 11], [-8, 20, 11], [12, 21, 11], [-18, 34, 8], [2, 36, 8], [20, 34, 8]];
  for (const [x, y, r] of mop) { part(oval(x, y, r, r), HAIR, { deep: r * 0.5, shine: 1.6, edge: HAIR[0] }); patch(tube([[x - r * 0.5, y, 1], [x, y - r * 0.5, 1], [x + r * 0.4, y - 1, 1], [x, y + r * 0.3, 1]]), HAIR[2]); }
  part(tube([[-38, -13, 5], [0, -8, 5.6], [38, -13, 5]]), BAND, { deep: 2, shine: 2 });
  part(blob([[-4, -8], [-14, 14], [-6, 26], [0, 4]]), BAND, { deep: 2 }); part(blob([[2, -8], [14, 10], [8, 24], [0, 4]]), BAND, { deep: 2 });
  REACH[pose].forEach((joints, i) => arm(tools, i ? 1 : -1, [i ? 84 : -84, 100], ...joints, { ramp: SKIN, girth: 1.7, handSize: 1.25, fist: pose ? 'point' : 'fist', turn: pose ? (i ? -1.9 : 1.9) : 0 }));
}));
function itch(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(gymNight(), 0, 0);
  stamp(ctx, bigMoon(24), 298, 78);
  // The one who knows
  stamp(ctx, squirrel({ s: 0.55, nut: since < 2, tint: NIGHT, rim: { color: MOON, width: 1, side: [1, -1] } }), 420, 150);
  const tries = since < 0.7 ? 0 : 1 + (Math.floor((since - 0.7) / 0.34) % 3);
  const fur = since < 1.4 ? 0 : since < 1.9 ? 1 : since < 2.4 ? 2 : 3;
  const wiggle = tries ? Math.round(Math.sin(t * 42) * 2) : 0;
  const y = 104 - ((since > 0.7 && (since - 0.7) % 0.34 < 0.06) ? 3 : 0);
  stamp(ctx, backView(tries, fur), 232 + wiggle, y + 50);
  if (tries) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) rect(ctx, 232 + s * (52 + i * 8), 108 + i * 6 + wiggle, 7, 2, '#ffffff');
  if (since > 1.4) burst(ctx, 232, 150, since - 1.4, { colors: ['#6e5240', '#94725a'], count: 12, size: 4, speed: 90, seed: 4 });
  const over = (screen) => { if (since > 0.9) caption(screen, 'Too buff to scratch', 74, 40, { color: '#14101c', back: MOON }); };
  vignette(ctx, 0.85);
  return { zoom: 1 + smooth(since / 3) * 0.1, at: [232, 150], over };
}

// The clouds part, and something in his eye does too
function moonrise(ctx, t, from) {
  const since = t - from;
  gradient(ctx, ['#050716', '#090d22', '#101636', '#18204a'], TOP, 216);
  for (let i = 0; i < 90; i++) if (Math.sin(t * 3 + i) > -0.5) rect(ctx, Math.floor(chance(i) * W), 26 + Math.floor(chance(i, 1) * 200), 1, 1, '#aab6e6');
  glow(ctx, 240, 130, 200, BLUE, 0.6);
  stamp(ctx, bigMoon(86), 240, 132);
  const part = ease(since / 0.7) * 260;
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = 34 + i * 24; const x = 240 + s * (part + 60 + ((i * 53) % 90)); for (const [dy, w] of [[0, 260], [-8, 180], [8, 200], [-14, 90]]) rect(ctx, Math.round(x - w / 2), y + dy, w, 10, i % 2 ? '#141a38' : '#1c2448'); }
  // Broken skylight round the edge
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28 + 0.2; const at = (k, d) => [240 + Math.cos(k) * d * 1.35, 132 + Math.sin(k) * d]; fillShape(ctx, poly([at(a - 0.2, 260), at(a, 128 + (i % 3) * 16), at(a + 0.2, 260)]), '#04050d'); }
  bigText(ctx, 'Oh no', 240, 40, { scale: 3, alpha: during(since, 0.5, 0.6), colors: ['#ffffff'] });
}
function eyeShot(ctx, t, from, line, cues) {
  const since = t - from;
  const turned = since > 0.35;
  const open = mouthAt(cues, line, t);
  rect(ctx, 0, 0, W, 270, '#0a0d22');
  const w = tremor(t, turned ? 2 : 0.5);
  drawFace(ctx, 240 + w[0], 132 + w[1], { form: 'alpha', s: 3.1, open, mood: turned ? 'grit' : 'pout', lids: turned ? 1.2 : 0.7, iris: turned ? '#ffd84a' : '#7d9db4', brow: { angry: turned ? 1.8 : 0 }, tint: ['#0a1030', 0.3], rim: { color: MOON, width: 3, side: [1, -0.4] } });
  if (turned) for (const s of [-1, 1]) { fillShape(ctx, oval(0, 0, 1.4, 4.4), '#14101c', 240 + s * 16 * 3.1 + w[0], 132 + w[1], 3.1); glow(ctx, 240 + s * 50, 132, 60, '#ffd84a', 0.4); }
  flash(ctx, since - 0.35, 0.2, '#ffd84a', 0.5);
  vignette(ctx);
  return { zoom: 1 + easeIn(since / 1.1) * 0.35, at: [240, 132], shift: shake(since - 0.35, 5) };
}

const paw = (step) => keep(`paw/${step}`, () => sculpt(360, 260, { origin: [180, 170], scale: 2.6, tint: ['#0a1030', 0.12], rim: { color: MOON, width: 2, side: [1, -0.5] } }, (tools) => {
  tools.part(tube([[-16, 60, 15], [-4, 14, 12]]), step ? FUR : SKIN, { deep: 5, shine: 2 });
  if (step) for (const [x, y] of [[-24, 40], [-20, 26], [2, 36], [0, 24]]) tools.part(poly([[x - 4, y - 5], [x + 5, y - 2], [x + (x < 0 ? -9 : 9), y + 9]]), FUR, { deep: 2 });
  hand(tools, [0, 0], { kind: 'spread', size: 1 + step * 0.14, skin: step ? FUR : SKIN, claws: step > 1 });
}));

// Hand, ears, teeth, tail: one for each beat
function pieces(ctx, t, S) {
  const cuts = [S.hand, S.ears, S.tail];
  const which = t < S.ears ? 0 : t < S.tail ? 1 : 2;
  const since = t - cuts[which];
  gradient(ctx, ['#060817', '#0f1638', '#24326e', '#0f1638', '#060817'], TOP, 216);
  rays(ctx, 240, 140, t * 0.8, { color: BLUE, count: 14, alpha: 0.22 });
  const w = tremor(t, 2);
  let hit = since;
  if (which === 0) {
    const step = since < 0.15 ? 0 : since < 0.5 ? 1 : 2;
    hit = since - [0, 0.15, 0.5][step];
    impact(ctx, 240, 130, t, '#2d3d80', 140);
    const pop = 1 + Math.max(0, 1 - hit / 0.12) * 0.12;
    stamp(ctx, paw(step), 240 + w[0], 124 + w[1], { scale: pop, scaleX: pop });
    if (step) burst(ctx, 240, 150, hit, { colors: ['#6e5240', '#94725a', '#4b3529'], count: 26, size: 5, speed: 260, seed: step });
  } else if (which === 1) {
    const popped = since > 0.3;
    hit = popped ? since - 0.3 : 9;
    impact(ctx, 240, 130, t, '#2d3d80', 150);
    // His ears come up through the curls. Boing.
    const spring = popped ? 1 + Math.sin(hit * 34) * 0.3 * Math.max(0, 1 - hit / 0.5) : 0;
    if (popped) for (const s of [-1, 1]) for (const [k, tone] of [[1.12, '#14101c'], [1, FUR[1]], [0.55, '#b98078']]) fillShape(ctx, blob([[s * 12, -34], [s * (28 * k + 2), -40 - 50 * spring * k], [s * (38 * k), -40 - 50 * spring * k], [s * (26 + 18 * k), -30]]), tone, 240 + w[0], 168 + w[1], 1.7);
    drawFace(ctx, 240 + w[0], 168 + w[1], { form: 'alpha', s: 1.7, open: popped ? 3 : 1, lids: 1.35, iris: '#ffd84a', look: [0, -1], brow: { up: 5, angry: -0.8 }, tint: ['#0a1030', 0.12], rim: { color: MOON, width: 2, side: [1, -0.4] } });
    if (popped) bigText(ctx, 'Boing', 398, 60, { scale: 4, zoom: slam(hit), colors: ['#ffffff', MOON], drop: '#24326e' });
  } else {
    const out = since > 0.25;
    hit = out ? since - 0.25 : 9;
    stamp(ctx, squirrel({ s: 0.9, nut: !out, tint: ['#0a1030', 0.15] }), 398, 176 - (out ? Math.abs(Math.sin(hit * 9)) * 30 * Math.max(0, 1 - hit) : 0));
    if (out) { const n = hit; rect(ctx, 384 - n * 60, 180 + n * n * 160 - n * 60, 10, 11, '#a8703f'); }
    // Shorts. They never agreed to this.
    const seat = keep('seat-of-his-shorts', () => sculpt(260, 220, { origin: [130, 40], scale: 1.25, tint: ['#0a1030', 0.12], rim: { color: MOON, width: 2, side: [1, -0.4] } }, ({ part, patch }) => { for (const s of [-1, 1]) part(blob([[0, -10], [s * 60, -14], [s * 70, 60], [s * 62, 130], [s * 8, 130], [0, 70]]), ['#15151d', '#22222c', '#3a3a4a'], { deep: 9, shine: 4 }); part(poly([[-62, -22], [62, -22], [64, -4], [-64, -4]]), BAND, { deep: 3 }); patch(tube([[0, -2, 1.4], [0, 74, 1.4]]), '#0c0c12', { clip: false }); }));
    stamp(ctx, seat, 210 + w[0], 200 + w[1]);
    if (out) {
      const wag = Math.sin(t * 24) * 22;
      tail(ctx, [[212, 176, 9], [234, 156, 12], [262 + wag * 0.3, 122, 21], [264 + wag * 0.8, 82, 21], [240 + wag * 1.3, 52, 13], [226 + wag * 1.6, 38, 3]]);
      burst(ctx, 212, 160, hit, { colors: ['#22222c', '#3a3a4a', '#ffb52e'], count: 24, size: 7, speed: 280 });
      bigText(ctx, 'Rip', 84, 60, { scale: 5, zoom: slam(hit), colors: ['#ffffff', '#ffb52e'], drop: '#24326e' });
    }
  }
  flash(ctx, hit, 0.12, MOON, FAINT);
  vignette(ctx, 0.8);
  return { shift: shake(hit, 7, 0.3) };
}

// Everything stops: his shadow has already finished
function shadowShot(ctx, t, from) {
  const since = t - from;
  gradient(ctx, ['#dfe8ff', '#b9c9f6', '#8ea5e6'], 0, 270);
  rays(ctx, 240, 220, 0.3, { color: '#ffffff', count: 11, alpha: 0.4 });
  const shape = keep('wolf-shadow', () => { const c = document.createElement('canvas'); Object.assign(c, { width: 480, height: 270 }); drawFigure(c.getContext('2d'), 262, 104, { form: 'wolf', s: 0.9, legs: false, tint: ['#070a1e', 1], pose: { left: [[-140, 60], [-150, -34]], right: [[140, 60], [150, -34]] }, face: { open: 3, mood: 'grit', brow: { angry: 2 } } }); return c; });
  ctx.drawImage(shape, 0, 0);
  for (const s of [-1, 1]) fillShape(ctx, poly([[s * 8, 2], [s * 26, -8], [s * 24, 4]]), '#ffd84a', 262, 106, 1);
  drawFigure(ctx, 84, 176, { form: 'alpha', s: 0.5, legs: false, tint: ['#070a1e', 0.45], face: { open: 0, mood: 'wobble', lids: 1.35, look: [1, -0.6], brow: { up: 4, angry: -1.2 } } });
  if (since > 0.12) caption(ctx, 'He has noticed', 84, 214, { back: '#14101c' });
  flash(ctx, since, 0.14);
  return { zoom: 1 + since * 0.05 };
}

// From the side, against the moon: the picture on every wolf shirt ever sold
const howler = () => keep('howler', () => sculpt(220, 230, { origin: [104, 204], scale: 0.78, rim: { color: '#ffffff', width: 1, side: [1, -0.5] } }, ({ part }) => {
  const dark = ['#04050d', '#0a0d20', '#182046'];
  const add = (shape, deep = 5) => part(shape, dark, { deep, shine: 2, edge: '#04050d' });
  const claws = (x, y, side) => { for (const [dx, dy] of [[-5, 11], [0, 14], [6, 12]]) add(poly([[x + dx - 3, y], [x + dx + 3, y], [x + dx + side * 3, y + dy]]), 1); };
  add(tube([[-14, -66, 7], [-44, -58, 10], [-64, -78, 11], [-66, -102, 2]]));
  add(poly([[4, -72], [30, -70], [34, -44], [20, -26], [30, -4], [42, 0], [14, 0], [6, -26], [12, -46]])); add(poly([[-26, -72], [4, -72], [0, -46], [-16, -28], [-8, -4], [2, 0], [-26, 0], [-30, -30], [-32, -52]]));
  add(poly([[-30, -84], [28, -84], [34, -50], [24, -56], [16, -46], [4, -56], [-6, -46], [-16, -56], [-24, -46], [-34, -54]]));
  add(tube([[-22, -122, 13], [-54, -108, 11], [-68, -82, 8]])); add(oval(-69, -78, 8, 8)); claws(-69, -74, -1);
  add(blob([[-26, -80], [-36, -112], [-24, -134], [4, -140], [28, -126], [32, -100], [24, -78]]), 9);
  add(tube([[22, -122, 13], [54, -112, 11], [70, -88, 8]])); add(oval(71, -84, 8, 8)); claws(71, -80, 1);
  add(tube([[-2, -132, 17], [8, -150, 14]]));
  for (const [x, y, w, d] of [[-14, -138, -14, 8], [-12, -148, -14, 6], [20, -138, 12, 8]]) add(poly([[x, y - 5], [x + w, y + d], [x + 2, y + 7]]), 1);
  add(poly([[2, -166], [-24, -186], [-12, -156]]), 3);
  add(tube([[20, -154, 7], [36, -164, 4.6], [48, -170, 2.6]]), 2); // the lower jaw
  add(oval(10, -162, 16, 14));
  add(tube([[14, -168, 10], [26, -186, 7], [36, -202, 5]]), 3); add(oval(37, -205, 4.4, 4), 1);
  for (const [x, y] of [[30, -178], [36, -188]]) part(poly([[x, y], [x + 7, y + 3], [x + 2, y + 6]]), '#ffffff', { edge: '#04050d' });
  for (const [x, y, r] of [[-8, -158, 9], [-10, -146, 9], [0, -172, 9], [-2, -152, 8], [12, -178, 6]]) add(oval(x, y, r, r), 3);
}));

// The roof, the moon, the noise
function howl(ctx, t, from, line, cues) {
  const since = t - from;
  gradient(ctx, ['#070a20', '#0c1130', '#141b47', '#212c68', '#34438c'], TOP, 190);
  for (let i = 0; i < 120; i++) if (Math.sin(t * 2 + i * 1.7) > -0.5) rect(ctx, Math.floor(chance(i) * W), 26 + Math.floor(chance(i, 1) * 170), 1, 1, i % 4 ? '#8f9cd8' : '#ffffff');
  const loud = mouthAt(cues, line, t);
  glow(ctx, 240, 126, 220, BLUE, 0.7 + loud * 0.1);
  stamp(ctx, bigMoon(104), 240, 126);
  for (let i = 0; i < 6; i++) { const x = ((i * 137 + t * (12 + i * 4)) % 700) - 160; for (const [dy, w] of [[0, 150], [-5, 90], [5, 110]]) rect(ctx, Math.round(x + (150 - w) / 2), 60 + i * 24 + dy, w, 5, i % 2 ? '#1a225299' : '#26306a99'); }
  // City and pines, in layers
  for (let x = 0; x < W; x += 16) { const h = 24 + ((x * 13) % 41); rect(ctx, x, 214 - h, 16, h, '#111740'); if ((x * 7) % 5 < 2) rect(ctx, x + 5, 220 - h, 3, 3, '#ffcf7a'); }
  rect(ctx, 0, 206, W, 64, '#05060f');
  for (let i = 0; i < 9; i++) { const y = 206 + (i % 2); rect(ctx, i * 60, y - 3, 30, 4, '#05060f'); }
  // Roof furniture and the hole he came through
  for (const x of [30, 392]) { rect(ctx, x, 186, 40, 22, '#05060f'); rect(ctx, x + 5, 180, 30, 8, '#05060f'); }
  rect(ctx, 168, 204, 144, 5, '#ffdf9a'); for (let i = 0; i < 12; i++) fillShape(ctx, poly([[164 + i * 13, 210], [170 + i * 13, 196 - (i % 3) * 5], [178 + i * 13, 210]]), '#05060f');
  const rise = Math.round((1 - overshoot(since / 0.35)) * 140);
  const arch = Math.round(-loud * 2);
  for (let i = 0; i < 3; i++) { const p = since - 0.4 - i * 0.28; if (loud || p < 0.8) shockwave(ctx, 268, 64, p, { color: '#ffffff', speed: 330, length: 0.9 }); }
  stamp(ctx, howler(), 236, 120 + rise + arch);
  for (let i = 0; i < 14; i++) { const p = during(since, 0.35, 2); if (!p) break; const x = 60 + i * 28 + (i % 2 ? 1 : -1) * p * 200; const y = 196 - p * (60 + (i % 5) * 26); const f = Math.sin(t * 26 + i) > 0 ? 2 : -1; for (const s of [-1, 1]) { rect(ctx, x + s * 3, y - f, 3, 1, '#05060f'); rect(ctx, x, y, 2, 2, '#05060f'); } } // birds with somewhere to be
  if (since < 0.5 || (since > 1.1 && since < 1.35)) for (const x of [70, 410]) bolt(ctx, [x + 20, TOP], [x, 200], t, { halo: BLUE, jag: 26, seed: x });
  burst(ctx, 240, 200, since, { colors: ['#3d4568', '#1b1f3a', '#ffdf9a'], count: 44, size: 8, speed: 300 });
  flash(ctx, since, 0.4, '#eef3ff');
  vignette(ctx, 0.5);
  return { shift: loud > 1 ? tremor(t, 1.4) : shake(since, 9, 0.5), zoom: 1.12 - ease(since / 1.8) * 0.12, at: [240, 90] };
}

const clearing = () => backdrop('clearing', (ctx, r) => {
  gradient(ctx, ['#080b1e', '#0e1433', '#18204c', '#26316a'], TOP, 150);
  for (let i = 0; i < 70; i++) r(Math.floor(chance(i) * W), 26 + Math.floor(chance(i, 1) * 80), 1, 1, '#aab6e6');
  const pine = (x, base, h, color) => { for (let i = 0; i < h; i++) { const w = Math.round((i % 14) * 0.7 + i * 0.27) + 1; r(x - w, base - h + i, w * 2 + 1, 1, color); } };
  for (let i = 0; i < 17; i++) pine(i * 30, 176, 84 + ((i * 29) % 40), '#141c44');
  for (let i = 0; i < 11; i++) pine(14 + i * 48, 190, 110 + ((i * 37) % 50), '#0d1330');
  r(0, 180, W, 90, '#16283a');
  for (let i = 0; i < 260; i++) r((i * 71) % W, 182 + ((i * 29) % 80), 1, 3, i % 3 ? '#1f3a48' : '#2c5058');
});

// You, him, and a tennis ball
function dogShot(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(clearing(), 0, 0);
  stamp(ctx, bigMoon(30), 404, 64);
  const shown = overshoot((since - 0.85) / 0.25);
  const hand = shown > 0;
  const breath = Math.round(Math.sin(t * 5) * 2);
  drawFigure(ctx, 330, 102 + breath, { form: 'wolf', s: 0.85, legs: false, rim: { color: MOON, width: 2, side: [1, -0.5] }, tint: ['#0a1030', 0.16], pose: hand ? {} : { left: [[-138, 90], [-146, 14]], right: [[138, 90], [146, 14]] }, face: hand ? { open: 0, mood: 'smile', lids: 1.3, big: 1.7, look: [-0.9, 0.5], brow: { up: 4, angry: -1 } } : { open: 2, mood: 'grit', lids: 0.8, brow: { angry: 2 } } });
  if (!hand) for (const x of [262, 400]) steam(ctx, x, 150, t, { color: '#dfe8ff', alpha: 0.1, height: 60, wide: 30, seed: x });
  drawBigKnight(ctx, 100, 122, { s: 1.35, pose: hand ? 'offer' : 'stand', tint: ['#0a1030', 0.14], rim: { color: MOON, width: 2, side: [1, -0.4] }, squint: since > 0.5 && since < 0.62 ? 1 : 0.3, look: [0.9, 0] });
  if (hand) { stamp(ctx, tennisBall(1.1), 226, 192 - shown * 22 - Math.abs(Math.sin(t * 6)) * 3); }
  vignette(ctx, 0.8);
  return { zoom: 1 + since * 0.02 };
}

// For a second he forgot he was angry
function lunge(ctx, t, from, line, cues, card) {
  const since = t - from;
  const near = easeIn(since / (card - from));
  gradient(ctx, ['#1a0610', '#3a0a18', '#6a1420', '#3a0a18'], TOP, 216);
  impact(ctx, 240, 130, t, '#ff8a7a', 150 - near * 40);
  const open = mouthAt(cues, line, t);
  const s = [1.5, 1.75, 2.1, 2.6][Math.min(3, Math.floor(near * 4))];
  const w = tremor(t, 2 + near * 3);
  drawFigure(ctx, 240 + w[0], 112 + w[1] + near * 14, { form: 'wolf', s, legs: false, rim: { color: '#ff8a7a', width: 3, side: [-1, -0.4] }, pose: { left: [[-116, 90], [-104, 10]], right: [[116, 90], [104, 10]] }, face: { open: Math.max(open, 1), mood: 'grit', lids: 0.8, iris: '#ff5a4a', brow: { angry: 2.4 } } });
  // Four claws straight through the picture
  const cut = during(t, card - 0.3, card - 0.08);
  if (cut > 0) for (let i = 0; i < 4; i++) {
    const x = 90 + i * 84;
    const end = mixNumber(-20, 290, cut);
    fillShape(ctx, poly([[x + 90, -20], [x + 104, -20], [x + 104 - (end + 20) * 0.4, end], [x + 84 - (end + 20) * 0.4, end - 30]]), '#ffffff');
  }
  vignette(ctx, 0.5);
  return { shift: shake(since, 6) };
}

// Name card: torn out of the night
function card(ctx, t, kick) {
  gradient(ctx, ['#060817', '#0c1230', '#16204e', '#22306e', '#16204e'], 0, 270);
  glow(ctx, 124, 116, 170, BLUE, 0.7 + kick * 0.3);
  stamp(ctx, bigMoon(98), 112, 116);
  for (let i = 0; i < 30; i++) { const x = i * 17 - 6; const h = 40 + ((i * 29) % 34); for (let k = 0; k < h; k += 2) { const w = Math.round((k % 12) * 0.5 + k * 0.2) + 1; rect(ctx, x - w, 270 - h + k, w * 2, 2, '#080b1e'); } }
  shockwave(ctx, 124, 116, t, { speed: 700 });
  const y = 96 + (1 - overshoot(t / 0.28)) * 170 - kick * 4;
  drawFigure(ctx, 112, y, { form: 'wolf', s: 0.72, legs: false, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, pose: { left: [[-132, 80], [-126, -6]], right: [[132, 80], [126, -6]] }, face: { open: kick > 0.4 ? 3 : 1, mood: 'grit', lids: 0.9, brow: { angry: 2 } } });
  for (let i = 0; i < 6; i++) { const x = ((i * 137 + t * 40) % 720) - 200; rect(ctx, Math.round(x), 226 + (i % 3) * 14, 200, 8, '#9db7ff22'); }
  const x = 349;
  const slash = during(t, 0, 0.18);
  drawText(ctx, 'Stage 3', x, 62, BLUE, { align: 'center', scale: 2 });
  bigText(ctx, 'The', x, 78, { scale: 4, zoom: slam(t - 0.05), drop: '#24326e' });
  if (t > 0.14) bigText(ctx, 'Werewolf', x, 104, { scale: 7, zoom: slam(t - 0.14) * (1 + kick * 0.04), colors: ['#ffffff', '#dfe8ff', '#9db7ff', '#5a74cc'], drop: '#0a1030' });
  // The scratches stay in the letters
  for (let i = 0; i < 4; i++) { const sx = x - 74 + i * 44; const end = 66 + slash * 104; fillShape(ctx, poly([[sx + 40, 64], [sx + 44, 64], [sx + 42 - (end - 64) * 0.36, end], [sx + 38 - (end - 64) * 0.36, end - 8]]), '#0c1230'); }
  if (t > 0.6) drawText(ctx, 'Technically a rescue.', x, 166, '#ffffff', { align: 'center' });
  if (t > 1.1) caption(ctx, 'Has had his shots. Weakness: ball.', x, 184, { back: '#24326e' });
  if (t > 1.5) stamp(ctx, tennisBall(0.9), x, 220 - Math.abs(Math.sin((t - 1.5) * 5)) * 16);
  flash(ctx, t, 0.35, '#eef3ff');
  return { shift: shake(t, 10, 0.45), zoom: 1 + kick * 0.012 };
}

export function toWolf(ctx, t, { shots: S, cues }, line) {
  const kick = kickAt('wolf', t, S.card);
  if (t < S.itch) return brooding(ctx, t, line, cues);
  if (t < S.moon) return itch(ctx, t, S.itch);
  if (t < S.eye) return moonrise(ctx, t, S.moon);
  if (t < S.hand) return eyeShot(ctx, t, S.eye, line, cues);
  if (t < S.shadow) return pieces(ctx, t, S);
  if (t < S.reveal) return shadowShot(ctx, t, S.shadow);
  if (t < S.dog) return howl(ctx, t, S.reveal, line, cues);
  if (t < S.lunge) return dogShot(ctx, t, S.dog);
  if (t < S.card) return lunge(ctx, t, S.lunge, line, cues, S.card);
  return card(ctx, t - S.card, kick);
}
export { clearing, bigMoon };
