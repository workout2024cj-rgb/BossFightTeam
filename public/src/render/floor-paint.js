// Fills shapes row by row into one picture that lies on the floor. A row of a shape is a single
// stretch of pixels, so its ends can be worked out instead of testing every pixel. It covers
// exactly the pixels whose middle `touches` in sim/geometry.js would call a hit.

import { CONFIG } from '../config.js';
import { makeCanvas } from './pixels.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;

export const ORANGE = [255, 154, 40]; // parry it
export const RED = [255, 48, 72]; // get out of it
export const tint = ([r, g, b], alpha) => ((Math.min(255, Math.round(alpha * 255)) << 24) | (b << 16) | (g << 8) | r) >>> 0;

// Shapes of the simulation, plus { kind: 'column', x, halfWidth } and { kind: 'box', x, y, halfWidth, halfHeight }.
// `grow` makes one larger, or smaller when negative. Returns the ends of a row, or null.
function rowOf(s, dy, grow) {
  if (s.kind === 'column') return [s.x - s.halfWidth - grow, s.x + s.halfWidth + grow];
  if (s.kind === 'box') return Math.abs(dy) > s.halfHeight + grow ? null : [s.x - s.halfWidth - grow, s.x + s.halfWidth + grow];
  if (s.kind === 'lane') return laneRow(s, dy, grow);
  const reach = (s.kind === 'arc' ? s.range : s.radius) + grow;
  if (reach < 0 || Math.abs(dy) > reach) return null;
  const half = Math.sqrt(reach * reach - dy * dy);
  if (s.kind !== 'arc') return [s.x - half, s.x + half];
  // A slice of up to half a circle is the circle cut by two straight lines.
  const row = [-half, half];
  cut(row, Math.sin(s.angle + s.halfAngle), -Math.cos(s.angle + s.halfAngle) * dy + grow);
  cut(row, -Math.sin(s.angle - s.halfAngle), Math.cos(s.angle - s.halfAngle) * dy + grow);
  return [s.x + row[0], s.x + row[1]];
}

// Keeps the part of the row where slope * x + offset >= 0
function cut(row, slope, offset) {
  if (Math.abs(slope) < 1e-9) { if (offset < 0) row[1] = -Infinity; } else if (slope > 0) row[0] = Math.max(row[0], -offset / slope);
  else row[1] = Math.min(row[1], -offset / slope);
}

function laneRow(s, dy, grow) {
  const r = s.halfWidth + grow;
  if (r < 0) return null;
  const cos = Math.cos(s.angle);
  const sin = Math.sin(s.angle);
  let from = Infinity;
  let to = -Infinity;
  const include = (a, b) => { if (b >= a) { from = Math.min(from, a); to = Math.max(to, b); } };
  for (const end of [0, s.length]) {
    const off = dy - sin * end;
    if (Math.abs(off) > r) continue;
    const half = Math.sqrt(r * r - off * off);
    include(cos * end - half, cos * end + half);
  }
  const row = [-Infinity, Infinity];
  cut(row, cos, sin * dy);
  cut(row, -cos, s.length - sin * dy);
  cut(row, sin, r - cos * dy);
  cut(row, -sin, r + cos * dy);
  include(row[0], row[1]);
  return to >= from ? [s.x + from, s.x + to] : null;
}

function rowsOf(s, grow) {
  if (s.kind === 'column') return [top, bottom];
  const reach = grow + (s.kind === 'lane' ? s.halfWidth : s.kind === 'arc' ? s.range : s.kind === 'box' ? s.halfHeight : s.radius);
  const end = s.kind === 'lane' ? s.y + Math.sin(s.angle) * s.length : s.y;
  return [Math.max(top, Math.floor(Math.min(s.y, end) - reach)), Math.min(bottom, Math.ceil(Math.max(s.y, end) + reach) + 1)];
}

export function createFloorPaint() {
  const { canvas, ctx } = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  let used = false;

  // Calls visit(y, first, end) with whole pixels for every row of the shape inside the arena
  function eachRow(s, grow, visit) {
    const [y1, y2] = rowsOf(s, grow);
    for (let y = y1; y < y2; y++) {
      const row = rowOf(s, y + 0.5 - (s.y ?? 0), grow);
      if (!row) continue;
      const first = Math.max(left, Math.ceil(row[0] - 0.5));
      const end = Math.min(right, Math.floor(row[1] - 0.5) + 1);
      if (end > first) visit(y, first, end);
    }
    used = true;
  }

  const fill = (s, color, grow = 0) => eachRow(s, grow, (y, first, end) => pixels.fill(color, y * width + first, y * width + end));

  function stripes(s, color, { grow = 0, every = 12, wide = 2, drift = 0 } = {}) {
    eachRow(s, grow, (y, first, end) => {
      const start = first - ((((first + y + drift) % every) + every) % every);
      for (let x = start; x < end; x += every) {
        const from = Math.max(first, x);
        const to = Math.min(end, x + wide);
        if (to > from) pixels.fill(color, y * width + from, y * width + to);
      }
    });
  }

  // Everywhere on the floor except inside the shape
  function fillOutside(s, color) {
    for (let y = top; y < bottom; y++) {
      const row = Math.abs(y + 0.5 - s.y) <= (s.halfHeight ?? s.radius) ? rowOf(s, y + 0.5 - s.y, 0) : null;
      const first = row ? Math.max(left, Math.ceil(row[0] - 0.5)) : right;
      const end = row ? Math.min(right, Math.floor(row[1] - 0.5) + 1) : right;
      pixels.fill(color, y * width + left, y * width + first);
      if (end < right) pixels.fill(color, y * width + end, y * width + right);
    }
    used = true;
  }

  return {
    fill,
    stripes,
    fillOutside,
    eachRow,

    ring(x, y, radius, thickness, color) {
      const r1 = radius + thickness / 2;
      const r2 = Math.max(0, radius - thickness / 2);
      eachRow({ kind: 'circle', x, y, radius: r1 }, 0, (py, first, end) => {
        const dy = py + 0.5 - y;
        const half = Math.abs(dy) < r2 ? Math.sqrt(r2 * r2 - dy * dy) : 0;
        if (!half) return pixels.fill(color, py * width + first, py * width + end);
        const a = Math.min(end, Math.ceil(x - half - 0.5));
        const b = Math.max(first, Math.floor(x + half - 0.5) + 1);
        if (a > first) pixels.fill(color, py * width + first, py * width + a);
        if (end > b) pixels.fill(color, py * width + b, py * width + end);
      });
    },

    // A small square, cut off at the walls
    dot(x, y, size, color) {
      const x1 = Math.max(left, Math.round(x));
      const x2 = Math.min(right, Math.round(x) + size);
      const y2 = Math.min(bottom, Math.round(y) + size);
      if (x2 <= x1) return;
      for (let py = Math.max(top, Math.round(y)); py < y2; py++) pixels.fill(color, py * width + x1, py * width + x2);
      used = true;
    },

    put(x, y, color) { pixels[y * width + x] = color; },

    clear() {
      if (used) pixels.fill(0);
      used = false;
    },

    show(target) {
      if (!used) return;
      ctx.putImageData(image, 0, 0);
      target.drawImage(canvas, 0, 0);
    },
  };
}
