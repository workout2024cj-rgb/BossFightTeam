// The end of Mi-Cuh. Eleven years, one question, and a score card.

import { OUTLINE, makeCanvas } from './pixels.js';
import { backdrop, bigText, burst, caption, confetti, flash, glow, gradient, motes, rays, rect, shade, shake, shockwave, slam, tremor, vignette } from './scene-fx.js';
import { W, chance, during, fillShape, keep, mix, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { hand } from './scene-body.js';
import { stink } from './scene-couple.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { drawBigMi } from './scene-mi-body.js';
import { drawBigHer } from './scene-mi-girlfriend.js';
import { drawBigLeash, drawBoard, roseRain, wigPigeon } from './scene-mi-props.js';
import { PASSE, glint, herBox, spotlight, theater } from './scene-mi-stage.js';

const STAR = { color: '#ffffff', width: 2, side: [1, -0.6] };
const SUN = { color: '#ffd9a0', width: 2, side: [1, -0.4] };

// --- The dying swan ---

// Each one a little lower than the last. [how low, pose, how far he leans]
const FLOP = { left: [[-84, 90], [-126, 130]], right: [[84, 90], [126, 130]], fist: 'spread' };
const SWAN = [
  [0, PASSE, 0],
  [6, { ...FLOP, left: [[-90, 76], [-136, 40]], right: [[90, 76], [136, 40]], legs: [[[-20, 300], [-14, 380], 'point'], [[34, 296], [22, 372], 'point']] }, 0.1],
  [18, { ...FLOP, legs: [[[-52, 270], [-40, 340], 'point'], [[56, 268], [40, 340], 'point']] }, -0.16],
  [50, { left: [[-90, 76], [-136, 40]], right: [[80, 32], [28, -74]], fist: 'spread', legs: [[[-66, 236], [-120, 250], 'point'], [[62, 244], [10, 262], 'point']] }, 0.18],
  [56, { ...FLOP, left: [[-80, 32], [-28, -74]], legs: [[[-66, 236], [-120, 250], 'point'], [[62, 244], [10, 262], 'point']] }, -0.12],
];
const swan = (n) => keep(`mi-swan/${n}`, () => { const { canvas, ctx } = makeCanvas(230, 230); drawBigMi(ctx, 115, 66, { form: 'recital', s: 0.37, rim: STAR, pose: SWAN[n][1], head: [n % 2 ? 3 : -3, 0], face: { mood: n % 2 ? 'gasp' : 'sad', lids: n % 2 ? 0.05 : 0.6, look: [0, -0.9], brow: { up: 4, angry: -1.2 } } }); return canvas; });
const FALLS = [0, 0.3, 0.72, 1.2, 1.7];
function fall(ctx, t) {
  theater(ctx, t, 0.55);
  herBox(ctx, 424, 116, { lids: t > 1.1 ? 0.35 : 0.7, look: [-0.8, 0.5], brow: { angry: 0.4 } }, 0.7);
  spotlight(ctx, 226, 230, 90, 1);
  const n = FALLS.filter((at) => t >= at).length - 1;
  const p = smooth(during(t, FALLS[n], FALLS[n] + 0.24));
  const [low, , lean] = SWAN[n]; const [was, , leaned] = SWAN[Math.max(0, n - 1)];
  ctx.save(); ctx.translate(226, 78 + mixNumber(was, low, p)); ctx.rotate(mixNumber(leaned, lean, p) * 0.7 + Math.sin(t * 5) * 0.03); ctx.drawImage(swan(n), -115, -66); ctx.restore();
  glint(ctx, 222, 54 + mixNumber(was, low, p), 14, t);
  // One feather, for effect
  for (let i = 0; i < 9; i++) { const q = (t * 0.35 + chance(i)) % 1; fillShape(ctx, oval(0, 0, 4, 1.6, Math.sin(t * 3 + i)), '#ffffff', 150 + chance(i, 1) * 160 + Math.sin(t * 3 + i) * 12, 30 + q * 200); }
  if (t > 0.95) caption(ctx, 'Any minute now', 132, 62, { back: '#3a1060' });
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(t / 2.2) * 0.16, at: [226, 150] };
}

// --- The question ---

const dusk = (ctx, colors) => { gradient(ctx, colors, 0, 250); };
function ask(ctx, t, S, line, cues) {
  const since = t - S.ask;
  dusk(ctx, ['#14082c', '#2c1450', '#5a2a7a', '#9a5a9a']);
  spotlight(ctx, 240, 262, 160, 1, [300, -60]);
  const quiver = mouthAt(cues, line, t) ? 0 : tremor(t, 1)[0];
  drawBigMi(ctx, 240, 128, { form: 'recital', s: 1.12, legs: false, rim: { ...STAR, width: 3 }, pose: { left: [[-72, 150], [-22, 142]], right: [[72, 150], [22, 142]], fist: 'fist', front: true }, head: [quiver, 0], face: { open: mouthAt(cues, line, t), mood: 'sad', lids: 1.3, look: [0.3, -0.8], big: 1.24, brow: { up: 6, angry: -1.6 }, tears: 0.6 + during(since, 1, 2) * 0.4, clock: t * 0.7 } });
  glint(ctx, 224, 66, 16 + Math.sin(t * 3) * 4, t);
  motes(ctx, t, { color: '#ffe9c8', count: 30, alpha: 0.8, speed: 8 });
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 2.8) * 0.18, at: [240, 122] };
}

// --- The verdict ---

const scoreCard = (front) => keep(`mi-score/${front}`, () => {
  const { canvas, ctx } = makeCanvas(96, 112);
  rect(ctx, 0, 0, 96, 112, OUTLINE); rect(ctx, 2, 2, 92, 108, front ? '#fffaf0' : '#c42a4a');
  if (front) { rect(ctx, 6, 6, 84, 100, '#e8c060'); rect(ctx, 8, 8, 80, 96, '#fffaf0'); bigText(ctx, '10', 49, 28, { scale: 10, colors: ['#ff7a8c', '#c42a4a'], edge: '#5f1226' }); fillShape(ctx, tube([[26, 94, 1.6], [70, 92, 1.6]]), '#c42a4a'); } else { rect(ctx, 7, 7, 82, 98, '#8f1a33'); for (let y = 11; y < 100; y += 8) for (let x = 11 + (y % 16 === 3 ? 0 : 5); x < 84; x += 10) rect(ctx, x, y, 4, 4, '#e5506a'); }
  return canvas;
});
const holding = () => keep('mi-card-hand', () => sculpt(80, 70, { rim: SUN }, (tools) => hand(tools, [0, 6], { skin: ['#d79c80', '#f6cfb4', '#ffe9d8'], kind: 'fist', side: 1, size: 1.1 })));
function verdict(ctx, t, S, line) {
  const since = t - S.verdict;
  const LINE = 2; const FLIP = 3.5; // she lets it hang
  if (since > 0.95 && since < LINE - 0.1) { // meanwhile
    dusk(ctx, ['#14082c', '#2c1450', '#5a2a7a']);
    spotlight(ctx, 240, 262, 150, 0.8, [300, -60]);
    drawBigMi(ctx, 240, 156, { form: 'recital', s: 0.86, legs: false, rim: STAR, pose: { left: [[-72, 150], [-22, 142]], right: [[72, 150], [22, 142]], front: true }, face: { mood: 'shy', lids: Math.floor(since * 10) % 9 === 0 ? 0 : 1.35, look: [0.3, -0.9], big: 1.24, brow: { up: 6, angry: -1.4 }, sweat: 4, clock: t } });
    glint(ctx, 228, 108, 12, t);
    drawBigKnight(ctx, 92, 190, { s: 0.62, rim: STAR, look: [0.7, -0.9] }); wigPigeon(ctx, 390, 236, 1.1, { blink: since > 1.4 && since < 1.52, look: { rim: STAR } });
    vignette(ctx, 0.9);
    return { zoom: 1.02 + (since - 0.95) * 0.05, at: [240, 150] };
  }
  gradient(ctx, ['#2a0a1e', '#5a1630', '#8a2a40', '#b8505a'], 0, 250);
  for (let i = 0; i < 12; i++) { const x = i * 42; rect(ctx, x, 0, 21, 270, '#7a1c3422'); }
  const flip = since - FLIP;
  if (flip > 0) { rays(ctx, 356, 130, t * 0.5, { color: '#ffe9a0', count: 18, alpha: 0.4 }); glow(ctx, 356, 130, 130, '#ffe9a0', 0.8); }
  const soft = flip > -0.5;
  drawBigHer(ctx, 184, 116, { s: 1.12, legs: false, rim: SUN, pose: { left: [[-72, 134], [-34, 184]], right: [[84, 124], [118, 92]] }, face: { open: talk(line, 'girlfriend', t), mood: soft ? 'smile' : 'mad', lids: soft ? 0.95 : 0.58, look: [0, soft ? 0.1 : 0.5], brow: { angry: soft ? -0.2 : 1.2, up: soft ? 3 : 0 }, tears: flip > 0.5 ? 0.6 : 0, swing: Math.sin(t * 2) * 0.03 } });
  // One card. It takes its time.
  const p = during(flip, 0, 0.3);
  const wide = Math.max(0.06, Math.abs(Math.cos(p * Math.PI)));
  const size = 1 + Math.sin(p * Math.PI) * 0.16;
  ctx.save(); ctx.translate(356, 128); ctx.rotate(-0.05); ctx.scale(wide * size, size); ctx.drawImage(scoreCard(p > 0.5), -48, -56); ctx.restore();
  stamp(ctx, holding(), 334, 186);
  if (flip > 0.15) { shockwave(ctx, 356, 128, flip - 0.15, { color: '#ffe9a0', speed: 460 }); burst(ctx, 356, 128, flip - 0.15, { colors: ['#ffe9a0', '#ff7a8c', '#ffffff'], count: 40, speed: 280, size: 5 }); }
  if (flip > 0.6) caption(ctx, 'Out of 100', 356, 212, { back: '#ffffff', color: '#8f1a33' });
  // Chirp
  if (since < 0.9 || (since > 1 && since < LINE)) { const green = '#9ac85a'; rect(ctx, 424, 220, 22, 7, OUTLINE); rect(ctx, 425, 221, 20, 5, green); rect(ctx, 443, 216, 8, 8, OUTLINE); rect(ctx, 444, 217, 6, 6, green); rect(ctx, 447, 218, 2, 2, OUTLINE); for (const k of [0, 9]) rect(ctx, 427 + k, 214 - Math.round(Math.sin(t * 50)), 2, 9, green); if (Math.sin(t * 9) > 0) caption(ctx, 'Cri cri', 430, 198, { back: '#2a0a1e', color: '#c8e89a' }); }
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 4.8) * 0.12, at: [260, 120], shift: flip > 0.15 ? shake(flip - 0.15, 5, 0.3) : [0, 0] };
}

// --- The hug ---

function hug(ctx, t, S) {
  const since = t - S.hug;
  dusk(ctx, ['#4a1a5a', '#a03a78', '#f07a7a', '#ffc890']);
  rays(ctx, 230, 130, t * 0.3, { color: '#fff0c0', count: 16, alpha: 0.26 });
  roseRain(ctx, t, { count: 5, speed: 50 });
  const squeeze = overshoot(during(since, 0, 0.3));
  const rock = Math.sin(t * 3) * 3;
  drawBigMi(ctx, 182 + rock - (1 - squeeze) * 50, 128, { form: 'recital', s: 0.98, legs: false, rim: STAR, pose: { left: [[-78, 140], [-60, 196]], right: [[70, 140], [96, 136]] }, head: [8, 0], face: { mood: 'smile', lids: 0.05, brow: { up: 4, angry: -0.6 }, tears: 0.6, clock: t * 0.6 } });
  drawBigHer(ctx, 276 + rock * 0.8 + (1 - squeeze) * 60, 116, { s: 0.98, legs: false, rim: SUN, pose: { left: [[-76, 122], [-126, 140]], right: [[-6, 154], [-104, 172]], fist: 'spread', front: true }, head: [-7, 0], face: { mood: 'smile', peg: true, lids: 0.05, brow: { up: 3 }, swing: Math.sin(t * 3) * 0.05 } });
  stink(ctx, 150, 92, t, { count: 4, wide: 90, high: 60, alpha: 0.7 });
  glint(ctx, 176 + rock, 74, 14 + Math.sin(t * 4) * 4, t);
  // He has something in his visor
  const wipe = Math.sin(during(since, 0.6, 1.5) * Math.PI * 3) * 4;
  drawBigKnight(ctx, 414, 186, { s: 0.66, rim: SUN, happy: true });
  const drop = (t * 0.8) % 1; fillShape(ctx, oval(0, 0, 2.4, 3.4), '#8fd8ff', 405, 192 + drop * 34);
  const cloth = [424 + wipe, 178 + (1 - during(since, 0.4, 0.6)) * 90]; fillShape(ctx, poly([[-15, -9], [13, -12], [16, 9], [3, 15], [-12, 11]]), OUTLINE, ...cloth, 1.1); fillShape(ctx, poly([[-15, -9], [13, -12], [16, 9], [3, 15], [-12, 11]]), '#ffffff', ...cloth); fillShape(ctx, tube([[2, 10, 8], [30, 44, 10]]), OUTLINE, ...cloth); fillShape(ctx, tube([[2, 10, 6.6], [30, 44, 8.6]]), '#8b96b0', ...cloth);
  motes(ctx, t, { color: '#ffffff', count: 30, alpha: 0.7, speed: 14 });
  vignette(ctx, 0.6);
  return { zoom: 1.02 + smooth(since / 2.4) * 0.1, at: [230, 130], shift: shake(since, 4, 0.25) };
}

// --- Home ---

const evening = () => backdrop('mi-evening', (ctx, r) => {
  gradient(ctx, ['#3a2468', '#7a3a80', '#d85a7a', '#ff9a62', '#ffd88a'], 0, 168);
  for (let y = -58; y < 10; y++) { const half = Math.round(Math.sqrt(58 * 58 - y * y)); r(240 - half, 158 + y, half * 2, 1, y < -20 ? '#fffbe0' : '#fff0b0'); }
  for (let y = 164; y < 206; y++) r(0, y, W, 1, mix('#f09070', '#5a3a80', (y - 164) / 42));
  for (let i = 0; i < 130; i++) { const y = 166 + chance(i) * 38; r(240 + (chance(i, 1) - 0.5) * (70 + (y - 160) * (i % 3 ? 10 : 2)), y, 5 + chance(i, 2) * 14, 1, i % 3 ? '#ffc890' : '#fff6cc'); }
  for (let y = 204; y < 270; y++) r(0, y, W, 1, mix('#8a5a78', '#3a2450', (y - 204) / 66)); r(0, 204, W, 2, '#ffd0a0');
  for (let i = 0; i < 16; i++) { const y = 208 + i * 4; r(0, y, W, 1, '#6a4468'); } for (let i = -20; i <= 20; i++) for (let y = 206; y < 270; y++) if ((y >> 2) % 2 === (i & 1)) r(240 + i * (14 + (y - 204) * 0.5), y, 1, 1, '#5a3a60');
});
// From behind, so all there is of his face is the back of it
const STEP = [{ legs: [[[-22, 300], [-24, 392], -1], [[26, 296], [28, 366], 1]] }, { legs: [[[-26, 296], [-28, 366], -1], [[22, 300], [24, 392], 1]] }];
const DIM = ['#3a1c50', 0.42];
const dim = (color) => mix(color, ...DIM);
const EDGE = { color: '#ffe0a8', width: 2, side: [0.8, -0.8] };
const walker = (who, n) => keep(`mi-walker/${who}/${n}`, () => {
  const { canvas, ctx } = makeCanvas(150, 190);
  const cover = (shape, color, x, y) => { fillShape(ctx, shape, EDGE.color, x + 1, y - 1); fillShape(ctx, shape, dim(color), x, y); };
  if (who === 'mi') {
    drawBigMi(ctx, 75, 44, { form: 'recital', s: 0.32, tint: DIM, rim: EDGE, pose: { ...STEP[n], left: [[-74, 130], [-60, 186]], right: [[78, 128], [92, 178]] } });
    cover(oval(0, 0, 11.6, 18), '#f3cbae', 75, 46);
    // He kept the backpack
    for (const k of [-1, 1]) fillShape(ctx, oval(k * 10, -13, 4, 4), dim('#ffd36b'), 75, 90); fillShape(ctx, oval(0, 0, 14, 15), OUTLINE, 75, 90); fillShape(ctx, oval(0, 0, 13, 14), dim('#ff5a4a'), 75, 90); fillShape(ctx, oval(0, 5, 8, 6), dim('#b03228'), 75, 90);
  } else {
    drawBigHer(ctx, 75, 40, { s: 0.33, tint: DIM, rim: EDGE, pose: { ...STEP[n], left: [[-70, 130], [-84, 180]], right: [[64, 134], [54, 190]] } });
    cover(oval(0, 0, 13, 19), '#e8bb56', 75, 42); for (const x of [-7, -2, 4]) fillShape(ctx, tube([[x, -12, 0.8], [x * 1.3, 12, 0.8]]), dim('#fbe08e'), 75, 42);
    fillShape(ctx, oval(0, 0, 5, 5), dim('#e5304f'), 85, 27);
  }
  return canvas;
});
function gulls(ctx, t) { for (let i = 0; i < 5; i++) { const x = ((60 + i * 96 + t * 16) % 540) - 30; const y = 52 + (i * 23) % 44 + Math.sin(t + i) * 4; const f = Math.sin(t * 6 + i * 2) * 3; for (const k of [-1, 1]) fillShape(ctx, tube([[x, y, 0.8], [x + k * 5, y - 2 - f, 0.8], [x + k * 9, y + f * 0.5, 0.6]]), '#4a2050'); } }
function home(ctx, t, S) {
  const since = t - S.home;
  ctx.drawImage(evening(), 0, 0);
  rays(ctx, 240, 150, t * 0.1, { color: '#fff6d0', count: 18, alpha: 0.2 });
  glow(ctx, 240, 140, 170, '#ffe9b0', 0.7);
  gulls(ctx, t);
  const n = Math.floor(t * 3.4) % 2;
  const far = 1 - since * 0.05; // a long way home
  const bob = n * 2;
  for (const [x, w] of [[190, 34], [282, 36]]) { ctx.globalAlpha = 0.6; fillShape(ctx, poly([[x - w * 0.4, 236], [x + w * 0.4, 236], [x + (x - 240) * 0.6 + w, 275], [x + (x - 240) * 0.6 - w, 275]]), '#2a1440'); ctx.globalAlpha = 1; }
  const art = (who, x) => { const picture = walker(who, n); stamp(ctx, picture, x, 236 - (picture.height / 2) * far + bob, { scale: far }); };
  drawBoard(ctx, 160, 164 + bob, { s: 0.42, turn: -0.24, tint: DIM, rim: EDGE });
  art('mi', 190); art('her', 284);
  drawBigLeash(ctx, [198, 138 + bob], [260, 160 + bob], { sag: 16 + n * 3, wide: 3 });
  stink(ctx, 190, 84, t, { count: 3, wide: 46, high: 46, alpha: 0.7 });
  glint(ctx, 190, 91 + bob, 13 + Math.sin(t * 5) * 4, t);
  drawBigKnight(ctx, 394, 168 + (1 - n) * 2, { s: 0.36, back: true, full: true, tint: ['#2a1440', 0.62], rim: { color: '#ffe0a8', width: 2, side: [-1, -0.5] } });
  wigPigeon(ctx, 90, 236 - Math.abs(Math.sin(t * 10)) * 4, 0.72, { look: { tint: ['#2a1440', 0.5], rim: { color: '#ffe0a8', width: 1, side: [1, -0.6] } } });
  vignette(ctx, 0.6);
  return { zoom: 1.12 - smooth(since / 3) * 0.1, at: [240, 170] };
}

function ears(ctx, t, S, line, cues) {
  const since = t - S.ears;
  ctx.drawImage(evening(), 0, 0);
  glow(ctx, 260, 130, 200, '#ffe9b0', 0.7);
  gulls(ctx, t);
  const pop = [0.02, 0.36].map((at) => overshoot(during(since, at, at + 0.14)));
  const bray = since > 0.8 && line;
  const open = mouthAt(cues, line, t);
  if (bray) rays(ctx, 200, 130, t, { color: '#fff6d0', count: 14, alpha: 0.3 });
  drawBigHer(ctx, 366, 130, { s: 0.84, legs: false, rim: SUN, pose: since > 1.7 ? { left: [[-66, 126], [-26, 60]], right: [[70, 134], [36, 182]], fist: ['spread', 'fist'], front: true } : {}, head: [0, since > 1.7 ? 5 : 0], face: { mood: since > 1.7 ? 'smile' : 'calm', lids: since > 1.7 ? 0.05 : since > 0.3 ? 1.1 : 0.6, look: [-0.95, since > 0.3 ? -0.5 : 0], brow: { up: since > 0.3 ? 4 : 0 }, swing: Math.sin(t * 2.4) * 0.05 } });
  drawBigMi(ctx, 188, 150 - (bray ? open * 2 : 0), { form: 'recital', s: 1.02, legs: false, rim: SUN, pose: { right: [[84, 132], [128, 150]], left: REST }, head: [0, bray ? -open * 2 : 0], face: { open, mood: since < 0.8 ? 'gasp' : 'grin', lids: since < 0.8 ? 1.3 : bray ? 0.05 : 1, look: since < 0.8 ? [since < 0.36 ? -0.7 : 0.7, -1] : [0, 0], brow: { up: 4 }, ears: pop, earTurn: bray ? Math.sin(t * 22) * 0.12 : 0 } });
  drawBigLeash(ctx, [222, 236], [330, 232], { sag: 8, t });
  if (since < 0.75) bigText(ctx, since < 0.36 ? 'Pop' : 'Pop pop', since < 0.36 ? 92 : 300, 48, { scale: 4, zoom: slam(since < 0.36 ? since : since - 0.36), colors: ['#ffffff', '#ffd0a0'], drop: '#6a1a58' });
  if (open) for (let i = 0; i < 3; i++) { const q = (since * 2 + i / 3) % 1; ctx.globalAlpha = 1 - q; for (const k of [-1, 1]) fillShape(ctx, tube([[188 + k * (66 + q * 50), 150, 1.6], [188 + k * (76 + q * 56), 172, 2], [188 + k * (66 + q * 50), 196, 1.6]]), '#ffffff'); ctx.globalAlpha = 1; }
  vignette(ctx, 0.6);
  const last = during(t, S.card - 0.14, S.card); flash(ctx, 1 - last, 1, '#fff6e0', last);
  return { zoom: 1 + smooth(since / 3.2) * 0.08, at: [230, 140], shift: open > 1 ? tremor(t, 1) : [0, 0] };
}
const REST = [[-76, 146], [-66, 200]];

// --- The picture on her phone ---

function goodBoy(ctx, t, kick) {
  ctx.drawImage(evening(), 0, 0);
  rays(ctx, 240, 158, t * 0.2, { color: '#fff6d0', count: 18, alpha: 0.24 + kick * 0.12 });
  glow(ctx, 240, 150, 200, '#ffe9b0', 0.6);
  gulls(ctx, t);
  const pop = (i) => (1 - overshoot((t - 0.1 - i * 0.12) / 0.3)) * 190;
  const on = Math.floor(t / 0.8) % 2;
  for (const [x, w] of [[186, 44], [290, 40], [398, 34], [80, 26]]) { ctx.globalAlpha = 0.5; fillShape(ctx, oval(x, 252, w, 5), '#1c0c30'); ctx.globalAlpha = 1; }
  drawBigKnight(ctx, 398, 144 + pop(2), { s: 0.27, full: true, rim: SUN, happy: true });
  drawBigHer(ctx, 290, 124 + pop(1) - kick * 2, { s: 0.31, rim: SUN, pose: { left: [[-72, 116], [-98, 74]], right: [[64, 134], [30, 178]], fist: ['spread', 'fist'] }, face: { mood: 'smile', peg: true, lids: 0.8, look: [-0.9, 0], brow: { up: 2 } } });
  drawBigMi(ctx, 186, 126 + pop(0) - kick * 5, { form: 'recital', s: 0.3, rim: SUN, pose: on ? { ...PASSE, left: [[-92, 60], [-120, 0]], right: [[92, 60], [120, 0]] } : { left: [[-92, 60], [-120, 0]], right: [[72, 126], [54, 180]], fist: ['spread', 'fist'] }, face: { mood: 'grin', lids: on ? 0.05 : 1, ears: [1, 1], earTurn: Math.sin(t * 8) * 0.06, brow: { up: 3 } } });
  drawBigLeash(ctx, [204, 176 + pop(0)], [262, 150 + pop(1)], { sag: 18, wide: 3 });
  stink(ctx, 146, 134, t, { count: 2, wide: 20, high: 20 }); stink(ctx, 226, 130, t, { count: 2, wide: 20, high: 20 });
  wigPigeon(ctx, 78, 252 + pop(3) - (on ? kick * 6 : 0), 0.9, { blink: t % 2.4 < 0.12, look: { rim: SUN } });
  drawBoard(ctx, 116, 240 + pop(3), { s: 0.32, turn: 0.1, spin: t * 3, rim: SUN });
  confetti(ctx, t, 80);
  bigText(ctx, 'Good boy', 240, 20, { scale: 9, zoom: slam(t - 0.05) * (1 + kick * 0.03), colors: ['#ffffff', '#fff3cf', '#ffd36b', '#ff9a4a'], drop: '#6a1a58' });
  // Stamped, and notarized
  if (t > 0.9) { const p = slam(t - 0.9, 0.12); ctx.save(); ctx.translate(404, 96); ctx.rotate(0.14); ctx.scale(p, p); rect(ctx, -56, -11, 112, 23, '#2f5a1c'); rect(ctx, -54, -9, 108, 19, '#c8f08a'); bigText(ctx, 'Still stinks', 0, -5, { scale: 2, colors: ['#2f7a1c'], edge: '#c8f08a' }); ctx.restore(); }
  if (t > 2.4) caption(ctx, 'The hair was happy where it was', 240, 259, { back: '#ffffff', color: '#6a1a58' });
  burst(ctx, 240, 120, t, { colors: ['#ffffff', '#ffd36b', '#ff7ab8'], count: 60, speed: 420, size: 5 });
  flash(ctx, t, 0.35, '#fff6e0');
  shade(ctx, '#000000', during(t, 5.1, 5.6));
  return { shift: shake(t, 7, 0.4), zoom: 1 + kick * 0.01 };
}

export function miEnding(ctx, t, { shots: S, cues }, line) {
  if (t < S.ask) return fall(ctx, t);
  if (t < S.verdict) return ask(ctx, t, S, line, cues);
  if (t < S.hug) return verdict(ctx, t, S, line);
  if (t < S.home) return hug(ctx, t, S);
  if (t < S.ears) return home(ctx, t, S);
  if (t < S.card) return ears(ctx, t, S, line, cues);
  return goodBoy(ctx, t - S.card, kickAt('recital', t, S.card));
}
