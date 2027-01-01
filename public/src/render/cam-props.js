// What Cameron and his boys hold. Everything is drawn around (x, y), the hand that holds it.

import { GOLD } from './cam-head.js';
import { drawText } from './font.js';
import { OUTLINE, bones, capsule, disc, limb, makeCanvas, rect } from './pixels.js';
import { keep } from './scene-kit.js';

const TURN = Math.PI * 2;
const WOOD = ['#7a4a2c', '#b07a48', '#dcae74'];
const IRON = ['#1f2028', '#3a3c4a', '#6a6e84'];
const made = (name, w, h, paint) => keep(`cam-prop/${name}`, () => { const own = makeCanvas(w, h); own.ctx.translate(w >> 1, h >> 1); paint(own.ctx); return own.canvas; });
const put = (ctx, art, x, y, turn = 0) => {
  if (!turn) { ctx.drawImage(art, Math.round(x) - (art.width >> 1), Math.round(y) - (art.height >> 1)); return; }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(turn); ctx.drawImage(art, -(art.width >> 1), -(art.height >> 1)); ctx.restore();
};

// Oat milk, extra ice, seven dollars
export function drawIcedCoffee(ctx, x, y, turn = 0) {
  put(ctx, made('coffee', 20, 30, (art) => {
    rect(art, 1, -13, 3, 9, OUTLINE); rect(art, 2, -12, 1, 8, '#ff7ac0');
    for (let i = 0; i < 13; i++) { const half = 5 - Math.floor(i / 5); rect(art, -half - 1, -6 + i, half * 2 + 2, 2, OUTLINE); }
    for (let i = 0; i < 12; i++) { const half = 5 - Math.floor(i / 5); rect(art, -half, -5 + i, half * 2, 1, i < 2 ? '#fff4e2' : i < 4 ? '#e8c49a' : i < 7 ? '#c08a58' : '#8a5632'); rect(art, -half, -5 + i, 1, 1, '#ffffff'); rect(art, half - 1, -5 + i, 1, 1, '#6a3e26'); }
    rect(art, -3, -3, 3, 2, '#ffffff'); rect(art, 1, -2, 2, 2, '#f0e0d0'); rect(art, -2, 0, 2, 2, '#d8b088');
    rect(art, -6, -8, 12, 3, OUTLINE); rect(art, -5, -7, 10, 1, '#dff4ff'); rect(art, -4, -8, 8, 1, '#ffffff');
    rect(art, -2, 3, 2, 1, '#ff6fa8'); rect(art, 0, 3, 2, 1, '#ff6fa8'); rect(art, -1, 4, 2, 1, '#ff6fa8');
  }), x, y, turn);
}

const SLOGANS = [['NO', '#e5263c'], ['BOO', '#7a3fd0'], ['HEY', '#1f8a5a'], ['MEH', '#e0711a']];
// Made them himself. With glitter.
export function drawSign(ctx, x, y, i = 0, turn = 0) {
  put(ctx, made(`sign${i % 4}`, 40, 56, (art) => {
    rect(art, -2, -12, 5, 32, OUTLINE); rect(art, -1, -12, 3, 31, WOOD[1]); rect(art, -1, -12, 1, 31, WOOD[2]);
    rect(art, -16, -25, 32, 19, OUTLINE); rect(art, -15, -24, 30, 17, '#fff8e8'); rect(art, -15, -24, 30, 1, '#ffffff'); rect(art, -15, -9, 30, 2, '#dccfb4');
    const [text, color] = SLOGANS[i % 4];
    drawText(art, text, 0, text.length < 4 ? -22 : -19, color, { align: 'center', scale: text.length < 4 ? 2 : 1 });
    rect(art, -12, -10, 24, 1, color); rect(art, -14, -23, 2, 2, '#ffd24a'); rect(art, 12, -23, 2, 2, '#6cc0ff');
  }), x, y, turn);
}

// The stamp. It has ended careers. (x, y) is its grip.
export function drawStamp(ctx, x, y, turn = 0) {
  put(ctx, made('stamp', 48, 44, (art) => {
    rect(art, -15, -9, 31, 15, OUTLINE); rect(art, -13, -11, 27, 3, OUTLINE); rect(art, -14, -8, 29, 13, '#2f6fd0'); rect(art, -12, -10, 25, 3, '#6cb0ff'); rect(art, -14, -8, 2, 12, '#6cb0ff'); rect(art, 12, -8, 3, 13, '#1f4a9a');
    rect(art, -9, -4, 19, 7, OUTLINE); art.clearRect(-8, -3, 17, 5); // room for two hands
    rect(art, -20, 4, 41, 15, OUTLINE); rect(art, -19, 5, 39, 7, '#2f6fd0'); rect(art, -19, 5, 39, 2, '#6cb0ff'); rect(art, -19, 10, 39, 2, '#1f4a9a'); rect(art, -11, 6, 23, 4, '#fff4f0'); drawText(art, 'CANCEL', 1, 5, '#e5263c', { align: 'center' });
    rect(art, -18, 12, 37, 6, '#e5263c'); rect(art, -18, 12, 37, 1, '#ff7a86'); rect(art, -18, 16, 37, 2, '#a01628');
  }), x, y, turn);
}

// Printed across somebody who had it coming. It climbs a pixel at a time, so it stays readable.
export function drawCancelled(ctx, x, y) {
  const art = made('cancelled', 60, 34, (own) => {
    const flat = makeCanvas(60, 20);
    flat.ctx.translate(30, 10);
    rect(flat.ctx, -27, -8, 54, 16, OUTLINE); rect(flat.ctx, -26, -7, 52, 14, '#e5263c'); rect(flat.ctx, -25, -6, 50, 12, '#fff4f0'); rect(flat.ctx, -24, -5, 48, 10, '#e5263c'); rect(flat.ctx, -23, -4, 46, 8, '#fff4f0');
    drawText(flat.ctx, 'CANCELLED', 1, -3, '#e5263c', { align: 'center' });
    for (let k = 0; k < 60; k += 5) own.drawImage(flat.canvas, k, 0, 5, 20, k - 30, -10 - Math.round((k - 30) / 5), 5, 20);
  });
  put(ctx, art, x, y);
}

export function drawMegaphone(ctx, x, y, angle, loud = 0) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const long = 19 + loud;
  const slice = (d, half, color, size = 2) => { for (let i = -half; i <= half; i += 0.7) rect(ctx, Math.round(x + cos * d - sin * i), Math.round(y + sin * d + cos * i), size, size, color); };
  const wide = (d) => (d < 4 ? 3 : 3 + (d - 4) * 0.52);
  for (let d = -5; d <= long + 1; d++) slice(d, wide(d) + 1.5, OUTLINE, 2);
  for (let d = -4; d < long; d += 0.7) { const h = wide(d); const red = d < 4 || d > long - 3; slice(d, h, red ? '#e5364f' : '#c9cee0', 1); if (sin * h < 0 || cos < 0) slice(d, 0, red ? '#ff6f86' : '#ffffff', 1); for (let i = -h; i <= 0; i += 0.7) { const k = cos < 0 ? -i : i; rect(ctx, Math.round(x + cos * d - sin * k), Math.round(y + sin * d + cos * k), 1, 1, red ? '#ff6f86' : '#ffffff'); } }
  slice(long, wide(long) - 1.5, '#54202a', 1);
}

export function drawPhone(ctx, x, y, clock) {
  rect(ctx, x - 5, y - 7, 10, 14, OUTLINE); rect(ctx, x - 4, y - 6, 8, 12, '#ff9fcb'); rect(ctx, x - 4, y - 6, 2, 12, '#ffd3ea'); rect(ctx, x - 3, y - 5, 2, 2, '#54202a');
  if (Math.floor(clock * 14) % 2) { rect(ctx, x - 7, y - 9, 1, 1, '#8ff0ff'); rect(ctx, x + 6, y - 10, 1, 1, '#ffffff'); }
}

export function drawPoem(ctx, x, y) {
  rect(ctx, x - 5, y - 7, 11, 13, OUTLINE); rect(ctx, x - 4, y - 6, 9, 11, '#fff8e8'); for (let i = 0; i < 4; i++) rect(ctx, x - 3, y - 4 + i * 2, [6, 4, 7, 3][i], 1, '#b0a0b8');
}

export function drawMic(ctx, x, y) { disc(ctx, x, y, 3, OUTLINE); disc(ctx, x, y, 2, '#8d94a8'); rect(ctx, x - 1, y - 1, 1, 1, '#ffffff'); rect(ctx, x - 1, y + 3, 3, 5, OUTLINE); rect(ctx, x, y + 3, 1, 4, '#3a3c4a'); }
export function drawMicStand(ctx, x, y) {
  limb(ctx, x, y - 34, x, y, 3, OUTLINE); limb(ctx, x, y - 34, x, y, 1, '#a7adbd'); rect(ctx, x - 6, y - 1, 13, 4, OUTLINE); rect(ctx, x - 5, y, 11, 2, '#565b69');
  drawMic(ctx, x, y - 37);
}

// Twenty kilos of iron with a gold ring, so that you know whose it is
export function drawPlate(ctx, x, y, turn = 0, r = 9) {
  const spin = ((Math.round((turn / TURN) * 12) % 12) + 12) % 12;
  ctx.drawImage(made(`plate${r}/${spin}`, 26, 26, (art) => {
    disc(art, 0, 0, r + 1, OUTLINE); disc(art, 0, 0, r, IRON[1]); disc(art, -1, -1, r - 1, IRON[2]); disc(art, 0, 0, r - 2, IRON[1]); disc(art, 0, 1, r - 3, IRON[0]); disc(art, 0, 0, r - 4, IRON[1]);
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TURN; rect(art, Math.round(Math.cos(a) * (r - 1)), Math.round(Math.sin(a) * (r - 1)), 1, 1, i % 14 < 8 ? GOLD[1] : GOLD[2]); }
    for (let i = 0; i < 3; i++) { const a = (i / 3 + spin / 12) * TURN; rect(art, Math.round(Math.cos(a) * (r - 4)) - 1, Math.round(Math.sin(a) * (r - 4)) - 1, 2, 2, GOLD[2]); }
    disc(art, 0, 0, 2, OUTLINE); disc(art, 0, 0, 1, '#c9cede');
  }), Math.round(x) - 13, Math.round(y) - 13);
}

// More weight than the bar was made for. `bend` pixels, `tilt` pixels
export function drawBarbell(ctx, x, y, { bend = 2, tilt = 0, reach = 34 } = {}) {
  const row = (k) => Math.round(y + tilt * (k / reach) + bend * (k / reach) ** 2);
  for (let k = -reach - 6; k <= reach + 6; k++) rect(ctx, Math.round(x) + k, row(k) - 2, 1, 5, OUTLINE);
  for (let k = -reach - 5; k <= reach + 5; k++) { rect(ctx, Math.round(x) + k, row(k) - 1, 1, 3, '#8a90a6'); rect(ctx, Math.round(x) + k, row(k) - 1, 1, 1, '#e8ecf8'); }
  for (const s of [-1, 1]) for (const [off, h, w] of [[0, 14, 4], [5, 11, 4], [10, 7, 3]]) {
    const k = s * (reach - 9 + off);
    const [cx, cy] = [Math.round(x) + k - (w >> 1), row(k)];
    rect(ctx, cx - 1, cy - h, w + 2, h * 2 + 1, OUTLINE); rect(ctx, cx, cy - h - 1, w, h * 2 + 3, OUTLINE);
    rect(ctx, cx, cy - h, w, h * 2 + 1, IRON[1]); rect(ctx, cx, cy - h, 1, h * 2 + 1, IRON[2]); rect(ctx, cx, cy - h + 2, w, 2, GOLD[2]); rect(ctx, cx, cy + h - 3, w, 2, GOLD[1]);
  }
}

// KJ's is for travelling
export function drawHandCannon(ctx, x, y, angle, heat = 0, clock = 0) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const on = (d) => [x + cos * d, y + sin * d];
  bones(ctx, [[on(-6), on(10), 5, 4, IRON], [on(10), on(13), 5.4, 5.4, IRON]]);
  for (const d of [-2, 5]) { const [cx, cy] = on(d); for (let i = -4; i <= 4; i++) rect(ctx, Math.round(cx - sin * i), Math.round(cy + cos * i), 2, 2, i < 0 ? GOLD[2] : GOLD[1]); }
  const [mx, my] = on(15).map(Math.round); disc(ctx, mx, my, 3, '#0d0b12');
  if (heat <= 0) return;
  disc(ctx, mx, my, Math.round(1 + heat * 2), heat > 0.75 && Math.floor(clock * 20) % 2 ? '#fff2b8' : '#ff7a2a');
  const [fx, fy] = on(-9).map(Math.round); rect(ctx, fx, fy - 5, 1, 5, '#e8dcc0'); rect(ctx, fx - 1, fy - 6 + Math.round(heat * 3), 3, 2, '#ffd36b');
}
export { stars } from './micah-props.js';
