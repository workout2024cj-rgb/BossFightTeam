// Heads: Mi-Cuh as a donkey, with hair, without hair, and his girlfriend. On the battlefield and in the portrait.
// Origin of a small head: its middle, 17 pixels above the chin.

import { OUTLINE, disc, drawTwinkle, rect } from './pixels.js';

export const SKIN = '#f0c6a8';
export const SHADE = '#cf9878';
export const HAIR = ['#3d2718', '#5e3d27', '#8a5d38', '#c99a5c']; // dark curls with sunny tips
export const BLONDE = ['#b8862f', '#e3b652', '#f8dc86', '#fff2b8'];
export const FUR = ['#6d6673', '#8d8592', '#aaa2ad', '#d8d0d6'];
const LIP = '#c2686a';
const MOUTH = '#54202a';
const TEETH = '#fffaf0';
const EYE = '#5d8a86';

// Loose curls, some of them bleached by the sun
const CURLS = [[-7, 2, 3], [-6, -2, 3], [-3, -4, 3], [1, -5, 3], [5, -3, 3], [7, 1, 3], [-4, 0, 3], [0, -1, 3], [4, 0, 3], [-2, 3, 2], [3, 3, 2]];
export function curls(ctx, x, y, scale = 1, tones = HAIR) {
  const at = (v) => Math.round(v * scale);
  for (const [dx, dy, r] of CURLS) disc(ctx, x + at(dx), y + at(dy), at(r) + 1, OUTLINE);
  for (const [dx, dy, r] of CURLS) disc(ctx, x + at(dx), y + at(dy), at(r), tones[0]);
  CURLS.forEach(([dx, dy, r], i) => {
    disc(ctx, x + at(dx), y + at(dy) - (scale > 1.4 ? 1 : 0), Math.max(1, at(r) - 1 - (scale > 1.4 ? 1 : 0)), tones[1]);
    const s = Math.max(1, Math.round(scale));
    rect(ctx, x + at(dx) - s, y + at(dy) - at(r) + s, s * 2, s, tones[2]);
    if (i % 2 === 0) rect(ctx, x + at(dx), y + at(dy) - at(r) + (scale > 1.4 ? 1 : 0), s + 1, s, tones[3]);
  });
}

function eyes(ctx, x, y, look, face, iris = EYE) {
  for (const ex of [x - 5, x + 2]) {
    if (face === 'dizzy') { for (const i of [0, 2]) { rect(ctx, ex + i, y - 1, 1, 1, OUTLINE); rect(ctx, ex + i, y + 1, 1, 1, OUTLINE); } rect(ctx, ex + 1, y, 1, 1, OUTLINE); continue; }
    if (face === 'happy') { rect(ctx, ex, y, 3, 1, OUTLINE); rect(ctx, ex + 1, y - 1, 1, 1, OUTLINE); continue; }
    if (face === 'calm') { rect(ctx, ex, y + 1, 3, 1, OUTLINE); continue; }
    const tall = face === 'gasp' ? 3 : 2;
    rect(ctx, ex, y, 3, tall, '#ffffff');
    rect(ctx, ex + 1 + look, y, 1, Math.min(2, tall), iris);
    if (face !== 'gasp') rect(ctx, ex, y - 1, 3, 1, face === 'smirk' || face === 'mad' ? OUTLINE : SHADE);
  }
}

function mouth(ctx, x, y, face) {
  if (face === 'shout' || face === 'mad') { rect(ctx, x - 4, y - 1, 8, 5, LIP); rect(ctx, x - 3, y, 6, 3, MOUTH); rect(ctx, x - 3, y, 6, 1, TEETH); return; }
  if (face === 'gasp' || face === 'dizzy') { rect(ctx, x - 2, y - 1, 4, 4, LIP); rect(ctx, x - 1, y, 2, 2, MOUTH); return; } // ooh
  if (face === 'happy') { rect(ctx, x - 4, y - 1, 1, 1, LIP); rect(ctx, x + 3, y - 1, 1, 1, LIP); rect(ctx, x - 3, y, 6, 2, TEETH); rect(ctx, x - 3, y + 2, 6, 1, LIP); return; }
  if (face === 'smirk') { rect(ctx, x - 3, y + 1, 5, 1, '#a5524f'); rect(ctx, x + 2, y, 2, 1, '#a5524f'); rect(ctx, x - 2, y + 2, 4, 1, LIP); return; }
  rect(ctx, x - 3, y, 6, 1, LIP); rect(ctx, x - 2, y + 1, 4, 1, '#d98583'); // the pout
}

/** form: 'wheel' | 'couple' | 'recital' | 'gf' */
export function drawHead(ctx, x, y, { form = 'wheel', back = false, look = 0, face = 'pout', clock = 0, swing = 0 } = {}) {
  const her = form === 'gf';
  const bald = form === 'recital';
  if (her) { // a ponytail with opinions of its own
    const s = Math.round(swing);
    for (const [g, c] of [[1, OUTLINE], [0, BLONDE[1]]]) { disc(ctx, x + 8 + s, y + 4, 4 + g, c); disc(ctx, x + 10 + s, y + 10, 4 + g, c); disc(ctx, x + 9 + s * 2, y + 16, 3 + g, c); disc(ctx, x + 8 + s * 2, y + 21, 2 + g, c); }
    rect(ctx, x + 9 + s, y + 5, 1, 12, BLONDE[2]); rect(ctx, x + 12 + s, y + 8, 1, 7, BLONDE[0]);
  }
  rect(ctx, x - 7, y + (bald ? 0 : 3), 14, bald ? 16 : 13, OUTLINE); rect(ctx, x - 5, y + 16, 10, 2, OUTLINE);
  rect(ctx, x - 6, y + (bald ? 0 : 3), 12, bald ? 15 : 12, SKIN); rect(ctx, x - 4, y + 15, 8, 2, SKIN);
  if (bald) {
    rect(ctx, x - 5, y - 2, 10, 2, OUTLINE); rect(ctx, x - 6, y - 1, 12, 1, OUTLINE); rect(ctx, x - 5, y - 1, 10, 2, SKIN);
    rect(ctx, x + 4, y, 2, 8, SHADE); rect(ctx, x - 4, y, 4, 1, '#ffe9d4'); rect(ctx, x - 5, y + 1, 2, 3, '#ffe9d4'); rect(ctx, x - 3, y + 1, 2, 1, '#ffffff');
    drawTwinkle(ctx, x - 3, y + 1, 1 + Math.round(Math.abs(Math.sin(clock * 4)) * 2), '#ffffff');
  }
  for (const side of [-9, 7]) { rect(ctx, x + side, y + 7, 2, 5, OUTLINE); rect(ctx, x + side + (side < 0 ? 1 : 0), y + 8, 1, 3, SHADE); } // ears that stand out
  if (!back) {
    rect(ctx, x + 4, y + 9, 2, 6, SHADE); rect(ctx, x - 6, y + 14, 2, 1, SHADE); rect(ctx, x - 3, y + 16, 6, 1, SHADE);
    const angry = face === 'shout' || face === 'mad';
    const brow = her ? BLONDE[0] : HAIR[0];
    for (const [ex, inner] of [[x - 6, x - 3], [x + 2, x + 2]]) { rect(ctx, ex, y + 6, 4, her ? 1 : 2, brow); if (angry) rect(ctx, inner, y + 7, 1, 1, brow); }
    eyes(ctx, x, y + 9, look, face, her ? '#4a7fc0' : EYE);
    rect(ctx, x, y + 9, 1, 4, SHADE); rect(ctx, x - 1, y + 12, 2, 1, SHADE);
    if (her) for (const side of [-6, 4]) rect(ctx, x + side, y + 12, 2, 1, '#ef9d92');
    mouth(ctx, x, y + 14, face);
  }
  if (her) {
    rect(ctx, x - 8, y - 1, 16, 8, OUTLINE); rect(ctx, x - 6, y - 3, 12, 3, OUTLINE);
    rect(ctx, x - 7, y, 14, back ? 14 : 5, BLONDE[1]); rect(ctx, x - 5, y - 2, 10, 3, BLONDE[1]);
    if (back) return void rect(ctx, x - 5, y + 1, 1, 11, BLONDE[2]);
    rect(ctx, x - 1, y + 4, 6, 2, SKIN); rect(ctx, x - 7, y + 5, 2, 7, BLONDE[1]); rect(ctx, x + 5, y + 5, 2, 3, BLONDE[1]);
    for (const [a, b, w] of [[-4, -1, 6], [-6, 1, 7], [-7, 3, 5], [2, 1, 4]]) rect(ctx, x + a, y + b, w, 1, BLONDE[2]);
    rect(ctx, x + 6, y + 1, 3, 4, OUTLINE); rect(ctx, x + 7, y + 2, 2, 2, '#e5486a');
  } else if (!bald) {
    curls(ctx, x, y + (back ? 4 : 1));
    if (back) for (const dx of [-4, 0, 4]) { disc(ctx, x + dx, y + 9, 3, HAIR[0]); disc(ctx, x + dx, y + 9, 2, HAIR[1]); }
  }
}

const FRAME = { donkey: ['#c98a4a', '#3b3a44'], wheel: ['#ff9a5c', '#4a2d5e'], couple: ['#ff6f8a', '#2a1f4a'], recital: ['#ff9fd6', '#4a1430'], gf: ['#ff6f8a', '#4a2a44'] };

function donkeyPortrait(ctx, x, y, face) {
  const c = x + 18;
  for (const s of [-1, 1]) { // ears
    const flop = face === 'dizzy' || face === 'gasp' ? 4 : 0;
    for (let i = 0; i < 15; i++) { const half = Math.round(3.4 * Math.sin(((i + 3) / 19) * Math.PI)); const ex = c + s * (9 + Math.round((15 - i) * 0.35) + (i < 6 ? flop : 0)); rect(ctx, ex - half - 1, y - 1 + i, half * 2 + 3, 1, OUTLINE); rect(ctx, ex - half, y - 1 + i, half * 2 + 1, 1, FUR[1]); if (half > 1) rect(ctx, ex - half + 1, y - 1 + i, half * 2 - 1, 1, '#d79aa0'); }
  }
  rect(ctx, x + 6, y + 31, 24, 8, OUTLINE); rect(ctx, x + 7, y + 32, 22, 8, FUR[0]);
  rect(ctx, c - 9, y + 10, 18, 18, OUTLINE); rect(ctx, c - 8, y + 10, 16, 18, FUR[1]); rect(ctx, c + 5, y + 12, 3, 14, FUR[0]);
  // The muzzle is most of the face
  disc(ctx, c, y + 27, 9, OUTLINE); disc(ctx, c, y + 27, 8, FUR[3]); rect(ctx, c - 6, y + 32, 12, 2, FUR[2]);
  for (const s of [-4, 3]) rect(ctx, c + s, y + 23, 2, 2, FUR[0]);
  for (const s of [-1, 1]) {
    const ex = s < 0 ? c - 7 : c + 2;
    rect(ctx, ex, y + 13, 5, 2, HAIR[0]);
    if (face === 'dizzy') { for (let i = 0; i < 4; i++) { rect(ctx, ex + i, y + 16 + i, 1, 1, OUTLINE); rect(ctx, ex + 3 - i, y + 16 + i, 1, 1, OUTLINE); } continue; }
    if (face === 'happy') { rect(ctx, ex, y + 18, 5, 1, OUTLINE); rect(ctx, ex + 1, y + 17, 3, 1, OUTLINE); continue; }
    rect(ctx, ex, y + 16, 5, 4, '#ffffff'); rect(ctx, ex + 1, y + 16, 3, 3, EYE); rect(ctx, ex + 2, y + 17, 1, 2, OUTLINE); if (face !== 'gasp') rect(ctx, ex, y + 16, 5, 1, FUR[0]);
  }
  if (face === 'shout' || face === 'happy' || face === 'gasp') { rect(ctx, c - 6, y + 27, 12, face === 'shout' ? 7 : 5, MOUTH); rect(ctx, c - 6, y + 27, 12, 2, TEETH); for (const k of [-3, 0, 3]) rect(ctx, c + k, y + 27, 1, 2, '#d8cfc2'); if (face === 'shout') rect(ctx, c - 6, y + 32, 12, 2, TEETH); } else rect(ctx, c - 5, y + 29, 10, 1, '#7b6a70');
  curls(ctx, c, y + 9, 1.25);
}

export function drawMicahPortrait(ctx, x, y, face = 'pout', form = 'wheel') {
  const [border, back] = FRAME[form];
  rect(ctx, x - 2, y - 2, 40, 40, OUTLINE); rect(ctx, x - 1, y - 1, 38, 38, border); rect(ctx, x, y, 36, 36, back);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, 36, 36); ctx.clip();
  if (form === 'donkey') { donkeyPortrait(ctx, x, y, face); ctx.restore(); return; }
  const c = x + 18;
  const her = form === 'gf';
  const bald = form === 'recital';
  // Shoulders
  rect(ctx, x + 4, y + 31, 28, 8, OUTLINE);
  rect(ctx, x + 5, y + 32, 26, 6, { wheel: '#6d7a55', couple: '#1c1b28', recital: '#8d3fd0', gf: '#d8344f' }[form]);
  if (form === 'wheel') for (const [dx, w] of [[7, 5], [16, 4], [24, 5]]) rect(ctx, x + dx, y + 33, w, 2, '#3f4a35');
  if (form === 'couple') { rect(ctx, c - 5, y + 32, 10, 5, '#ffffff'); for (const [dx, col] of [[-6, '#c42a3b'], [-3, '#2f7a4a'], [2, '#2f7a4a'], [4, '#c42a3b']]) rect(ctx, c + dx, y + 32, 3, 4, col); rect(ctx, c - 1, y + 33, 2, 2, OUTLINE); for (const s of [-12, 9]) rect(ctx, c + s, y + 31, 3, 6, '#ff5a4a'); } // bow tie, and the straps of the backpack
  if (bald) for (let i = 0; i < 9; i++) rect(ctx, x + 6 + i * 3, y + 33 + (i % 3), 1, 1, i % 2 ? '#ffffff' : '#ffd0f4');
  if (her) for (const [g, col] of [[1, OUTLINE], [0, BLONDE[1]]]) { disc(ctx, c + 14, y + 12, 5 + g, col); disc(ctx, c + 15, y + 21, 5 + g, col); disc(ctx, c + 14, y + 29, 4 + g, col); }
  for (const s of [-13, 10]) { rect(ctx, c + s, y + 15, 3, 8, OUTLINE); rect(ctx, c + s + (s < 0 ? 1 : 0), y + 16, 2, 6, SHADE); }
  rect(ctx, c - 5, y + 28, 10, 5, SHADE);
  if (!her && !bald) for (let i = 0; i < 7; i++) rect(ctx, c - 6 + i * 2, y + 31 + (i > 1 && i < 5 ? 1 : 0), 1, 1, '#eef2fa'); // silver chain
  const high = bald ? 3 : 7;
  rect(ctx, c - 10, y + high, 20, 27 - high, OUTLINE); rect(ctx, c - 8, y + 27, 16, 3, OUTLINE); rect(ctx, c - 5, y + 30, 10, 2, OUTLINE);
  rect(ctx, c - 9, y + high, 18, 27 - high, SKIN); rect(ctx, c - 7, y + 26, 14, 3, SKIN); rect(ctx, c - 4, y + 29, 8, 2, SKIN);
  rect(ctx, c + 6, y + 12, 3, 13, SHADE); rect(ctx, c + 5, y + 25, 2, 2, SHADE); rect(ctx, c - 3, y + 30, 6, 1, SHADE);
  if (bald) { rect(ctx, c - 8, y + 1, 16, 2, OUTLINE); rect(ctx, c - 7, y + 2, 14, 2, SKIN); rect(ctx, c + 5, y + 4, 4, 8, SHADE); rect(ctx, c - 7, y + 4, 5, 2, '#ffe9d4'); rect(ctx, c - 8, y + 6, 3, 3, '#ffe9d4'); drawTwinkle(ctx, c - 5, y + 6, 3, '#ffffff'); }
  const angry = face === 'shout' || face === 'mad';
  const brow = her ? BLONDE[0] : HAIR[0];
  for (const s of [-1, 1]) {
    const ex = s < 0 ? c - 7 : c + 2;
    rect(ctx, ex - (s < 0 ? 1 : 0), y + 12, 6, her ? 1 : 2, brow);
    if (angry) rect(ctx, s < 0 ? ex + 3 : ex, y + 14, 2, 1, brow);
    if (face === 'dizzy') { for (let i = 0; i < 4; i++) { rect(ctx, ex + i, y + 15 + i, 1, 1, OUTLINE); rect(ctx, ex + 3 - i, y + 15 + i, 1, 1, OUTLINE); } continue; }
    if (face === 'happy') { rect(ctx, ex, y + 17, 1, 1, OUTLINE); rect(ctx, ex + 1, y + 16, 3, 1, OUTLINE); rect(ctx, ex + 4, y + 17, 1, 1, OUTLINE); continue; }
    const wide = face === 'gasp' ? 4 : 3;
    rect(ctx, ex, y + 15, 5, 1, OUTLINE); rect(ctx, ex, y + 16, 5, wide, '#ffffff');
    rect(ctx, ex + 1, y + 16, 3, wide, her ? '#5a8fd0' : '#7fa8a2'); rect(ctx, ex + 2, y + 16, 1, 2, OUTLINE); rect(ctx, ex + 1, y + 16, 1, 1, '#ffffff');
    rect(ctx, ex, y + 16 + wide, 5, 1, SHADE);
  }
  rect(ctx, c, y + 14, 1, 7, SHADE); rect(ctx, c - 2, y + 21, 4, 1, SHADE); rect(ctx, c - 1, y + 19, 2, 2, SKIN);
  const m = y + 25;
  if (angry) { rect(ctx, c - 6, m - 1, 12, 6, LIP); rect(ctx, c - 5, m, 10, 4, MOUTH); rect(ctx, c - 5, m, 10, 1, TEETH); } else if (face === 'gasp' || face === 'dizzy') { rect(ctx, c - 3, m - 1, 6, 5, LIP); rect(ctx, c - 1, m, 3, 3, MOUTH); } else if (face === 'happy') { rect(ctx, c - 6, m - 1, 12, 1, LIP); rect(ctx, c - 6, m, 12, 2, TEETH); rect(ctx, c - 4, m + 2, 8, 1, LIP); } else if (face === 'smirk') { rect(ctx, c - 5, m + 1, 8, 1, '#a5524f'); rect(ctx, c + 3, m, 3, 1, '#a5524f'); rect(ctx, c - 3, m + 2, 6, 1, LIP); } else { rect(ctx, c - 4, m, 9, 1, '#b05a5a'); rect(ctx, c - 3, m - 1, 7, 1, LIP); rect(ctx, c - 3, m + 1, 7, 2, '#dc8b88'); } // full lips, no comment
  if (her) {
    rect(ctx, c - 11, y + 3, 22, 7, OUTLINE); rect(ctx, c - 9, y + 1, 18, 3, OUTLINE);
    rect(ctx, c - 10, y + 4, 20, 6, BLONDE[1]); rect(ctx, c - 8, y + 2, 16, 3, BLONDE[1]); rect(ctx, c - 10, y + 10, 5, 3, BLONDE[1]); rect(ctx, c - 10, y + 13, 2, 9, BLONDE[1]); rect(ctx, c + 8, y + 10, 2, 8, BLONDE[1]);
    for (const [a, b, w] of [[-5, 3, 9], [-8, 5, 11], [1, 7, 7], [-9, 8, 6]]) rect(ctx, c + a, y + b, w, 1, BLONDE[2]);
    rect(ctx, c + 9, y + 5, 5, 6, OUTLINE); rect(ctx, c + 10, y + 6, 3, 4, '#e5486a');
  } else if (!bald) curls(ctx, c, y + 7, 1.7);
  ctx.restore();
}
