// What a high five looks like if you do it right: one big happy star.

import { OUTLINE, makeCanvas, rect } from './pixels.js';

const SIZE = 60;
let art = null;

function points(reach) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? reach * 0.56 : reach;
    return [SIZE / 2 + Math.cos(a) * r, SIZE / 2 + 1 + Math.sin(a) * r];
  });
}

function fill(ctx, corners, color) {
  for (let y = 0; y < SIZE; y++) {
    const cuts = corners.map(([x1, y1], i) => {
      const [x2, y2] = corners[(i + 1) % corners.length];
      return (y1 <= y) !== (y2 <= y) ? x1 + ((y - y1) / (y2 - y1)) * (x2 - x1) : null;
    }).filter((x) => x !== null).sort((a, b) => a - b).map(Math.round);
    for (let i = 1; i < cuts.length; i += 2) rect(ctx, cuts[i - 1], y, cuts[i] - cuts[i - 1], 1, color);
  }
}

function paint() {
  const { canvas, ctx } = makeCanvas(SIZE, SIZE);
  fill(ctx, points(29), OUTLINE);
  fill(ctx, points(26), '#e8982a');
  fill(ctx, points(24), '#ffd34d');
  fill(ctx, points(13), '#ffe68a');
  for (const x of [23, 33]) { rect(ctx, x, 24, 4, 7, OUTLINE); rect(ctx, x + 1, 25, 2, 2, '#ffffff'); }
  rect(ctx, 23, 34, 14, 2, OUTLINE); rect(ctx, 25, 36, 10, 3, OUTLINE); rect(ctx, 26, 36, 8, 1, '#ffffff'); rect(ctx, 28, 38, 4, 1, '#ff5f7a');
  for (const x of [18, 38]) rect(ctx, x, 32, 4, 2, '#ff9f7a');
  return canvas;
}

// `t` runs from 0 to 1: pops up too big, wobbles, and shrinks away
export function drawSillyStar(ctx, x, y, t) {
  art ??= paint();
  const scale = t < 0.12 ? t / 0.12 * 1.3 : t < 0.2 ? 1.15 : t > 0.88 ? (1 - t) / 0.12 : 1;
  const w = Math.round(SIZE * scale * (1 + Math.sin(t * 40) * 0.06 * (1 - t)));
  const h = Math.round(SIZE * scale);
  if (w > 1) ctx.drawImage(art, Math.round(x - w / 2), Math.round(y - h / 2 - Math.abs(Math.sin(t * 12)) * 5 * (1 - t)), w, h);
}
