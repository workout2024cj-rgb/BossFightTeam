// What KJ's name cards and stages have in common: the big letters, the crowd, and the art of juggling.

import { bigText, drawText, flash, rect, shake, shockwave, slam } from './scene-fx.js';
import { chance, ease, fillShape, oval } from './scene-kit.js';

const X = 358;
// `back` paints behind him, `who` paints him (p goes from 0 to 1 as he pops up), and the words slam in on the right
export function nameCard(ctx, t, kick, { stage, over, overScale = 5, name, scale, colors, drop, tint, rows, back, who }) {
  back();
  shockwave(ctx, 132, 130, t, { color: '#fff0b8', speed: 700 });
  who();
  drawText(ctx, `Stage ${stage}`, X, 58, tint, { align: 'center', scale: 2 });
  bigText(ctx, over, X, 74, { scale: overScale, zoom: slam(t - 0.05), colors: ['#ffffff', '#ffe9c8'], drop });
  if (t > 0.16) bigText(ctx, name, X, 104, { scale, zoom: slam(t - 0.16) * (1 + kick * 0.05), colors, drop });
  rows.forEach(([what, value], i) => {
    const p = ease((t - 0.7 - i * 0.22) / 0.2);
    if (p <= 0) return;
    const [x, y] = [X + (1 - p) * 240, 176 + i * 15];
    rect(ctx, x - 104, y - 3, 208, 12, i % 2 ? '#14101ccc' : '#241a34cc');
    drawText(ctx, what, x - 98, y, tint); drawText(ctx, value, x + 98, y, '#ffffff', { align: 'right' });
  });
  flash(ctx, t, 0.35, '#fff6d8');
  return { shift: shake(t, 10, 0.45), zoom: 1 + kick * 0.012 };
}

// Heads in the dark, bouncing. Nearer rows are bigger and darker.
export function crowd(ctx, y, t, kick, { rows = 3, colors = ['#6a4488', '#4a2e68', '#2a1840'], arms = false } = {}) {
  for (let row = 0; row < rows; row++) {
    const r = 7 + row * 2.4;
    const gap = r * 2.5;
    ctx.fillStyle = colors[row % colors.length];
    ctx.fillRect(0, Math.round(y + row * 11 + r), 480, 60);
    for (let i = -1; i * gap < 490; i++) {
      const n = i + row * 40;
      const x = i * gap + (row % 2) * gap * 0.5 + chance(n) * 5;
      const hop = Math.max(0, Math.sin(t * 6 + chance(n, 1) * 5)) * 2 + kick * (chance(n, 2) > 0.4 ? 4 : 1);
      const top = y + row * 11 - hop + chance(n, 3) * 4;
      fillShape(ctx, oval(0, 0, r * 0.72, r * 0.82), colors[row % colors.length], x, top);
      fillShape(ctx, oval(0, r * 1.4, r * 1.15, r * 0.8), colors[row % colors.length], x, top);
      if (arms && chance(n, 4) > 0.6) for (const s of [-1, 1]) fillShape(ctx, { path: Array.from({ length: 6 }, (_, k) => [s * (r + k * 0.6), r - k * 3.4, 1.7]) }, colors[row % colors.length], x, top);
    }
  }
}

// Where each of `n` things is while they go from hand to hand. [x, y, how far through its throw]
export const cascade = (t, n, [lx, ly], [rx, ry], high, period = 1.5) => Array.from({ length: n }, (_, i) => {
  const u = (t / period + i / n) * 2;
  const side = Math.floor(u) % 2;
  const f = u % 1;
  const [x1, y1, x2, y2] = side ? [rx, ry, lx, ly] : [lx, ly, rx, ry];
  return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f - high * 4 * f * (1 - f), f];
});
