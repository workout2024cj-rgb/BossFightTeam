// The first minute with Mi-Cuh: a sunrise, a shampoo advert, and what the shampoo was for.

import { backdrop, bigText, burst, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, tremor, twinkle, vignette, whip } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { nameCard } from './scene-kj-card.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { drawBigDonkey, drawDonkeyFace, drawHeroDonkey, drawUpright, hoof } from './scene-mi-donkey.js';
import { FUR, HAIR, TIP, ringlet } from './scene-mi-face.js';

const SUN = { rim: { color: '#ffe6a8', width: 2, side: [1, -0.5] } };
const DAWN = ['#3a2a62', '#6a3a78', '#b0587c', '#ea8068', '#ffb066', '#ffdc92'];

// --- The farm ---

const sky = () => backdrop('mi-dawn', (ctx, r) => {
  gradient(ctx, DAWN, 0, 176, 640);
  for (let i = 0; i < 50; i++) r(chance(i) * 640, chance(i, 1) * 60, 1, 1, '#ffe9f4');
  for (let y = -46; y < 34; y++) { const half = Math.round(Math.sqrt(46 * 46 - y * y)); r(286 - half, 132 + y, half * 2, 1, '#fff6d0'); }
  for (let i = 0; i < 9; i++) { const x = (i * 173) % 640; const y = 46 + (i * 29) % 66; r(x, y, 96, 3, '#ffc0a088'); r(x + 18, y - 3, 54, 3, '#ffe0b888'); r(x + 34, y + 3, 44, 2, '#d0708088'); }
}, 640);
const hills = () => backdrop('mi-hills', (ctx, r) => {
  const ridge = (top, color, edge) => { for (let x = 0; x < 700; x++) { const y = Math.round(top(x)); r(x, y, 1, 270 - y, color); r(x, y, 1, 2, edge); } };
  ridge((x) => 142 + Math.sin(x * 0.02) * 9 + Math.sin(x * 0.051) * 3, '#a8607a', '#ffb88a');
  ridge((x) => 158 + Math.sin(x * 0.013 + 2) * 12, '#7a4a6c', '#f09a78');
  ridge((x) => 170 - 22 * Math.exp(-(((x - 316) / 60) ** 2)) + Math.sin(x * 0.03) * 3, '#54385c', '#ffb070');
  for (const [x, y, s] of [[40, 160, 1], [84, 166, 0.7], [470, 168, 0.8], [520, 164, 1.1]]) { r(x - 1, y - 20 * s, 3, 24 * s, '#3a2444'); fillShape(ctx, blob([[-16, -4], [-10, -18], [4, -24], [16, -12], [14, 2], [0, 6]]), '#3a2444', x, y - 24 * s, s); fillShape(ctx, blob([[4, -20], [14, -12], [12, -6], [6, -12]]), '#a85a60', x, y - 24 * s, s); }
}, 700);
const yard = () => backdrop('mi-yard', (ctx, r, box) => {
  for (let y = 206; y < 270; y++) { const p = (y - 206) / 64; r(0, y, 760, 1, `rgb(${Math.round(150 - p * 70)},${Math.round(98 - p * 48)},${Math.round(72 - p * 24)})`); }
  for (let i = 0; i < 240; i++) r(chance(i) * 760, 210 + chance(i, 1) * 58, 5, 1, ['#d9a060', '#a86a48', '#ffcf80'][i % 3]);
  // The barn, with the sun on one side of it
  const [l, w] = [500, 190];
  for (let i = 0; i < 66; i++) { const half = i < 26 ? 34 + i * 1.6 : 76 + (i - 26) * 0.72; r(l + w / 2 - half - 3, 54 + i, half * 2 + 6, 1, '#14101c'); r(l + w / 2 - half, 54 + i, half * 2, 1, i % 6 ? '#5a4058' : '#6e5068'); r(l + w / 2 - half, 54 + i, 5, 1, '#ffb888'); }
  box(l, 118, w, 94, '#8f2f34'); for (let x = 0; x < w; x += 9) { r(l + x, 118, 1, 94, '#6a2028'); r(l + x + 1, 118, 1, 94, '#b0464a'); } r(l, 118, 5, 94, '#ff9a70'); r(l, 118, w, 3, '#f0dcc8');
  box(l + w / 2 - 14, 78, 28, 26, '#2a1626'); r(l + w / 2 - 14, 98, 28, 6, '#ffcf6a'); r(l + w / 2 - 1, 78, 2, 26, '#f0dcc8');
  box(l + 52, 142, 86, 70, '#6e2329'); for (let i = 0; i < 70; i++) { r(l + 52 + i * 1.18, 142 + i, 5, 1, '#f0dcc8'); r(l + 133 - i * 1.18, 142 + i, 5, 1, '#f0dcc8'); } for (const x of [52, 93, 134]) r(l + x, 142, 4, 70, '#f0dcc8'); r(l + 52, 142, 86, 4, '#f0dcc8');
  for (const [x, y] of [[-34, 196], [-14, 196], [-24, 182], [196, 192]]) { box(l + x, y, 20, 14, '#d9a83e'); r(l + x, y, 20, 4, '#ffe08a'); r(l + x + 5, y, 1, 14, '#b0483a'); r(l + x + 14, y, 1, 14, '#b0483a'); }
  for (let x = -10; x < 490; x += 46) { box(x, 192, 6, 30, '#6a4a48'); r(x, 192, 2, 30, '#e8a878'); } for (const y of [198, 209]) { r(0, y - 1, 474, 6, '#14101c'); r(0, y, 474, 4, '#7a5650'); r(0, y, 474, 1, '#ffc090'); }
}, 760);
const sign = () => backdrop('mi-sign', (ctx, r, box) => {
  box(30, 40, 9, 90, '#7a4a2c'); r(30, 40, 3, 90, '#c98a54'); box(92, 40, 9, 90, '#7a4a2c'); r(92, 40, 3, 90, '#c98a54');
  box(4, 6, 124, 46, '#c08a54'); r(4, 6, 124, 3, '#ffdca0'); for (const y of [20, 35]) r(4, y, 124, 1, '#9a6a3c'); for (const [x, y] of [[8, 10], [122, 10], [8, 46], [122, 46]]) r(x, y, 3, 3, '#4a2a1c');
  drawText(ctx, 'Not a horse', 66, 18, '#4a2418', { align: 'center', scale: 2 }); drawText(ctx, 'Stop asking', 66, 38, '#9a3a30', { align: 'center' });
}, 134, 132);

function farm(ctx, t, S) {
  const push = smooth(t / S.mane);
  ctx.drawImage(sky(), Math.round(-60 - push * 10), 0);
  rays(ctx, 226 - push * 10, 132, t * 0.08, { color: '#fff0c0', count: 14, alpha: 0.2 });
  glow(ctx, 226 - push * 10, 132, 150, '#ffe6a0', 0.9);
  ctx.drawImage(hills(), Math.round(-76 - push * 24), 0);
  // Somebody is standing on that hill on purpose
  drawBigDonkey(ctx, 236 - push * 22, 151, { s: 0.16, tint: ['#2a1838', 0.86], rim: { color: '#ffe6a0', width: 1, side: [-0.6, -1] }, face: { hair: true } });
  for (let i = 0; i < 6; i++) { const [x, y] = [90 + i * 26 + t * 14 + (i % 2) * 12, 70 + (i % 3) * 10]; const f = Math.sin(t * 9 + i) > 0 ? 2 : -1; for (const k of [-1, 1]) { rect(ctx, x + k * 2, y - f, 3, 1, '#4a2850'); rect(ctx, x + k * 5, y - f + 1, 2, 1, '#4a2850'); } }
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.16; rect(ctx, ((i * 131 + t * (8 + i * 2)) % 640) - 120, 160 + i * 7, 150, 4, '#ffe0c8'); ctx.globalAlpha = 1; }
  ctx.drawImage(yard(), Math.round(-200 - push * 60), 0);
  ctx.drawImage(sign(), Math.round(34 - push * 40), 130);
  motes(ctx, t, { color: '#ffe6a0', count: 30, alpha: 0.7, speed: 8 });
  vignette(ctx, 0.8);
  shade(ctx, '#000000', 1 - t / 0.8);
  const over = (screen) => {
    drawText(screen, 'A farm, at dawn'.slice(0, Math.max(0, Math.floor((t - 0.5) * 24))), 20, 36, '#ffffff', { scale: 2 });
    drawText(screen, 'You can smell it from here.'.slice(0, Math.max(0, Math.floor((t - 1.4) * 34))), 20, 52, '#ffd8c0');
  };
  return { over, zoom: 1 + push * 0.1 + easeIn(during(t, 2.4, S.mane)) * 1.6, at: [222, 128] };
}

// --- The advert ---

// Sixty percent of the budget went into this. `wind` is seconds.
const LOCKS = Array.from({ length: 46 }, (_, i) => {
  const n = (i * 17) % 46; // so that neighbours are not painted in a row
  return { n, y: 4 + (n / 45) * 262, long: 250 + chance(n) * 150 + Math.sin((n / 45) * Math.PI) * 40, r: 6.5 + chance(n, 1) * 3.5, phase: chance(n, 2) * 6 };
});
const bigCurl = (i) => keep(`mi-curl/${i}`, () => sculpt(44, 44, {}, (tools) => ringlet(tools, [0, 0, 11 + i * 2, i % 2 ? 1 : -1, -1.6 + i * 0.5], '#1c1008')));
function tresses(ctx, wind) {
  fillShape(ctx, blob([[500, 10], [420, 16], [384, 70], [372, 140], [388, 210], [430, 262], [500, 270]]), HAIR[0]);
  for (const { n, y, long, r, phase } of LOCKS) {
    const path = [];
    for (let k = 0; k <= 90; k++) {
      const f = k / 90;
      const gust = Math.sin(f * 4.2 - wind * 1.9 + y * 0.012) * f * 26 - f * f * 30;
      const spring = f * 26 + phase - wind * 0.7; // each one is a corkscrew
      path.push([500 - long * f + Math.cos(spring) * 7 * f, y + (140 - y) * f * 0.16 + gust + Math.sin(spring) * (2 + 9 * f), r * (1 - f * 0.5)]);
    }
    // Short strokes that touch, `at` how high on the lock and `wide` how much of it
    const stroke = (color, at, wide, from = 0, to = 90, grow = 0) => {
      ctx.fillStyle = color;
      for (let k = from; k <= to; k++) { const [a, b, w] = path[k]; const h = Math.max(1, Math.round(w * 2 * wide + grow)); ctx.fillRect(Math.round(a) - 3, Math.round(b - w * at - h / 2), 6, h); }
    };
    stroke('#1c1008', 0, 1, 0, 90, 3);
    stroke(n % 3 ? HAIR[0] : '#4c311b', 0, 1);
    stroke(HAIR[1], 0.24, 0.66);
    stroke(HAIR[2], 0.5, 0.26);
    stroke(TIP, 0.36, 0.36, 70);
    const shine = Math.round((((wind * 0.55 + n * 0.004) % 1.3)) * 90); // the light runs along every hair
    stroke('#ffe9b0', 0.45, 0.34, Math.max(0, shine - 6), Math.min(90, shine + 6));
    for (const k of n % 2 ? [90] : [90, 64 + (n % 7) * 2]) { const [a, b] = path[k]; stamp(ctx, bigCurl(n % 4), a, b - 5); }
  }
}
function flare(ctx, x, y, t, strength = 1) {
  glow(ctx, x, y, 110, '#fff0c0', strength); glow(ctx, x, y, 40, '#ffffff', strength);
  const [dx, dy] = [240 - x, 140 - y];
  for (const [d, r, c] of [[0.5, 14, '#ff9a6a'], [0.9, 26, '#ffd36b'], [1.25, 10, '#8ff0ff'], [1.6, 34, '#ffb0c4'], [2, 18, '#c8a0ff']]) { ctx.globalAlpha = 0.2 * strength; fillShape(ctx, oval(x + dx * d, y + dy * d, r, r), c); ctx.globalAlpha = 1; }
  ctx.globalAlpha = 0.5 * strength; rect(ctx, 0, y, W, 1, '#fff6d8'); rect(ctx, x - 130, y - 1, 260, 3, '#fff6d8'); ctx.globalAlpha = 1;
}
function mane(ctx, t, from) {
  const since = t - from;
  gradient(ctx, ['#c85a4a', '#f08a50', '#ffb860', '#ffdc92', '#ffc070'], 24, 216);
  rays(ctx, 96, 60, 0.4 + t * 0.06, { color: '#fff6d8', count: 14, alpha: 0.3 });
  motes(ctx, t, { color: '#fff6d8', count: 50, alpha: 0.8, speed: 9, size: 2 });
  tresses(ctx, since);
  flare(ctx, 84 + since * 26, 58, t, 0.75 + Math.sin(t * 1.7) * 0.2);
  for (let i = 0; i < 7; i++) { const p = (since * 0.6 + chance(i)) % 1; twinkle(ctx, 110 + chance(i, 1) * 270, 66 + chance(i, 2) * 140, Math.sin(p * Math.PI) * 8, '#ffffff'); }
  shade(ctx, '#fff0c0', 1 - since / 0.4);
  vignette(ctx, 0.5);
  const words = [[0.35, 'Volume.'], [0.95, 'Shine.'], [1.55, 'Hay.']];
  const over = (screen) => words.forEach(([at, word], i) => { const p = ease((since - at) / 0.35); if (p > 0) { screen.globalAlpha = p; bigText(screen, word, 26 + (1 - p) * -14, 168 + i * 23, { scale: 3, align: 'left', colors: ['#ffffff', '#fff0d0'], drop: '#8a3a30' }); screen.globalAlpha = 1; } });
  return { over, zoom: 1 + since * 0.05, at: [220, 140] };
}

// --- The turn ---

const barnside = () => backdrop('mi-barnside', (ctx, r) => {
  for (let x = 0; x < W; x += 30) { const c = chance(x); r(x, 0, 30, 270, c > 0.6 ? '#a83c3a' : c > 0.3 ? '#963334' : '#8a2d30'); r(x, 0, 2, 270, '#5c1c22'); r(x + 2, 0, 2, 270, '#c8584e'); for (let k = 0; k < 4; k++) r(x + 9 + k * 4, chance(x, k) * 270, 1, 40, '#7a262a'); r(x + 14, 44, 3, 3, '#4a141a'); r(x + 14, 214, 3, 3, '#4a141a'); }
  r(0, 196, W, 80, '#14101c'); for (let i = 0; i < 700; i++) { const [x, y] = [chance(i) * W, 192 + chance(i, 1) * 74]; r(x, y, 14, 2, ['#d9a83e', '#f3d070', '#b8862e', '#ffe9a0'][i % 4]); r(x + 6, y - 2, 2, 7, ['#b8862e', '#f3d070'][i % 2]); }
  r(30, 40, 92, 58, '#14101c'); r(32, 42, 88, 54, '#efe0b8'); r(32, 42, 88, 2, '#ffffff'); drawText(ctx, 'Employee', 76, 50, '#5a3a24', { align: 'center' }); drawText(ctx, 'of the month', 76, 58, '#5a3a24', { align: 'center' }); drawText(ctx, '(A cow)', 76, 78, '#a83c3a', { align: 'center' });
});
function turn(ctx, t, S, line, cues) {
  const since = t - S.turn;
  ctx.drawImage(barnside(), 0, 0);
  glow(ctx, 400, 80, 200, '#ffc070', 0.6);
  const p = overshoot((since - 0.12) / 0.26);
  const talking = Boolean(line);
  const said = t - S.turn > 3.1; // and a wink, because he can
  drawHeroDonkey(ctx, 240, 136 + (1 - p) * 26 + (talking ? 0 : Math.sin(t * 9) * 1.4), { s: 1.36, ...SUN, face: { open: mouthAt(cues, line, t), chew: talking ? 0 : t, hay: true, lids: said ? 0.8 : talking ? 1 : 0.62, wink: said, look: [0, 0], brow: { up: talking ? 5 : 1, angry: talking ? -0.4 : 0 }, ears: { twitch: Math.max(0, Math.sin(t * 5)) ** 8 * 0.4, turn: 0.1 } } });
  if (said) twinkle(ctx, 278, 124, Math.sin(during(since, 3.1, 3.5) * Math.PI) * 14);
  whip(ctx, since / 0.3, ['#ffdc92', '#5e3d25', '#f08a50', '#36220f']);
  motes(ctx, t, { color: '#ffe0a0', count: 24, alpha: 0.6, speed: 10 });
  vignette(ctx, 0.7);
  return { shift: shake(since - 0.2, 6, 0.4), zoom: 1 + smooth(since / 3.4) * 0.14, at: [240, 140] };
}

// --- The kick ---

export const bigBale = (s = 1) => keep(`big-bale/${s}`, () => sculpt(Math.round(96 * s), Math.round(74 * s), { scale: s }, ({ part, patch }) => {
  part(blob([[-40, -26], [0, -28], [40, -26], [42, 0], [40, 26], [0, 28], [-40, 26], [-42, 0]]), ['#a87a28', '#d9a83e', '#f3d070'], { deep: 7, shine: 5 });
  for (let i = 0; i < 60; i++) { const [x, y] = [(chance(i) - 0.5) * 76, (chance(i, 1) - 0.5) * 48]; patch(tube([[x - 4, y, 0.7], [x + 4, y + (chance(i, 2) - 0.5) * 5, 0.7]]), i % 3 ? '#f3d070' : '#a87a28'); }
  for (const x of [-18, 18]) part(tube([[x, -28, 1.8], [x + 1, 0, 1.8], [x, 28, 1.8]]), ['#7a2a24', '#b0483a', '#d8705a'], { deep: 1 });
}));
const spun = (ctx, picture, x, y, angle, scale = 1) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(angle); ctx.scale(scale, scale); ctx.drawImage(picture, -picture.width >> 1, -picture.height >> 1); ctx.restore(); };
const orbit = () => backdrop('mi-orbit', (ctx, r) => {
  gradient(ctx, ['#07061a', '#0c0c2a', '#141440', '#1c2258'], 0, 270);
  for (let i = 0; i < 170; i++) r(chance(i) * W, chance(i, 1) * 200, i % 11 ? 1 : 2, i % 11 ? 1 : 2, ['#ffffff', '#b8c4ff', '#ffe9c8'][i % 3]);
  for (let k = 0; k < 5; k++) fillShape(ctx, oval(240, 520, 420 - k * 6, 330 - k * 6), ['#1c3a78', '#2a5aa8', '#3a80d0', '#5cb0f0', '#3a86d8'][k]);
  for (const [x, y, rx, ry] of [[120, 236, 60, 16], [250, 226, 46, 12], [196, 252, 40, 12], [380, 244, 70, 18]]) fillShape(ctx, blob([[x - rx, y], [x - rx * 0.4, y - ry], [x + rx * 0.3, y - ry * 0.6], [x + rx, y + ry * 0.2], [x + rx * 0.2, y + ry], [x - rx * 0.5, y + ry * 0.7]]), '#4faa6a');
  for (let i = 0; i < 9; i++) r(60 + i * 44, 216 + (i * 37) % 30, 44, 3, '#ffffff99');
  fillShape(ctx, oval(410, 74, 26, 26), '#f4ecd0'); for (const [x, y, s] of [[402, 66, 6], [418, 82, 8], [414, 62, 3]]) fillShape(ctx, oval(x, y, s, s), '#d8ccaa');
});
const satellite = () => keep('satellite', () => sculpt(120, 60, {}, ({ part, patch }) => {
  for (const k of [-1, 1]) { part(tube([[k * 8, 0, 1.6], [k * 22, 0, 1.6]]), ['#7f8aa3', '#c4c9d6', '#ffffff'], { deep: 1 }); part(poly([[k * 20, -12], [k * 54, -12], [k * 54, 12], [k * 20, 12]]), ['#182f86', '#2f5ac8', '#7fa8ff'], { deep: 2, shine: 2 }); for (const x of [28, 37, 46]) patch(tube([[k * x, -12, 0.6], [k * x, 12, 0.6]]), '#a8c4ff'); }
  part(blob([[-10, -12], [10, -12], [10, 12], [-10, 12]]), ['#a8741c', '#ffcf5a', '#fff0b8'], { deep: 3, shine: 2 }); part(oval(0, -17, 9, 4), ['#7f8aa3', '#e4e8f0', '#ffffff'], { deep: 1 });
}));

const POSE = [[-66, 0], [-40, 0], [44, 0], [70, 0]];
function kick(ctx, t, S) {
  const since = t - S.kick;
  const hit = since - 0.5;
  if (hit > 0.42 && hit < 1.5) return space(ctx, t, hit - 0.42);
  const after = hit >= 1.5;
  ctx.drawImage(sky(), -90, 0); glow(ctx, 196, 132, 130, '#ffe6a0', 0.8);
  ctx.drawImage(hills(), -100, 6); ctx.drawImage(yard(), -20, 0);
  const tuck = smooth(during(since, 0.1, 0.44));
  const out = hit > 0 && hit < 0.3 ? 1 : 0;
  const feet = out ? [[-146, -96], [-138, -70], [44, 0], [70, 0]] : tuck && hit <= 0 ? [[-50 + Math.round(tuck * 3) * 6, Math.round(tuck * 3) * -5], [-30 + Math.round(tuck * 3) * 6, Math.round(tuck * 3) * -5], [44, 0], [70, 0]] : POSE;
  fillShape(ctx, oval(252, 231, 92, 7), '#4a2c38');
  // He does not look. He never looks.
  drawBigDonkey(ctx, 250, 232, { s: 0.74, feet, tail: out ? 1 : 0, ...SUN, neck: out ? [104, -168] : [100, -186], face: { chew: t, hay: true, lids: 0.42, look: [0.7, 0], ears: { turn: hit < 0.3 ? tuck * 0.9 : 0, twitch: after ? Math.max(0, Math.sin(t * 7)) * 0.2 : 0 } } });
  if (hit < 0) stamp(ctx, bigBale(0.8), 86, 206 + tremor(t, tuck > 0.8 ? 1 : 0)[1]);
  else if (!after) spun(ctx, bigBale(0.8), 86 - hit * 60, 190 - hit * 900, -hit * 14);
  if (hit > 0 && hit < 0.25) impact(ctx, 118, 170, t, '#fff6d0', 90);
  burst(ctx, 104, 180, hit, { colors: ['#f3d070', '#d9a83e', '#ffffff', '#b8862e'], count: 60, speed: 360, size: 5 });
  shockwave(ctx, 110, 176, hit, { color: '#fff6d0' });
  drawBigKnight(ctx, 430, 176, { s: 0.52, flipped: true, ...SUN, look: after ? [1, -1] : hit > 0 ? [0.6, -1] : [0.6, 0], squint: after ? 0.2 : 0 });
  if (after) { const p = during(hit, 1.55, 2.05); twinkle(ctx, 104, 58, Math.sin(p * Math.PI) * 13); if (hit > 1.62) caption(ctx, '(still going)', 104, 80, { back: '#5a3468' }); if (hit > 1.55) bigText(ctx, '?', 430, 104, { scale: 4, zoom: slam(hit - 1.55), colors: ['#ffffff'], drop: '#5a3468' }); }
  vignette(ctx, 0.7);
  return { shift: shake(hit, 11, 0.4), zoom: 1.04, at: [240, 160] };
}
function space(ctx, t, since) {
  ctx.drawImage(orbit(), 0, 0);
  glow(ctx, 410, 74, 60, '#fff0c8', 0.6);
  const p = since / 1.08;
  const [x, y] = [mixNumber(30, 452, p), 200 - Math.sin(p * Math.PI * 0.86) * 116];
  stamp(ctx, satellite(), 178 + since * 8, 84 + Math.sin(t * 2) * 3);
  for (let i = 0; i < 26; i++) { const back = p - i * 0.012; if (back > 0) rect(ctx, mixNumber(30, 452, back) + (chance(i) - 0.5) * 8, 200 - Math.sin(back * Math.PI * 0.86) * 116 + (chance(i, 1) - 0.5) * 14, 3, 2, i % 2 ? '#f3d070' : '#fff6d0'); }
  spun(ctx, bigBale(0.8), x, y, -t * 5, 0.8);
  if (since > 0.4) caption(ctx, 'Beep?', 178, 52, { back: '#ffffff', color: '#141440' });
  vignette(ctx, 0.6);
  return { zoom: 1 + since * 0.05 };
}

// --- The name ---

// He has corrected this before. He brought his own pen.
function nameTag(ctx, x, y, since) {
  ctx.save(); ctx.translate(x, y);
  rect(ctx, -67, -33, 134, 68, '#14101c'); rect(ctx, -65, -31, 130, 64, '#d8344f'); rect(ctx, -65, -31, 130, 3, '#ff8a9c');
  drawText(ctx, 'Hello', 0, -25, '#ffffff', { align: 'center', scale: 1 }); drawText(ctx, 'my name is', 0, -18, '#ffffff', { align: 'center' });
  rect(ctx, -61, -10, 122, 39, '#fffaf0');
  const fixed = since > 0.95;
  drawText(ctx, 'My-Cuh', 0, fixed ? -7 : 2, fixed ? '#a89cac' : '#2b2640', { align: 'center', scale: fixed ? 2 : 3 });
  const strike = during(since, 0.45, 0.65); const again = during(since, 0.68, 0.85);
  const at = fixed ? -2 : 9; const wide = fixed ? 28 : 44;
  if (strike > 0) for (let i = 0; i < wide * 2 * strike; i++) rect(ctx, -wide + i, at - 4 + (i / wide) * 4, 2, 3, '#e5263c');
  if (again > 0) for (let i = 0; i < wide * 2 * again; i++) rect(ctx, -wide + i, at + 5 - (i / wide) * 5, 2, 3, '#e5263c');
  if (fixed) { const shown = 'Mi-CUH'.slice(0, Math.ceil(during(since, 0.95, 1.5) * 6)); drawText(ctx, shown, -40, 9, '#e5263c', { scale: 3 }); if (since > 1.6) rect(ctx, -40, 27, 82 * during(since, 1.6, 1.8), 2, '#e5263c'); }
  ctx.restore();
}
function name(ctx, t, S, line, cues) {
  const since = t - S.name;
  gradient(ctx, ['#4a2a6a', '#8a3f78', '#d8606a', '#ff9a5a', '#ffd080'], 0, 260);
  rays(ctx, 240, 220, t * 0.14, { color: '#fff0c0', count: 16, alpha: 0.28 });
  glow(ctx, 240, 150, 190, '#ffd080', 0.7);
  for (let i = 0; i < 14; i++) { const x = i * 38 - 10; const h = 34 + chance(i) * 26; fillShape(ctx, poly([[x, 246], [x + 6, 246 - h], [x + 12, 246]]), '#5a3040'); }
  drawHeroDonkey(ctx, 240, 106 + Math.sin(t * 2.2), { s: 0.84, rim: { color: '#fff0c0', width: 2, side: [1, -0.5] }, face: { open: mouthAt(cues, line, t), lids: line ? 0.72 : 0.6, look: [0, since > 1.1 && since < 1.6 ? 0.8 : 0], brow: { angry: 1, up: since > 2.4 ? 5 : 0 }, ears: { turn: 0.05 + Math.max(0, Math.sin(since * 3)) * 0.1 } } });
  nameTag(ctx, 240, 198, since);
  motes(ctx, t, { color: '#fff0c0', count: 34, alpha: 0.7, speed: 14 });
  vignette(ctx, 0.7);
  const close = smooth(during(since, 0.15, 0.6)) - smooth(during(since, 1.9, 2.5));
  return { zoom: 1.02 + close * 0.36, at: [240, 236], shift: tremor(t, since > 0.45 && since < 0.85 ? 1 : 0) };
}

// --- High noon, at dawn ---

const bigHoof = () => keep('mi-hoof', () => sculpt(120, 130, { origin: [60, 104], scale: 2.6, ...SUN }, (tools) => { tools.part(tube([[-4, -40, 9], [0, -14, 8]]), FUR, { deep: 4, shine: 2 }); hoof(tools, [0, 0]); }));
function eyes(ctx, t, S) {
  const since = t - S.eyes;
  rect(ctx, 0, 0, W, 270, '#000000');
  const strip = (i, y, h, colors, paint) => {
    const p = ease((since - i * 0.17) / 0.14);
    if (p <= 0) return;
    ctx.save(); ctx.translate(Math.round((1 - p) * (i % 2 ? 480 : -480)), 0); ctx.beginPath(); ctx.rect(0, y, W, h); ctx.clip();
    gradient(ctx, colors, y, h); paint(); ctx.restore();
  };
  strip(0, 28, 62, ['#ff9a5a', '#ffc070', '#ff9a5a'], () => { impact(ctx, 240, 58, t, '#fff0c0', 130); drawBigKnight(ctx, 240, 60, { s: 2.5, look: [0, 0], squint: 0.55, ...SUN }); });
  strip(1, 94, 80, ['#8a2d30', '#c8584e', '#8a2d30'], () => { const back = overshoot((since - 0.4) / 0.2); drawDonkeyFace(ctx, 240, 140, { s: 2.6, ...SUN, hair: true, lids: 0.62, brow: { angry: 1.8 * back }, ears: { turn: back * 0.8 }, look: [0, 0] }); });
  strip(2, 178, 58, ['#d8784a', '#a85a40', '#7a4034'], () => {
    const drag = (since * 3.4) % 1;
    for (let i = 0; i < 30; i++) rect(ctx, chance(i) * W, 206 + chance(i, 1) * 28, 8, 2, '#c8784a');
    for (let i = 0; i < 5; i++) rect(ctx, 150, 222 + i * 3, 150 - i * 12, 1, '#5a2c28');
    stamp(ctx, bigHoof(), 290 - drag * 110, 190 - Math.sin(drag * Math.PI) * -3);
    burst(ctx, 200, 222, (since * 3.4 % 1) * 0.5, { colors: ['#e8a070', '#c8784a'], count: 16, speed: 160, size: 4, seed: Math.floor(since * 3.4) });
  });
  const last = during(t, S.card - 0.14, S.card);
  flash(ctx, 1 - last, 1, '#fff0c0', last * 0.8);
  return { shift: tremor(t, 1 + since), zoom: 1 + since * 0.05 };
}

function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 1, over: 'Mi-Cuh the', overScale: 4, name: 'Donkey', scale: 8, colors: ['#fff6d8', '#ffd98a', '#f59a4a', '#b0483a'], drop: '#4a1a1c', tint: '#ffd36b',
    rows: [['Breed', 'Not a horse'], ['Shampoo', 'Yes. The good one'], ['Smell', 'Arrives first']],
    back() {
      gradient(ctx, ['#6a1c28', '#a83434', '#e0683e', '#f5a04a'], 0, 270);
      rays(ctx, 132, 140, t * 0.3, { color: '#ffe08a', count: 16, alpha: 0.24 + kick * 0.2 });
      for (let i = 0; i < 46; i++) { const y = ((chance(i) * 300 + t * (50 + (i % 5) * 22)) % 300) - 14; const a = t * 3 + i; const x = chance(i, 1) * W; fillShape(ctx, tube([[x - Math.cos(a) * 6, y - Math.sin(a) * 6, 1], [x + Math.cos(a) * 6, y + Math.sin(a) * 6, 1]]), i % 3 ? '#ffd36b' : '#fff0b0'); } // hay
      ctx.globalAlpha = 0.5; fillShape(ctx, poly([[240, 0], [W, 0], [W, 270], [222, 270]]), '#2a0c18'); ctx.globalAlpha = 1;
      for (const y of [0, 248]) { rect(ctx, 0, y, W, 22, '#7a4a2c'); rect(ctx, 0, y ? y : 20, W, 2, '#ffd98a'); for (let x = -50; x < W; x += 50) { rect(ctx, x + ((t * 20) % 50), y, 2, 22, '#4a2a1c'); rect(ctx, x + 8 + ((t * 20) % 50), y + 10, 2, 2, '#ffd98a'); } }
    },
    who() {
      const p = overshoot(t / 0.28);
      const beat = Math.floor(t / 0.458) % 2;
      stamp(ctx, bigBale(1), 62, 236 + (1 - p) * 90); stamp(ctx, bigBale(1), 208, 240 + (1 - p) * 90);
      const up = [[[-74, 72], [-84, 22]], [[-66, 110], [-84, 78]]];
      const arms = beat ? [up[0], up[1].map(([x, y]) => [-x, y])] : [up[1], up[0].map(([x, y]) => [-x, y])];
      drawUpright(ctx, 132, 108 + (1 - p) * 190 - kick * 6, { s: 0.92, arms, knees: 8, rim: { color: '#fff0b8', width: 2, side: [1, -0.5] }, face: { open: t < 0.9 ? 3 : 0, grin: t >= 0.9, lids: 0.75, brow: { angry: 1.5 }, ears: { turn: 0.1 + kick * 0.25 } } });
      if (t > 0.3) for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; twinkle(ctx, [76, 190, 120][i], [64, 48, 30][i], Math.sin(q * Math.PI) * 7); }
    },
  });
}

export function donkeyIntro(ctx, t, { shots: S, cues }, line) {
  if (t < S.mane) return farm(ctx, t, S);
  if (t < S.turn) return mane(ctx, t, S.mane);
  if (t < S.kick) return turn(ctx, t, S, line, cues);
  if (t < S.name) return kick(ctx, t, S);
  if (t < S.eyes) return name(ctx, t, S, line, cues);
  if (t < S.card) return eyes(ctx, t, S);
  return card(ctx, t - S.card, kickAt('donkey', t, S.card));
}
