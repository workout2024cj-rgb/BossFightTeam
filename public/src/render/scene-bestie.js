// Werewolf to best friend: a good boy, a pat on the head, and the full magical makeover.

import { drawFigure, hand } from './scene-body.js';
import { drawFace } from './scene-face.js';
import { FAINT, PARTY, TOP, backdrop, bigText, burst, caption, confetti, drawText, flash, glow, gradient, rays, rect, ring, shade, shake, shockwave, slam, twinkle, vignette } from './scene-fx.js';
import { H, W, chance, during, ease, easeIn, fillShape, keep, mixNumber, oval, overshoot, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { coffee, squirrel, tennisBall } from './scene-props.js';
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
    face: { open, mood: 'pout', lids: 1.3 - (Math.sin(t * 2.1) > 0.985 ? 1.2 : 0), big: 1.65, look: [-0.35, -0.35], brow: { angry: -2, up: 2 }, crying: during(t, 1.4, 2.6) * 0.6, clock: t },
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
  for (const [grow, tone] of [[2, '#14101c'], [0, '#6e5240']]) fillShape(ctx, tube([[330, 240, 14], [378 + wag * 0.3, 206, 20], [398 + wag, 152, 22], [388 + wag * 1.5, 110, 4]].map(([x, y, r]) => [x, y, r + grow])), tone);
  drawFigure(ctx, 262, 140 + down * 5, { form: 'wolf', s: 1.35, legs: false, tint: ['#ffb27a', dawn > 0.5 ? 0.1 : 0], rim: { color: '#ffd9a0', width: 2, side: [1, -0.5] }, pose: { left: [[-116, 150], [-60, 190]], right: [[116, 150], [60, 190]] }, face: { mood: 'smile', open: happy ? 1 : 0, lids: happy ? 0.05 : 1.2, big: 1.5, look: [0, -1], brow: { up: 4, angry: -1 } } });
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
  drawFigure(ctx, 240, y, { form, s: 0.4, tint: ['#ffffff', 0.3 + Math.round(gone * 5) * 0.14], rim: { color: '#ffffff', width: 1, side: [1, -1] }, pose, face: { lids: 0.05, mood: 'smile', shades: 0 } });
  for (let i = 0; i < 70; i++) { const a = i * 0.7 + t * 4; const d = 30 + ((i * 13 + since * 130) % 210); rect(ctx, 240 + Math.cos(a) * d * 1.2, 140 + Math.sin(a) * d * 0.7, 3 + (i % 3), 2, ['#6e5240', '#94725a', '#ffb3d4'][i % 3]); }
  ribbon(ctx, t, true);
  shockwave(ctx, 240, 140, since, { color: '#ffffff' });
  flash(ctx, since, 0.35, '#ffe9f4', 0.8);
  return { zoom: 1 + p * 0.12, at: [240, 120] };
}

// One item for each beat, each with its own shot
function outfit(ctx, t, S) {
  const cuts = [S.shirt, S.earring, S.shades];
  const which = t < S.earring ? 0 : t < S.shades ? 1 : 2;
  const since = t - cuts[which];
  const landed = since > 0.22;
  const hit = since - 0.22;
  wonderland(ctx, t, [['#ff9fcb', '#ffb3d4', '#ffd0e0', '#ffe9c8', '#fff3cf'], ['#1d3a78', '#3a6ad0', '#5cc8ff', '#a8e4ff', '#ffffff'], ['#5a1a68', '#a0308c', '#ff5ca8', '#ffb0c0', '#ffe9c8']][which]);
  const drop = (1 - ease(since / 0.22)) * -170;
  if (which === 0) {
    drawFigure(ctx, 240, 58, { form: 'bestie', s: 1.05, legs: false, tint: landed ? undefined : ['#ffffff', 0.75], rim: { color: '#ffffff', width: 2, side: [1, -0.6] }, face: { lids: 0.05, mood: 'smile' }, pose: { left: [[-84, 150], [-50, 196]], right: [[84, 150], [50, 196]] } });
    if (landed) caption(ctx, 'Linen', 372, 150, { back: PINK, scale: 2 });
  } else if (which === 1) {
    drawFace(ctx, 128, 126, { form: 'bestie', s: 2.6, lids: 0.05, mood: 'smile', rim: { color: '#ffffff', width: 3, side: [1, -0.4] } });
    const swing = Math.sin(since * 22) * Math.max(0, 1 - hit) * 5;
    fillShape(ctx, oval(0, 0, 11, 14), '#14101c', 233 + swing, 180 + drop, 1); fillShape(ctx, oval(0, 0, 9, 12), '#ffd36b', 233 + swing, 180 + drop, 1); fillShape(ctx, oval(-3, -4, 2.6, 3.6), '#ffffff', 233 + swing, 180 + drop, 1);
    if (landed) { twinkle(ctx, 238, 172, 30 * Math.max(0, 1 - hit / 0.5)); caption(ctx, 'One earring', 350, 150, { back: '#3a6ad0', scale: 2 }); }
  } else {
    const down = ease(since / 0.22);
    drawFace(ctx, 240, 124, { form: 'bestie', s: 1.9, lids: 1, mood: landed ? 'smirk' : 'smile', shades: down, glint: landed ? hit / 0.5 : -1, rim: { color: '#ffffff', width: 3, side: [1, -0.4] } });
    const x = 412 + (1 - ease((since - 0.3) / 0.2)) * 130;
    stamp(ctx, coffee(1.3), x, 170);
    if (since > 0.4) caption(ctx, 'Oat milk', x, 96, { back: PINK });
  }
  if (landed) burst(ctx, 240, 130, hit, { colors: PARTY, count: 34, size: 4, speed: 300, seed: which * 9 });
  flash(ctx, hit, 0.15, '#ffffff', FAINT);
  return { shift: shake(hit, 5, 0.25) };
}

const terrace = () => backdrop('terrace', (ctx, r, box) => {
  gradient(ctx, ['#5a5ab0', '#a86ab4', '#f08aa8', '#ffb39a', '#ffd9a0', '#fff0c0'], TOP, 150);
  for (let y = -34; y <= 34; y++) { const half = Math.round(Math.sqrt(34 * 34 - y * y)); r(330 - half, 128 + y, half * 2, 1, '#fff8dc'); }
  for (let i = 0; i < 26; i++) { const x = i * 25 - 10; const h = 24 + ((i * 31) % 52); r(x, 174 - h, 22, h, '#d98aa4'); for (let wy = 178 - h; wy < 168; wy += 7) for (let wx = x + 3; wx < x + 19; wx += 6) if ((wx * wy) % 3) r(wx, wy, 3, 3, '#ffd9a8'); }
  for (let i = 0; i < 18; i++) { const x = i * 38 - 20; const h = 12 + ((i * 23) % 30); r(x, 176 - h, 34, h, '#b8688f'); for (let wy = 180 - h; wy < 172; wy += 7) for (let wx = x + 4; wx < x + 30; wx += 7) if ((wx + wy) % 3) r(wx, wy, 3, 3, '#ffe9b8'); }
  // Railing with far too many flowers
  r(0, 170, 560, 4, '#ffffff'); r(0, 202, 560, 3, '#f0dfee'); for (let x = 4; x < 560; x += 14) r(x, 174, 3, 28, '#f7ecf6');
  for (let i = 0; i < 90; i++) { const x = (i * 53) % 560; r(x, 164 + ((i * 7) % 12), 5, 4, i % 3 ? '#4f9d6a' : '#69bb7c'); if (i % 2) r(x + 2, 162 + ((i * 7) % 12), 4, 4, [PINK, '#ffffff', '#ffe08a'][i % 3]); }
  r(0, 205, 560, 70, '#8a6a94'); for (let x = -300; x < 900; x += 54) for (let k = 0; k < 66; k++) r(x + (x - 280) * k * 0.02, 205 + k, 2, 1, '#7a5a86'); for (const y of [212, 224, 242]) r(0, y, 560, 1, '#7a5a86');
  for (let x = 0; x < 560; x++) { const y = 34 + Math.round(((x % 140) - 70) ** 2 / -330 + 14); r(x, y, 1, 1, '#6b4a6b'); if (x % 20 === 10) { r(x - 2, y + 1, 5, 5, '#fff3b0'); r(x - 1, y + 6, 3, 1, '#ffd36b'); } }
}, 560);

// Sunrise, brunch, a hug nobody signed up for
function reveal(ctx, t, from, line, cues) {
  const since = t - from;
  const pan = Math.round(-60 + smooth(since / 2.4) * 34);
  ctx.drawImage(terrace(), pan, 0);
  rays(ctx, pan + 330, 128, t * 0.12, { color: '#fff3cf', count: 14, alpha: 0.2 });
  confetti(ctx, since, 60);
  const open = mouthAt(cues, line, t);
  const rise = Math.round((1 - overshoot(since / 0.35)) * 170);
  const bounce = Math.abs(Math.sin(t * 7)) * 3;
  drawFigure(ctx, 286, 92 + rise - bounce, {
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
  ctx.drawImage(terrace(), -36, 0);
  const squeeze = Math.max(0, Math.sin(since * 6));
  const open = mouthAt(cues, line, t);
  const x = 236 + Math.sin(since * 9) * 4;
  // The knight, slightly off the ground
  drawBigKnight(ctx, x + 40, 118 - squeeze * 5, { s: 1.15, rim: { color: '#ffd9a0', width: 2, side: [1, -0.4] }, look: [0, -0.3], squint: 0.1 - squeeze * 0.4 });
  drawFigure(ctx, x - 58, 104 - squeeze * 4, { form: 'bestie', s: 0.98, legs: false, rim: { color: '#fff3cf', width: 2, side: [-1, -0.5] }, pose: { left: [[-60, 170], [90, 168]], right: [[96, 110], [168, 128]], fist: 'fist', front: true }, face: { open, mood: 'smile', lids: open > 1 ? 1.1 : 0.05, brow: { up: 4, angry: -1 }, look: [0.7, 0] } });
  if (since > 0.25) for (let i = 0; i < 3; i++) { const p = (since * 1.6 + i / 3) % 1; for (const s of [-1, 1]) rect(ctx, x + 40 + s * (54 + p * 34), 92 + i * 22 - p * 10, 6, 2, '#ffffff'); }
  if (since > 0.4) drawText(ctx, 'creak', x + 112, 96 + Math.round(squeeze * 3), '#ffffff', { scale: 2 });
  for (let i = 0; i < 6; i++) heart(ctx, x - 100 + i * 48, 150 - ((since * 50 + i * 31) % 120), 2);
  confetti(ctx, t, 40);
  return { zoom: 1.02 + squeeze * 0.015, at: [240, 120] };
}

// "And..." wait for it
function slay(ctx, t, from, line, cues, card) {
  const since = t - from;
  const now = since > 0.62;
  const hit = since - 0.62;
  if (!now) {
    gradient(ctx, ['#4a1a58', '#8a2c80', '#d84c98', '#ff9fb0'], TOP, 216);
    drawFace(ctx, 240, 120, { form: 'bestie', s: 2.1, open: mouthAt(cues, line, t), mood: 'smirk', lids: 0.5, shades: 0, look: [0, 0.2], brow: { up: 4 }, rim: { color: '#ffd9a0', width: 3, side: [1, -0.4] } });
    vignette(ctx, 0.7);
    return { zoom: 1 + since * 0.12, at: [240, 120] };
  }
  wonderland(ctx, t, ['#ff4f9c', '#ff7ab8', '#ffa0b8', '#ffd0a8', '#fff3cf']);
  rays(ctx, 240, 100, t * 1.2, { color: '#ffffff', count: 10, alpha: 0.35 });
  drawFigure(ctx, 240, 84, { form: 'bestie', s: 0.6, low: 0.0009, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, pose: { left: [[-96, 70], [-60, -14]], right: [[110, 150], [56, 214]], fist: ['point', 'fist'] }, head: [0, hit < 0.2 ? 2 : 0], face: { open: mouthAt(cues, line, t), mood: 'smirk', shades: 1, glint: hit / 0.5 } });
  if (hit > 0.05) bigText(ctx, 'Slay', 240, 172, { scale: 11, zoom: slam(hit - 0.05), colors: ['#ffffff', '#ffe0ee', '#ff9fcb'], drop: '#a0308c' });
  burst(ctx, 240, 100, hit, { colors: PARTY, count: 60, size: 5, speed: 420 });
  shockwave(ctx, 240, 100, hit, { speed: 700 });
  flash(ctx, hit, 0.2, '#ffffff', 0.7);
  const out = during(t, card - 0.25, card);
  flash(ctx, 1 - out, 1, PINK);
  return { shift: shake(hit, 8, 0.4) };
}

// Name card: a brunch menu that got carried away
function card(ctx, t, kick) {
  gradient(ctx, ['#ff5ca8', '#ff7ab8', '#ff9fb0', '#ffc79c', '#ffe9bd'], 0, H);
  rays(ctx, 128, 110, t * 0.4, { color: '#ffffff', count: 14, alpha: 0.18 + kick * 0.15 });
  for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) { ctx.globalAlpha = 0.16 + kick * 0.14; rect(ctx, i * 54, 176 + k * 19, 54, 19, ['#5cc8ff', '#a978ff', '#ffffff'][(i * 2 + k + Math.floor(t / 0.47)) % 3]); ctx.globalAlpha = 1; } // the dance floor
  // A disco ball, naturally
  const ball = keep('disco-ball', () => sculpt(80, 80, {}, ({ part, patch }) => { part(oval(0, 0, 32, 32), ['#8a6aa8', '#cbb8e4', '#ffffff'], { deep: 12, shine: 6 }); for (let y = -28; y < 30; y += 8) patch(tube([[-32, y, 0.6], [32, y, 0.6]]), '#6b4a8a'); for (let x = -28; x < 30; x += 8) patch(tube([[x, -32, 0.6], [x * 1.1, 0, 0.6], [x, 32, 0.6]]), '#6b4a8a'); }));
  rect(ctx, 249, 0, 2, 22, '#6b4a8a'); stamp(ctx, ball, 250, 48);
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + t; twinkle(ctx, 250 + Math.cos(a) * (60 + i * 16), 60 + Math.abs(Math.sin(a)) * (30 + i * 14), 2 + kick * 3); }
  shockwave(ctx, 128, 120, t, { speed: 700 });
  const beat = Math.floor(t / 0.9375) % 2;
  const pose = beat ? { left: [[-100, 80], [-76, -4]], right: [[96, 150], [60, 206]], fist: ['point', 'fist'] } : { left: [[-96, 150], [-60, 206]], right: [[100, 80], [76, -4]], fist: ['fist', 'point'] };
  drawFigure(ctx, 128, 90 + (1 - overshoot(t / 0.28)) * 170 - kick * 5, { form: 'bestie', s: 0.9, legs: false, pose, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, face: { mood: 'smile', open: kick > 0.5 ? 1 : 0, lids: 0.05 + (beat ? 1 : 0), shades: 0, brow: { up: 3 } } });
  confetti(ctx, t, 60);
  const x = 350;
  drawText(ctx, 'Final stage', x, 78, '#8a1f68', { align: 'center', scale: 2 });
  if (t > 0.05) bigText(ctx, 'Best', x, 94, { scale: 9, zoom: slam(t - 0.05) * (1 + kick * 0.04), colors: ['#ffffff', '#fff3cf', '#ffe08a'], drop: '#a0308c' });
  if (t > 0.2) bigText(ctx, 'Friend', x, 146, { scale: 9, zoom: slam(t - 0.2) * (1 + kick * 0.04), colors: ['#ffffff', '#ffe0ee', '#ffb3d4'], drop: '#a0308c' });
  if (t > 0.7) caption(ctx, 'He will defeat you, and then validate you.', x, 208, { back: '#8a1f68' });
  if (t > 1.3) caption(ctx, 'Emotionally available. Armed.', x, 224, { back: '#ffffff', color: '#8a1f68' });
  flash(ctx, t, 0.35, '#ffe9f4');
  return { shift: shake(t, 8, 0.4), zoom: 1 + kick * 0.012 };
}

export function toBestie(ctx, t, { shots: S, cues }, line) {
  const kick = kickAt('bestie', t, S.card);
  if (t < S.pat) return goodBoy(ctx, t, line, cues);
  if (t < S.float) return pat(ctx, t, S.pat);
  if (t < S.shirt) return floating(ctx, t, S.float, S.shirt);
  if (t < S.reveal) return outfit(ctx, t, S);
  if (t < S.hug) return reveal(ctx, t, S.reveal, line, cues);
  if (t < S.slay) return hug(ctx, t, S.hug, line, cues);
  if (t < S.card) return slay(ctx, t, S.slay, line, cues, S.card);
  return card(ctx, t - S.card, kick);
}
export { heart, terrace };
