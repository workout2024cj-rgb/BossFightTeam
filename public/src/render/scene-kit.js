// Tools for the cutscenes: timing curves, and a small pixel sculptor that turns smooth shapes
// into shaded, outlined pixel art. Sculpted pictures are made once and kept.

import { CONFIG } from '../config.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';

export const { width: W, height: H } = CONFIG.screen;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const mixNumber = (a, b, part) => a + (b - a) * part;
export const ease = (v) => 1 - (1 - clamp01(v)) ** 3;
export const easeIn = (v) => clamp01(v) ** 3;
export const smooth = (v) => { const p = clamp01(v); return p * p * (3 - 2 * p); };
export const overshoot = (v) => { const p = clamp01(v) - 1; return 1 + 2.7 * p ** 3 + 1.7 * p ** 2; };
export const during = (t, from, to) => clamp01((t - from) / (to - from));
// The same "random" number every time, so a scene looks alike on every screen
export const chance = (i, salt = 0) => { const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); };

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mix(a, b, part) {
  if (!part) return a;
  const to = channels(b);
  return `#${channels(a).map((v, i) => Math.round(mixNumber(v, to[i], part)).toString(16).padStart(2, '0')).join('')}`;
}
const packed = (hex) => { const [r, g, b] = channels(hex); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };

// A smooth curve through all points
function curve(points, closed, steps = 8) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < steps; k++) {
      const u = k / steps;
      out.push(b.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * u + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * u * u + (3 * v - a[j] - 3 * c[j] + d[j]) * u ** 3)));
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

// Shapes, in whatever units the picture uses
export const poly = (points) => ({ points });
export const blob = (points) => ({ points: curve(points, true) });
export const oval = (cx, cy, rx, ry, turn = 0) => ({
  points: Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)];
  }),
});
export const tube = (path) => ({ path: curve(path, false, 10) }); // [x, y, radius] points
export const flip = ({ points, path }) => (points ? { points: points.map(([x, y]) => [-x, y]) } : { path: path.map(([x, y, r]) => [-x, y, r]) });

// Calls run(y, from, to) for every row of whole pixels inside a polygon
function scan(points, run) {
  let top = Infinity;
  let bottom = -Infinity;
  for (const [, y] of points) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
  for (let y = Math.floor(top); y <= Math.ceil(bottom); y++) {
    const cuts = [];
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y + 0.5) !== (y2 <= y + 0.5)) cuts.push(x1 + ((y + 0.5 - y1) / (y2 - y1)) * (x2 - x1));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const from = Math.round(cuts[i]);
      const to = Math.round(cuts[i + 1]);
      if (to > from) run(y, from, to);
    }
  }
}

// Fills a shape straight onto the screen, for the few things that change every frame
export function fillShape(ctx, shape, color, x = 0, y = 0, scale = 1) {
  ctx.fillStyle = color;
  if (shape.points) scan(shape.points.map(([px, py]) => [x + px * scale, y + py * scale]), (row, from, to) => ctx.fillRect(from, row, to - from, 1));
  else {
    for (const [px, py, r] of shape.path) {
      const size = Math.max(1, Math.round(r * 2 * scale));
      const cut = size > 5 ? Math.round(size * 0.2) : size > 2 ? 1 : 0;
      const left = Math.round(x + px * scale - size / 2);
      const top = Math.round(y + py * scale - size / 2);
      ctx.fillRect(left + cut, top, size - cut * 2, size);
      if (cut) ctx.fillRect(left, top + cut, size, size - cut * 2);
    }
  }
}

// A picture made of shaded parts. `paint` gets the tools; positions are in units around `origin`.
// `sun` is where light comes from, `tint` colours everything, `rim` is a bright edge on one side.
export function sculpt(w, h, { origin = [w / 2, h / 2], scale = 1, sun = [-1, -1], tint: [tintColor, tinted] = ['#000000', 0], rim, warp } = {}, paint) {
  const { canvas, ctx } = makeCanvas(w, h);
  const image = ctx.createImageData(w, h);
  const pixels = new Uint32Array(image.data.buffer);
  const known = new Map();
  const ink = (hex) => {
    if (!known.has(hex)) known.set(hex, packed(mix(hex, tintColor, tinted)));
    return known.get(hex);
  };
  const place = ([x, y, r]) => {
    const [px, py] = warp ? warp([x, y]) : [x, y];
    return [origin[0] + px * scale, origin[1] + py * scale, (r ?? 0) * scale];
  };
  const bits = new Uint8Array(w * h);
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && bits[y * w + x] === 1;
  let last = null; // the part drawn last; details can be clipped to it
  function rasterize(shape) {
    const cells = [];
    const set = (y, from, to) => {
      if (y < 0 || y >= h) return;
      for (let x = Math.max(0, from); x < Math.min(w, to); x++) if (!bits[y * w + x]) { bits[y * w + x] = 1; cells.push(y * w + x); }
    };
    if (shape.points) scan(shape.points.map(place), set);
    else {
      const path = shape.path.map(place);
      path.forEach(([x, y, r], i) => {
        const [nx, ny, nr] = path[i + 1] ?? [x, y, r];
        const steps = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y)));
        for (let k = 0; k < steps; k++) {
          const [cx, cy, cr] = [x + ((nx - x) * k) / steps, y + ((ny - y) * k) / steps, Math.max(0.5, r + ((nr - r) * k) / steps)];
          for (let row = Math.floor(cy - cr); row <= cy + cr; row++) {
            const half = cr * cr - (row + 0.5 - cy) ** 2;
            if (half > 0) set(row, Math.round(cx - Math.sqrt(half)), Math.round(cx + Math.sqrt(half)));
          }
        }
      });
    }
    return cells;
  }
  const clear = (cells) => { for (const i of cells) bits[i] = 0; };

  const tools = {
    // ramp is [shade, base, light]; `deep` and `shine` are how wide the shaded and lit edges are
    part(shape, ramp, { deep = 6, shine = 2.5, line = 1, edge = OUTLINE } = {}) {
      const [shade, base, light] = (Array.isArray(ramp) ? ramp : [ramp, ramp, ramp]).map(ink);
      const cells = rasterize(shape);
      const border = ink(edge);
      for (const i of cells) {
        const x = i % w;
        const y = (i - x) / w;
        for (let dy = -line; dy <= line; dy++) for (let dx = -line; dx <= line; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > line + (line > 1 ? 1 : 0) || inside(x + dx, y + dy)) continue;
          if (x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h) pixels[(y + dy) * w + x + dx] = border;
        }
      }
      const dark = Math.max(1, deep * scale);
      const lit = Math.max(1, shine * scale);
      const shaded = (x, y, d) => !inside(Math.round(x - sun[0] * d), Math.round(y - sun[1] * d));
      for (const i of cells) {
        const x = i % w;
        const y = (i - x) / w;
        let color = base;
        if (shaded(x, y, dark) || ((x + y) % 2 && shaded(x, y, dark + 1.6))) color = shade;
        else if (light !== base && shaded(x, y, -lit)) color = light;
        pixels[i] = color;
      }
      clear(cells);
      last = new Set(cells);
    },
    // A flat patch without an outline. With `clip` it stays on the last part.
    patch(shape, color, { clip = true, dither = false } = {}) {
      const cells = rasterize(shape);
      const c = ink(color);
      for (const i of cells) if ((!clip || last?.has(i)) && (!dither || ((i % w) + Math.floor(i / w)) % 2)) pixels[i] = c;
      clear(cells);
    },
  };
  paint(tools);
  if (rim) {
    const { color, side = [1, -0.4], width = 1 } = rim;
    const c = packed(color);
    const solid = pixels.map((v) => (v ? 1 : 0));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ox = Math.round(x + side[0] * width);
      const oy = Math.round(y + side[1] * width);
      if (solid[y * w + x] && ox >= 0 && oy >= 0 && ox < w && oy < h && !solid[oy * w + ox]) pixels[y * w + x] = c;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

const pictures = new Map();
// Makes a picture the first time it is asked for
export function keep(name, make) {
  if (!pictures.has(name)) pictures.set(name, make());
  return pictures.get(name);
}

// The same picture in one flat colour
export const silhouette = (name, picture, color) => keep(`${name}/${color}`, () => {
  const { canvas, ctx } = makeCanvas(picture.width, picture.height);
  ctx.drawImage(picture, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  rect(ctx, 0, 0, picture.width, picture.height, color);
  return canvas;
});

// Draws with a clean state, moved to (x, y)
export function layer(ctx, x, y, paint, alpha = 1) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.globalAlpha *= alpha;
  paint(ctx);
  ctx.restore();
}

export function stamp(ctx, picture, x, y, { scale = 1, scaleX = scale, alpha = 1, flipped = false } = {}) {
  const w = Math.max(1, Math.round(picture.width * scaleX));
  const h = Math.max(1, Math.round(picture.height * scale));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (flipped) ctx.scale(-1, 1);
  ctx.drawImage(picture, -Math.round(w / 2), -Math.round(h / 2), w, h);
  ctx.restore();
}
