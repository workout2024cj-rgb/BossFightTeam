// What moves on its own in Cameron's rooms. Same layers as ambience.js: walls under the fight, air above it.
// The temple changes with the acts and the music. Both are in cam-fx.js.

import { CONFIG } from '../config.js';
import * as stages from './cam-stages.js';
import { BOTTOM, LEFT, TOP, beam, glowing, now } from './cam-fx.js';
import { light } from './kj-ambience.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { chance, keep, mix } from './scene-kit.js';

const { height } = CONFIG.screen;

// Where the painted room has glass and bowls of fire. cam-stages.js knows better, when it says so.
const PANES = stages.CAFE_WINDOWS ?? [];
const BOWLS = stages.BOWLS ?? [{ x: 30, y: 52 }, { x: 450, y: 52 }];
const CUPS = stages.CAFE_STEAM ?? [];
const MIC = stages.CAFE_STAGE ?? { x: 240, y: 92 };

const WATTS = ['#ffe08a', '#ff9fcb', '#8fe0ff', '#c8ffb0'];

// ---- The coffee shop ----
function bulbs(ctx, t) {
  for (const [x1, x2, sag] of [[0, 152, 12], [382, 480, 9]]) {
    for (let x = x1; x < x2; x += 2) { const p = (x - x1) / (x2 - x1); rect(ctx, x, Math.round(5 + Math.sin(p * Math.PI) * sag), 2, 1, '#1d1420'); }
    const n = Math.round((x2 - x1) / 17);
    for (let i = 0; i < n; i++) {
      const p = (i + 0.5) / n;
      const [x, y] = [Math.round(x1 + (x2 - x1) * p), Math.round(7 + Math.sin(p * Math.PI) * sag + Math.sin(t * 1.3 + i) * 0.7)];
      const c = WATTS[i % 4];
      const on = 0.65 + Math.sin(t * 1.7 + i * 2.1) * 0.25 + now.nod * 0.12;
      light(ctx, x, y + 2, 15, 13, c, on);
      rect(ctx, x - 1, y - 1, 3, 1, OUTLINE); disc(ctx, x, y + 2, 2, mix(c, '#3a2a3a', Math.max(0, 0.7 - on * 0.7))); rect(ctx, x, y + 1, 1, 1, '#ffffff');
    }
  }
}
// Drops that wait, then run, and take the others with them
function rain(ctx, t, { x, y, w, h }) {
  for (let i = 0; i < Math.round((w * h) / 90); i++) {
    const p = (t * (0.18 + chance(i, 2) * 0.5) + chance(i, 3)) % 1;
    const dy = p < 0.45 ? p * 0.2 : 0.09 + (p - 0.45) * 1.65;
    const [dx, top] = [Math.floor(x + chance(i) * (w - 1)), Math.round(y + dy * h)];
    const long = p < 0.45 ? 1 : 4;
    for (let k = 0; k < long; k++) if (top - k >= y && top - k < y + h) rect(ctx, dx, top - k, 1, 1, k ? 'rgba(200,228,255,0.35)' : 'rgba(236,248,255,0.85)');
  }
  for (let i = 0; i < 5; i++) { const p = (t * 2.4 + i / 5) % 1; const sx = x + ((i * 37 + Math.floor(t * 2.4 + i / 5) * 23) % w); const sy = y + p * h; if (sy < y + h - 4 && sx < x + w - 2) rect(ctx, Math.round(sx), Math.round(sy), 1, 4, 'rgba(180,210,255,0.28)'); }
}
const steam = (ctx, t, { x, y }) => { for (let i = 0; i < 6; i++) { const p = (t * 0.45 + i / 6 + chance(x)) % 1; rect(ctx, Math.round(x + Math.sin(p * 6 + i * 1.3) * (1 + p * 3)), Math.round(y - p * 17), p > 0.5 ? 2 : 1, 2, `rgba(255,255,255,${(0.5 * (1 - p)).toFixed(2)})`); } };

// The regulars, from behind. They snap instead of clapping: it is that kind of place.
const HAIR = ['bun', 'beanie', 'short', 'curls', 'long', 'beret'];
const head = (kind) => keep(`cam/guest/${kind}`, () => {
  const { canvas, ctx } = makeCanvas(26, 26);
  const [c, rim] = ['#1d1322', '#5a3a4c'];
  const body = (dx, color) => { disc(ctx, 13 + dx, 11, 5, color); rect(ctx, 5 + dx, 18, 17, 8, color); rect(ctx, 7 + dx, 16, 13, 3, color);
    if (kind === 'bun') disc(ctx, 13 + dx, 4, 3, color);
    if (kind === 'beanie') { rect(ctx, 7 + dx, 6, 13, 4, color); disc(ctx, 13 + dx, 4, 2, color); }
    if (kind === 'curls') for (const [x, y] of [[7, 8], [9, 5], [13, 4], [17, 5], [19, 8], [19, 12], [7, 12]]) disc(ctx, x + dx, y, 2, color);
    if (kind === 'long') rect(ctx, 7 + dx, 10, 13, 8, color);
    if (kind === 'beret') { rect(ctx, 6 + dx, 6, 14, 3, color); rect(ctx, 8 + dx, 4, 10, 2, color); rect(ctx, 14 + dx, 2, 1, 2, color); } };
  body(0, rim); body(1, c);
  return canvas;
});
function crowd(ctx, t) {
  const places = [[2, 84, -1], [0, 128, -1], [4, 172, -1], [478, 96, 1], [480, 142, 1], [476, 188, 1]];
  places.forEach(([x, y, side], i) => {
    const sway = Math.round(Math.sin(t * 1.4 + i * 1.7) * 1 - now.nod * 0.8);
    ctx.drawImage(head(HAIR[i % HAIR.length]), x - 13, y - 8 + sway);
    const snap = (t * 1.15 + i * 0.37) % 1; // an arm goes up, and: snap
    const hx = x - side * 9;
    if (snap < 0.5) {
      const hy = y - 4 - Math.round(Math.sin(snap * 2 * Math.PI) * 5);
      rect(ctx, hx - 1, hy, 3, y + 10 - hy, '#1d1322'); rect(ctx, hx - 2, hy - 2, 4, 3, '#5a3a4c');
      if (snap > 0.22 && snap < 0.34) for (const [dx, dy] of [[-3, -4], [3, -4], [0, -6]]) rect(ctx, hx + dx, hy + dy, 1, 2, '#fff2c8');
    }
  });
}

// ---- The temple ----
const CLOUDS = [['#fffaf4', '#dcd4f0', '#b8aedc'], ['#e9def6', '#a99bd0', '#7d6fae'], ['#ffe9b8', '#d9a45a', '#8a5a6a']]; // by act
const cloud = (act, i) => keep(`cam/cloud/${act}/${i}`, () => {
  const w = 74 + i * 20;
  const { canvas, ctx } = makeCanvas(w, 30);
  const [lit, base, dark] = CLOUDS[act - 1];
  const lumps = Array.from({ length: 7 }, (_, k) => [12 + (k / 6) * (w - 24), 19 - Math.sin((k / 6) * Math.PI) * 6 + chance(k, i) * 3, 5 + Math.round(Math.sin((k / 6) * Math.PI) * 5 + chance(k, i + 5) * 2)]);
  for (const [dy, color] of [[2, dark], [0, base], [-3, lit]]) for (const [x, y, r] of lumps) disc(ctx, Math.round(x), Math.round(y + dy), Math.max(2, r - (color === lit ? 3 : 0)), color);
  ctx.clearRect(0, 27, w, 3);
  return canvas;
});
function clouds(ctx, t, { y, n, speed, alpha, spread = 8 }) {
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const art = cloud(now.act, i % 3);
    const x = ((t * speed * (0.7 + chance(i, 1) * 0.6) + chance(i, 2) * 620) % 620) - 110;
    ctx.drawImage(art, Math.round(x), Math.round(y + (chance(i, 3) - 0.5) * spread + Math.sin(t * 0.6 + i) * 1.5));
  }
  ctx.globalAlpha = 1;
}
function bowl(ctx, x, y, t) {
  const big = 1 + (now.act - 1) * 0.3 + now.nod * 0.1;
  light(ctx, x, y - 4, 40, 34, now.act === 3 ? '#ffd24a' : '#ffb35c', 0.75 + Math.sin(t * 11 + x) * 0.12 + now.nod * 0.14);
  const inks = now.act === 3 ? ['#e08a1c', '#ffc23d', '#fff0b0', '#ffffff'] : ['#d9561f', '#ff9a2a', '#ffd36b', '#fff6d8'];
  [[7, 19], [5, 14], [3, 9], [1, 5]].forEach(([r, h], n) => {
    const tall = Math.round(h * big);
    for (let i = 0; i < tall; i++) { const p = i / tall; const half = Math.round(r * (p < 0.25 ? 0.7 + p * 1.2 : 1 - (p - 0.25) * 1.3)); if (half >= 0) rect(ctx, Math.round(x - half + Math.sin(t * 12 + i * 0.5 + x) * p * 3), Math.round(y - i), half * 2 + 1, 1, inks[n]); }
  });
  for (let i = 0; i < 5; i++) { const p = (t * 0.8 + i / 5 + chance(x)) % 1; rect(ctx, Math.round(x + Math.sin(p * 8 + i * 2) * 7), Math.round(y - 12 - p * 32), 1, 1, p < 0.5 ? '#ffe9a8' : '#e08a3c'); }
}
// Shafts from somewhere above. They lean, they breathe, they never cover anything.
function rays(ctx, t) {
  const color = ['#8a7a4a', '#6a5a8a', '#b07a1c'][now.act - 1];
  glowing(ctx, () => {
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 84 + Math.sin(t * 0.17 + i * 1.9) * 26;
      const breathe = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 2.2);
      beam(ctx, x + 46, -64, x - 40, height, 9, 24 + (i % 3) * 7, color, (0.03 + breathe * 0.05) * (1 + (now.act - 1) * 0.25) + now.nod * 0.035);
    }
  });
}

export const CAM_WALLS = {
  liberal(ctx, t) {
    for (const pane of PANES) rain(ctx, t, pane);
    bulbs(ctx, t);
    for (const cup of CUPS) steam(ctx, t, cup);
  },
  daddy(ctx, t) {
    clouds(ctx, t, { y: 24, n: 5, speed: now.act === 1 ? 5 : 13, alpha: 0.75 });
  },
};

// Called with the world: what depends on the act, or on him
export function paintBack(ctx, world, t) {
  if (world.fight === 'liberal') {
    // The spotlight does its best to follow him
    const lean = (world.boss.x - MIC.x) * 0.94;
    glowing(ctx, () => { beam(ctx, MIC.x, -10, MIC.x + lean, world.boss.y, 5, 34, '#6a5230', 0.22 + now.nod * 0.03); });
    light(ctx, MIC.x + lean, world.boss.y + 1, 50, 20, '#ffe6b0', 0.75 + now.nod * 0.1);
    return;
  }
  rays(ctx, t); // on the floor, so they never wash out a marker
  for (const b of BOWLS) bowl(ctx, b.x, b.y, t);
  if (now.act > 1) { // far away weather: a slow swell of light in the clouds, never a flash
    for (let i = 0; i < 3; i++) { const swell = Math.max(0, Math.sin(t * (0.7 + i * 0.23) + i * 2.4)) ** 6; if (swell > 0.03) light(ctx, 60 + i * 180, 22, 90, 24, now.act === 3 ? '#ffe08a' : '#d6c4ff', swell * 1.4); }
  }
}

export const CAM_AIR = {
  liberal(ctx, t) {
    for (let i = 0; i < 14; i++) { const p = (t * 0.05 + chance(i)) % 1; rect(ctx, Math.round(LEFT + chance(i, 5) * 446 + Math.sin(t * 0.8 + i) * 8), Math.round(BOTTOM - p * 176), 1, 1, `rgba(255,226,180,${(0.45 * Math.sin(p * Math.PI)).toFixed(2)})`); }
    crowd(ctx, t);
  },
  daddy(ctx, t) {
    const n = [16, 26, 44][now.act - 1];
    for (let i = 0; i < n; i++) { // gold dust: it falls at first, and in the end it rises
      const p = (t * (0.05 + chance(i, 1) * 0.06) * now.act + chance(i)) % 1;
      const y = now.act === 3 ? BOTTOM - p * 182 : TOP + p * 178;
      const a = Math.sin(p * Math.PI) * (0.5 + 0.35 * Math.sin(t * 4 + i * 3));
      rect(ctx, Math.round(LEFT + ((chance(i, 4) * 448 + t * (now.act > 1 ? 14 : 3) * (i % 2 ? 1 : 0.5)) % 448)), Math.round(y + Math.sin(t + i) * 5), i % 5 ? 1 : 2, 1, `rgba(255,${205 + (i % 3) * 20},${110 + (i % 4) * 30},${Math.max(0, a).toFixed(2)})`);
    }
  },
};
