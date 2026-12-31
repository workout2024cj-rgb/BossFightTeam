// The four places Mi-Cuh fights in, each drawn once. Scenery stays on the walls. What moves is in micah-ambience.js.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, limb } from './pixels.js';
import { chance, mix } from './scene-kit.js';
import { createStage } from './stage-kit.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const CENTER = { align: 'center' };
const BOX = CONFIG.mi.box;

function sky(rect, bands, y0, y1) {
  const h = (y1 - y0) / bands.length;
  bands.forEach((c, i) => { rect(0, Math.round(y0 + i * h), width, Math.ceil(h) + 1, c); if (i) for (let x = 0; x < width; x += 2) rect(x, Math.round(y0 + i * h) - 1, 1, 1, c); });
}

// It has seen better years, and so has he.
export function buildFarm() {
  const { canvas, ctx, rect, box, floor, blend, pool, corners } = createStage('#7a5a3e');
  sky(rect, ['#5d7698', '#7890a8', '#98a8b0', '#bcbcb0', '#dccaa4'], 0, 50);
  for (let x = 0; x < width; x++) { const y = 34 - Math.round(Math.sin(x * 0.018 + 1) * 6 + Math.sin(x * 0.05) * 2); rect(x, y, 1, 30, '#7f8f66'); rect(x, y + 6 + Math.round(Math.sin(x * 0.04) * 3), 1, 30, '#677a50'); }
  for (const [x, s] of [[22, 1], [452, 1.2]]) { limb(ctx, x, 60, x + 2, 24, 4, '#3b2a22'); for (const [dx, dy] of [[-12, 16], [12, 12], [-7, 6], [9, 3]]) limb(ctx, x + 1, 40 - dy * 0.4, x + dx * s, 24 - dy * 0.6, 2, '#3b2a22'); } // trees that gave up
  floor('#9b7a52', ['#8a6a45', '#ab8a60', '#a58258', '#927049']);
  for (let i = 0; i < 26; i++) { // tired grass
    const x = left + chance(i, 1) * 440;
    const y = top + chance(i, 2) * 176;
    for (let k = 0; k < 16; k++) rect(Math.round(x + (chance(i * 20 + k, 3) - 0.5) * 34), Math.round(y + (chance(i * 20 + k, 4) - 0.5) * 13), 1 + (k % 2), 1, ['#7c8a4c', '#8d9a58', '#6a7840'][k % 3]);
  }
  for (let i = 0; i < 120; i++) rect(Math.round(left + chance(i, 5) * 446), Math.round(top + chance(i, 6) * 178), 3 + (i % 3), 1, i % 2 ? '#d9b45c' : '#c49a48'); // straw
  for (let i = 0; i < 34; i++) { const x = Math.round(60 + chance(i, 7) * 360); const y = Math.round(90 + chance(i, 8) * 140); rect(x, y, 3, 2, '#7a5b3b'); rect(x + 4, y + 1, 3, 2, '#7a5b3b'); } // hoofprints
  pool(130, 200, 60, 20, [96, 84, 88], 0.5); // a puddle, of course
  // The barn, as wide as his pride
  rect(56, 12, 368, 53, OUTLINE);
  for (let x = 58; x < 422; x += 9) { const t = chance(x, 1); rect(x, 14, 8, 50, t > 0.75 ? '#a83a34' : t < 0.2 ? '#7f2a2a' : '#963230'); rect(x, 14, 1, 50, '#c2524a'); if (t > 0.5) rect(x + 3, 30 + Math.round(t * 20), 2, 1, '#6a2024'); }
  for (let y = 2; y < 14; y += 4) { rect(52 + y / 2, y, 376 - y, 4, '#4a3a44'); for (let x = 56; x < 424; x += 12) rect(x + (y % 8 ? 0 : 6), y, 6, 3, '#5d4a56'); }
  rect(50, 13, 380, 3, OUTLINE); rect(51, 14, 378, 1, '#e8dcc8');
  for (const [x, w] of [[92, 58], [330, 58]]) { box(x, 26, w, 38, '#7f2a2a'); for (const [a, b, c, d] of [[x, 27, x + w - 2, 62], [x + w - 2, 27, x, 62]]) limb(ctx, a, b, c, d, 2, '#e8dcc8'); rect(x, 26, w, 2, '#e8dcc8'); rect(x, 62, w, 2, '#e8dcc8'); rect(x, 26, 2, 38, '#e8dcc8'); rect(x + w - 2, 26, 2, 38, '#e8dcc8'); }
  box(210, 44, 60, 17, '#c9a878'); rect(210, 44, 60, 1, '#ecd0a0'); drawText(ctx, 'Not a horse', 240, 47, '#4a2a1c', CENTER); drawText(ctx, 'Do not ask', 240, 54, '#8a4a34', CENTER);
  for (const x of [172, 292]) { disc(ctx, x + 6, 48, 6, OUTLINE); disc(ctx, x + 6, 48, 5, '#c98a4a'); disc(ctx, x + 6, 48, 2, OUTLINE); } // horseshoes. Donkeyshoes.
  // Hay by the walls, and fences
  for (const [x, y] of [[62, 52], [160, 54], [396, 52], [18, 66], [448, 66]]) { box(x, y, 16, 11, '#d9a83e'); rect(x, y, 16, 3, '#f3d070'); rect(x + 4, y, 1, 11, '#b0483a'); rect(x + 11, y, 1, 11, '#b0483a'); }
  for (let y = 80; y < height; y += 26) for (const x of [4, 467]) { rect(x - 1, y - 9, 8, 30, OUTLINE); rect(x, y - 8, 6, 28, '#a88a64'); rect(x, y - 8, 1, 28, '#cbb08a'); }
  for (const y of [bottom, bottom + 9]) { rect(0, y, width, 6, OUTLINE); rect(0, y + 1, width, 4, '#a88a64'); rect(0, y + 1, width, 1, '#cbb08a'); }
  for (let x = 20; x < width; x += 44) { rect(x - 1, bottom - 4, 8, 28, OUTLINE); rect(x, bottom - 3, 6, 26, '#94764f'); }
  rect(left, top, right - left, 3, 'rgba(40,20,20,0.35)');
  blend([255, 214, 140], (x, y) => 0.2 * (1 - ((x - 120) / 260) ** 2 - ((y - 70) / 150) ** 2));
  corners([48, 32, 52], 0.42);
  return canvas;
}

// Sundown. The concrete is still warm.
export function buildSkatePark() {
  const { canvas, ctx, rect, box, floor, blend, corners } = createStage('#4a3a62');
  sky(rect, ['#4b2a6a', '#7a3478', '#b04678', '#e0686c', '#ff9a62', '#ffc978'], 0, 48);
  disc(ctx, 424, 34, 17, '#ffe2a0'); for (let i = 0; i < 4; i++) rect(406, 33 + i * 4, 37, 1 + (i >> 1), '#ff9a62');
  for (let i = 0; i < 34; i++) { const h = 8 + Math.round(chance(i, 2) * 18); rect(i * 15, 48 - h, 13, h, '#5a2c62'); for (let k = 0; k < 3; k++) if (chance(i, k + 5) > 0.55) rect(i * 15 + 3 + k * 3, 52 - h + k * 3, 1, 2, '#ffc978'); }
  for (const x of [28, 128, 396, 462]) { limb(ctx, x, 52, x + 4, 12, 2, '#2c1836'); for (const [dx, dy] of [[-13, 3], [-9, -5], [12, 4], [10, -4], [1, -8]]) limb(ctx, x + 4, 12, x + 4 + dx, 12 + dy, 2, '#2c1836'); }
  // Quarter pipe along the back
  for (let i = 0; i < 22; i++) rect(0, 42 + i, width, 1, mix('#8d86a8', '#5c5478', i / 22));
  rect(0, 39, width, 4, OUTLINE); rect(0, 40, width, 2, '#dfe3ee');
  for (let x = 40; x < width; x += 80) rect(x, 43, 1, 21, '#4d4668');
  for (const [text, x, y, c] of [['Send it', 62, 47, '#ff7ac0'], ['No helmets?', 402, 47, '#6dff9a'], ['Micuh was here', 104, 56, '#8ff0ff'], ['Float on', 440, 57, '#ffd36b']]) { drawText(ctx, text, x + 1, y + 1, '#2c1836', CENTER); drawText(ctx, text, x, y, c, CENTER); }
  floor('#8a829c', ['#7d7590', '#978fa8', '#857d98', '#a098b0']);
  // Painted lanes, worn by wheels
  for (let i = 0; i < 700; i++) { const a = (i / 700) * Math.PI * 2; for (const [r, c] of [[1, '#a9a1bd'], [0.94, '#9d95b2']]) if (chance(i, 3) > 0.18) rect(Math.round(240 + Math.cos(a) * 176 * r), Math.round(156 + Math.sin(a) * 68 * r), 3, 2, c); }
  for (let i = 0; i < 260; i++) { const t = i / 260; if (chance(i, 4) > 0.2) rect(Math.round(130 + t * 220), Math.round(156 + Math.sin(t * Math.PI * 2) * 30), 3, 2, '#7f9fb4'); }
  for (let y = top + 45; y < bottom; y += 45) rect(left, y, right - left, 1, '#6f6884');
  for (let x = left + 75; x < right; x += 75) rect(x, top, 1, bottom - top, '#6f6884');
  for (let i = 0; i < 12; i++) { const x = 40 + chance(i, 9) * 390; const y = 80 + chance(i, 10) * 150; for (let k = 0; k < 24; k++) rect(Math.round(x + k), Math.round(y + Math.sin(k * 0.1 + i) * 5), 1, 1, '#5b5470'); } // skid marks
  // Rails and a cone at the edges
  for (const [x, w] of [[24, 40], [412, 40]]) { rect(x, bottom - 9, w, 4, OUTLINE); rect(x + 1, bottom - 8, w - 2, 2, '#ff5a7a'); for (const dx of [3, w - 6]) rect(x + dx, bottom - 6, 3, 6, OUTLINE); }
  for (const x of [22, 452]) { for (let i = 0; i < 9; i++) rect(x + 3 - (i >> 1) / 1.2, 66 + i, 2 + (i >> 1) * 1.7, 1, i === 4 ? '#ffffff' : '#ff8a2a'); rect(x - 1, 75, 11, 2, '#c2561a'); }
  rect(0, top, left, height, '#3f3458'); rect(right, top, 16, height, '#3f3458'); rect(left - 3, top, 3, bottom - top, '#dfe3ee'); rect(right, top, 3, bottom - top, '#dfe3ee');
  rect(0, bottom, width, 30, '#3f3458'); rect(left - 3, bottom, right - left + 6, 3, '#dfe3ee');
  box(6, 200, 7, 12, '#ff5a7a');
  blend([255, 150, 90], (x, y) => 0.3 - ((480 - x) / 480) * 0.22 - ((y - 64) / 180) * 0.2);
  corners([44, 22, 66], 0.44);
  return canvas;
}

// The restaurant they could not agree on
export function buildDateNight() {
  const { canvas, ctx, rect, box, floor, blend, pool, corners } = createStage('#1d1836');
  sky(rect, ['#14122e', '#1c1940', '#28224f', '#3a2c5e'], 0, 40);
  for (let i = 0; i < 40; i++) rect(Math.round(chance(i, 1) * 480), Math.round(chance(i, 2) * 14), 1, 1, i % 3 ? '#8f8ac0' : '#ffffff');
  for (const [x, w, h, c] of [[0, 62, 52, '#3b2f55'], [62, 86, 58, '#6a3a48'], [148, 184, 60, '#4c3452'], [332, 84, 58, '#3f4a68'], [416, 64, 52, '#5a3450']]) {
    rect(x, 64 - h, w, h, OUTLINE); rect(x + 1, 65 - h, w - 2, h, c); for (let i = 0; i < w * 0.9; i++) rect(x + 2 + Math.round(chance(i, x) * (w - 8)), 66 - h + Math.round(chance(i, x + 5) * (h - 6)), 4, 1, mix(c, '#000000', 0.22)); rect(x, 64 - h, w, 2, mix(c, '#ffffff', 0.25));
  }
  // Big warm windows with people being nice to each other
  for (const x of [72, 110, 342, 380]) { box(x, 30, 28, 24, '#ffc873'); rect(x, 30, 28, 6, '#ffe2a0'); for (const s of [6, 18]) { disc(ctx, x + s + 2, 43, 3, '#5a2f3a'); rect(x + s - 1, 46, 7, 8, '#5a2f3a'); } rect(x + 10, 50, 8, 4, '#8a4a3a'); rect(x + 13, 47, 2, 3, '#fff2b8'); rect(x + 13, 30, 1, 24, '#7a4a36'); }
  for (const [x, w, a, b] of [[64, 82, '#c2374a', '#fdf0e0'], [334, 80, '#2f6a8a', '#fdf0e0']]) for (let i = 0; i < w; i += 6) { rect(x + i, 20, 6, 8, (i / 6) % 2 ? a : b); disc(ctx, x + i + 3, 28, 2, (i / 6) % 2 ? a : b); }
  rect(160, 40, 160, 24, '#2f2036'); box(222, 42, 36, 22, '#1f1524'); rect(226, 45, 28, 19, '#ffb85a'); rect(239, 44, 2, 20, '#5a3426'); // the door
  for (const [x, text] of [[190, 'I dont care'], [290, 'You pick']]) { box(x - 25, 46, 50, 11, '#1b2a26'); rect(x - 25, 46, 50, 1, '#8a5a32'); drawText(ctx, text, x, 49, '#d6f0c8', CENTER); }
  for (const x of [20, 40, 428, 452]) { box(x, 26, 12, 14, chance(x) > 0.5 ? '#ffc873' : '#2b2444'); rect(x + 5, 26, 1, 14, OUTLINE); }
  floor('#4d4668', ['#564e72', '#443d5e', '#5d5579']);
  for (let y = top, r = 0; y < bottom; y += 7, r++) for (let x = left - (r % 2) * 6; x < right; x += 12) { // cobbles, wet and shiny
    const a = Math.max(left, x);
    const w = Math.min(right, x + 11) - a;
    if (w <= 0) continue;
    const t = chance(r * 40 + x, 2);
    rect(a, y, w, 6, t > 0.7 ? '#5f5780' : t < 0.25 ? '#463f62' : '#534b72'); rect(a, y, w, 1, '#6e6692'); rect(a, y + 6, w, 1, '#39324f'); if (t > 0.86) rect(a + 3, y + 2, 4, 1, '#8d84b4');
  }
  for (const post of CONFIG.mi.posts) pool(post.x, post.y, 74, 48, [255, 196, 110], 0.5);
  pool(240, 66, 90, 34, [255, 184, 100], 0.5);
  for (let i = 0; i < 46; i++) rect(Math.round(left + chance(i, 7) * 440), Math.round(top + chance(i, 8) * 176), 2, 1, i % 2 ? '#d8344f' : '#ff8a9c'); // somebody else's rose petals
  // Tables along the edges, and hedges
  for (const [x, y] of [[4, 96], [4, 164], [464, 96], [464, 164]]) { disc(ctx, x + 5, y, 9, OUTLINE); disc(ctx, x + 5, y, 8, '#fdf0e0'); disc(ctx, x + 5, y, 5, '#e6d4c4'); rect(x + 4, y - 4, 2, 5, '#fff2b8'); rect(x + 4, y - 6, 2, 2, '#ff9a28'); }
  for (let x = 0; x < width; x += 6) { disc(ctx, x + 3, bottom + 7, 6, '#23402f'); disc(ctx, x + 2, bottom + 5, 4, '#33593c'); rect(x + 1, bottom + 2, 2, 1, '#5d8a50'); if (x % 24 === 0) rect(x + 2, bottom + 4, 3, 3, '#ff8a9c'); }
  corners([14, 10, 34], 0.5);
  blend([20, 14, 44], (x, y) => 0.12 + 0.1 * ((y - 64) / 180));
  return canvas;
}

// Eleven years for this
export function buildTheatre() {
  const { canvas, ctx, rect, box, blend, corners } = createStage('#1a0c18');
  // Painted moon and lake behind the curtain
  rect(148, 0, 184, 64, '#1d2a5a'); for (let i = 0; i < 6; i++) rect(148, i * 9, 184, 9, ['#16204a', '#1d2a5a', '#26366c', '#30457e', '#3c5690', '#4a68a0'][i]);
  disc(ctx, 286, 20, 12, '#fff2c8'); disc(ctx, 282, 17, 3, '#e8d6a4'); for (let x = 148; x < 332; x++) { const y = 46 + Math.round(Math.sin(x * 0.09) * 3 + Math.sin(x * 0.03) * 4); rect(x, y, 1, 64 - y, '#16264a'); } for (let i = 0; i < 26; i++) rect(Math.round(250 + chance(i, 1) * 76), Math.round(55 + chance(i, 2) * 8), 5, 1, '#c8d6f0');
  // Red velvet, a great deal of it
  const curtain = (x0, x1) => { for (let x = x0; x < x1; x++) { const f = Math.sin(x * 0.52) + Math.sin(x * 0.21) * 0.4; rect(x, 0, 1, 64, f > 0.7 ? '#d23a4e' : f > 0 ? '#b02a40' : f > -0.7 ? '#861c32' : '#5c1026'); } rect(x0, 59, x1 - x0, 3, '#ffcf5a'); for (let x = x0; x < x1; x += 3) rect(x, 62, 1, 2, '#c99a30'); };
  curtain(0, 156); curtain(324, 480);
  for (let x = 0; x < width; x++) { const y = 9 + Math.round(Math.abs(Math.sin(x * 0.0393)) * 9); const f = Math.sin(x * 0.4); rect(x, 0, 1, y, f > 0.2 ? '#b02a40' : '#7d1a30'); rect(x, y, 1, 2, '#ffcf5a'); }
  // Two gilded boxes. One is taken.
  for (const x of [BOX.x, width - BOX.x]) {
    box(x - 34, 14, 68, 44, '#2a1022'); for (let k = 0; k < 6; k++) rect(x - 34 + k * 2, 14 + k, 68 - k * 4, 1, '#c99a30');
    for (const s of [-34, 30]) { rect(x + s, 14, 4, 44, '#c99a30'); rect(x + s, 14, 1, 44, '#fff0b8'); }
  }
  // Boards, polished for the occasion
  for (let y = top, r = 0; y < bottom; y += 10, r++) { let x = left - ((r * 37) % 70); while (x < right) { const w = 60 + ((r * 13 + x) % 26); const a = Math.max(left, x); const b = Math.min(right, x + w); if (b > a) { const t = chance(r * 9 + x, 1); rect(a, y, b - a, 9, t > 0.7 ? '#b67a48' : t < 0.3 ? '#99623a' : '#a86e40'); rect(a, y, b - a, 1, '#cb9158'); for (let k = 0; k < 3; k++) rect(a + 5 + Math.round(chance(x + k, r) * Math.max(1, b - a - 24)), y + 3 + k * 2, 13, 1, '#8f5a34'); rect(b - 1, y, 1, 9, '#6d4026'); } x += w; } rect(left, y + 9, right - left, 1, '#744628'); }
  blend([255, 236, 190], (x, y) => 0.44 * (1 - ((x - 240) / 190) ** 2 - ((y - 156) / 84) ** 2));
  for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 2; if (i % 4 < 2) rect(Math.round(240 + Math.cos(a) * 122), Math.round(156 + Math.sin(a) * 56), 2, 1, '#f0d8b0'); }
  rect(0, top, left, height, '#3a0f22'); rect(right, top, 16, height, '#3a0f22'); for (let y = top; y < height; y += 5) { rect(3, y, 3, 5, y % 10 ? '#861c32' : '#b02a40'); rect(9, y, 3, 5, '#5c1026'); rect(468, y, 3, 5, y % 10 ? '#861c32' : '#b02a40'); rect(474, y, 3, 5, '#5c1026'); }
  // Footlights
  rect(0, bottom, width, 30, '#2a0f1c'); rect(0, bottom, width, 2, '#ffcf5a'); for (let x = 24; x < width; x += 27) { rect(x - 5, bottom - 2, 11, 5, OUTLINE); disc(ctx, x, bottom, 3, '#fff2b8'); rect(x - 4, bottom + 1, 9, 3, '#8a6a20'); }
  corners([32, 8, 34], 0.55);
  return canvas;
}
