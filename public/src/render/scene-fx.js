// Light, dirt and drama for the cutscenes. Everything here follows from the time it is given.

import { drawText, textWidth } from './font.js';
import { makeCanvas, rect } from './pixels.js';
import { H, W, chance, clamp01, ease, fillShape, keep, layer, mix, poly, stamp } from './scene-kit.js';

export const TOP = 24; // the picture between the black bars
export const BOTTOM = 240;

export const bars = (ctx) => { rect(ctx, 0, 0, W, TOP, '#000000'); rect(ctx, 0, BOTTOM, W, H - BOTTOM, '#000000'); };
export const shade = (ctx, color, alpha) => {
  if (alpha <= 0) return;
  ctx.globalAlpha = clamp01(alpha);
  rect(ctx, 0, 0, W, H, color);
  ctx.globalAlpha = 1;
};
// A flash that begins at time 0 and fades. Quick series of them must stay faint, for people
// with sensitive eyes: use `strength`.
export const flash = (ctx, t, length = 0.35, color = '#ffffff', strength = 1) => { if (t >= 0) shade(ctx, color, strength * (1 - t / length)); };
export const FAINT = 0.28;

// How far the camera is thrown at `t` seconds after a hit
export const shake = (t, strength = 6, length = 0.5) => {
  if (t < 0 || t > length) return [0, 0];
  const left = strength * (1 - t / length) ** 2;
  return [Math.round(Math.sin(t * 83) * left), Math.round(Math.cos(t * 71) * left)];
};
export const tremor = (t, strength) => [Math.round(Math.sin(t * 77) * strength), Math.round(Math.sin(t * 61 + 1) * strength)];

// A backdrop painted once. `r` fills a rectangle, `box` adds an outline.
export const backdrop = (name, paint, w = W, h = H) => keep(`set/${name}`, () => {
  const { canvas, ctx } = makeCanvas(w, h);
  const r = (x, y, bw, bh, color) => rect(ctx, x, y, bw, bh, color);
  const box = (x, y, bw, bh, color, edge = '#14101c') => { r(x - 1, y - 1, bw + 2, bh + 2, edge); r(x, y, bw, bh, color); };
  paint(ctx, r, box);
  return canvas;
});

// Colours from top to bottom, with a dithered seam between them
export function gradient(ctx, colors, y = 0, h = H, w = W, x = 0) {
  const band = h / colors.length;
  colors.forEach((color, i) => {
    const top = Math.round(y + i * band);
    rect(ctx, x, top, w, Math.round(y + (i + 1) * band) - top, color);
    if (!i) return;
    const size = Math.min(8, Math.round(band / 3));
    for (let row = 0; row < size; row++) for (let dx = row % 2; dx < w; dx += row < size / 2 ? 2 : 4) ctx.fillRect(x + dx, top - 1 - row, 1, 1);
  });
}

// Soft light as rings of whole pixels
const glowPicture = (color, r) => keep(`glow/${color}/${r}`, () => {
  const { canvas, ctx } = makeCanvas(r * 2, r * 2);
  ctx.globalAlpha = 0.115;
  for (let i = 0; i < 9; i++) {
    const size = r * (1 - i / 9.5);
    ctx.fillStyle = color;
    for (let y = -Math.floor(size); y < size; y++) { const half = Math.floor(Math.sqrt(size * size - y * y)); ctx.fillRect(r - half, r + y, half * 2, 1); }
  }
  return canvas;
});
export const glow = (ctx, x, y, r, color, alpha = 1) => { if (alpha > 0) stamp(ctx, glowPicture(color, r), x, y, { alpha: clamp01(alpha) }); };

export const vignette = (ctx, alpha = 1) => {
  const picture = keep('vignette', () => {
    const { canvas, ctx: c } = makeCanvas(W, H);
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      const d = Math.hypot((x - W / 2) / (W / 2), (y - 132) / 125);
      const a = Math.round(clamp01((d - 0.62) * 1.05) * 6 + ((x + y) % 4 ? 0 : 0.5)) / 6;
      if (a > 0) rect(c, x, y, 2, 2, `rgba(4,3,12,${a * 0.85})`);
    }
    return canvas;
  });
  ctx.globalAlpha = alpha;
  ctx.drawImage(picture, 0, 0);
  ctx.globalAlpha = 1;
};

// Beams of light turning round a point
export function rays(ctx, x, y, turn, { color = '#ffd36b', count = 12, from = 0, to = 420, alpha = 0.2, width = 0.11 } = {}) {
  if (alpha <= 0) return;
  ctx.globalAlpha = clamp01(alpha);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + turn;
    const wide = width * (0.6 + chance(i) * 0.8);
    const at = (angle, d) => [x + Math.cos(angle) * d, y + Math.sin(angle) * d];
    fillShape(ctx, poly([at(a - wide, from), at(a - wide, to), at(a + wide, to), at(a + wide, from)]), color);
  }
  ctx.globalAlpha = 1;
}

// The lines a comic draws round something sudden
export function impact(ctx, x, y, t, color = '#ffffff', inner = 130) {
  for (let i = 0; i < 46; i++) {
    const a = (i + chance(i, Math.floor(t * 24)) * 0.8) * (Math.PI / 23);
    const start = inner * (0.85 + chance(i, Math.floor(t * 24) + 3) * 0.6);
    const at = (angle, d) => [x + Math.cos(angle) * d * 1.35, y + Math.sin(angle) * d];
    fillShape(ctx, poly([at(a, start), at(a - 0.014, 420), at(a + 0.014, 420)]), color);
  }
}

// Streaks for a whip-pan, `p` from 0 to 1
export function whip(ctx, p, colors) {
  if (p <= 0 || p >= 1) return;
  ctx.globalAlpha = Math.sin(p * Math.PI);
  for (let i = 0; i < 54; i++) rect(ctx, Math.round(((i * 83 + p * 1900) % 760) - 200), TOP + i * 4, 90 + ((i * 37) % 170), 4, colors[i % colors.length]);
  ctx.globalAlpha = 1;
}

export function ring(ctx, x, y, r, color, thick = 3, flat = 1) {
  ctx.fillStyle = color;
  const steps = Math.max(12, Math.floor((r * Math.PI * 2) / 2));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * flat), thick, thick);
  }
}
// A shockwave that starts at time 0
export function shockwave(ctx, x, y, t, { color = '#ffffff', speed = 520, length = 0.7, flat = 1 } = {}) {
  if (t < 0 || t > length) return;
  ctx.globalAlpha = 1 - t / length;
  ring(ctx, x, y, 12 + t * speed, color, 4, flat);
  if (t > 0.08) ring(ctx, x, y, (t - 0.08) * speed * 0.85, color, 2, flat);
  ctx.globalAlpha = 1;
}

// Lightning that jumps to a new path several times a second
export function bolt(ctx, [x1, y1], [x2, y2], t, { color = '#ffffff', halo = '#9db7ff', jag = 22, seed = 0 } = {}) {
  const key = Math.floor(t * 18) + seed * 31;
  const points = Array.from({ length: 9 }, (_, i) => {
    const p = i / 8;
    const off = i % 8 ? (chance(i, key) - 0.5) * jag * 2 : 0;
    return [x1 + (x2 - x1) * p + off, y1 + (y2 - y1) * p + off * 0.4];
  });
  for (const [size, tone] of [[2.4, halo], [1, color]]) {
    const path = [];
    for (let i = 0; i < 8; i++) for (let k = 0; k < 14; k++) path.push([points[i][0] + ((points[i + 1][0] - points[i][0]) * k) / 14, points[i][1] + ((points[i + 1][1] - points[i][1]) * k) / 14, size]);
    fillShape(ctx, { path }, tone);
  }
}

// Bits that fly out of (x, y) at time 0 and fall
export function burst(ctx, x, y, t, { count = 30, colors, speed = 220, gravity = 420, size = 4, life = 1.4, up = 60, seed = 0 } = {}) {
  if (t < 0 || t > life) return;
  for (let i = 0; i < count; i++) {
    const a = chance(i, seed) * Math.PI * 2;
    const v = speed * (0.35 + chance(i, seed + 1) * 0.9);
    const s = Math.max(1, Math.round(size * (0.4 + chance(i, seed + 2)) * (1 - (t / life) * 0.5)));
    rect(ctx, Math.round(x + Math.cos(a) * v * t), Math.round(y + (Math.sin(a) * v - up) * t + (gravity * t * t) / 2), s, Math.sin(t * 14 + i) > 0 ? s : Math.max(1, s >> 1), colors[i % colors.length]);
  }
}

// Motes that drift upwards for ever
export function motes(ctx, t, { count = 40, color = '#ffffff', speed = 20, alpha = 0.5, from = 0, to = W, size = 1, sway = 8 } = {}) {
  ctx.globalAlpha = clamp01(alpha);
  for (let i = 0; i < count; i++) {
    const y = BOTTOM - ((chance(i) * 216 + t * speed * (0.5 + chance(i, 2))) % 216);
    rect(ctx, Math.round(from + chance(i, 1) * (to - from) + Math.sin(t * 1.4 + i) * sway), Math.round(y), size, size + (speed > 90 ? 4 : 0), color);
  }
  ctx.globalAlpha = 1;
}

export function steam(ctx, x, y, t, { color = '#ffffff', count = 7, height = 90, alpha = 0.16, wide = 20, seed = 0 } = {}) {
  for (let i = 0; i < count; i++) {
    const p = (t * 0.45 + chance(i, seed)) % 1;
    glow(ctx, x + (chance(i, seed + 1) - 0.5) * wide * (1 + p) + Math.sin(t * 2 + i) * 4, y - p * height, 12 + Math.floor(p * 3) * 8, color, alpha * 4 * Math.sin(p * Math.PI));
  }
}

const PARTY = ['#ff7ab8', '#ffd36b', '#5cc8ff', '#8fe08a', '#ffffff'];
export function confetti(ctx, t, count = 70) {
  for (let i = 0; i < count; i++) {
    const near = i % 6 === 0 ? 2 : 1;
    const y = ((chance(i) * (H + 20) + t * (34 + (i % 5) * 12) * near) % (H + 20)) - 10;
    rect(ctx, Math.round(chance(i, 1) * W + Math.sin(t * 3 + i) * 9), Math.round(y), 2 * near, (Math.sin(t * 9 + i) > 0 ? 2 : 1) * near, PARTY[i % 5]);
  }
}
export { PARTY };

export function twinkle(ctx, x, y, size, color = '#ffffff') {
  const s = Math.round(size);
  if (s < 1) return;
  rect(ctx, Math.round(x) - s, Math.round(y), s * 2 + 1, 1, color);
  rect(ctx, Math.round(x), Math.round(y) - s, 1, s * 2 + 1, color);
  if (s > 3) { const h = s >> 1; rect(ctx, Math.round(x) - (h >> 1), Math.round(y) - (h >> 1), h, h, color); }
}

// Huge letters with a colour running down them. Made once for each size.
export function bigText(ctx, text, x, y, { scale = 6, colors = ['#ffffff'], edge = '#14101c', drop = null, align = 'center', alpha = 1, zoom = 1, slant = 0 } = {}) {
  const pad = scale + 4;
  const picture = keep(`text/${text}/${scale}/${colors.join()}/${edge}/${drop}/${slant}`, () => {
    const w = textWidth(text, scale) + pad * 2 + slant * 5;
    const h = 5 * scale + pad * 2;
    const letters = makeCanvas(w, h);
    for (let row = 0; row < 5 && slant; row++) {
      const one = makeCanvas(w, h);
      drawText(one.ctx, text, pad, pad, '#ffffff', { scale });
      letters.ctx.drawImage(one.canvas, 0, pad + row * scale, w, scale, slant * (4 - row), pad + row * scale, w, scale);
    }
    if (!slant) drawText(letters.ctx, text, pad, pad, '#ffffff', { scale });
    const flat = (color) => {
      const { canvas, ctx: c } = makeCanvas(w, h);
      if (Array.isArray(color)) gradient(c, color, pad, 5 * scale, w); else rect(c, 0, 0, w, h, color);
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(letters.canvas, 0, 0);
      return canvas;
    };
    const { canvas, ctx: out } = makeCanvas(w, h);
    const dark = flat(edge);
    if (drop) { const low = flat(drop); for (let i = 1; i <= Math.ceil(scale * 0.7); i++) out.drawImage(low, i >> 1, i + 2); }
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dy) < 4) out.drawImage(dark, dx, dy);
    out.drawImage(flat(colors), 0, 0);
    return canvas;
  });
  const cx = align === 'center' ? x : align === 'left' ? x - pad + (picture.width * zoom) / 2 : x + pad - (picture.width * zoom) / 2;
  stamp(ctx, picture, cx, y + 2.5 * scale, { alpha, scale: zoom });
}

// Slams a word in: huge at first, then its own size
export const slam = (t, length = 0.16) => 1 + (1 - ease(t / length)) * 2.4;

export function caption(ctx, text, x, y, { color = '#ffffff', back = '#14101c', align = 'center', scale = 1 } = {}) {
  const w = textWidth(text, scale) + 8;
  const left = Math.round(align === 'center' ? x - w / 2 : x);
  rect(ctx, left, y - 3, w, 5 * scale + 6, back);
  drawText(ctx, text, left + 4, y, color, { scale });
}

export { drawText, layer, mix, rect };
