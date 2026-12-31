// The theater: velvet, gold, a floor he polished himself, and one box with one seat that matters.

import { OUTLINE } from './pixels.js';
import { backdrop, glow, gradient, rect, shade, twinkle } from './scene-fx.js';
import { H, W, chance, fillShape, mix, oval, poly } from './scene-kit.js';
import { drawBigHer } from './scene-mi-girlfriend.js';

export const FLOOR = 198; // where the back wall ends
const GOLD = ['#8a5a1c', '#e0a83a', '#ffe9a0'];

const house = () => backdrop('mi-theater', (ctx, r) => {
  gradient(ctx, ['#1b1748', '#2f2a72', '#5a4aa4', '#9a7ac8'], 0, FLOOR);
  // The set: a moon, a lake, some swans that were cheaper to paint than to hire
  fillShape(ctx, oval(240, 78, 40, 40), '#c8b8f0'); fillShape(ctx, oval(240, 78, 36, 36), '#fff6dc'); for (const [x, y, q] of [[228, 68, 6], [252, 88, 8], [246, 62, 4]]) fillShape(ctx, oval(x, y, q, q), '#e8dcc0');
  for (let i = 0; i < 60; i++) r(90 + chance(i) * 300, 28 + chance(i, 1) * 90, 1, 1, '#e8e0ff');
  for (let x = 80; x < 400; x++) { const h = 22 + Math.sin(x * 0.05) * 9 + Math.sin(x * 0.13) * 5; r(x, 166 - h, 1, h, '#2a2560'); }
  r(80, 164, 320, 34, '#4a5ab0'); for (let i = 0; i < 80; i++) { const y = 166 + chance(i) * 30; r(240 + (chance(i, 1) - 0.5) * (40 + (y - 160) * 6), y, 5 + chance(i, 2) * 9, 1, i % 3 ? '#8a9ae0' : '#fff6dc'); }
  for (const [x, k] of [[128, 1], [352, -1]]) { fillShape(ctx, oval(x, 177, 14, 6), '#f4f0ff'); for (let i = 0; i < 12; i++) r(x + k * (10 + Math.sin(i * 0.4) * 4), 176 - i * 1.6, 4, 3, '#f4f0ff'); r(x + k * 17, 157, 3, 2, '#ff9a4a'); }
  // Boards, going away from you
  for (let y = FLOOR; y < H; y++) r(0, y, W, 1, mix('#c07a44', '#6a3a28', (y - FLOOR) / 72));
  for (let i = -14; i <= 14; i++) for (let y = FLOOR; y < H; y++) r(240 + i * (18 + (y - FLOOR) * 0.5), y, 1, 1, '#7a4430');
  r(0, FLOOR, W, 2, '#ffca8a');
  // Curtains
  for (const k of [-1, 1]) for (let i = 0; i < 88; i++) {
    const x = k < 0 ? i : W - 1 - i; const f = Math.sin(i * 0.52); const low = 236 - (i > 70 ? (i - 70) * 1.5 : 0);
    r(x, 0, 1, low, f > 0.6 ? '#e23a50' : f > -0.2 ? '#b01f38' : '#6f0f26'); r(x, low - 5, 1, 4, GOLD[f > 0 ? 2 : 1]); r(x, 148, 1, 5, GOLD[f > 0 ? 2 : 1]);
  }
  for (let x = 0; x < W; x++) { const h = 34 + Math.abs(Math.sin((x / W) * Math.PI * 6)) * 17; const f = Math.sin(x * 0.42); r(x, 0, 1, h, f > 0.5 ? '#e23a50' : f > -0.3 ? '#b01f38' : '#6f0f26'); r(x, h - 4, 1, 4, GOLD[f > 0 ? 2 : 1]); }
  r(0, 0, W, 25, OUTLINE); r(0, 0, W, 24, GOLD[1]); r(0, 21, W, 2, GOLD[0]);
});
/** `light` 0 is a dark house, 1 is opening night */
export function theater(ctx, t, light = 1) {
  ctx.drawImage(house(), 0, 0);
  shade(ctx, '#080414', (1 - light) * 0.9);
  if (light < 0.3) return;
  for (let i = 0; i < 13; i++) { const x = 24 + i * 36; fillShape(ctx, oval(x, 240, 9, 6), OUTLINE); fillShape(ctx, oval(x, 239, 7, 4), '#ffe9a0'); glow(ctx, x, 234, 26, '#ffd98a', 0.5 * light); }
}
/** The box she rented so that nobody could sit next to her. `face` is what she thinks. */
export function herBox(ctx, x, y, face = {}, light = 1) {
  const tone = (c) => mix('#0c0618', c, 0.25 + light * 0.75);
  fillShape(ctx, oval(x, y - 26, 34, 38), tone(GOLD[0])); fillShape(ctx, oval(x, y - 26, 30, 34), tone('#4a1030'));
  glow(ctx, x, y - 30, 44, '#ffc98a', 0.5);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 50, y - 90, 100, 94); ctx.clip(); // she does not hang over the edge
  drawBigHer(ctx, x, y - 30, { s: 0.26, legs: false, tint: ['#0c0618', (1 - light) * 0.45], pose: { left: [[-50, 140], [16, 146]], right: [[50, 140], [-14, 160]] }, face });
  ctx.restore();
  fillShape(ctx, poly([[x - 38, y], [x + 38, y], [x + 32, y + 24], [x - 32, y + 24]]), OUTLINE); fillShape(ctx, poly([[x - 36, y + 1], [x + 36, y + 1], [x + 30, y + 22], [x - 30, y + 22]]), tone('#b01f38')); rect(ctx, x - 38, y - 2, 76, 5, tone(GOLD[1])); rect(ctx, x - 38, y - 2, 76, 1, tone(GOLD[2]));
  for (let i = -2; i <= 2; i++) fillShape(ctx, oval(x + i * 13, y + 11, 4, 5), tone(GOLD[1]));
}
export function spotlight(ctx, x, floor, wide, alpha = 1, from = [x + 90, -40]) {
  ctx.globalAlpha = 0.26 * alpha; fillShape(ctx, poly([[from[0] - 10, from[1]], [from[0] + 10, from[1]], [x + wide, floor], [x - wide, floor]]), '#fff3c8');
  ctx.globalAlpha = 0.6 * alpha; fillShape(ctx, oval(x, floor, wide, wide * 0.19), '#fff3c8'); ctx.globalAlpha = 1;
  glow(ctx, x, floor - wide * 0.6, wide * 1.7, '#fff0c0', 0.45 * alpha);
}
// The best lit part of him
export function glint(ctx, x, y, size, turn = 0) {
  if (size < 1) return;
  glow(ctx, x, y, size * 2.4, '#ffffff', 0.85);
  twinkle(ctx, x, y, size, '#ffffff'); twinkle(ctx, x + Math.sin(turn) * 3, y, size * 0.5, '#ffffff');
}

const reach = { left: [[-80, 32], [-28, -74]], right: [[80, 32], [28, -74]], fist: 'spread' };
export const PASSE = { ...reach, legs: [[[-8, 300], [0, 380], 'point'], [[66, 262], [12, 306], 'point']] };
export const BOW = { left: [[-84, 118], [-128, 88]], right: [[84, 118], [128, 88]], fist: 'spread' };
