// The small life of KJ Lark's three places. Same layers as ambience.js: walls under the fight, air above it.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { TORCHES } from './kj-stages.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { mix } from './scene-kit.js';

const { width } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const GOLD = '#ffcf5a';

// A soft pool of light, painted once for each size and colour
const pools = new Map();
export function light(ctx, x, y, rx, ry, color, alpha) {
  const key = `${rx}/${ry}/${color}`;
  if (!pools.has(key)) {
    const art = makeCanvas(rx * 2, ry * 2);
    art.ctx.globalAlpha = 0.16;
    for (let ring = 0; ring < 6; ring++) for (let row = -ry; row < ry; row++) {
      const inside = 1 - (row / (ry * (1 - ring / 6))) ** 2;
      if (inside > 0) { const half = Math.round(Math.sqrt(inside) * rx * (1 - ring / 6)); rect(art.ctx, rx - half, row + ry, half * 2, 1, color); }
    }
    pools.set(key, art.canvas);
  }
  ctx.globalAlpha = alpha;
  ctx.drawImage(pools.get(key), Math.round(x - rx), Math.round(y - ry));
  ctx.globalAlpha = 1;
}

function flame(ctx, x, y, t) {
  light(ctx, x, y + 2, 26, 22, '#ff9a3c', 0.55 + noise(Math.floor(t * 11) + x) * 0.3);
  for (const [r, h, c] of [[5, 13, '#d9401f'], [4, 10, '#ff8a2a'], [2, 6, '#ffd36b'], [1, 3, '#fff6d8']]) {
    for (let i = 0; i < h; i++) {
      const half = Math.round(r * Math.sin(Math.min(1, (i + 2) / (h * 0.55)) * 1.57) * (1 - Math.max(0, i / h - 0.35) * 1.45));
      if (half >= 0) rect(ctx, x - half + Math.round(Math.sin(t * 13 + i * 0.6 + x) * (i / h) * 2), y - i, half * 2 + 1, 1, c);
    }
  }
  for (let i = 0; i < 3; i++) { const p = (t * 0.9 + i / 3 + noise(x)) % 1; if (p > 0.2) rect(ctx, Math.round(x + Math.sin(p * 9 + i * 2) * 4), Math.round(y - 8 - p * 22), 1, 1, p < 0.6 ? '#ffd36b' : '#d9602f'); }
}

// Cloth hanging from a rod, waving more towards the bottom
function banner(ctx, x, y, w, h, [dark, base, lit], t, letter) {
  rect(ctx, x - 2, y - 1, w + 4, 2, '#8a6a20');
  for (let i = 0; i < h; i++) {
    const swing = Math.sin(t * 1.8 - i * 0.2 + x);
    const dx = Math.round(swing * (i / h) * 1.7);
    const strip = (from, to) => { if (to <= from) return; rect(ctx, x + dx + from - 1, y + i, to - from + 2, 1, OUTLINE); rect(ctx, x + dx + from, y + i, to - from, 1, swing > 0.5 ? lit : base); rect(ctx, x + dx + to - 2, y + i, 2, 1, dark); };
    const fork = i - h + 6; // two points at the bottom
    if (fork <= 0) strip(0, w); else { strip(0, (w >> 1) - fork); strip((w >> 1) + fork, w); }
  }
  drawText(ctx, letter, x + (w >> 1) + 1, y + 6, GOLD, { align: 'center', scale: 2 });
}

const SKIN = ['#4a3568', '#3b2a56', '#5a3f74', '#46305f'];
function crowd(ctx, t) {
  const beats = [Math.abs(Math.sin(t * 6.5)), Math.abs(Math.cos(t * 6.5))];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 46; i++) {
    const x = i * 11 + (r % 2) * 5 - 4;
    if (x > 184 && x < 296) continue;
    const who = noise(i * 3.7 + r * 19);
    const y = 46 + r * 6 - Math.round(beats[who > 0.4 ? 0 : 1] * 2.2);
    const skin = SKIN[(i * 5 + r) % 4];
    disc(ctx, x, y, 3, r === 2 ? '#2c1d42' : '#231636'); disc(ctx, x, y - 1, 2, skin); rect(ctx, x - 1, y - 3, 2, 1, '#8a6a94');
    if (who > 0.82) for (const s of [-1, 1]) rect(ctx, x + s * 4, y - 3 - Math.round(beats[0] * 2), 1, 5, skin); // hands up
    if (who < 0.1) { rect(ctx, x - 2, y - 5, 5, 1, '#ffd24a'); rect(ctx, x - 1, y - 7, 3, 2, '#c7384a'); }
    if (who > 0.6 && who < 0.66) { rect(ctx, x + 3, y - 1, 4, 4, '#c7384a'); rect(ctx, x + 3, y - 2, 4, 1, '#fff0c0'); } // popcorn
    if (noise(i + r * 50 + Math.floor(t * 1.5)) > 0.985 && t % 0.66 < 0.1) { rect(ctx, x - 1, y - 2, 3, 3, '#ffffff'); light(ctx, x, y, 9, 8, '#ffffff', 0.7); } // no flash photography
  }
}

// Bulbs chase each other round his sign and along the canvas
function bulbs(ctx, t) {
  const chase = Math.floor(t * 8);
  const bulb = (x, y, i) => { const on = (i + chase) % 3 === 0; rect(ctx, x, y, 2, 2, on ? '#ffffff' : '#c98a2a'); if (on) { rect(ctx, x - 1, y, 4, 2, '#fff0b0'); rect(ctx, x, y - 1, 2, 4, '#fff0b0'); } };
  for (let i = 0; i < 17; i++) { bulb(189 + i * 6, 8, i); bulb(189 + i * 6, 30, 33 - i); }
  for (let i = 0; i < 3; i++) { bulb(188, 13 + i * 6, 36 - i); bulb(290, 13 + i * 6, 17 + i); }
  for (const [from, to] of [[0, 64], [64, 186], [294, 416], [416, 480]]) for (let i = 0; i <= (to - from) / 13; i++) {
    const x = from + i * 13;
    const y = Math.round(4 + Math.sin(((x - from) / (to - from)) * Math.PI) * 11);
    const c = ['#ff6d7f', '#ffd36b', '#5cc8ff', '#8fe08a'][(i + (from >> 3)) % 4];
    const on = (i + (chase >> 1)) % 4 !== 0;
    rect(ctx, x, y - 2, 13, 1, '#1a0d28'); rect(ctx, x, y - 1, 3, 3, on ? c : mix(c, '#1a0d28', 0.6)); if (on) rect(ctx, x, y - 1, 1, 1, '#ffffff');
  }
}

let palmShade; // only its shadow; the palm itself is off screen
function palm() {
  if (palmShade) return palmShade;
  const { canvas, ctx } = makeCanvas(170, 100);
  for (let i = 0; i < 70; i++) rect(ctx, 100 + i, 50 + Math.round(i * 0.55), 5, 4, '#2a1238');
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.3;
    for (let d = 4; d < 62; d++) { const w = Math.round(Math.sin((d / 62) * Math.PI) * 7) + 1; rect(ctx, Math.round(100 + Math.cos(a) * d * 1.2 - w / 2), Math.round(46 + Math.sin(a) * d * 0.55 + (d / 62) ** 2 * 10 - w / 4), w, Math.ceil(w / 2) + (d % 5 < 2 ? 2 : 0), '#2a1238'); }
  }
  palmShade = canvas;
  return canvas;
}

function gull(ctx, x, y, t) {
  const flap = Math.round(Math.sin(t * 7) * 2);
  rect(ctx, x - 1, y, 3, 2, '#ffffff');
  for (const s of [-1, 1]) { rect(ctx, x + s * 3 - 1, y - Math.max(0, flap), 3, 1, '#ffffff'); rect(ctx, x + s * 6 - 1, y - flap, 3, 1, '#5a5a78'); }
}

export const KJ_WALLS = {
  lord(ctx, t) {
    // A cloud or two, and a bat that lives here for free. The towers hide neither, so they stay to the sides.
    for (const [x, y, w, v] of [[0, 5, 46, 2], [260, 9, 34, 3.1], [120, 3, 24, 1.4]]) { const cx = Math.round((x + t * v) % 560) - 60; if (cx + w < 182 || cx > 298) { rect(ctx, cx, y, w, 2, '#c97f86'); rect(ctx, cx + 6, y - 1, w - 16, 1, '#f0ac90'); } }
    const bx = Math.round((t * 34) % 640) - 60;
    const by = Math.round(8 + Math.sin(t * 3.1) * 5);
    const wing = Math.sin(t * 22) > 0 ? -2 : 1;
    if (bx < 176 || bx > 302) { rect(ctx, bx - 1, by, 3, 2, '#1d1733'); for (const s of [-1, 1]) { rect(ctx, bx + s * 3 - 1, by + wing, 3, 1, '#1d1733'); rect(ctx, bx + s * 5 - 1, by + wing + 1, 2, 1, '#1d1733'); } }
    for (const x of TORCHES) { flame(ctx, x + 5, 43, t); light(ctx, x + 5, 74, 29, 20, '#ff9a3c', 0.3 + noise(Math.floor(t * 9) + x) * 0.14); }
    banner(ctx, 190, 28, 16, 28, ['#7d1424', '#b81f33', '#dc4a55'], t, 'L');
    banner(ctx, 274, 28, 16, 28, ['#182f86', '#2444b8', '#4a6ae8'], t + 1.3, 'L');
  },

  juggler(ctx, t) {
    crowd(ctx, t);
    bulbs(ctx, t);
    // Two spotlights wander over the sawdust, faint enough to fight under
    ['#ffe6b0', '#ffc0dc'].forEach((color, i) => light(ctx, 240 + Math.sin(t * (0.5 + i * 0.13) + i * 2.6) * 150, 152 + Math.sin(t * (0.7 - i * 0.1) + i) * 42, 62, 34, color, 0.3));
  },

  seal(ctx, t) {
    // Glitter under the sun, waves, and just a fin
    for (let i = 0; i < 46; i++) { const y = 37 + ((i * 7) % 22); if (Math.sin(t * 3 + i * 1.9) > -0.1) rect(ctx, Math.round(96 + (noise(i) - 0.5) * 2 * (8 + (y - 35) * 1.3)), y, 3 + (i % 4), 1, i % 3 ? '#ffd98a' : '#fff6d8'); }
    for (let i = 0; i < 40; i++) { const y = 38 + ((i * 5) % 20); rect(ctx, Math.round((noise(i) * 520 + t * (3 + (y - 36) * 0.4)) % 520) - 20, y, 5 + ((y - 36) >> 2), 1, i % 3 ? '#4fc0bc' : '#256a86'); }
    const fx = Math.round((t * 22) % 620) - 60;
    const fy = 49 + Math.round(Math.sin(t * 2));
    if (fx > 74 && fx < 325) { for (let i = 0; i < 9; i++) rect(ctx, fx - (i >> 1), fy - 9 + i, 2 + i, 1, i ? '#1f5a80' : OUTLINE); rect(ctx, fx - 14, fy, 26, 1, '#d8f6f2'); rect(ctx, fx - 22, fy + 1, 10, 1, '#8fdcd8'); }
    if (t % 2 < 1) { rect(ctx, 417, 4, 1, 1, '#ff5a5f'); light(ctx, 417, 4, 5, 5, '#ff5a5f', 0.8); }
    for (const x of [405, 411, 427]) rect(ctx, x, 23, 2, 2, noise(x + Math.floor(t * 0.5)) > 0.2 ? '#ffe08a' : '#38425c');
    // Foam runs up the sand and slides back
    for (const [i, c] of [[0, '#7fd6d2'], [1, '#ffffff']]) for (let x = 0; x < width; x += 2) rect(ctx, x, Math.round(58 + Math.sin(t * 1.1) * 2 + Math.sin(x * 0.05 + t * 0.6) * 1.6 + Math.sin(x * 0.13 - t)) + i * 2, 2, i ? 2 : 5, c);
    // His flag
    for (let i = 0; i < 30; i++) { const wave = Math.sin(t * 5 - i * 0.35); const y = 14 + Math.round(wave * (i / 30) * 2.4); rect(ctx, 344 + i, y - 1, 1, 19, OUTLINE); rect(ctx, 344 + i, y, 1, 17, wave > 0.3 ? '#2c3a68' : '#1b2440'); }
    drawText(ctx, 'KJ', 359, 18 + Math.round(Math.sin(t * 5 - 5)), '#ffe08a', { align: 'center', scale: 2 });
    for (let i = 0; i < 3; i++) gull(ctx, Math.round((t * (17 + i * 6) + i * 210) % 560) - 40, Math.round(9 + i * 5 + Math.sin(t * 1.3 + i * 2) * 4), t + i);
    // Palms, over the edges only
    const sway = Math.round(Math.sin(t * 0.8) * 3);
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, right - left, bottom - top); ctx.clip();
    ctx.globalAlpha = 0.2;
    ctx.drawImage(palm(), right - 128 + sway, bottom - 78);
    ctx.scale(-1, 1);
    ctx.drawImage(palm(), -left - 128 + sway, top + 62);
    ctx.restore();
  },
};

export const KJ_AIR = {
  // Embers from the torches, and dust in the moonlight
  lord(ctx, t) {
    for (let i = 0; i < 16; i++) { const p = (t * 0.16 + noise(i)) % 1; rect(ctx, Math.round((i % 2 ? 46 : 434) + (noise(i + 9) - 0.5) * 110 + Math.sin(t + i) * 8), Math.round(190 - p * 150), 1, 1, `rgba(255,${150 + (i % 3) * 30},90,${(0.75 * Math.sin(p * Math.PI)).toFixed(2)})`); }
    for (let i = 0; i < 12; i++) rect(ctx, Math.round(left + ((noise(i) * 448 + t * 5) % 448)), Math.round(top + ((noise(i + 4) * 180 + t * (2 + (i % 3))) % 180)), 1, 1, 'rgba(210,220,255,0.28)');
  },
  // Confetti that is still coming down from the last show
  juggler(ctx, t) {
    for (let i = 0; i < 14; i++) { const p = (t * 0.09 + noise(i)) % 1; const c = ['255,109,127', '255,211,107', '92,200,255', '143,224,138'][i % 4]; rect(ctx, Math.round(left + noise(i + 3) * 440 + Math.sin(t * 1.6 + i) * 8), Math.round(top + p * 180), 2, Math.sin(t * 6 + i) > 0 ? 2 : 1, `rgba(${c},${(0.5 * Math.sin(p * Math.PI)).toFixed(2)})`); }
  },
  // Air that shimmers over warm sand
  seal(ctx, t) {
    for (let i = 0; i < 26; i++) { const p = (t * 0.25 + noise(i)) % 1; const y = 236 - noise(i + 21) * 150 - p * 16; rect(ctx, Math.round(left + noise(i + 7) * 440 + Math.sin(t * 5 + i + y * 0.3) * 2), Math.round(y), 4 + (i % 3), 1, `rgba(255,236,196,${(0.2 * Math.sin(p * Math.PI)).toFixed(2)})`); }
  },
};
