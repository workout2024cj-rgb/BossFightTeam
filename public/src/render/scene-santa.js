// Santa, and what he brings. Units as in scene-face.js: eyes at y = 0, belly at 200, boots at 400.

import { OUTLINE } from './pixels.js';
import { arm } from './scene-body.js';
import { eye } from './scene-face.js';
import { blob, fillShape, flip, keep, mix, oval, poly, sculpt, tube } from './scene-kit.js';

const SUIT = ['#8f1524', '#cf2b38', '#f2646a'];
const FUR = ['#c9cfe4', '#f4f6ff', '#ffffff'];
const SKIN = ['#d98d78', '#f5bfa4', '#ffdcc8'];
const BLACK = ['#0f0e15', '#23222f', '#4a4860'];
const GOLD = ['#a8741c', '#ffcf5a', '#fff0b8'];
const both = (shape) => [shape, flip(shape)];

const SHAPES = {
  belly: [[-54, 84], [54, 84], [98, 120], [118, 190], [104, 262], [60, 290], [-60, 290], [-104, 262], [-118, 190], [-98, 120]],
  beard: [[-40, 8], [-30, 22], [0, 26], [30, 22], [40, 8], [50, 34], [46, 68], [34, 96], [14, 114], [0, 122], [-14, 114], [-34, 96], [-46, 68], [-50, 34]],
};

function head({ part, patch }) {
  for (const e of both(oval(-41, 6, 7, 10))) part(e, SKIN, { deep: 3 });
  part(blob([[-36, -26], [0, -38], [36, -26], [40, 4], [34, 32], [0, 44], [-34, 32], [-40, 4]]), SKIN, { deep: 5, shine: 2 });
  for (const k of [-1, 1]) patch(oval(k * 25, 14, 9, 6), '#f08878', { dither: true });
  part(blob(SHAPES.beard), FUR, { deep: 9, shine: 4 });
  for (const [x, y] of [[-30, 50], [30, 50], [-16, 76], [16, 76], [0, 96], [-34, 74], [34, 74]]) patch(tube([[x - 6, y - 8, 1.2], [x + 2, y, 1.6], [x - 2, y + 10, 1]]), FUR[0]);
  // The hat
  part(blob([[-40, -26], [-34, -58], [-10, -82], [24, -84], [54, -62], [68, -28], [58, -26], [44, -44], [40, -26]]), SUIT, { deep: 7, shine: 4 });
  part(oval(64, -20, 12, 12), FUR, { deep: 4, shine: 2 });
  part(tube([[-42, -22, 10], [-20, -28, 11], [0, -30, 11], [20, -28, 11], [42, -22, 10]]), FUR, { deep: 5, shine: 3 });
}

function body({ part, patch }) {
  for (const b of both(blob([[-70, 262], [-6, 262], [-10, 352], [-60, 352]]))) part(b, SUIT, { deep: 9 });
  for (const b of both(blob([[-64, 340], [-10, 340], [-8, 400], [-82, 400], [-80, 380], [-64, 374]]))) part(b, BLACK, { deep: 7, shine: 4 });
  part(blob(SHAPES.belly), SUIT, { deep: 15, shine: 5 });
  part(tube([[0, 110, 11], [0, 200, 12], [0, 284, 12]]), FUR, { deep: 5, shine: 3 });
  part(tube([[-114, 214, 10], [-50, 226, 11], [0, 228, 11], [50, 226, 11], [114, 214, 10]]), BLACK, { deep: 4, shine: 3 });
  part(poly([[-20, 210], [20, 210], [20, 246], [-20, 246]]), GOLD, { deep: 4, shine: 3 }); patch(poly([[-11, 218], [11, 218], [11, 238], [-11, 238]]), BLACK[1]);
}

const REST = [[-124, 176], [-96, 236]];
// He is drawn like the others: `pose` { left: [elbow, wrist], right, fist, front }. `open` 0-3 is his mouth.
export function drawBigSanta(ctx, x, y, { s = 1, pose = {}, open = 0, look = [0, 0], lids = 1, brow = 0, wink, tint, rim, sun }) {
  const { left = REST, right = REST.map(([px, py]) => [-px, py]), fist = 'fist', turn = [0, 0], front = false } = pose;
  const tone = (color) => (tint ? mix(color, tint[0], tint[1]) : color);
  const [w, h] = [Math.round(420 * s), Math.round(530 * s)];
  const make = (piece) => keep(`santa/${s}/${JSON.stringify([pose, tint, rim, sun])}/${piece}`, () => sculpt(w, h, { origin: [w / 2, 110 * s], scale: s, tint, rim, sun }, (tools) => {
    if (piece === 'body') body(tools);
    if ((piece === 'arms') === front) [left, right].forEach(([elbow, wrist], i) => {
      const k = i ? 1 : -1;
      arm(tools, k, [k * 82, 112], elbow, wrist, { ramp: SUIT, girth: 1.5, handSize: 1.3, skin: BLACK, fur: true, fist: Array.isArray(fist) ? fist[i] : fist, turn: turn[i] });
      tools.part(oval(wrist[0] + (elbow[0] - wrist[0]) * 0.3, wrist[1] + (elbow[1] - wrist[1]) * 0.3, 18, 16), FUR, { deep: 5, shine: 3 });
    });
    if (piece === 'body') head(tools);
  }));
  const [px, py] = [Math.round(x - w / 2), Math.round(y - 110 * s)];
  ctx.drawImage(make('body'), px, py);
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  for (const k of [-1, 1]) {
    eye(ctx, x + k * 15 * s, y, s * 0.8, k, { open: wink && k > 0 ? 0.05 : lids, look, iris: tone('#5a8fd0'), white: tone('#ffffff'), dark: OUTLINE, skin: tone(SKIN[0]) });
    draw(tube([[k * 6, -13 - brow, 2.6], [k * 16, -17 - brow, 3.6], [k * 27, -12 - brow, 2.4]]), FUR[0]);
    draw(tube([[k * 6, -14 - brow, 1.8], [k * 16, -18 - brow, 2.6], [k * 26, -13 - brow, 1.6]]), FUR[1]);
  }
  if (open) { draw(blob([[-13, 36], [0, 34], [13, 36], [9, 42 + open * 4], [0, 45 + open * 5], [-9, 42 + open * 4]]), '#5d1f27'); draw(oval(0, 41 + open * 4, 6, 3), '#e07f86'); } else draw(tube([[-9, 39, 1.2], [0, 42, 1.4], [9, 39, 1.2]]), '#b9555c');
  for (const k of [-1, 1]) { draw(blob([[0, 22], [k * 18, 21], [k * 34, 30], [k * 40, 24], [k * 32, 40], [k * 14, 38], [0, 32]]), FUR[0]); draw(blob([[0, 21], [k * 18, 20], [k * 33, 28], [k * 37, 24], [k * 30, 36], [k * 14, 35], [0, 30]]), FUR[1]); }
  draw(oval(0, 14, 9, 7.6), SKIN[0]); draw(oval(-1, 13, 7.6, 6.2), '#f59a88'); draw(oval(-3, 10.6, 2.4, 1.8), '#ffe0d4');
  if (front) ctx.drawImage(make('arms'), px, py);
}

// The keyboard, 220 units wide. `bow` for when it is still a present; `down` are the keys being played.
export const bigKeyboard = ({ s = 1, bow = false, down = [], tint, rim } = {}) => keep(`big-keyboard/${s}/${bow}/${down.join()}/${JSON.stringify([tint, rim])}`, () => sculpt(Math.round(240 * s), Math.round(120 * s), { scale: s, tint, rim }, ({ part, patch }) => {
  part(poly([[-106, -30], [106, -30], [110, 28], [-110, 28]]), ['#15141f', '#2b2a3c', '#5a5876'], { deep: 6, shine: 4 });
  patch(poly([[-98, -24], [-40, -24], [-40, -10], [-98, -10]]), '#12303a'); for (let i = 0; i < 9; i++) patch(poly([[-95 + i * 6, -12], [-92 + i * 6, -12], [-92 + i * 6, -15 - ((i * 5) % 8)], [-95 + i * 6, -15 - ((i * 5) % 8)]]), '#6fffc0');
  ['#ff5a5f', '#ffd24a', '#4fc3ff', '#6fdc7a', '#c77dff', '#ff9a4a'].forEach((c, i) => { patch(oval(-26 + i * 14, -17, 4.4, 4.4), '#0b0a12'); patch(oval(-26 + i * 14, -18, 3.6, 3.4), c); });
  for (let y = -23; y < -9; y += 4) patch(tube([[64, y, 0.9], [98, y, 0.9]]), '#0b0a12');
  for (let i = 0; i < 16; i++) {
    const x = -101 + i * 12.7;
    const low = down.includes(i);
    part(poly([[x, -6], [x + 11.8, -6], [x + 11.8, low ? 25 : 23], [x, low ? 25 : 23]]), low ? ['#e0a030', '#ffd24a', '#fff0b8'] : ['#c9c4d4', '#fbf9ff', '#ffffff'], { deep: 3, shine: 1 });
  }
  for (let i = 0; i < 15; i++) if (![2, 6, 9, 13].includes(i)) part(poly([[-93 + i * 12.7, -6], [-86 + i * 12.7, -6], [-86 + i * 12.7, 9], [-93 + i * 12.7, 9]]), ['#07060c', '#1b1926', '#454260'], { deep: 2, shine: 1 });
  if (!bow) return;
  part(poly([[-9, -31], [9, -31], [9, 29], [-9, 29]]), GOLD, { deep: 3, shine: 2 });
  for (const b of both(blob([[-2, -34], [-24, -52], [-40, -44], [-34, -26], [-12, -26]]))) part(b, GOLD, { deep: 5, shine: 3 });
  part(oval(0, -34, 9, 8), GOLD, { deep: 3, shine: 2 });
}));

// A present, 100 units wide. `lid` is how far the lid has flown.
export const present = (s = 1, lid = false) => keep(`present/${s}/${lid}`, () => sculpt(Math.round(130 * s), Math.round(120 * s), { scale: s }, ({ part }) => {
  if (!lid) {
    part(poly([[-48, -24], [48, -24], [44, 50], [-44, 50]]), ['#1a6a4a', '#2f9f6a', '#7fe0a8'], { deep: 8, shine: 4 });
    part(poly([[-9, -24], [9, -24], [9, 50], [-9, 50]]), SUIT, { deep: 3, shine: 2 });
    return;
  }
  part(poly([[-53, -10], [53, -10], [53, 12], [-53, 12]]), ['#1a6a4a', '#2f9f6a', '#7fe0a8'], { deep: 4, shine: 3 });
  part(poly([[-10, -10], [10, -10], [10, 12], [-10, 12]]), SUIT, { deep: 3, shine: 2 });
  for (const b of both(blob([[-2, -12], [-22, -34], [-38, -26], [-32, -10]]))) part(b, SUIT, { deep: 4, shine: 3 });
  part(oval(0, -14, 9, 8), SUIT, { deep: 3, shine: 2 });
}));
