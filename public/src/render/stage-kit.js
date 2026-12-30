// What the four stages are built with. Everything here runs once, before the fight.

import { CONFIG } from '../config.js';
import { OUTLINE, rect as fill } from './pixels.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export function createStage(back) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }); // blend() reads a lot
  const rect = (x, y, w, h, color) => fill(ctx, x, y, w, h, color);
  const box = (x, y, w, h, color) => { rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, color); };
  rect(0, 0, width, height, back);

  // Blends a colour in, a few steps strong, with the steps broken up into a pixel pattern.
  // `amount(x, y)` says how much, from 0 to 1.
  function blend([r, g, b], amount, { area = [left, top, right - left, bottom - top], steps = 11 } = {}) {
    const [x0, y0, w, h] = area.map(Math.round);
    const image = ctx.getImageData(x0, y0, w, h);
    const { data } = image;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = Math.floor(Math.max(0, Math.min(1, amount(x0 + x, y0 + y))) * steps + BAYER[(y & 3) * 4 + (x & 3)]) / steps;
      if (v <= 0) continue;
      const i = (y * w + x) * 4;
      data[i] += (r - data[i]) * v;
      data[i + 1] += (g - data[i + 1]) * v;
      data[i + 2] += (b - data[i + 2]) * v;
    }
    ctx.putImageData(image, x0, y0);
  }

  return {
    canvas, ctx, rect, box, blend,

    // A soft pool of light, or of shadow
    pool(cx, cy, rx, ry, color, strength, options) {
      blend(color, (x, y) => strength * (1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2), options);
    },

    floor(color, specks) {
      rect(left, top, right - left, bottom - top, color);
      for (let i = 0; i < 420; i++) rect(left + ((i * 97) % (right - left)), top + ((i * 53) % (bottom - top)), 1 + (i % 2), 1, specks[i % specks.length]);
    },

    // Darker towards the corners, so the eye stays on the fight
    corners(color, strength) {
      blend(color, (x, y) => strength * ((Math.abs(x - 240) / 224) ** 3 + (Math.abs(y - 154) / 90) ** 3 * 0.8) - 0.12);
    },

    frame(edge, light) {
      rect(left - 4, top - 3, right - left + 8, 3, edge);
      rect(left - 4, top, 4, bottom - top + 4, edge);
      rect(right, top, 4, bottom - top + 4, edge);
      rect(left - 4, bottom, right - left + 8, 4, edge);
      if (light) { rect(left - 1, top, 1, bottom - top, light); rect(right, top, 1, bottom - top, light); }
    },
  };
}
