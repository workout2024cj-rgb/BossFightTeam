// KJ Lark's face for close-ups, at any size: swept brown hair, and a grin that is most of him. The head is
// sculpted once; eyes, brows and mouth are drawn live. Units as in scene-face.js: eyes at y = 0, chin near 50.

import { OUTLINE } from './pixels.js';
import { eye } from './scene-face.js';
import { blob, chance, fillShape, flip, keep, mix, oval, poly, sculpt, tube } from './scene-kit.js';

export const SKIN = ['#d99f8c', '#f6cdb8', '#ffe6d8'];
export const HAIR = ['#4a2f20', '#6f4a31', '#a5764f'];
export const RED = ['#7d1424', '#b81f33', '#e2505c'];
export const BLUE = ['#182f86', '#2444b8', '#5676f0'];
export const GOLD = ['#a8741c', '#ffcf5a', '#fff0b8'];
const WIG = ['#0b0a12', '#1b1926', '#454260'];
const STUBBLE = ['#5d4434', '#7a5c48', '#96755c'];
const both = (shape) => [shape, flip(shape)];

const QUIFF = blob([[-38, -8], [-41, -26], [-34, -45], [-14, -56], [12, -58], [33, -47], [40, -28], [38, -8], [34, -15], [31, -26], [18, -31], [2, -29], [-12, -24], [-25, -17], [-33, -12]]);
const LOCKS = [
  [[-37, -14, 1], [-34, -32, 4], [-20, -46, 5], [0, -52, 2]], [[-30, -18, 1], [-22, -34, 4.5], [-4, -46, 5], [18, -52, 1.5]],
  [[-18, -23, 1], [-4, -36, 4.5], [14, -43, 5], [30, -44, 1.5]], [[2, -28, 1], [16, -34, 4], [30, -36, 4], [37, -24, 1]],
];

function hair({ part, patch }, shaved) {
  // `shaved` 0 to 1: how far the clippers have been, from his right to his left
  part(blob([[-36, -4], [-38, -24], [-28, -41], [0, -47], [28, -41], [38, -24], [36, -4], [31, -18], [16, -25], [-16, -25], [-31, -18]]), STUBBLE, { deep: 5, shine: 2, line: shaved ? 1 : 0 });
  for (let i = 0; i < 90; i++) patch(oval(-34 + chance(i) * 68, -46 + chance(i, 1) * 34, 0.6, 0.6), i % 3 ? STUBBLE[0] : STUBBLE[2]);
  if (shaved >= 1) return;
  const from = -42 + shaved * 84;
  const cut = ({ points }) => ({ points: points.map(([x, y]) => (x > from ? [x, y] : [from + (y % 7) * 0.5, Math.min(y, -24)])) });
  part(shaved ? cut(QUIFF) : QUIFF, HAIR, { deep: 6, shine: 3 });
  for (const path of LOCKS) if (path[1][0] > from) { patch(tube(path), HAIR[2]); patch(tube(path.map(([x, y, r]) => [x + 2, y + 3.4, r * 0.55])), HAIR[1]); patch(tube(path.map(([x, y, r]) => [x + 3, y + 6, r * 0.3])), HAIR[0]); }
}

const headArt = ({ s, shaved, tint, rim, sun }) => keep(`kj/${s}/${shaved}/${JSON.stringify([tint, rim, sun])}`, () => sculpt(Math.round(110 * s), Math.round(150 * s), { origin: [55 * s, 66 * s], scale: s, tint, rim, sun }, (tools) => {
  const { part, patch } = tools;
  part(blob([[-15, 30], [15, 30], [17, 70], [10, 78], [-10, 78], [-17, 70]]), [SKIN[0], SKIN[0], SKIN[1]], { deep: 5 });
  for (const e of both(blob([[-33, -5], [-42, -9], [-45, 2], [-41, 14], [-33, 15]]))) { part(e, SKIN, { deep: 3 }); }
  for (const e of both(tube([[-40, -4, 0.8], [-41, 3, 1], [-38, 9, 0.8]]))) patch(e, SKIN[0], { clip: false });
  part(blob([[-33, -22], [0, -42], [33, -22], [35, 2], [32, 24], [22, 42], [9, 51], [-9, 51], [-22, 42], [-32, 24], [-35, 2]]), SKIN, { deep: 5, shine: 2 });
  for (const k of [-1, 1]) patch(oval(k * 23, 15, 7.5, 5), '#f0a596', { dither: true });
  patch(blob([[2, -3], [6, 8], [8, 14], [4, 18], [-5, 18], [-7, 15], [2, 14]]), SKIN[0]);
  patch(blob([[-3, 0], [2, 0], [4, 12], [1, 15], [-4, 14]]), SKIN[1]);
  patch(oval(-1, 12, 2.2, 1.6), SKIN[2]);
  for (const k of [-1, 1]) patch(oval(k * 3.6, 17.2, 1.4, 0.8), '#a1604f');
  hair(tools, shaved);
}));

// The hat, and the wig that lives in it. They have never been apart.
const wigBack = (s, look) => keep(`kj-wig/${s}/${JSON.stringify(look)}`, () => sculpt(Math.round(130 * s), Math.round(130 * s), { origin: [65 * s, 60 * s], scale: s, ...look }, ({ part, patch }) => {
  part(blob([[-40, -34], [0, -46], [40, -34], [50, 0], [54, 40], [44, 58], [26, 60], [20, 30], [-20, 30], [-26, 60], [-44, 58], [-54, 40], [-50, 0]]), WIG, { deep: 6, shine: 3 });
  for (const k of [-1, 1]) for (const x of [46, 40]) patch(tube([[k * (x - 4), -10, 0.8], [k * x, 20, 1.2], [k * (x - 3), 52, 0.8]]), WIG[2]);
}));
const hatArt = (s, look) => keep(`kj-hat/${s}/${JSON.stringify(look)}`, () => sculpt(Math.round(150 * s), Math.round(160 * s), { origin: [75 * s, 122 * s], scale: s, ...look }, ({ part, patch }) => {
  for (const lock of both(blob([[-40, -30], [-30, -30], [-32, 0], [-31, 34], [-37, 50], [-47, 46], [-49, 14], [-46, -14]]))) part(lock, WIG, { deep: 4, shine: 2.4 });
  part(blob([[-38, -34], [38, -34], [37, -19], [24, -14], [0, -13], [-24, -14], [-37, -19]]), WIG, { deep: 3, shine: 2 });
  for (let x = -30; x <= 30; x += 7) patch(tube([[x, -30, 0.7], [x * 1.04, -16, 0.7]]), WIG[2]);
  // Wider the higher it goes, like its owner's opinion of himself
  part(poly([[-34, -30], [34, -30], [40, -52], [50, -78], [62, -104], [0, -110], [-62, -104], [-50, -78], [-40, -52]]), RED, { deep: 9, shine: 4 });
  for (let i = -5; i <= 5; i++) for (const lean of [-1, 1]) {
    const ribbon = [[i * 13 - lean * 20, -28, 1.9], [i * 17 + lean * 24, -108, 2.4]];
    patch(tube(ribbon), BLUE[1]); patch(tube(ribbon.map(([x, y]) => [x + 1.4, y, 0.7])), GOLD[1]);
  }
  part(tube([[-35, -31, 3], [0, -29, 3.4], [35, -31, 3]]), GOLD, { deep: 1.6, shine: 1.2 });
  part(tube([[-62, -105, 3], [-30, -110, 3.2], [0, -111, 3.2], [30, -110, 3.2], [62, -105, 3]]), GOLD, { deep: 1.6, shine: 1.2 });
  for (let x = -54; x <= 54; x += 12) part(oval(x, -112 + Math.abs(x) * 0.09, 3.4, 3.4), ['#cfc6dd', '#ffffff', '#ffffff'], { deep: 1 });
  part(oval(0, -44, 6, 7), ['#1f9f5c', '#4fe08a', '#d8ffe4'], { deep: 2, shine: 1.4 });
}));

const TEETH = '#fffaf0';
const LIP = ['#b9555c', '#e07f86'];
// `open` 0 to 3 is how loud he is; `mood` is what his mouth does between words
function mouth(ctx, x, y, s, { open, mood, tone }) {
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  if (mood === 'gasp') { draw(oval(0, 33, 8, 10), LIP[0]); draw(oval(0, 33, 6, 8), '#5d1f27'); draw(oval(0, 38, 4, 3), LIP[1]); return; }
  if (open < 1 && mood === 'stern') { draw(tube([[-11, 33, 1.2], [0, 31, 1.4], [11, 33, 1.2]]), '#8f4547'); draw(tube([[-6, 37, 0.9], [6, 37, 0.9]]), LIP[1]); return; }
  if (open < 1 && mood === 'sad') { draw(tube([[-11, 37, 1.2], [-5, 32, 1.4], [0, 33.6, 1.3], [5, 32, 1.4], [11, 37, 1.2]]), '#8f4547'); draw(tube([[-5, 38, 1], [5, 38, 1]]), LIP[1]); return; }
  if (open < 1 && mood === 'smirk') { draw(tube([[-10, 33, 1.2], [0, 34, 1.4], [10, 30, 1.3], [16, 25, 1.1]]), '#8f4547'); draw(tube([[-4, 38, 1], [6, 37, 1]]), LIP[1]); return; }
  const grin = mood === 'grin' || mood === 'grit';
  const w = grin ? 20 + open : 10 + open * 1.6;
  const up = grin ? 6 : mood === 'smirk' ? 3 : -3;
  const h = [8, 9, 13, 17][open];
  draw(blob([[-w - 2.4, 25 - up * 0.6], [-w * 0.5, 25], [0, 26], [w * 0.5, 25], [w + 2.4, 25 - up * 0.6], [w * 0.7, 26 + h * 0.8], [0, 30 + h], [-w * 0.7, 26 + h * 0.8]]), LIP[0]);
  draw(blob([[-w, 26.4 - up * 0.5], [0, 28], [w, 26.4 - up * 0.5], [w * 0.66, 25 + h * 0.8], [0, 27.4 + h], [-w * 0.66, 25 + h * 0.8]]), open > 1 || !grin ? '#5d1f27' : TEETH);
  if (open > 1 || !grin) {
    draw(blob([[-w * 0.94, 26.6 - up * 0.4], [0, 28], [w * 0.94, 26.6 - up * 0.4], [w * 0.8, 31], [0, 33], [-w * 0.8, 31]]), TEETH);
    if (open > 1) draw(blob([[-w * 0.45, 25 + h * 0.8], [0, 21 + h], [w * 0.45, 25 + h * 0.8], [0, 27 + h]]), LIP[1]);
  } else {
    for (let i = -3; i <= 3; i++) draw(tube([[i * 5.2, 27, 0.4], [i * 4.8, 32 - Math.abs(i) * 0.6, 0.4]]), '#d8cdbf');
    draw(tube([[-w * 0.76, 31, 0.4], [0, 33, 0.4], [w * 0.76, 31, 0.4]]), '#d8cdbf');
  }
  if (grin) for (const k of [-1, 1]) draw(tube([[k * (w + 2), 20, 0.7], [k * (w + 5), 25, 0.8], [k * (w + 3), 30, 0.6]]), SKIN[0]);
}

const PAINT = ['#2f3b2a', '#4c5f3f'];
// Two stripes on each cheek and one on his nose. `on` 0 to 5 is how many are done.
function warPaint(ctx, x, y, s, on, tone) {
  [[-1, 11], [-1, 19], [1, 11], [1, 19]].forEach(([k, py], i) => {
    const done = Math.min(1, on - i);
    if (done <= 0) return;
    const to = 12 + done * 19;
    fillShape(ctx, tube([[k * 13, py, 2.4], [k * to, py + 2, 2.2]]), tone(PAINT[0]), x, y, s);
    fillShape(ctx, tube([[k * 14, py - 1, 0.7], [k * (to - 2), py + 1, 0.6]]), tone(PAINT[1]), x, y, s);
  });
  if (on > 4) fillShape(ctx, tube([[-6, 9, 1.6], [6, 9, 1.6]]), tone(PAINT[0]), x, y, s);
}

/**
 * His whole head with his eyes at (x, y). open 0-3, mood 'grin' | 'grit' | 'smirk' | 'stern' | 'sad' | 'gasp',
 * lids 0-1.4, look [-1..1, -1..1], brow { up, angry }, shaved 0-1, paint 0-5, dizzy,
 * hat: how far the hat has left his head, [0, 0] for on it
 */
export function drawKjFace(ctx, x, y, { s = 1, open = 0, mood = 'grin', lids = 1, look = [0, 0], brow = {}, shaved = 0, paint = 0, hat, big = 1, wink, dizzy, tears = 0, clock = 0, tint, rim, sun }) {
  const tone = (color) => (tint ? mix(color, tint[0], tint[1]) : color);
  const lookOf = { tint, rim, sun };
  const at = (art, ox, oy, [dx, dy] = [0, 0]) => ctx.drawImage(art, Math.round(x + dx - ox * s), Math.round(y + dy - oy * s));
  if (hat) at(wigBack(s, lookOf), 65, 60, hat);
  at(headArt({ s, shaved, ...lookOf }), 55, 66);
  const { up = 0, angry = 0 } = brow;
  for (const side of [-1, 1]) {
    if (dizzy) { // two little spirals
      const spiral = Array.from({ length: 16 }, (_, i) => { const a = i * 0.8 + clock * 9 * side; return [side * 15 + Math.cos(a) * i * 0.55, Math.sin(a) * i * 0.55, 0.8]; });
      fillShape(ctx, oval(side * 15, 0, 10.4, 10.4), OUTLINE, x, y, s); fillShape(ctx, oval(side * 15, 0, 9.4, 9.4), tone('#ffffff'), x, y, s);
      for (const p of spiral) fillShape(ctx, { path: [p] }, tone('#34506e'), x, y, s);
      continue;
    }
    eye(ctx, x + side * 15 * s, y, s * 0.92, side, { open: wink && side > 0 ? 0.05 : lids, look, big, iris: tone('#4f86b8'), white: tone('#ffffff'), dark: OUTLINE, skin: tone(SKIN[0]) });
    const inner = -13 - up + angry * 5;
    const outer = -14 - up - angry * 2 + (angry < 0 ? -angry * 4 : 0);
    fillShape(ctx, tube([[side * 7, inner, 1.5], [side * 15, (inner + outer) / 2 - 1.8, 1.9], [side * 25, outer + 1.4, 1]]), tone(HAIR[0]), x, y, s);
  }
  if (paint) warPaint(ctx, x, y, s, paint, tone);
  if (tears) for (const side of [-1, 1]) {
    fillShape(ctx, oval(side * 15, 5, 8 * tears, 2.4), '#bfe8ff', x, y, s);
    const p = (clock * 0.9 + (side > 0 ? 0.5 : 0)) % 1;
    fillShape(ctx, oval(side * 20, 8 + p * 34, 1.8, 2.6), '#8fd8ff', x, y, s);
  }
  mouth(ctx, x, y, s, { open, mood, tone });
  if (hat) at(hatArt(s, lookOf), 75, 122, hat);
}

const RHYTHM = [1, 3, 2, 0, 2, 3, 1, 2, 0, 3];
// How wide a mouth is while `who` talks, 0 to 3. Nobody has recorded these yet, so it only keeps time.
export const talk = (line, who, t) => (line?.who === who ? RHYTHM[Math.floor(t * 9) % RHYTHM.length] : 0);
