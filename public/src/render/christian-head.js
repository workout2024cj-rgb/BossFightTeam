// Christian's face in all four forms: big brown curls, grey-blue eyes, straight brows and a
// permanent pout. Small on his sprite, big next to his health bar.

import { OUTLINE, disc, limb, rect } from './pixels.js';

export const SKIN = '#f0c3a8';
const SHADE = '#d79c84';
const HAIR = '#4b3222';
const CURL = '#7a5539';
const GLINT = '#a07a55';
const LIP = '#c76c6a';
const EYE = '#7d9db4';
const MOUTH = '#5d1f27';
const TEETH = '#fbf6ea';
const TEAR = '#8fd8ff';
export const FUR = '#6e5240';
export const FUR_LIGHT = '#94725a';
const FUR_DARK = '#4b3529';

// Each curl is [x, y, radius]. The outline goes down first so they read as one mop.
function curls(ctx, x, y, list, detail) {
  for (const [dx, dy, r] of list) disc(ctx, x + dx, y + dy, r + 1, OUTLINE);
  for (const [dx, dy, r] of list) disc(ctx, x + dx, y + dy, r, HAIR);
  for (const [dx, dy, r] of list) {
    rect(ctx, x + dx - r + 1, y + dy - 1, 1, r, CURL);
    rect(ctx, x + dx - r + 2, y + dy - r + 1, r, 1, CURL);
    if (detail) { rect(ctx, x + dx + 1, y + dy, 1, 2, CURL); rect(ctx, x + dx - r + 2, y + dy - r + 1, 1, 1, GLINT); }
  }
}
const SMALL_MOP = [[-7, 4, 2], [7, 4, 2], [-5, 0, 3], [5, 0, 3], [0, -2, 4], [-2, 3, 2], [3, 3, 2]];

function headset(ctx, x, y, rage) {
  rect(ctx, x - 9, y - 4, 18, 2, OUTLINE);
  rect(ctx, x - 7, y - 6, 14, 3, '#15141c');
  for (const side of [-12, 8]) {
    rect(ctx, x + side, y + 5, 5, 9, OUTLINE);
    rect(ctx, x + side + 1, y + 6, 3, 7, '#22212d');
    rect(ctx, x + side + 2, y + 8, 1, 3, rage ? '#ff3d5e' : '#8fe08a');
  }
}

function eyes(ctx, x, y, look, face, rage) {
  for (const ex of [x - 5, x + 2]) {
    if (face === 'dizzy') {
      for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) rect(ctx, ex + dx, y - 1 + dy, 1, 1, OUTLINE);
    } else if (face === 'happy') {
      rect(ctx, ex, y + 1, 1, 1, OUTLINE); rect(ctx, ex + 1, y, 1, 1, OUTLINE); rect(ctx, ex + 2, y + 1, 1, 1, OUTLINE);
    } else {
      rect(ctx, ex, y, 3, 2, '#ffffff');
      rect(ctx, ex + 1 + look, y, 1, 2, rage ? '#e5364b' : EYE);
      rect(ctx, ex, y - 1, 3, 1, OUTLINE); // half awake
    }
  }
}

function mouth(ctx, x, y, face) {
  if (face === 'shout' || face === 'belt') {
    const big = face === 'belt' ? 1 : 0;
    rect(ctx, x - 3 - big, y - 1, 6 + big * 2, 4, OUTLINE);
    rect(ctx, x - 2 - big, y - 1, 4 + big * 2, 3, MOUTH);
    rect(ctx, x - 2, y - 1, 4, 1, TEETH);
  } else if (face === 'cry') {
    rect(ctx, x - 3, y, 6, 2, MOUTH);
    for (const side of [-5, 4]) rect(ctx, x + side, y - 3, 1, 5, TEAR);
  } else if (['inhale', 'gasp', 'dizzy'].includes(face)) rect(ctx, x - 1, y - 1, 3, 3, MOUTH);
  else if (face === 'happy') { rect(ctx, x - 3, y - 1, 7, 1, OUTLINE); rect(ctx, x - 2, y, 5, 1, TEETH); } else {
    rect(ctx, x - 2, y, 5, 1, LIP);
    rect(ctx, x - 1, y + 1, 3, 1, '#de8b86');
  }
}

function wolfHead(ctx, x, y, { back, look = 0, face, rage }) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) rect(ctx, x + side * (9 - Math.floor(i / 4)) - 3, y - 8 + i, 1 + Math.min(5, i), 1, OUTLINE);
    for (let i = 1; i < 7; i++) rect(ctx, x + side * (9 - Math.floor(i / 4)) - 2, y - 7 + i, Math.min(3, i), 1, back ? FUR_DARK : '#b98078');
  }
  disc(ctx, x, y + 9, 10, OUTLINE);
  disc(ctx, x, y + 9, 9, FUR);
  for (const side of [-10, 8]) for (let i = 0; i < 3; i++) rect(ctx, x + side + (side < 0 ? i % 2 : 0), y + 9 + i * 3, 3, 2, FUR);
  if (!back) {
    const up = face === 'belt';
    for (const ex of [x - 6, x + 2]) {
      if (face === 'dizzy' || face === 'happy' || face === 'cry') eyes(ctx, x, y + 7, 0, face === 'cry' ? 'happy' : face);
      else { rect(ctx, ex, y + 7, 4, 2, rage ? '#ff5a4a' : '#ffd84a'); rect(ctx, ex + 1 + look, y + 7, 1, 2, OUTLINE); }
    }
    const my = up ? y + 5 : y + 11;
    rect(ctx, x - 5, my - 1, 11, 9, OUTLINE);
    rect(ctx, x - 4, my, 9, 7, FUR_LIGHT);
    rect(ctx, x - 2, my - 1, 5, 3, '#1b1418');
    rect(ctx, x - 1, my - 1, 2, 1, '#6b5a60');
    if (['shout', 'belt', 'inhale'].includes(face)) {
      rect(ctx, x - 4, my + 3, 9, 5, MOUTH);
      for (const tx of [-4, -1, 1, 4]) rect(ctx, x + tx, my + 3, 1, 2, TEETH);
      rect(ctx, x - 1, my + 6, 3, 2, '#e07f86');
    } else {
      rect(ctx, x - 3, my + 5, 7, 1, OUTLINE);
      if (face === 'happy') { rect(ctx, x, my + 6, 3, 4, '#f08a94'); rect(ctx, x + 1, my + 6, 1, 3, '#c75f6c'); } else for (const tx of [-3, 3]) rect(ctx, x + tx, my + 5, 1, 2, TEETH);
    }
  }
  curls(ctx, x, y, SMALL_MOP.slice(2)); // the hair survived the change
}

export function drawHead(ctx, x, y, pose) {
  const { form = 'chud', back, look = 0, face = 'smirk', rage } = pose;
  if (form === 'wolf') return wolfHead(ctx, x, y, pose);
  rect(ctx, x - 7, y + 3, 14, 14, OUTLINE);
  rect(ctx, x - 6, y + 3, 12, 14, SKIN);
  if (back) {
    rect(ctx, x - 6, y + 3, 12, 9, HAIR);
    rect(ctx, x - 5, y + 12, 10, 5, SHADE);
  } else {
    rect(ctx, x - 6, y + 16, 12, 1, SHADE);
    if (form === 'alpha') { rect(ctx, x - 7, y + 13, 14, 5, OUTLINE); rect(ctx, x - 6, y + 12, 12, 5, SKIN); rect(ctx, x, y + 16, 1, 1, SHADE); } // so much jaw
    for (const side of [-8, 7]) { rect(ctx, x + side, y + 8, 1, 4, OUTLINE); }
    eyes(ctx, x, y + 9, look, face, rage);
    for (const ex of [x - 5, x + 2]) rect(ctx, ex, y + (rage ? 8 : 7), 3, 1, HAIR);
    rect(ctx, x, y + 11, 1, 2, SHADE);
    if (form === 'chud') for (const ex of [x - 5, x + 2]) rect(ctx, ex, y + 11, 3, 1, '#d6a3a0'); // it is 3:47 AM
    mouth(ctx, x, y + 14, face);
  }
  curls(ctx, x, y, SMALL_MOP);
  if (form === 'chud') {
    headset(ctx, x, y, rage);
    if (!back) { rect(ctx, x - 9, y + 13, 5, 1, OUTLINE); rect(ctx, x - 5, y + 13, 2, 2, '#15141c'); }
  } else if (form === 'alpha') {
    rect(ctx, x - 8, y + 3, 16, 4, OUTLINE);
    rect(ctx, x - 7, y + 4, 14, 2, '#ffb52e');
    if (back) { rect(ctx, x + 2, y + 6, 2, 6, '#ffb52e'); rect(ctx, x + 5, y + 6, 2, 4, '#d98f1a'); }
  } else if (form === 'bestie') {
    // Cat ears, and a frilly headband to keep them on
    for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
      const w = 1 + Math.min(6, i);
      const cx = x + side * 7 - (w >> 1);
      rect(ctx, cx - 1, y - 13 + i, w + 2, 2, OUTLINE);
    }
    for (const side of [-1, 1]) for (let i = 1; i < 8; i++) {
      const w = Math.min(6, i);
      rect(ctx, x + side * 7 - (w >> 1), y - 12 + i, w, 1, HAIR);
      if (i > 3 && !back) rect(ctx, x + side * 7 - 1, y - 12 + i, 2, 1, '#ff9fcb');
    }
    for (let i = -3; i <= 3; i++) { const dy = Math.abs(i) > 2 ? 1 : 0; rect(ctx, x + i * 3 - 2, y - 7 + dy, 4, 5, OUTLINE); }
    for (let i = -3; i <= 3; i++) { const dy = Math.abs(i) > 2 ? 1 : 0; rect(ctx, x + i * 3 - 1, y - 6 + dy, 2, 3, '#ffffff'); }
    rect(ctx, x - 9, y - 3, 19, 1, '#ff9fcb');
    if (!back) for (const bx of [x - 6, x + 4]) rect(ctx, bx, y + 12, 2, 1, '#ff8fa8');
  }
}

const FRAME = {
  taunting: ['#8d5cff', '#2f2750'], staggered: ['#ffd36b', '#4c3140'], crying: ['#5cc8ff', '#24364f'], singing: ['#ff9b3d', '#4a2f2a'],
};
const HOME = { chud: ['#8fe08a', '#1c1a2c'], alpha: ['#ffb52e', '#2b2418'], wolf: ['#9db7ff', '#141a36'], bestie: ['#ff9fcb', '#8a5a88'] };

export function drawChristianPortrait(ctx, x, y, face, act = 1, form = 'chud') {
  const [border, back] = FRAME[face] ?? HOME[form];
  rect(ctx, x - 2, y - 2, 40, 40, OUTLINE);
  rect(ctx, x - 1, y - 1, 38, 38, border);
  rect(ctx, x, y, 36, 36, back);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, 36, 36);
  ctx.clip();
  drawPortraitArt(ctx, x, y, face, act, form);
  ctx.restore();
}

const BIG_MOP = [[8, 13, 3], [28, 13, 3], [7, 8, 3], [29, 8, 3], [11, 6, 4], [25, 6, 4], [18, 5, 5], [14, 11, 3], [22, 11, 3], [18, 11, 2]];
const SHIRT = { chud: '#30303f', alpha: '#1c2350', wolf: '#1c2350', bestie: '#2b2640' };

export function drawPortraitArt(ctx, x, y, face, act = 1, form = 'chud') {
  const rage = act > 1;
  const wide = form === 'alpha' || form === 'wolf';
  rect(ctx, x + (wide ? 0 : 3), y + 30, wide ? 36 : 30, 6, OUTLINE);
  rect(ctx, x + (wide ? 0 : 4), y + 31, wide ? 36 : 28, 5, wide ? (form === 'wolf' ? FUR : SKIN) : SHIRT[form]);
  if (wide) rect(ctx, x + 9, y + 31, 18, 5, SHIRT[form]);
  if (form === 'bestie') { for (const ax of [8, 25]) rect(ctx, x + ax, y + 31, 4, 5, '#ffffff'); rect(ctx, x + 12, y + 31, 13, 5, '#ff7ab8'); rect(ctx, x + 17, y + 31, 3, 5, '#ffb3d4'); }
  if (form === 'wolf') return wolfPortrait(ctx, x, y, face, rage);

  const jaw = form === 'alpha' ? 1 : 0;
  rect(ctx, x + 14, y + 27, 9, 5, SHADE);
  rect(ctx, x + 8, y + 9, 20, 17, OUTLINE);
  rect(ctx, x + 9 - jaw, y + 24, 18 + jaw * 2, 5, OUTLINE);
  rect(ctx, x + 11 - jaw, y + 28, 14 + jaw * 2, 3, OUTLINE);
  rect(ctx, x + 9, y + 9, 18, 17, SKIN);
  rect(ctx, x + 10 - jaw, y + 24, 16 + jaw * 2, 4, SKIN);
  rect(ctx, x + 12 - jaw, y + 28, 12 + jaw * 2, 2, SKIN);
  rect(ctx, x + 12, y + 29, 12, 1, SHADE);
  for (const ex of [6, 27]) { rect(ctx, x + ex, y + 16, 3, 6, OUTLINE); rect(ctx, x + ex + (ex < 9 ? 1 : 0), y + 17, 2, 4, SHADE); }
  // Cheeks, nose and brows
  for (const cx of [10, 23]) rect(ctx, x + cx, y + 22, 3, 1, '#eaa795');
  rect(ctx, x + 18, y + 17, 1, 4, SHADE);
  rect(ctx, x + 16, y + 21, 5, 1, SHADE);
  const angry = rage || face === 'singing' ? 1 : 0;
  rect(ctx, x + 10, y + 13 + (face === 'taunting' ? -1 : 0), 6, 1, HAIR);
  rect(ctx, x + 14, y + 13 + angry, 2, 1, HAIR);
  rect(ctx, x + 20, y + 13, 6, 1, HAIR);
  rect(ctx, x + 20, y + 13 + angry, 2, 1, HAIR);
  for (const ex of [x + 10, x + 20]) {
    if (face === 'staggered') {
      for (let i = 0; i < 4; i++) { rect(ctx, ex + 1 + i, y + 15 + i, 1, 1, OUTLINE); rect(ctx, ex + 4 - i, y + 15 + i, 1, 1, OUTLINE); }
      continue;
    }
    rect(ctx, ex, y + 15, 6, 1, OUTLINE);
    rect(ctx, ex, y + 16, 6, 3, '#ffffff');
    rect(ctx, ex + 2, y + 16, 3, 3, rage ? '#e5364b' : EYE);
    rect(ctx, ex + 3, y + 17, 1, 1, OUTLINE);
    rect(ctx, ex + 2, y + 16, 1, 1, '#ffffff');
    if (face === 'taunting' || form === 'chud') rect(ctx, ex, y + 16, 6, 1, SHADE); // lids at half mast
    if (form === 'chud') rect(ctx, ex + 1, y + 20, 4, 1, '#cfa0a6');
    if (face === 'crying') rect(ctx, ex + 2, y + 19, 2, 9, TEAR);
  }
  if (face === 'singing') {
    rect(ctx, x + 13, y + 22, 11, 7, OUTLINE);
    rect(ctx, x + 14, y + 23, 9, 5, MOUTH);
    rect(ctx, x + 14, y + 23, 9, 1, TEETH);
    rect(ctx, x + 16, y + 26, 5, 2, '#e07f86');
  } else if (face === 'crying' || face === 'staggered') {
    rect(ctx, x + 14, y + 24, 9, 3, OUTLINE);
    rect(ctx, x + 15, y + 25, 7, 1, MOUTH);
  } else {
    // The pout. It is not a mood, it is his face.
    rect(ctx, x + 15, y + 24, 3, 1, LIP); rect(ctx, x + 19, y + 24, 3, 1, LIP);
    rect(ctx, x + 14, y + 25, 9, 1, '#8f4547');
    rect(ctx, x + 15, y + 26, 7, 1, '#de8b86');
    rect(ctx, x + 16, y + 27, 5, 1, LIP);
    if (face === 'taunting') rect(ctx, x + 23, y + 24, 1, 1, '#8f4547');
  }
  curls(ctx, x, y, BIG_MOP, true);

  if (form === 'chud') {
    rect(ctx, x + 6, y, 24, 3, OUTLINE);
    rect(ctx, x + 7, y, 22, 2, '#23222f');
    for (const side of [2, 28]) {
      rect(ctx, x + side, y + 12, 6, 13, OUTLINE);
      rect(ctx, x + side + 1, y + 13, 4, 11, '#22212d');
      rect(ctx, x + side + 2, y + 16, 2, 5, rage ? '#ff3d5e' : '#8fe08a');
    }
    rect(ctx, x + 5, y + 25, 1, 4, OUTLINE);
    rect(ctx, x + 5, y + 28, 7, 1, OUTLINE);
    rect(ctx, x + 11, y + 27, 3, 3, '#15141c');
  } else if (form === 'alpha') {
    rect(ctx, x + 6, y + 9, 24, 5, OUTLINE);
    rect(ctx, x + 7, y + 10, 22, 3, '#ffb52e');
    rect(ctx, x + 7, y + 10, 22, 1, '#ffd98a');
    rect(ctx, x + 28, y + 23, 2, 3, TEAR); // glistening
  } else {
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const cx = x + 18 + side * 12;
      rect(ctx, cx - (i >> 1) - 1, y + i - 2, i + 3, 2, OUTLINE);
      rect(ctx, cx - (i >> 1), y + i - 1, i + 1, 1, HAIR);
      if (i > 3) rect(ctx, cx - (i >> 1) + 2, y + i - 1, i - 3, 1, '#ff9fcb');
    }
    for (let i = -4; i <= 4; i++) rect(ctx, x + 16 + i * 3, y + 3 + (Math.abs(i) >> 1), 5, 6, OUTLINE);
    for (let i = -4; i <= 4; i++) { rect(ctx, x + 17 + i * 3, y + 4 + (Math.abs(i) >> 1), 3, 4, '#ffffff'); rect(ctx, x + 17 + i * 3, y + 7 + (Math.abs(i) >> 1), 3, 1, '#ff9fcb'); }
    for (const cx of [9, 23]) rect(ctx, x + cx, y + 21, 4, 2, '#ff9fb0');
  }
}

function wolfPortrait(ctx, x, y, face, rage) {
  for (const side of [-1, 1]) for (let i = 0; i < 13; i++) {
    const w = 2 + Math.floor(i * 0.7);
    const left = side < 0 ? x + 5 : x + 31 - w;
    rect(ctx, left - 1, y + i - 1, w + 2, 2, OUTLINE);
    rect(ctx, left, y + i, w, 1, FUR);
    if (i > 4) rect(ctx, left + 2, y + i, Math.max(1, w - 5), 1, '#b98078');
  }
  disc(ctx, x + 18, y + 19, 14, OUTLINE);
  disc(ctx, x + 18, y + 19, 13, FUR);
  for (const [dx, dy] of [[3, 18], [2, 23], [5, 28], [30, 18], [31, 23], [28, 28]]) { rect(ctx, x + dx, y + dy, 4, 2, FUR); rect(ctx, x + dx + 1, y + dy, 2, 1, FUR_LIGHT); }
  for (const ex of [x + 8, x + 21]) {
    rect(ctx, ex, y + 14, 7, 1, FUR_DARK);
    if (face === 'staggered' || face === 'happy') { rect(ctx, ex + 1, y + 17, 5, 1, OUTLINE); rect(ctx, ex + 2, y + 16, 3, 1, OUTLINE); continue; }
    rect(ctx, ex, y + 15, 7, 4, OUTLINE);
    rect(ctx, ex + 1, y + 16, 5, 2, rage ? '#ff5a4a' : '#ffd84a');
    rect(ctx, ex + 3, y + 16, 1, 2, OUTLINE);
    if (face === 'crying') rect(ctx, ex + 2, y + 19, 2, 7, TEAR);
  }
  rect(ctx, x + 10, y + 19, 17, 13, OUTLINE);
  rect(ctx, x + 11, y + 20, 15, 11, FUR_LIGHT);
  rect(ctx, x + 15, y + 19, 7, 4, '#1b1418');
  rect(ctx, x + 16, y + 20, 2, 1, '#6b5a60');
  if (face === 'singing' || face === 'taunting') {
    rect(ctx, x + 11, y + 25, 15, 7, MOUTH);
    for (const tx of [11, 14, 21, 24]) rect(ctx, x + tx, y + 25, 2, 3, TEETH);
    rect(ctx, x + 15, y + 29, 7, 3, '#e07f86');
  } else {
    rect(ctx, x + 18, y + 23, 1, 3, OUTLINE);
    rect(ctx, x + 13, y + 26, 11, 1, OUTLINE);
    for (const tx of [13, 22]) rect(ctx, x + tx, y + 27, 2, 3, TEETH);
    if (face === 'happy') rect(ctx, x + 16, y + 27, 5, 6, '#f08a94');
  }
  curls(ctx, x, y, BIG_MOP.slice(4), true);
}
