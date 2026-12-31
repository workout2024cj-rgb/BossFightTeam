// Girlfriend, larger than life. She has a name, but nobody has dared to ask. Units as in scene-mi-body.js.

import { OUTLINE } from './pixels.js';
import { eye } from './scene-face.js';
import { blob, fillShape, flip, keep, mix, oval, poly, sculpt, tube } from './scene-kit.js';
import { person } from './scene-mi-body.js';

const SKIN = ['#d79c80', '#f6cfb4', '#ffe9d8'];
const BLONDE = ['#b07c26', '#e8bb56', '#fbe08e'];
const SHINE = '#fff4c4';
export const DRESS = ['#93203a', '#d8344f', '#ff7a8c'];
const HEEL = ['#a02038', '#e5304f', '#ff93a4'];
const GOLD = ['#a8741c', '#ffcf5a', '#fff0b8'];
const LIP = ['#a81f3a', '#e23c55', '#ff8f9c'];
const both = (shape) => [shape, flip(shape)];
const strands = (patch, list, color) => { for (const path of list) patch(tube(path), color); };

// The ponytail has opinions of its own
const tailArt = (L) => keep(`gf-tail/${JSON.stringify(L)}`, () => sculpt(Math.round(110 * L.s), Math.round(150 * L.s), { origin: [20 * L.s, 40 * L.s], scale: L.s, tint: L.tint, rim: L.rim, sun: L.sun }, ({ part, patch }) => {
  part(blob([[-6, -8], [14, -26], [44, -20], [58, 10], [54, 46], [62, 78], [44, 100], [46, 78], [30, 84], [30, 48], [22, 16], [4, 8]]), BLONDE, { deep: 8, shine: 4 });
  strands(patch, [[[8, -14, 1.4], [36, -8, 2.4], [44, 24, 2.4], [42, 60, 1.6], [50, 86, 0.8]], [[4, -4, 1], [26, 6, 1.6], [34, 36, 1.8], [36, 72, 0.8]]], BLONDE[2]);
  strands(patch, [[[20, -16, 0.8], [44, -4, 1.4], [50, 26, 1], [50, 50, 0.6]]], SHINE);
  strands(patch, [[[14, 0, 1], [32, 24, 1.6], [38, 60, 1]]], BLONDE[0]);
}));
const headArt = (L) => keep(`gf-head/${JSON.stringify(L)}`, () => sculpt(Math.round(120 * L.s), Math.round(160 * L.s), { origin: [60 * L.s, 74 * L.s], scale: L.s, tint: L.tint, rim: L.rim, sun: L.sun }, ({ part, patch }) => {
  part(blob([[-10, 34], [10, 34], [11, 70], [7, 80], [-7, 80], [-11, 70]]), [SKIN[0], SKIN[0], SKIN[1]], { deep: 4 });
  part(blob([[-37, -10], [-34, -40], [-18, -56], [2, -60], [22, -54], [36, -38], [38, -8], [32, 8], [-32, 8]]), BLONDE, { deep: 6, shine: 3 });
  for (const e of both(blob([[-30, -2], [-37, -5], [-40, 3], [-36, 13], [-30, 13]]))) part(e, SKIN, { deep: 2 });
  for (const k of [-1, 1]) { part(oval(k * 37, 23, 7, 8), GOLD, { deep: 2, shine: 1 }); patch(oval(k * 37, 23, 4, 5), L.tint ? '#3a2030' : '#7a3a34'); }
  part(blob([[-31, -20], [0, -38], [31, -20], [32, 2], [28, 24], [17, 42], [6, 50], [-6, 50], [-17, 42], [-28, 24], [-32, 2]]), SKIN, { deep: 4, shine: 2 });
  for (const k of [-1, 1]) patch(oval(k * 21, 17, 7, 4.4), '#f79a92', { dither: true });
  patch(blob([[2, 4], [4, 12], [5, 16], [2, 18], [-4, 18], [-4, 15], [1, 14]]), SKIN[0]); patch(oval(-1, 13, 1.8, 1.6), SKIN[2]);
  // Fringe, swept aside so as not to miss anything
  part(blob([[-34, -4], [-37, -26], [-24, -48], [0, -56], [24, -48], [36, -28], [35, -6], [30, -18], [20, -30], [6, -20], [-12, -14], [-28, -14], [-31, 6]]), BLONDE, { deep: 5, shine: 3 });
  strands(patch, [[[24, -36, 1], [6, -32, 2], [-14, -24, 2], [-30, -14, 0.8]], [[14, -48, 1], [-8, -44, 2.2], [-26, -32, 1.6], [-33, -14, 0.8]], [[28, -40, 1], [33, -26, 1.6], [33, -12, 0.8]]], BLONDE[2]);
  strands(patch, [[[4, -50, 1], [-16, -44, 1.4], [-28, -30, 0.8]]], SHINE);
  strands(patch, [[[22, -30, 0.8], [4, -25, 1.2], [-16, -18, 0.8]]], BLONDE[0]);
}));
const scrunchie = (L) => keep(`gf-tie/${JSON.stringify(L)}`, () => sculpt(Math.round(40 * L.s), Math.round(44 * L.s), { scale: L.s, tint: L.tint, rim: L.rim, sun: L.sun }, ({ part }) => { for (const [x, y] of [[-6, -8], [4, -12], [8, -3], [5, 7], [-4, 10], [-8, 2]]) part(oval(x, y, 7, 7), HEEL, { deep: 2.4, shine: 1.4 }); }));

function mouth(ctx, x, y, s, { open, mood, tone }) {
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  if (open < 1) {
    const [l, r, up] = { mad: [3.4, 3.4, 0], smile: [-3.4, -3.4, 0], ew: [5, -1, -3], calm: [0, 0, 0] }[mood] ?? [0, 0, 0];
    draw(blob([[-10, 32 + l], [-4, 28 + up], [0, 29.4 + up], [4, 28 + up], [10, 32 + r], [0, 33.6]]), LIP[1]);
    draw(blob([[-10, 32 + l], [0, 32.8], [10, 32 + r], [5, 38], [0, 39], [-5, 38]]), LIP[1]); draw(tube([[-4, 36.8, 0.9], [2, 37, 0.9]]), LIP[2]);
    draw(tube([[-11, 32 + l, 0.8], [0, 33 + up * 0.5, 1.1], [11, 32 + r, 0.8]]), '#6d1226');
    if (mood === 'ew') draw(blob([[-3, 34], [4, 34], [4, 41], [0, 43], [-3, 41]]), '#ff8f9c'); // bleh
    return;
  }
  const w = 9 + open * 2;
  const h = [0, 7, 12, 17][open];
  const turn = mood === 'smile' ? 3 : -2;
  draw(blob([[-w - 3, 31 - turn], [-w * 0.4, 25], [0, 27], [w * 0.4, 25], [w + 3, 31 - turn], [w * 0.7, 33 + h * 0.8], [0, 35 + h], [-w * 0.7, 33 + h * 0.8]]), LIP[1]);
  draw(blob([[-w, 31 - turn * 0.8], [0, 29.4], [w, 31 - turn * 0.8], [w * 0.64, 31 + h * 0.8], [0, 31.6 + h], [-w * 0.64, 31 + h * 0.8]]), '#5b1423');
  draw(blob([[-w * 0.86, 31 - turn * 0.6], [0, 29.6], [w * 0.86, 31 - turn * 0.6], [w * 0.6, 34], [0, 34.4], [-w * 0.6, 34]]), '#ffffff');
  if (open > 1) draw(oval(0, 29.4 + h, w * 0.45, 3), '#e8788a');
}

/** Eyes at (x, y). mood 'mad' | 'ew' | 'smile' | 'calm', swing: the ponytail, peg: on her nose; the rest as for drawMiFace. */
export function drawHerFace(ctx, x, y, { s = 1, open = 0, mood = 'mad', lids = 0.72, look = [0, 0], brow = {}, swing = 0, peg, tears = 0, tint, rim, sun }) {
  const tone = (color) => (tint ? mix(color, tint[0], tint[1]) : color);
  const L = { s, tint, rim, sun };
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  ctx.save(); ctx.translate(Math.round(x + 27 * s), Math.round(y - 42 * s)); ctx.rotate(swing); ctx.drawImage(tailArt(L), Math.round(-20 * s), Math.round(-40 * s)); ctx.restore();
  ctx.drawImage(scrunchie(L), Math.round(x + (28 - 20) * s), Math.round(y + (-44 - 22) * s));
  ctx.drawImage(headArt(L), Math.round(x - 60 * s), Math.round(y - 74 * s));
  const { up = 0, angry = 1.2 } = brow;
  for (const k of [-1, 1]) {
    for (const [a, b, c, d] of [[7, -4, 13, -9], [9, -1, 15, -4]]) draw(tube([[k * (14 + a), b * Math.max(0.3, lids), 1.1], [k * (14 + c), d * Math.max(0.3, lids) + (lids < 0.2 ? 6 : 0), 0.7]]), OUTLINE);
    eye(ctx, x + k * 14 * s, y, s * 0.94, k, { open: lids, look, big: 1.12, iris: tone('#4a86cc'), white: tone('#ffffff'), dark: OUTLINE, skin: tone('#c58aa0') });
    const inner = -13 - up + angry * 4.6;
    const outer = -14 - up - angry * 2 + (angry < 0 ? -angry * 4 : 0);
    draw(tube([[k * 6, inner, 1.4], [k * 14, (inner + outer) / 2 - 1.6, 1.8], [k * 24, outer + 1.6, 0.9]]), '#8f6220');
  }
  if (tears) for (const k of [-1, 1]) draw(oval(k * 14, 5, 7 * tears, 2), '#c8ecff');
  mouth(ctx, x, y, s, { open, mood, tone });
  if (peg) { // for safety
    for (const k of [-1, 1]) { draw(tube([[k * 9, 4, 3.6], [k * 4, 16, 3.6], [k * 3, 24, 3]]), OUTLINE); draw(tube([[k * 9, 4, 2.6], [k * 4, 16, 2.6], [k * 3, 24, 2]]), k > 0 ? '#c98a4a' : '#eab878'); }
    draw(tube([[-6, 13, 1.4], [6, 13, 1.4]]), '#8b93a6');
  }
}

// Two of these and a floor is all the warning you get
function heel({ part, patch }, [x, y], toe) {
  if (!toe) { part(blob([[x - 8, y - 6], [x + 8, y - 6], [x + 10, y + 12], [x, y + 20], [x - 10, y + 12]]), HEEL, { deep: 3, shine: 2 }); patch(blob([[x - 5, y - 7], [x + 5, y - 7], [x, y + 4]]), SKIN[1]); return; }
  part(tube([[x - toe * 8, y + 2, 2.6], [x - toe * 10, y + 18, 1.6]]), HEEL, { deep: 1 });
  part(blob([[x - toe * 12, y - 6], [x + toe * 4, y - 2], [x + toe * 20, y + 10], [x + toe * 34, y + 13], [x + toe * 34, y + 18], [x + toe * 14, y + 18], [x - toe * 12, y + 5]]), HEEL, { deep: 3, shine: 2 });
}

const HER = {
  dress: {
    arms: { ramp: SKIN, girth: 0.76, handSize: 0.82, skin: SKIN }, wide: 36, leg: [14, 10, 7, SKIN], feet: heel,
    torso({ part, patch }) {
      part(blob([[-14, 76], [14, 76], [34, 84], [40, 104], [30, 150], [32, 196], [-32, 196], [-30, 150], [-40, 104], [-34, 84]]), DRESS, { deep: 7, shine: 3 });
      patch(blob([[-17, 74], [17, 74], [10, 88], [0, 91], [-10, 88]]), SKIN[1]);
      for (const x of [-9, -5, 0, 5, 9]) part(oval(x, 88 - Math.abs(x) * 0.5, 2.6, 2.6), ['#cfc6dd', '#ffffff', '#ffffff'], { deep: 1 }); // pearls
      for (const s of both(blob([[-24, 80], [-46, 82], [-54, 104], [-44, 116], [-32, 106]]))) part(s, DRESS, { deep: 5, shine: 3 });
    },
    // The good dress. For THIS.
    skirt({ part, patch }) {
      part(blob([[-30, 178], [30, 178], [52, 220], [72, 286], [40, 300], [0, 304], [-40, 300], [-72, 286], [-52, 220]]), DRESS, { deep: 9, shine: 3 });
      for (const x of [-46, -20, 14, 40]) patch(tube([[x * 0.55, 194, 1], [x, 244, 1.8], [x * 1.24, 296, 2.4]]), DRESS[0]);
      for (const x of [-34, 26]) patch(tube([[x * 0.6, 194, 0.8], [x, 240, 1.6], [x * 1.2, 286, 1.2]]), DRESS[2]);
      part(tube([[-31, 182, 5], [0, 185, 5], [31, 182, 5]]), ['#5f1226', '#93203a', '#c04058'], { deep: 2, shine: 1 }); part(poly([[-6, 178], [6, 178], [6, 191], [-6, 191]]), GOLD, { deep: 2, shine: 1 });
    },
  },
};
const draw = person(HER, drawHerFace, 1.04);
export const drawBigHer = (ctx, x, y, options) => draw(ctx, x, y, { form: 'dress', ...options });

export const purse = (s = 1, look = {}) => keep(`gf-purse/${s}/${JSON.stringify(look)}`, () => sculpt(Math.round(80 * s), Math.round(100 * s), { origin: [40 * s, 62 * s], scale: s, ...look }, ({ part, patch }) => {
  part(tube([[-18, -10, 2.4], [-14, -44, 2.4], [0, -54, 2.4], [14, -44, 2.4], [18, -10, 2.4]]), GOLD, { deep: 1, shine: 1 });
  part(blob([[-26, -12], [26, -12], [31, 24], [22, 32], [-22, 32], [-31, 24]]), ['#a86a1a', '#dfa036', '#f9d27a'], { deep: 6, shine: 3 });
  part(blob([[-27, -13], [27, -13], [20, 6], [0, 11], [-20, 6]]), ['#a86a1a', '#edb54c', '#ffe39a'], { deep: 3, shine: 2 });
  part(oval(0, 9, 5, 5), GOLD, { deep: 1.4, shine: 1.4 }); patch(oval(0, 9, 2, 2), '#7a4a1a');
}));
