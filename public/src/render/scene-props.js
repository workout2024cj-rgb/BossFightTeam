// Things that turn up in the cutscenes: the chair, the drinks, the bill, and a squirrel who is
// in every one of them.

import { drawText, textWidth } from './font.js';
import { OUTLINE, rect } from './pixels.js';
import { blob, fillShape, flip, keep, oval, poly, sculpt, tube } from './scene-kit.js';

const RED = ['#8a1f30', '#d1364b', '#ff6d7f'];
const LEATHER = ['#15141c', '#23222e', '#3b3a4b'];
const NUT = ['#6b3f1f', '#a8703f', '#d9a86a'];
const RUST = ['#8a4a26', '#b8693a', '#dd9a5f'];

// The gaming chair around someone whose eyes are at (0, 0), in the units of scene-face.js
export const chair = ({ s = 1, back = false, tint, rim } = {}) => keep(`chair/${s}/${back}/${JSON.stringify([tint, rim])}`, () => sculpt(Math.round(240 * s), Math.round(400 * s), { origin: [120 * s, 120 * s], scale: s, tint, rim }, ({ part, patch }) => {
  part(blob([[-44, -92], [0, -100], [44, -92], [58, -40], [62, 30], [82, 70], [84, 190], [60, 260], [-60, 260], [-84, 190], [-82, 70], [-62, 30], [-58, -40]]), LEATHER, { deep: 12, shine: 5 });
  for (const side of [blob([[-42, -84], [-54, -40], [-56, 34], [-76, 74], [-78, 186], [-58, 250], [-50, 180], [-52, 80], [-40, 34], [-36, -40]])]) for (const p of [side, flip(side)]) part(p, RED, { deep: 6, shine: 3, edge: RED[0] });
  if (!back) return;
  part(blob([[-30, -70], [30, -70], [34, -40], [26, -18], [-26, -18], [-34, -40]]), RED, { deep: 6, shine: 3 });
  patch(poly([[-16, -56], [16, -56], [16, -50], [-16, -50]]), '#ffffff');
  patch(poly([[-10, -42], [10, -42], [10, -37], [-10, -37]]), '#ffffff');
  for (const y of [40, 80, 120, 160]) patch(tube([[-36, y, 1.2], [36, y, 1.2]]), LEATHER[0]);
  patch(poly([[-3, -18], [3, -18], [3, -6], [-3, -6]]), LEATHER[0]);
  part(poly([[-11, -6], [11, -6], [13, 22], [-13, 22]]), ['#d9a441', '#ffd36b', '#fff0b8'], { deep: 2 }); // the price tag is still on
  patch(tube([[-5, 5, 1], [5, 5, 1]]), '#8a5a1f'); patch(tube([[-5, 12, 1], [3, 12, 1]]), '#8a5a1f');
  part(tube([[-70, 214, 7], [-92, 206, 7], [-96, 180, 8]]), LEATHER, { deep: 3 });
  part(tube([[70, 214, 7], [92, 206, 7], [96, 180, 8]]), LEATHER, { deep: 3 });
}));

// Origin between his feet, about 60 units tall
export const squirrel = ({ s = 1, nut = true, headset = false, tint, rim } = {}) => keep(`squirrel/${s}/${nut}/${headset}/${JSON.stringify([tint, rim])}`, () => sculpt(Math.round(110 * s), Math.round(96 * s), { origin: [48 * s, 88 * s], scale: s, tint, rim }, ({ part, patch }) => {
  part(tube([[12, -6, 7], [36, -10, 12], [42, -36, 15], [30, -58, 13], [44, -70, 9]]), RUST, { deep: 7, shine: 4 });
  patch(tube([[36, -14, 4], [40, -38, 5], [32, -56, 4]]), RUST[2]);
  part(blob([[-14, -30], [10, -30], [18, -10], [12, 0], [-14, 0], [-18, -12]]), RUST, { deep: 6, shine: 3 });
  patch(blob([[-10, -28], [6, -28], [10, -10], [4, -2], [-8, -2], [-12, -12]]), '#f7e3c4');
  for (const x of [-10, 8]) part(oval(x, -1, 8, 3.6), RUST, { deep: 2 });
  for (const x of [-15, 9]) part(blob([[x, -58], [x + 2, -69], [x + 6, -58], [x + 4, -52]]), RUST, { deep: 2 });
  part(blob([[-20, -46], [-12, -60], [4, -60], [14, -46], [8, -32], [-4, -28], [-16, -34]]), RUST, { deep: 5, shine: 3 });
  patch(blob([[-14, -40], [-3, -42], [8, -40], [2, -31], [-8, -31]]), '#f7e3c4');
  for (const x of [-11, 6]) { patch(oval(x, -47, 3.4, 4), OUTLINE); patch(oval(x - 1, -48.6, 1.2, 1.2), '#ffffff'); }
  patch(oval(-3, -41, 2.2, 1.5), OUTLINE);
  patch(poly([[-5, -36], [-1, -36], [-1, -32], [-5, -32]]), '#ffffff');
  if (headset) {
    part(tube([[-20, -46, 1.6], [-14, -64, 1.8], [-3, -68, 2], [8, -64, 1.8], [14, -46, 1.6]]), LEATHER, { deep: 1, shine: 1 });
    for (const x of [-20, 14]) { part(oval(x, -45, 4.6, 7), LEATHER, { deep: 2 }); patch(oval(x, -45, 1.8, 3.6), '#8fe08a'); }
  }
  if (nut) { part(blob([[-9, -24], [3, -24], [2, -13], [-3, -9], [-8, -13]]), NUT, { deep: 3 }); part(blob([[-11, -28], [5, -28], [5, -22], [-11, -22]]), RUST, { deep: 2 }); }
  for (const [a, b] of [[-14, -8], [10, 2]]) part(tube([[a, -26, 3.4], [b, -20, 3]]), RUST, { deep: 1.5 });
}));

export const glass = (s = 1) => keep(`mimosa/${s}`, () => sculpt(Math.round(50 * s), Math.round(100 * s), { origin: [25 * s, 92 * s], scale: s }, ({ part, patch }) => {
  part(oval(0, 0, 14, 4), ['#b9c6dd', '#e4edf9', '#ffffff'], { deep: 2 });
  part(tube([[0, -2, 1.8], [0, -34, 1.8]]), ['#b9c6dd', '#e4edf9', '#ffffff'], { deep: 1 });
  part(blob([[-9, -84], [9, -84], [13, -60], [8, -38], [0, -33], [-8, -38], [-13, -60]]), ['#b9c6dd', '#dbe7f7', '#ffffff'], { deep: 3, shine: 2 });
  patch(blob([[-11, -72], [11, -72], [12, -58], [7, -40], [0, -36], [-7, -40], [-12, -58]]), '#ffb347');
  patch(blob([[-11, -72], [11, -72], [11, -66], [-11, -66]]), '#ffd98a');
  for (const [x, y] of [[-4, -50], [3, -58], [5, -46], [-6, -62]]) patch(oval(x, y, 1.2, 1.2), '#fff3cf');
  part(oval(12, -82, 8, 8), ['#e07a1f', '#ff9b3d', '#ffc27a'], { deep: 2 });
  patch(oval(12, -82, 5, 5), '#ffd98a');
}));

export const coffee = (s = 1) => keep(`coffee/${s}`, () => sculpt(Math.round(60 * s), Math.round(110 * s), { origin: [30 * s, 100 * s], scale: s }, ({ part, patch }) => {
  part(tube([[2, -50, 2], [10, -92, 2]]), ['#c2486f', '#ff7ab8', '#ffc2de'], { deep: 1 });
  part(poly([[-18, -62], [18, -62], [13, 0], [-13, 0]]), ['#b9a08c', '#d9c4b0', '#f4e8dc'], { deep: 4, shine: 3 });
  patch(poly([[-16, -50], [16, -50], [12, -2], [-12, -2]]), '#a8703f');
  patch(poly([[-16, -50], [16, -50], [15, -40], [-15, -36]]), '#e0b98c');
  for (const [x, y] of [[-8, -44], [4, -46], [0, -34]]) patch(poly([[x - 4, y - 4], [x + 4, y - 5], [x + 5, y + 4], [x - 4, y + 4]]), '#f4e8dc');
  part(blob([[-20, -66], [20, -66], [21, -60], [-21, -60]]), ['#d8e4f0', '#ffffff', '#ffffff'], { deep: 1 });
  part(oval(0, -22, 8, 8), ['#d9487f', '#ff7ab8', '#ffc2de'], { deep: 2 });
}));

export const tennisBall = (s = 1) => keep(`ball/${s}`, () => sculpt(Math.round(40 * s), Math.round(40 * s), { scale: s }, ({ part, patch }) => {
  part(oval(0, 0, 14, 14), ['#93b52e', '#cfe84a', '#f0ff9a'], { deep: 5, shine: 3 });
  patch(tube([[-13, -6, 1.2], [-5, -2, 1.2], [-3, 13, 1.2]]), '#ffffff');
  patch(tube([[13, 4, 1.2], [6, -2, 1.2], [6, -13, 1.2]]), '#ffffff');
}));

// A receipt. Only the first `shown` rows have been printed.
export function receipt(ctx, x, y, w, { title, rows, total, shown = rows.length + 1, line = 12 }) {
  const h = 22 + Math.min(shown, rows.length) * line + (shown > rows.length ? 22 : 6);
  rect(ctx, x - 1, y - 1, w + 2, h + 2, OUTLINE);
  rect(ctx, x, y, w, h, '#fdf6e3');
  rect(ctx, x + w - 3, y, 3, h, '#e8dcc0');
  for (let i = 0; i < w; i += 6) { rect(ctx, x + i, y + h, 3, 3, '#fdf6e3'); rect(ctx, x + i, y + h + 3, 3, 1, OUTLINE); }
  drawText(ctx, title, x + w / 2, y + 6, '#3a1420', { align: 'center' });
  rect(ctx, x + 6, y + 15, w - 12, 1, '#c9b898');
  rows.slice(0, Math.floor(shown)).forEach(([what, cost], i) => {
    drawText(ctx, what, x + 7, y + 21 + i * line, '#3a1420');
    drawText(ctx, cost, x + w - 8, y + 21 + i * line, '#3a1420', { align: 'right' });
  });
  if (shown <= rows.length) return h;
  const end = y + 22 + rows.length * line;
  rect(ctx, x + 6, end, w - 12, 1, '#3a1420');
  drawText(ctx, 'Total', x + 7, end + 5, '#c2374a', { scale: 2 });
  drawText(ctx, total, x + w - 8, end + 5, '#c2374a', { align: 'right', scale: 2 });
  return h;
}

// A message that slides in from the right edge, like on a phone or a console
export function notice(ctx, p, y, { title, text, color = '#ffd36b', icon }) {
  if (p <= 0) return;
  const w = Math.max(textWidth(title), textWidth(text)) + 44;
  const x = Math.round(480 - (w + 8) * p);
  rect(ctx, x - 1, y - 1, w + 2, 28, OUTLINE);
  rect(ctx, x, y, w, 26, '#26253a');
  rect(ctx, x, y, 26, 26, color);
  icon?.(ctx, x + 13, y + 13);
  drawText(ctx, title, x + 32, y + 6, color);
  drawText(ctx, text, x + 32, y + 15, '#ffffff');
}

// A bushy tail along [x, y, radius] points, drawn live because it never holds still
export function tail(ctx, path) {
  const [dark, base, light] = ['#4b3529', '#6e5240', '#94725a'];
  const { path: spine } = tube(path);
  const tufts = [];
  for (let i = 6; i < spine.length - 3; i += 5) {
    const [x, y, r] = spine[i];
    const a = Math.atan2(spine[i + 2][1] - y, spine[i + 2][0] - x);
    for (const side of [-1, 1]) {
      const at = (along, out) => [x + Math.cos(a) * along - Math.sin(a) * out * side, y + Math.sin(a) * along + Math.cos(a) * out * side];
      tufts.push(poly([at(-7, r * 0.7), at(9, r + 6), at(7, r * 0.6)]));
    }
  }
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) for (const t of tufts) fillShape(ctx, t, OUTLINE, dx, dy);
  fillShape(ctx, { path: spine.map(([x, y, r]) => [x, y, r + 2]) }, OUTLINE);
  for (const t of tufts) fillShape(ctx, t, dark);
  fillShape(ctx, { path: spine }, base);
  fillShape(ctx, { path: spine.slice(8).map(([x, y, r]) => [x - r * 0.25, y - r * 0.2, r * 0.45]) }, light);
}
