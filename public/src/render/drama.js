// What bullet time, big hits and the music do to the picture.

import { CONFIG } from '../config.js';
import { now } from './cam-fx.js';
import { makeCanvas, rect } from './pixels.js';

const { width, height } = CONFIG.screen;
const GLOW = { chud: '#ff2d62', alpha: '#ffb52e', wolf: '#7f9dff', bestie: '#ff7ac0', lord: '#ffb35c', juggler: '#ff5a7a', seal: '#5ad0c8', donkey: '#ffcf7a', wheel: '#ff7a5c', couple: '#ff5a8a', recital: '#ff9fd6', liberal: '#6fd0ff', daddy: '#ffd36b' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// A dithered glow creeping in from the edges, painted once per colour
const edges = new Map();
function edgeGlow(color, reach) {
  const key = color + reach;
  if (edges.has(key)) return edges.get(key);
  const { canvas, ctx } = makeCanvas(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const near = Math.hypot(Math.max(0, reach - Math.min(x, width - 1 - x)), Math.max(0, reach - Math.min(y, height - 1 - y))) / reach;
    if (near * 12 > BAYER[(y & 3) * 4 + (x & 3)] + 1) rect(ctx, x, y, 1, 1, color);
  }
  edges.set(key, canvas);
  return canvas;
}

export function drawEdges(ctx, color, reach, alpha) {
  if (alpha <= 0.01) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(edgeGlow(color, reach), 0, 0);
  ctx.globalAlpha = 1;
}

// The room lights up with the kick drum.
export function drawBeatLight(ctx, fight, nod) {
  now.nod = Math.min(1.6, nod); // Cameron's rooms breathe with it
  drawEdges(ctx, GLOW[fight], 34, Math.min(0.3, nod * 0.11));
}

// The colour drains out of the room, but not out of whoever is fighting in it.
export function drainRoom(ctx, amount) {
  if (amount <= 0.01) return;
  ctx.globalAlpha = amount;
  ctx.globalCompositeOperation = 'saturation';
  rect(ctx, 0, 0, width, height, '#808080');
  ctx.globalCompositeOperation = 'multiply';
  rect(ctx, 0, 0, width, height, '#5f78b8');
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

// Thin wedges that all point at one spot
export function drawSpeedLines(ctx, x, y, clock, color, alpha, { count = 34, inner = 118 } = {}) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const turn = Math.floor(clock * 14);
  for (let i = 0; i < count; i++) {
    const noise = Math.abs(Math.sin((i + 1) * 12.9898 + turn * 78.233) * 43758.5453) % 1;
    const a = ((i + noise) / count) * Math.PI * 2;
    const from = inner * (0.85 + noise * 0.5);
    const half = 0.006 + noise * 0.016;
    ctx.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from);
    ctx.lineTo(x + Math.cos(a - half) * 620, y + Math.sin(a - half) * 620);
    ctx.lineTo(x + Math.cos(a + half) * 620, y + Math.sin(a + half) * 620);
  }
  ctx.fill();
  ctx.globalAlpha = 1;
}

// One dark frame with nothing in it but two silhouettes and the cut between them
export function drawImpact(ctx, { x, y, angle, time, life }, drawFighters) {
  rect(ctx, 0, 0, width, height, '#0b0712');
  drawSpeedLines(ctx, x, y - 14, 1, '#4a1230', 1, { count: 46, inner: 44 });
  drawFighters();
  const grown = Math.min(1, 0.45 + (time / life) * 0.8);
  const [cos, sin] = [Math.cos(angle - 0.5), Math.sin(angle - 0.5)];
  for (const [half, color] of [[5, '#ff2d62'], [2.5, '#ffffff']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - cos * 230 * grown, y - 14 - sin * 230 * grown);
    ctx.lineTo(x - sin * half, y - 14 + cos * half);
    ctx.lineTo(x + cos * 230 * grown, y - 14 + sin * 230 * grown);
    ctx.lineTo(x + sin * half, y - 14 - cos * half);
    ctx.fill();
  }
}
