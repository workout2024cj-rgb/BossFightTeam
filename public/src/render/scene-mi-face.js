// Mi-Cuh's face for close-ups, at any size, with his hair on or somewhere else entirely. The head and the hair are
// sculpted once; eyes, brows and mouth are drawn live. Units as in scene-face.js: eyes at y = 0, chin near 52.

import { OUTLINE } from './pixels.js';
import { eye } from './scene-face.js';
import { blob, fillShape, flip, keep, mix, oval, sculpt, tube } from './scene-kit.js';

export const SKIN = ['#d39b7e', '#f3cbae', '#ffe6d2'];
export const HAIR = ['#38230f', '#694529', '#9c6b41'];
export const TIP = '#d9a860'; // the sun has been here
export const FUR = ['#6d6673', '#928a98', '#b6aeb9'];
export const PINK = '#dba0a6';
const LIP = ['#b4585a', '#d98482', '#efaaa4'];
const IRIS = '#3f9490';
const both = (shape) => [shape, flip(shape)];

// One loose curl: it leaves the head, turns round once and thinks about it
export function ringlet({ part, patch }, [x, y, r, way = 1, start = -1.6], edge = OUTLINE) {
  const at = (k, wide = 1) => { const a = start + k * 0.62; const d = r * (0.8 - k * 0.07); return [x + way * Math.cos(a) * d, y + Math.sin(a) * d, r * (0.42 - k * 0.024) * wide]; };
  part(oval(x, y, r, r), [HAIR[0], HAIR[0], HAIR[1]], { deep: r * 0.4, shine: 1, edge });
  const path = Array.from({ length: 9 }, (_, k) => at(k));
  part(tube(path), HAIR, { deep: r * 0.22, shine: r * 0.12, edge: HAIR[0] });
  const [from, to] = way > 0 ? [0, 4] : [1, 5];
  patch(tube(path.slice(from, to).map(([px, py, pr]) => [px - pr * 0.25, py - pr * 0.35, pr * 0.3])), HAIR[2]);
  patch(tube(path.slice(from + 1, to - 1).map(([px, py, pr]) => [px - pr * 0.3, py - pr * 0.45, pr * 0.2])), TIP);
}

const BACK = [[-40, 6, 10, -1], [40, 6, 10, 1], [-44, -10, 11, 1], [44, -10, 11, -1], [-42, -28, 12, -1], [42, -28, 12, 1], [-33, -46, 13, 1], [33, -46, 13, -1], [-16, -58, 13, -1], [17, -58, 13, 1], [0, -62, 13, 1]];
const FRONT = [[-29, -34, 12, -1], [30, -34, 12, 1], [-12, -45, 12, 1], [12, -46, 12, -1], [-36, -18, 9, 1], [37, -18, 9, -1], [-22, -22, 9, 1, -1.4], [23, -23, 9, -1, -1.4], [1, -31, 11, -1], [-10, -23, 7, 1, -1.2], [12, -22, 7, 1, -1.8], [4, -17, 6, -1, -1.6], [-17, -13, 5, -1, -1.2]];

const hairArt = (which, { s, tint, rim, sun }) => keep(`mi-hair/${which}/${s}/${JSON.stringify([tint, rim, sun])}`, () => sculpt(Math.round(130 * s), Math.round(120 * s), { origin: [65 * s, 84 * s], scale: s, tint, rim, sun }, (tools) => {
  if (which === 'back' || which === 'all') { tools.part(blob([[-40, 4], [-42, -30], [-24, -54], [0, -60], [24, -54], [42, -30], [40, 4], [0, 10]]), [HAIR[0], HAIR[0], HAIR[1]], { deep: 4 }); for (const c of BACK) ringlet(tools, c); }
  if (which === 'front') tools.part(blob([[-34, -14], [-36, -34], [-20, -56], [0, -62], [20, -56], [36, -34], [34, -14], [22, -24], [0, -30], [-22, -24]]), HAIR[0], { line: 0 });
  if (which !== 'back') for (const c of FRONT) ringlet(tools, c, HAIR[0]);
}));
// All of it, for when it goes out on its own
export const loneHair = (s = 1, look = {}) => hairArt('all', { s, ...look });

const headArt = ({ s, tint, rim, sun, neck }) => keep(`mi-head/${s}/${JSON.stringify([tint, rim, sun, neck])}`, () => sculpt(Math.round(110 * s), Math.round(160 * s), { origin: [55 * s, 74 * s], scale: s, tint, rim, sun }, ({ part, patch }) => {
  if (neck) part(blob([[-13, 34], [13, 34], [14, 70], [9, 79], [-9, 79], [-14, 70]]), [SKIN[0], SKIN[0], SKIN[1]], { deep: 5 });
  for (const e of both(blob([[-32, -4], [-42, -10], [-46, 1], [-41, 14], [-32, 15]]))) part(e, SKIN, { deep: 3 });
  for (const e of both(tube([[-40, -5, 0.8], [-41.5, 2, 1], [-38, 9, 0.8]]))) patch(e, SKIN[0], { clip: false });
  part(blob([[-34, -20], [-31, -40], [-17, -55], [0, -59], [17, -55], [31, -40], [34, -20], [33, 4], [30, 25], [20, 43], [8, 53], [-8, 53], [-20, 43], [-30, 25], [-33, 4]]), SKIN, { deep: 5, shine: 2 });
  for (const k of [-1, 1]) patch(oval(k * 22, 17, 7, 4.4), '#eeaa98', { dither: true });
  patch(blob([[-21, -44], [-10, -51], [-3, -51], [-13, -43], [-20, -33], [-24, -34]]), '#fff6ea'); patch(oval(-24, -27, 2, 3), '#fff6ea'); // you could land planes by it
  patch(blob([[2, -4], [5, 8], [7, 15], [3, 19], [-5, 19], [-6, 16], [2, 14]]), SKIN[0]);
  patch(blob([[-2, 0], [2, 0], [4, 13], [1, 16], [-4, 15]]), SKIN[1]);
  patch(oval(-1, 13, 2, 1.5), SKIN[2]);
  for (const k of [-1, 1]) patch(oval(k * 3.4, 18.2, 1.3, 0.8), '#a1604f');
}));

// A donkey's ear, its root at the bottom middle
export const earArt = (s, look = {}) => keep(`mi-ear/${s}/${JSON.stringify(look)}`, () => sculpt(Math.round(40 * s), Math.round(84 * s), { origin: [20 * s, 78 * s], scale: s, ...look }, ({ part, patch }) => {
  part(blob([[-8, 2], [-14, -28], [-10, -56], [1, -74], [10, -54], [14, -28], [9, 2]]), FUR, { deep: 5, shine: 2 });
  patch(blob([[-3, -4], [-7, -28], [-4, -50], [1, -62], [6, -48], [7, -28], [4, -4]]), PINK);
  patch(blob([[1, -6], [0, -34], [3, -56], [6, -44], [7, -26], [4, -5]]), '#c4868e');
}));
/** An ear at (x, y), leaning `turn` radians, `grow` from nothing to 1 */
export function drawEar(ctx, x, y, s, { turn = 0, grow = 1, look } = {}) {
  if (grow <= 0.02) return;
  const art = earArt(s, look);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(turn);
  ctx.scale(0.55 + grow * 0.45, grow);
  ctx.drawImage(art, Math.round(-20 * s), Math.round(-78 * s));
  ctx.restore();
}

const DARK = '#5b1f29';
const TEETH = '#fffaf0';
// `open` 0 to 3 is how loud he is, `mood` is what the famous lips do between words
function mouth(ctx, x, y, s, { open, mood, tone }) {
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  const line = (path) => draw(tube(path), '#8a3f42');
  if (mood === 'gasp' && open < 2) { draw(oval(0, 34, 8.5, 10), LIP[0]); draw(oval(0, 41, 6, 3), LIP[2]); draw(oval(0, 33.6, 5.6, 7), DARK); return; }
  if (mood === 'grit') {
    draw(blob([[-17, 27], [0, 25], [17, 27], [18, 35], [0, 40], [-18, 35]]), LIP[0]); draw(blob([[-15, 29], [0, 27], [15, 29], [16, 34], [0, 38], [-16, 34]]), TEETH);
    for (let i = -2; i <= 2; i++) draw(tube([[i * 5.4, 28, 0.4], [i * 5.4, 37, 0.4]]), '#cbbdb6'); draw(tube([[-15, 32.4, 0.4], [15, 32.4, 0.4]]), '#cbbdb6'); return;
  }
  if (open < 1 && (mood === 'grin' || mood === 'shy')) {
    const w = mood === 'shy' ? 15 : 19;
    draw(blob([[-w - 2, 25], [-w * 0.4, 28], [0, 28.4], [w * 0.4, 28], [w + 2, 25], [w * 0.7, 36], [0, 41], [-w * 0.7, 36]]), LIP[0]);
    draw(blob([[-w, 27], [0, 30], [w, 27], [w * 0.64, 34.6], [0, 37.6], [-w * 0.64, 34.6]]), TEETH);
    for (let i = -2; i <= 2; i++) draw(tube([[i * 5, 30, 0.4], [i * 4.6, 36 - Math.abs(i), 0.4]]), '#dccfc6');
    draw(tube([[-w * 0.4, 39, 1.2], [w * 0.4, 39, 1.2]]), LIP[2]);
    for (const k of [-1, 1]) draw(tube([[k * (w + 2), 20, 0.7], [k * (w + 4.6), 25, 0.8], [k * (w + 2), 30, 0.5]]), SKIN[0]);
    return;
  }
  if (open < 1) {
    const [l, r] = { smirk: [1.5, -3.5], smile: [-3, -3], sad: [3.4, 3.4], stern: [1, 1] }[mood] ?? [0.6, 0.6];
    draw(blob([[-12, 32 + l], [-5, 28], [0, 29.4], [5, 28], [12, 32 + r], [0, 33.6]]), LIP[1]);
    draw(blob([[-12, 32 + l], [0, 32.6], [12, 32 + r], [6, 38.4], [0, 39.6], [-6, 38.4]]), LIP[1]);
    draw(tube([[-5, 38.2, 1], [4, 38.2, 1]]), LIP[2]);
    line([[-13, 32 + l, 0.8], [-5, 32.6, 1], [0, 33.4, 1.1], [5, 32.6, 1], [13, 32 + r, 0.8]]);
    return;
  }
  const glad = mood === 'grin' || mood === 'smile' || mood === 'smirk' ? 3 : mood === 'sad' ? -3 : 0;
  const w = 10 + open * 2 + (glad > 0 ? 3 : 0);
  const h = [0, 6, 11, 16][open];
  draw(blob([[-w - 3, 31 - glad], [-w * 0.4, 25], [0, 27], [w * 0.4, 25], [w + 3, 31 - glad], [w * 0.7, 33 + h * 0.8], [0, 36 + h], [-w * 0.7, 33 + h * 0.8]]), LIP[0]);
  draw(blob([[-w * 0.5, 34 + h * 0.86], [0, 32 + h], [w * 0.5, 34 + h * 0.86], [0, 36.4 + h]]), LIP[2]);
  draw(blob([[-w, 31 - glad * 0.8], [0, 29.4], [w, 31 - glad * 0.8], [w * 0.64, 31 + h * 0.8], [0, 32 + h], [-w * 0.64, 31 + h * 0.8]]), DARK);
  draw(blob([[-w * 0.86, 30.6 - glad * 0.6], [0, 29.6], [w * 0.86, 30.6 - glad * 0.6], [w * 0.6, 34], [0, 34.4], [-w * 0.6, 34]]), TEETH);
  if (open > 1) draw(oval(0, 29.6 + h, w * 0.45, 3), '#e0777c');
}

export function spirals(ctx, x, y, s, clock, white = '#ffffff') {
  for (const side of [-1, 1]) {
    fillShape(ctx, oval(side * 15, 0, 10.4, 10.4), OUTLINE, x, y, s); fillShape(ctx, oval(side * 15, 0, 9.4, 9.4), white, x, y, s);
    fillShape(ctx, { path: Array.from({ length: 16 }, (_, i) => { const a = i * 0.8 + clock * 9 * side; return [side * 15 + Math.cos(a) * i * 0.55, Math.sin(a) * i * 0.55, 0.8]; }) }, '#34506e', x, y, s);
  }
}
export function tearsOf(ctx, x, y, s, amount, clock) {
  for (const side of [-1, 1]) {
    fillShape(ctx, oval(side * 15, 5, 8 * amount, 2.4), '#c8ecff', x, y, s);
    const p = (clock * 0.9 + (side > 0 ? 0.5 : 0)) % 1;
    fillShape(ctx, oval(side * 20, 8 + p * 34, 1.8, 2.6), '#8fd8ff', x, y, s);
  }
}

/**
 * His whole head with his eyes at (x, y). open 0-3, mood 'pout' | 'smirk' | 'smile' | 'grin' | 'shy' | 'stern' | 'sad' | 'gasp' | 'grit',
 * lids 0-1.4, look [-1..1, -1..1], brow { up, angry }, bald, sweat, tears 0-1, dizzy,
 * hair: how far his hair has left his head, ears: [left, right] how much of the donkey is left, 0-1
 */
export function drawMiFace(ctx, x, y, { s = 1, open = 0, mood = 'pout', lids = 0.86, look = [0, 0], brow = {}, bald = false, hair = [0, 0], ears, earTurn = 0, big = 1.08, wink, dizzy, sweat = 0, tears = 0, clock = 0, neck = true, tint, rim, sun }) {
  const tone = (color) => (tint ? mix(color, tint[0], tint[1]) : color);
  const L = { s, tint, rim, sun };
  const at = (art, ox, oy, [dx, dy] = [0, 0]) => ctx.drawImage(art, Math.round(x + dx - ox * s), Math.round(y + dy - oy * s));
  if (ears) ears.forEach((grow, i) => { const k = i ? 1 : -1; drawEar(ctx, x + k * 24 * s, y - 40 * s, s * 0.9, { turn: k * (0.34 + earTurn), grow, look: { tint, rim, sun } }); });
  if (!bald) at(hairArt('back', L), 65, 84, hair);
  at(headArt({ ...L, neck }), 55, 74);
  const { up = 0, angry = 0 } = brow;
  if (dizzy) spirals(ctx, x, y, s, clock, tone('#ffffff'));
  else for (const side of [-1, 1]) {
    eye(ctx, x + side * 15 * s, y, s * 0.94, side, { open: wink && side > 0 ? 0.05 : lids, look, big, iris: tone(IRIS), white: tone('#ffffff'), dark: OUTLINE, skin: tone(SKIN[0]) });
  }
  if (tears) tearsOf(ctx, x, y, s, tears, clock);
  mouth(ctx, x, y, s, { open, mood, tone });
  if (!bald) at(hairArt('front', L), 65, 84, hair);
  for (const side of [-1, 1]) { // over his hair, because nothing can hide those
    const inner = -12.6 - up + angry * 4.6;
    const outer = -13.6 - up - angry * 1.6 + (angry < 0 ? -angry * 4 : 0);
    fillShape(ctx, tube([[side * 5.6, inner, 2.1], [side * 15, (inner + outer) / 2 - 2, 2.7], [side * 26, outer + 2, 1.3]]), tone(HAIR[0]), x, y, s);
  }
  for (let i = 0; i < sweat; i++) { const p = (clock * 0.7 + i * 0.37) % 1; const k = i % 2 ? 1 : -1; fillShape(ctx, oval(k * (27 + (i % 3) * 2), -14 + p * 52, 2, 3), '#8fd8ff', x, y, s); fillShape(ctx, oval(k * (27 + (i % 3) * 2) - 0.6, -15 + p * 52, 0.7, 1), '#ffffff', x, y, s); }
}
