// Werewolf to maid: a good boy, a pat on the head, and the full magical makeover.

import { drawFigure, hand } from './scene-body.js';
import { drawFace } from './scene-face.js';
import { FAINT, PARTY, TOP, backdrop, bigText, burst, caption, confetti, drawText, flash, glow, gradient, rays, rect, ring, shade, shake, shockwave, slam, twinkle, vignette } from './scene-fx.js';
import { blob, chance, during, ease, easeIn, fillShape, H, keep, mixNumber, oval, overshoot, sculpt, smooth, stamp, tube, W } from './scene-kit.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { latte, squirrel, tail, tennisBall } from './scene-props.js';
import { bigMoon, clearing } from './scene-wolf.js';

const PINK = '#ff7ab8';
const MOON = '#cfe0ff';

// He has never looked so small
function goodBoy(ctx, t, line, cues) {
  ctx.drawImage(clearing(), 0, 0);
  stamp(ctx, bigMoon(30), 92, 66);
  glow(ctx, 240, 210, 170, '#9db7ff', 0.4);
  const open = Math.min(2, mouthAt(cues, line, t));
  const breathe = Math.sin(t * 3) * 1.5;
  drawFigure(ctx, 262, 128 + breathe, {
    form: 'wolf', s: 1.35, legs: false, tint: ['#0a1030', 0.12], rim: { color: MOON, width: 2, side: [-1, -0.5] }, pose: { left: [[-116, 150], [-60, 190]], right: [[116, 150], [60, 190]] },
    face: { open, droop: true, mood: 'pout', lids: 1.3 - (Math.sin(t * 2.1) > 0.985 ? 1.2 : 0), big: 1.65, look: [-0.35, -0.35], brow: { angry: -2, up: 2 }, crying: during(t, 1.4, 2.6) * 0.6, clock: t },
  });
  stamp(ctx, tennisBall(1.5), 98, 212);
  if (t > 1.4) stamp(ctx, squirrel({ s: 0.5, nut: true, tint: ['#0a1030', 0.25], rim: { color: MOON, width: 1, side: [-1, -1] } }), 424, 200);
  for (let i = 0; i < 16; i++) { const p = (t * 0.16 + chance(i)) % 1; rect(ctx, chance(i, 1) * W + Math.sin(t + i) * 14, TOP + p * 216, 2, 2, '#fff3b0'); } // fireflies, being respectful
  vignette(ctx, 0.9);
  shade(ctx, '#000000', 1 - t / 0.5);
  return { zoom: 1 + smooth(t / 3.2) * 0.14, at: [262, 130] };
}

const patHand = () => keep('pat', () => sculpt(200, 130, { origin: [150, 74], scale: 1.4, rim: { color: '#ffd9a0', width: 2, side: [0.4, -1] } }, (tools) => {
  tools.part(tube([[-110, -34, 17], [-40, -12, 14]]), ['#5b6785', '#8390b0', '#c3cde4'], { deep: 6, shine: 3 });
  tools.part(tube([[-46, -15, 17], [-34, -11, 17]]), ['#8a5a1f', '#d9a441', '#ffe08a'], { deep: 3 });
  hand(tools, [-14, 0], { kind: 'spread', skin: ['#2c3350', '#3d4563', '#5b6785'], size: 1.1, turn: 1.75 });
}));

// Pat. Pat. The tail has its own opinion.
function pat(ctx, t, from) {
  const since = t - from;
  ctx.drawImage(clearing(), 0, 0);
  const dawn = during(since, 0.4, 1.6);
  shade(ctx, '#ff9f7a', dawn * 0.28);
  glow(ctx, 240, 200, 200, '#ffd36b', dawn * 0.8);
  const down = Math.max(0, Math.sin(since * 11)) * (since > 0.35 ? 1 : 0);
  const happy = since > 0.55;
  const wag = Math.sin(t * 26) * (happy ? 30 : 0);
  tail(ctx, [[330, 244, 14], [376 + wag * 0.3, 208, 20], [398 + wag * 0.8, 160, 22], [386 + wag * 1.3, 122, 13], [370 + wag * 1.6, 104, 3]]);
  drawFigure(ctx, 262, 140 + down * 5, { form: 'wolf', s: 1.35, legs: false, tint: ['#ffb27a', dawn > 0.5 ? 0.1 : 0], rim: { color: '#ffd9a0', width: 2, side: [1, -0.5] }, pose: { left: [[-116, 150], [-60, 190]], right: [[116, 150], [60, 190]] }, face: { droop: !happy, mood: 'smile', open: happy ? 1 : 0, lids: happy ? 0.05 : 1.2, big: 1.5, look: [0, -1], brow: { up: 4, angry: -1 } } });
  const reach = ease(since / 0.35);
  stamp(ctx, patHand(), mixNumber(-40, 188, reach), 62 + down * 12);
  if (happy) for (let i = 0; i < 5; i++) heart(ctx, 330 + i * 22 + Math.sin(t * 3 + i) * 5, 120 - ((since - 0.55) * 60 + i * 23) % 110, 2 + (i % 2));
  if (happy) for (const s of [0, 1]) if (Math.sin(t * 26 + s * 3) > 0.6) drawText(ctx, 'thump', 420 - s * 20, 190 + s * 14, '#ffffff');
  vignette(ctx, 0.7);
  return { shift: [0, Math.round(down * 2)] };
}
function heart(ctx, x, y, s, color = PINK) {
  for (const [dx, dy, w] of [[-3, -2, 2], [1, -2, 2], [-4, -1, 8], [-4, 0, 8], [-3, 1, 6], [-2, 2, 4], [-1, 3, 2]]) rect(ctx, Math.round(x + dx * s), Math.round(y + dy * s), w * s, s, color);
}

// The same heart, but smooth, for when it has to be enormous
const BIG_HEART = blob([[0, 40], [-24, 18], [-40, -4], [-36, -28], [-18, -34], [0, -18], [18, -34], [36, -28], [40, -4], [24, 18]]);
const bigHeart = (ctx, x, y, s, color) => fillShape(ctx, BIG_HEART, color, x, y, s);

const SPARKLE = ['#2a1050', '#5a2080', '#a03a98', '#e868a8', '#ffb0c0'];
function wonderland(ctx, t, colors = SPARKLE) {
  gradient(ctx, colors, TOP, 216);
  rays(ctx, 240, 130, t * 0.7, { color: '#ffffff', count: 14, alpha: 0.14 });
  for (let i = 0; i < 5; i++) { const r = ((t * 90 + i * 70) % 350); ctx.globalAlpha = 0.35 * (1 - r / 350); ring(ctx, 240, 130, r + 10, PARTY[i], 3); ctx.globalAlpha = 1; }
  for (let i = 0; i < 34; i++) { const x = (chance(i) * W + t * (i % 2 ? 40 : -34) + W * 4) % W; const y = TOP + ((chance(i, 1) * 216 - t * 60 + 2160) % 216); twinkle(ctx, x, y, 2 + Math.abs(Math.sin(t * 6 + i)) * 4, i % 3 ? '#ffffff' : '#ffe08a'); }
}
// A ribbon that winds round him
function ribbon(ctx, t, front) {
  for (let i = 0; i < 90; i++) {
    const a = i * 0.14 + t * 5;
    if ((Math.sin(a) > 0) !== front) continue;
    rect(ctx, Math.round(240 + Math.cos(a) * (70 + i * 0.5)), Math.round(232 - i * 2.3 + Math.sin(a) * 12), 7, 7, i % 12 < 6 ? PINK : '#ffb3d4');
  }
}

// The fur leaves, politely
function floating(ctx, t, from, until) {
  const since = t - from;
  const p = during(t, from, until);
  wonderland(ctx, t);
  const y = 84 - Math.sin(p * Math.PI) * 6;
  ribbon(ctx, t, false);
  const gone = easeIn(p);
  const flicker = p > 0.45 && Math.floor(t * 14) % 2 === 0;
  const form = p > 0.82 || flicker ? 'bestie' : 'wolf';
  const pose = { left: [[-112, 70], [-150, 10]], right: [[112, 70], [150, 10]] };
  drawFigure(ctx, 240, y, { form, s: 0.4, tint: ['#ffffff', 0.3 + Math.round(gone * 5) * 0.14], rim: { color: '#ffffff', width: 1, side: [1, -1] }, pose, face: { lids: 0.05, mood: 'smile', ears: form === 'bestie' ? 0 : 1 } });
  for (let i = 0; i < 70; i++) { const a = i * 0.7 + t * 4; const d = 30 + ((i * 13 + since * 130) % 210); rect(ctx, 240 + Math.cos(a) * d * 1.2, 140 + Math.sin(a) * d * 0.7, 3 + (i % 3), 2, ['#6e5240', '#94725a', '#ffb3d4'][i % 3]); }
  ribbon(ctx, t, true);
  shockwave(ctx, 240, 140, since, { color: '#ffffff' });
  flash(ctx, since, 0.35, '#ffe9f4', 0.8);
  return { zoom: 1 + p * 0.12, at: [240, 120] };
}

// One item for each beat, each with its own shot
function outfit(ctx, t, S) {
  const cuts = [S.dress, S.bell, S.ears];
  const which = t < S.bell ? 0 : t < S.ears ? 1 : 2;
  const since = t - cuts[which];
  const landed = since > 0.22;
  const hit = since - 0.22;
  wonderland(ctx, t, [['#ff9fcb', '#ffb3d4', '#ffd0e0', '#ffe9c8', '#fff3cf'], ['#1d3a78', '#3a6ad0', '#5cc8ff', '#a8e4ff', '#ffffff'], ['#5a1a68', '#a0308c', '#ff5ca8', '#ffb0c0', '#ffe9c8']][which]);
  const drop = (1 - ease(since / 0.22)) * -170;
  if (which === 0) {
    drawFigure(ctx, 240, 58, { form: 'bestie', s: 1.05, legs: false, tint: landed ? undefined : ['#ffffff', 0.75], rim: { color: '#ffffff', width: 2, side: [1, -0.6] }, face: { lids: 0.05, mood: 'smile', ears: 0 }, pose: { left: [[-84, 150], [-50, 196]], right: [[84, 150], [50, 196]] } });
    if (landed) caption(ctx, 'Rented', 380, 150, { back: PINK, scale: 2 });
  } else if (which === 1) {
    // The bell: it swings until it stops
    drawFigure(ctx, 240, -44, { form: 'bestie', s: 1.75, legs: false, face: { ears: 0 }, rim: { color: '#ffffff', width: 3, side: [1, -0.4] } });
    const swing = Math.sin(since * 22) * Math.max(0, 1 - hit) * 9;
    const at = [240 + swing, 128 + drop];
    fillShape(ctx, oval(0, 0, 25, 25), '#14101c', ...at, 1); fillShape(ctx, oval(0, 0, 23, 23), '#e0a02e', ...at, 1); fillShape(ctx, oval(-2, -2, 20, 20), '#ffd36b', ...at, 1); fillShape(ctx, oval(-8, -9, 6, 4), '#ffffff', ...at, 1);
    fillShape(ctx, tube([[-22, 3, 2], [0, 7, 2], [22, 3, 2]]), '#a86a1a', ...at, 1); fillShape(ctx, oval(0, 13, 4, 4), '#5a3410', ...at, 1);
    if (landed) { twinkle(ctx, 252, 112, 34 * Math.max(0, 1 - hit / 0.5)); caption(ctx, 'One bell', 372, 150, { back: '#3a6ad0', scale: 2 }); drawText(ctx, 'ding', 160 - hit * 14, 104 - hit * 12, '#ffffff', { scale: 2 }); }
  } else {
    drawFace(ctx, 240, 148, { form: 'bestie', s: 1.7, lids: 1.1, big: 1.25, mood: 'smile', ears: ease(since / 0.22), wink: hit > 0.25, look: [0, landed ? 0 : -0.8], brow: { up: 3 }, rim: { color: '#ffffff', width: 3, side: [1, -0.4] } });
    const x = 412 + (1 - ease((since - 0.3) / 0.2)) * 130;
    stamp(ctx, latte(1.1), x, 176);
    if (since > 0.4) caption(ctx, 'They came with the fur', 400, 100, { back: PINK });
  }
  if (landed) burst(ctx, 240, 130, hit, { colors: PARTY, count: 34, size: 4, speed: 300, seed: which * 9 });
  flash(ctx, hit, 0.15, '#ffffff', FAINT);
  return { shift: shake(hit, 5, 0.25) };
}

// The cafe. It was the gym's break room.
const cafe = () => backdrop('cafe', (ctx, r) => {
  for (let x = 0; x < 560; x += 28) { r(x, TOP, 14, 180, '#f9b3cf'); r(x + 14, TOP, 14, 180, '#f4a3c4'); }
  for (let y = 40; y < 150; y += 22) for (let x = (y % 4) * 10; x < 560; x += 40) heart(ctx, x, y, 1, '#ffd0e2');
  // One big heart-shaped window with the sunrise in it
  for (const [grow, color] of [[5, '#ffffff'], [0, '#ffd9a0']]) for (let y = -60; y < 70; y++) for (const k of [-1, 1]) {
    const v = y / 60;
    const half = v < 0 ? Math.sqrt(Math.max(0, 1 - (v * 2 + 1) ** 2 * 0.98)) * 33 + 33 : 66 * Math.sqrt(Math.max(0, 1 - v * v * 0.98)) * (1 - v * 0.28);
    const inner = v < -0.5 ? Math.max(0, 33 - Math.sqrt(Math.max(0, 1 - (v * 2 + 1) ** 2)) * 33) : 0;
    if (half <= inner) continue;
    const w = half - inner + grow;
    r(Math.round(330 + (k > 0 ? inner - grow * (inner > 0) : -inner - w + grow * (inner > 0))), 112 + y, Math.round(w), 1, grow ? color : y < -30 ? '#f08aa8' : y < 0 ? '#ffb39a' : y < 24 ? color : '#fff0c0');
  }
  // Shelves of cups, and the menu
  for (const y of [78, 108]) { r(60, y, 120, 4, '#a8607c'); r(60, y + 4, 120, 1, '#7c4460'); for (let i = 0; i < 7; i++) { const x = 66 + i * 16; r(x, y - 9, 10, 9, '#14101c'); r(x + 1, y - 8, 8, 7, ['#ffffff', '#ffd0e2', '#a8e4ff'][(i + y) % 3]); r(x + 3, y - 6, 4, 2, PINK); } }
  r(438, 52, 92, 74, '#14101c'); r(440, 54, 88, 70, '#33283f');
  drawText(ctx, 'Menu', 484, 60, '#ffe08a', { align: 'center', scale: 2 }); drawText(ctx, 'Omurice', 484, 78, '#ffffff', { align: 'center' }); drawText(ctx, 'Also omurice', 484, 90, '#ffffff', { align: 'center' }); drawText(ctx, 'Nyaa: extra', 484, 106, '#ff9fcb', { align: 'center' });
  r(0, 150, 560, 3, '#ffffff'); r(0, 153, 560, 52, '#f6e6f0'); for (let x = 8; x < 560; x += 46) { r(x, 160, 34, 38, '#d8bfd4'); r(x + 1, 161, 33, 37, '#fbf0f7'); }
  for (let y = 0; y < 5; y++) for (let x = -20; x < 40; x++) if ((x + y) % 2) r(280 + (x - 14) * (22 + y * 5), 205 + y * 14, 22 + y * 5, 14, '#c98aa8'); else r(280 + (x - 14) * (22 + y * 5), 205 + y * 14, 22 + y * 5, 14, '#fbe3ee');
  for (let x = 0; x < 560; x += 20) { const y = 30 + Math.round(((x % 140) - 70) ** 2 / -330 + 14); r(x, y, 20, 1, '#ffffff'); const c = [PINK, '#ffe08a', '#8fd8ff', '#ffffff'][(x / 20) % 4]; for (let i = 0; i < 7; i++) r(x + 4 + i, y + 1 + i, 13 - i * 2, 1, c); }
}, 560);

// Sunrise, service, a hug nobody signed up for
function reveal(ctx, t, from, line, cues) {
  const since = t - from;
  const pan = Math.round(-60 + smooth(since / 2.4) * 34);
  ctx.drawImage(cafe(), pan, 0);
  rays(ctx, pan + 330, 116, t * 0.12, { color: '#fff3cf', count: 14, alpha: 0.2 });
  confetti(ctx, since, 60);
  const open = mouthAt(cues, line, t);
  const rise = Math.round((1 - overshoot(since / 0.35)) * 170);
  const bounce = Math.abs(Math.sin(t * 7)) * 3;
  drawFigure(ctx, 286, 106 + rise - bounce, {
    form: 'bestie', s: 0.92, legs: false, rim: { color: '#fff3cf', width: 2, side: [1, -0.5] },
    pose: open > 1 ? { left: [[-100, 120], [-96, 40]], right: [[100, 120], [96, 40]], fist: 'spread' } : { left: [[-84, 158], [-14, 138]], right: [[84, 158], [14, 138]], front: true },
    face: { open, mood: 'smile', lids: 1.1, big: 1.2, look: [-0.7, 0.1], brow: { up: 3 + open, angry: -0.7 } },
  });
  drawBigKnight(ctx, 66, 124 + (1 - ease(since / 0.5)) * 20, { s: 1.25, rim: { color: '#ffd9a0', width: 2, side: [1, -0.4] }, look: [0.9, 0], squint: Math.sin(since * 3) > 0.94 ? 1 : 0.1 });
  shockwave(ctx, 286, 120, since, { color: '#ffffff', speed: 560 });
  flash(ctx, since, 0.5, '#ffe9f4');
  return { shift: shake(since, 6, 0.4) };
}
function hug(ctx, t, from, line, cues) {
  const since = t - from;
  ctx.drawImage(cafe(), -36, 0);
  const squeeze = Math.max(0, Math.sin(since * 6));
  const open = mouthAt(cues, line, t);
  const x = 236 + Math.sin(since * 9) * 4;
  for (let i = 0; i < 6; i++) heart(ctx, x - 100 + i * 48, 150 - ((since * 50 + i * 31) % 120), 2);
  // The knight, slightly off the ground
  drawBigKnight(ctx, x + 40, 118 - squeeze * 5, { s: 1.15, rim: { color: '#ffd9a0', width: 2, side: [1, -0.4] }, look: [0, -0.3], squint: 0.1 - squeeze * 0.4 });
  drawFigure(ctx, x - 58, 110 - squeeze * 4, { form: 'bestie', s: 0.98, legs: false, rim: { color: '#fff3cf', width: 2, side: [-1, -0.5] }, pose: { left: [[-60, 170], [90, 168]], right: [[96, 110], [168, 128]], fist: 'fist', front: true }, face: { open, mood: 'smile', lids: open > 1 ? 1.1 : 0.05, brow: { up: 4, angry: -1 }, look: [0.7, 0] } });
  if (since > 0.25) for (let i = 0; i < 3; i++) { const p = (since * 1.6 + i / 3) % 1; for (const s of [-1, 1]) rect(ctx, x + 40 + s * (54 + p * 34), 92 + i * 22 - p * 10, 6, 2, '#ffffff'); }
  if (since > 0.4) drawText(ctx, 'creak', x + 112, 96 + Math.round(squeeze * 3), '#ffffff', { scale: 2 });
  confetti(ctx, t, 40);
  return { zoom: 1.02 + squeeze * 0.015, at: [240, 120] };
}

// The spell. It is mostly in the wrists.
const HEART_HANDS = { left: [[-92, 168], [-13, 134]], right: [[92, 168], [13, 134]], fist: 'fist', front: true };
function kyun(ctx, t, from, line, cues, card) {
  const since = t - from;
  const hit = since - 1.2;
  if (hit < 0) {
    const step = since > 0.65 ? 1 : 0;
    const local = since - step * 0.65;
    gradient(ctx, step ? ['#a0308c', '#d84c98', '#ff7ab8', '#ffb3d4'] : ['#4a1a58', '#8a2c80', '#d84c98', '#ff9fb0'], TOP, 216);
    rays(ctx, 240, 130, t * 0.5, { color: '#ffffff', count: 12, alpha: 0.1 + step * 0.1 });
    drawFigure(ctx, 240 + (step ? 1 : -1) * 16 * overshoot(local / 0.25), 96, { form: 'bestie', s: 1.25, legs: false, pose: HEART_HANDS, face: { open: mouthAt(cues, line, t), mood: 'smile', lids: 0.05, brow: { up: 4 } }, rim: { color: '#ffd9a0', width: 3, side: [1, -0.4] } });
    heart(ctx, 240 + (step ? 1 : -1) * 16, 236 - ease(local / 0.3) * 6, 3 + step);
    bigText(ctx, 'Moe', step ? 384 : 96, step ? 150 : 70, { scale: 6, zoom: slam(local), colors: ['#ffffff', '#ffe0ee', '#ffb3d4'], drop: '#a0308c' });
    vignette(ctx, 0.6);
    return { zoom: 1 + since * 0.08, at: [240, 130] };
  }
  wonderland(ctx, t, ['#ff4f9c', '#ff7ab8', '#ffa0b8', '#ffd0a8', '#fff3cf']);
  rays(ctx, 240, 100, t * 1.2, { color: '#ffffff', count: 10, alpha: 0.35 });
  for (let i = 0; i < 3; i++) { const s = Math.min(2.7, hit * 5) - i * 0.4; if (s > 0) bigHeart(ctx, 240, 110, s, ['#ffffff', PINK, '#ffc2de'][i]); }
  drawFigure(ctx, 240, 84, { form: 'bestie', s: 0.62, low: 0.0009, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, pose: HEART_HANDS, head: [0, hit < 0.2 ? 2 : 0], face: { open: mouthAt(cues, line, t), mood: 'smile', lids: 1.1, wink: true, brow: { up: 4 } } });
  for (let i = 0; i < 14; i++) { const a = i * 0.45; const d = hit * 260; heart(ctx, 240 + Math.cos(a) * d, 120 + Math.sin(a) * d * 0.7, 2 + (i % 2), i % 2 ? '#ffffff' : '#ff4f9c'); }
  if (hit > 0.05) bigText(ctx, 'Kyun!', 240, 172, { scale: 11, zoom: slam(hit - 0.05), colors: ['#ffffff', '#ffe0ee', '#ff9fcb'], drop: '#a0308c' });
  burst(ctx, 240, 100, hit, { colors: PARTY, count: 60, size: 5, speed: 420 });
  shockwave(ctx, 240, 100, hit, { speed: 700 });
  flash(ctx, hit, 0.2, '#ffffff', 0.7);
  const out = during(t, card - 0.25, card);
  flash(ctx, 1 - out, 1, PINK);
  return { shift: shake(hit, 8, 0.4) };
}

// Name card: a cafe menu that got carried away
function card(ctx, t, kick) {
  gradient(ctx, ['#ff5ca8', '#ff7ab8', '#ff9fb0', '#ffc79c', '#ffe9bd'], 0, H);
  rays(ctx, 128, 110, t * 0.4, { color: '#ffffff', count: 14, alpha: 0.18 + kick * 0.15 });
  for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) { ctx.globalAlpha = 0.16 + kick * 0.14; rect(ctx, i * 54, 176 + k * 19, 54, 19, ['#5cc8ff', '#a978ff', '#ffffff'][(i * 2 + k + Math.floor(t / 0.47)) % 3]); ctx.globalAlpha = 1; } // the dance floor
  bigHeart(ctx, 128, 126, 2.5 + kick * 0.12, '#ffffff'); bigHeart(ctx, 128, 126, 2.3 + kick * 0.12, '#ff9fcb');
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + t; twinkle(ctx, 250 + Math.cos(a) * (60 + i * 16), 60 + Math.abs(Math.sin(a)) * (30 + i * 14), 2 + kick * 3); }
  shockwave(ctx, 128, 120, t, { speed: 700 });
  const beat = Math.floor(t / 0.9375) % 2;
  const pose = beat ? { left: [[-100, 90], [-62, 34]], right: [[96, 150], [70, 96]], front: true } : { left: [[-96, 150], [-70, 96]], right: [[100, 90], [62, 34]], front: true }; // paws up
  drawFigure(ctx, 128, 104 + (1 - overshoot(t / 0.28)) * 170 - kick * 5, { form: 'bestie', s: 0.9, legs: false, pose, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, face: { mood: 'smile', open: kick > 0.5 ? 1 : 0, lids: 1, wink: !beat, brow: { up: 3 } } });
  confetti(ctx, t, 60);
  const x = 350;
  drawText(ctx, 'Final stage', x, 78, '#8a1f68', { align: 'center', scale: 2 });
  if (t > 0.05) bigText(ctx, 'Maid', x, 94, { scale: 9, zoom: slam(t - 0.05) * (1 + kick * 0.04), colors: ['#ffffff', '#fff3cf', '#ffe08a'], drop: '#a0308c' });
  if (t > 0.2) bigText(ctx, 'of Honor', x, 150, { scale: 6, zoom: slam(t - 0.2) * (1 + kick * 0.04), colors: ['#ffffff', '#ffe0ee', '#ffb3d4'], drop: '#a0308c' });
  if (t > 0.7) caption(ctx, 'He will defeat you, and then clear your table.', x, 208, { back: '#8a1f68' });
  if (t > 1.3) caption(ctx, 'Service with a smile. And a tray.', x, 224, { back: '#ffffff', color: '#8a1f68' });
  flash(ctx, t, 0.35, '#ffe9f4');
  return { shift: shake(t, 8, 0.4), zoom: 1 + kick * 0.012 };
}

export function toBestie(ctx, t, { shots: S, cues }, line) {
  const kick = kickAt('bestie', t, S.card);
  if (t < S.pat) return goodBoy(ctx, t, line, cues);
  if (t < S.float) return pat(ctx, t, S.pat);
  if (t < S.dress) return floating(ctx, t, S.float, S.dress);
  if (t < S.reveal) return outfit(ctx, t, S);
  if (t < S.hug) return reveal(ctx, t, S.reveal, line, cues);
  if (t < S.kyun) return hug(ctx, t, S.hug, line, cues);
  if (t < S.card) return kyun(ctx, t, S.kyun, line, cues, S.card);
  return card(ctx, t - S.card, kick);
}
export { cafe, heart };
