// KJ Lark's head, on the battlefield and in his portrait, in all three forms.
// Origin: the middle of his head, 17 pixels above his chin.

import { OUTLINE, disc, rect } from './pixels.js';

export const SKIN = '#f6cdb8';
export const SHADE = '#d99f8c';
const BLUSH = '#f0a596';
const LIP = '#c9656a';
const MOUTH = '#5d1f27';
const TEETH = '#fffaf0';
const HAIR = { lord: ['#17151f', '#3a3850'], juggler: ['#6b4730', '#96694a'], seal: ['#7a5c48', '#8f705a'] };
export const RED = '#b81f33';
export const BLUE = '#2444b8';
export const GOLD = '#ffcf5a';

// One row of the hat: it flares out like a lampshade
const hatHalf = (i, rows, narrow, wide) => Math.round(narrow + (wide - narrow) * (1 - i / (rows - 1)) ** 0.8);

export function drawHat(ctx, x, y, { rows = 14, narrow = 8, wide = 15 } = {}) {
  for (let i = -1; i <= rows; i++) {
    const half = hatHalf(Math.max(0, Math.min(rows - 1, i)), rows, narrow, wide) + (i < 0 ? -1 : 1);
    rect(ctx, x - half, y + i, half * 2 + 1, 1, OUTLINE);
  }
  const step = Math.round(rows * 0.72);
  for (let i = 0; i < rows; i++) {
    const half = hatHalf(i, rows, narrow, wide);
    rect(ctx, x - half, y + i, half * 2 + 1, 1, RED);
    // Blue ribbon crossed over it, with gold beads down the middle
    for (let k = -half; k <= half; k++) {
      const a = (((k + i) % step) + step) % step;
      const b = (((k - i) % step) + step) % step;
      if (a === 1 || b === 1) rect(ctx, x + k, y + i, 1, 1, BLUE);
      if (a === 0 || b === 0) rect(ctx, x + k, y + i, 1, 1, (k + i * 3) % 3 ? '#c99a30' : GOLD);
    }
    rect(ctx, x + half, y + i, 1, 1, '#7d1424');
  }
  const brim = hatHalf(0, rows, narrow, wide);
  for (let k = -brim; k <= brim; k++) rect(ctx, x + k, y, 1, 1, k % 2 ? GOLD : '#fff0b8');
}

function eyes(ctx, x, y, look, face, form) {
  for (const ex of [x - 5, x + 2]) {
    if (face === 'dizzy') { for (const i of [0, 2]) { rect(ctx, ex + i, y - 1, 1, 1, OUTLINE); rect(ctx, ex + i, y + 1, 1, 1, OUTLINE); } rect(ctx, ex + 1, y, 1, 1, OUTLINE); } else if (face === 'happy') { rect(ctx, ex, y, 3, 1, OUTLINE); rect(ctx, ex + 1, y - 1, 1, 1, OUTLINE); } else {
      const tall = face === 'gasp' ? 3 : form === 'seal' ? 1 : 2;
      rect(ctx, ex, y, 3, tall, '#ffffff');
      rect(ctx, ex + 1 + look, y, 1, Math.min(2, tall), '#34506e');
      if (form !== 'seal') rect(ctx, ex, y - 1, 3, 1, SHADE);
    }
  }
}

function mouth(ctx, x, y, face, form) {
  if (face === 'shout') { rect(ctx, x - 4, y - 1, 8, 5, LIP); rect(ctx, x - 3, y, 6, 3, MOUTH); rect(ctx, x - 3, y, 6, 1, TEETH); return; }
  if (face === 'gasp' || face === 'dizzy') { rect(ctx, x - 2, y, 4, 3, MOUTH); return; }
  if (face === 'stern') { rect(ctx, x - 3, y + 1, 6, 1, '#8f4547'); return; }
  if (form === 'seal' && face !== 'happy') { rect(ctx, x - 3, y + 1, 5, 1, '#8f4547'); rect(ctx, x + 2, y, 1, 1, '#8f4547'); return; }
  // The grin. It is most of him.
  rect(ctx, x - 4, y - 1, 1, 2, LIP); rect(ctx, x + 3, y - 1, 1, 2, LIP);
  rect(ctx, x - 3, y, 6, 2, TEETH);
  rect(ctx, x - 3, y + 2, 6, 1, LIP);
}

function hair(ctx, x, y, form, back) {
  const [dark, light] = HAIR[form];
  if (form === 'lord') { // a very good wig
    for (const side of [-1, 1]) {
      const left = side < 0 ? x - 11 : x + 7;
      rect(ctx, left - 1, y + 1, 6, 17, OUTLINE); rect(ctx, side < 0 ? left - 2 : left + 1, y + 13, 5, 5, OUTLINE);
      rect(ctx, left, y + 1, 4, 16, dark); rect(ctx, side < 0 ? left - 1 : left + 1, y + 13, 4, 4, dark); // flips out at the ends
      rect(ctx, left + 1, y + 5, 1, 8, light); rect(ctx, side < 0 ? left : left + 3, y + 14, 1, 2, light);
    }
    if (back) { rect(ctx, x - 8, y + 1, 16, 16, dark); for (const k of [-5, 0, 4]) rect(ctx, x + k, y + 5, 1, 9, light); return; }
    rect(ctx, x - 7, y + 1, 14, 4, dark);
    for (let k = -7; k < 7; k += 2) rect(ctx, x + k, y + 5, 1, 1, dark);
    rect(ctx, x - 4, y + 2, 3, 1, light); rect(ctx, x + 2, y + 3, 3, 1, light);
    return;
  }
  if (form === 'juggler') { // swept to one side
    rect(ctx, x - 8, y - 2, 16, 8, OUTLINE); rect(ctx, x - 6, y - 4, 13, 3, OUTLINE);
    rect(ctx, x - 7, y - 1, 14, 6, dark); rect(ctx, x - 5, y - 3, 11, 3, dark);
    if (back) { rect(ctx, x - 7, y + 3, 14, 9, dark); rect(ctx, x - 5, y + 5, 1, 5, light); rect(ctx, x + 2, y + 4, 1, 6, light); return; }
    rect(ctx, x - 1, y + 4, 7, 1, SKIN); rect(ctx, x - 4, y + 5, 10, 1, SKIN); rect(ctx, x + 2, y + 3, 4, 1, SKIN);
    rect(ctx, x - 7, y + 5, 1, 4, dark); rect(ctx, x + 6, y + 4, 1, 5, dark);
    for (const [a, b, w] of [[-4, -2, 6], [-5, 0, 7], [0, 1, 5], [-5, 2, 5]]) rect(ctx, x + a, y + b, w, 1, light);
    return;
  }
  // Buzzed. You can see what he is thinking.
  rect(ctx, x - 7, y - 1, 14, 5, OUTLINE); rect(ctx, x - 5, y - 2, 10, 2, OUTLINE);
  rect(ctx, x - 6, y, 12, 4, dark); rect(ctx, x - 4, y - 1, 8, 1, dark);
  if (back) rect(ctx, x - 6, y + 4, 12, 6, dark); else rect(ctx, x - 4, y + 4, 9, 1, SKIN);
  for (let i = 0; i < (back ? 26 : 13); i++) rect(ctx, x - 5 + ((i * 7) % 11), y + (back ? i % 9 : i % 4), 1, 1, light);
}

export function drawKjHead(ctx, x, y, { form = 'lord', back = false, look = 0, face = 'grin', hatOff = 0 } = {}) {
  if (form === 'lord' && back) hair(ctx, x, y, form, true);
  else {
    rect(ctx, x - 7, y + 3, 14, 13, OUTLINE); rect(ctx, x - 5, y + 16, 10, 2, OUTLINE);
    rect(ctx, x - 6, y + 3, 12, 12, SKIN); rect(ctx, x - 4, y + 15, 8, 2, SKIN);
    if (form !== 'lord') for (const side of [-8, 7]) { rect(ctx, x + side, y + 7, 1, 5, OUTLINE); rect(ctx, x + (side < 0 ? -7 : 6), y + 8, 1, 3, SHADE); }
    if (!back) {
      rect(ctx, x - 6, y + 14, 2, 1, SHADE); rect(ctx, x + 4, y + 14, 2, 1, SHADE); rect(ctx, x - 3, y + 16, 6, 1, SHADE);
      const angry = form === 'seal' || face === 'shout' ? 1 : 0;
      for (const ex of [x - 5, x + 2]) rect(ctx, ex, y + 6 + angry, 3, 1, form === 'lord' ? HAIR.lord[0] : HAIR.juggler[0]);
      eyes(ctx, x, y + 8, look, face, form);
      rect(ctx, x, y + 9, 1, 3, SHADE); rect(ctx, x - 1, y + 11, 1, 1, SHADE);
      if (form === 'seal') { for (const side of [-6, 3]) { rect(ctx, x + side, y + 10, 3, 1, '#2f3b2a'); rect(ctx, x + side + 1, y + 12, 2, 1, '#2f3b2a'); } } else for (const side of [-6, 4]) rect(ctx, x + side, y + 11, 2, 1, BLUSH);
      mouth(ctx, x, y + 13, face, form);
    }
    hair(ctx, x, y, form, back);
  }
  if (form === 'lord') drawHat(ctx, x, y - 12 - hatOff);
}

const FRAME = { lord: [GOLD, '#26305f'], juggler: ['#ff6a5e', '#3d2347'], seal: ['#8fae6a', '#1f2c26'] };
// 36 x 36, for beside his health bar
export function drawKjPortrait(ctx, x, y, face = 'grin', form = 'lord') {
  const [border, back] = FRAME[form];
  rect(ctx, x - 2, y - 2, 40, 40, OUTLINE); rect(ctx, x - 1, y - 1, 38, 38, border); rect(ctx, x, y, 36, 36, back);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, 36, 36); ctx.clip();
  const c = x + 18;
  const [dark, light] = HAIR[form];
  const low = form === 'lord' ? 6 : 0;
  // Shoulders
  rect(ctx, x + 4, y + 32 + low / 3, 28, 8, OUTLINE);
  rect(ctx, x + 5, y + 33 + low / 3, 26, 6, { lord: BLUE, juggler: '#c42a3b', seal: '#4d5f3c' }[form]);
  if (form === 'lord') { rect(ctx, c - 15, y + 9, 7, 26, OUTLINE); rect(ctx, c + 8, y + 9, 7, 26, OUTLINE); rect(ctx, c - 14, y + 9, 6, 25, dark); rect(ctx, c + 8, y + 9, 6, 25, dark); rect(ctx, c - 12, y + 16, 1, 14, light); rect(ctx, c + 11, y + 16, 1, 14, light); } else for (const s of [-12, 9]) { rect(ctx, c + s, y + 15, 3, 8, OUTLINE); rect(ctx, c + s + (s < 0 ? 1 : 0), y + 16, 2, 6, SHADE); }
  rect(ctx, c - 5, y + 29, 10, 6, SHADE);
  // The face, longer than it is wide
  rect(ctx, c - 10, y + 6 + low / 2, 20, 21, OUTLINE); rect(ctx, c - 8, y + 27, 16, 3, OUTLINE); rect(ctx, c - 5, y + 30, 10, 2, OUTLINE);
  rect(ctx, c - 9, y + 6 + low / 2, 18, 21, SKIN); rect(ctx, c - 7, y + 26, 14, 3, SKIN); rect(ctx, c - 4, y + 29, 8, 2, SKIN);
  rect(ctx, c - 9, y + 23, 1, 4, SHADE); rect(ctx, c + 8, y + 23, 1, 4, SHADE); rect(ctx, c - 3, y + 30, 6, 1, SHADE);
  const wide = face === 'gasp' ? 4 : form === 'seal' && face !== 'happy' ? 2 : 3;
  const angry = form === 'seal' || face === 'shout';
  for (const s of [-1, 1]) {
    const ex = s < 0 ? c - 7 : c + 2;
    rect(ctx, ex, y + 13, 5, 1, form === 'lord' ? dark : HAIR.juggler[0]);
    if (angry) rect(ctx, s < 0 ? ex + 3 : ex, y + 14, 2, 1, HAIR.juggler[0]);
    if (face === 'dizzy') { for (let i = 0; i < 4; i++) { rect(ctx, ex + i, y + 15 + i, 1, 1, OUTLINE); rect(ctx, ex + 3 - i, y + 15 + i, 1, 1, OUTLINE); } continue; }
    if (face === 'happy') { rect(ctx, ex, y + 17, 1, 1, OUTLINE); rect(ctx, ex + 1, y + 16, 3, 1, OUTLINE); rect(ctx, ex + 4, y + 17, 1, 1, OUTLINE); continue; }
    rect(ctx, ex, y + 15, 5, 1, OUTLINE); rect(ctx, ex, y + 16, 5, wide, '#ffffff');
    rect(ctx, ex + 1, y + 16, 3, wide, '#6f8ba6'); rect(ctx, ex + 2, y + 16, 1, Math.min(2, wide), OUTLINE); rect(ctx, ex + 1, y + 16, 1, 1, '#ffffff');
    rect(ctx, ex, y + 16 + wide, 5, 1, SHADE);
  }
  rect(ctx, c, y + 15, 1, 5, SHADE); rect(ctx, c - 2, y + 20, 4, 2, SHADE); rect(ctx, c - 1, y + 19, 2, 2, SKIN);
  if (form === 'seal') for (const s of [-8, 4]) { rect(ctx, c + s, y + 20, 4, 1, '#2f3b2a'); rect(ctx, c + s, y + 22, 4, 1, '#2f3b2a'); } else for (const s of [-8, 5]) { rect(ctx, c + s, y + 21, 3, 2, BLUSH); }
  const m = y + 24;
  if (face === 'shout') { rect(ctx, c - 6, m - 1, 12, 6, LIP); rect(ctx, c - 5, m, 10, 4, MOUTH); rect(ctx, c - 5, m, 10, 1, TEETH); rect(ctx, c - 2, m + 3, 4, 1, '#e07f86'); } else if (face === 'gasp' || face === 'dizzy') { rect(ctx, c - 3, m - 1, 6, 5, LIP); rect(ctx, c - 2, m, 4, 3, MOUTH); } else if (form === 'seal' && face !== 'happy') { rect(ctx, c - 5, m + 1, 9, 1, '#8f4547'); rect(ctx, c + 4, m, 1, 1, '#8f4547'); rect(ctx, c - 3, m + 2, 6, 1, '#e29a90'); } else {
    rect(ctx, c - 7, m - 1, 1, 2, LIP); rect(ctx, c + 6, m - 1, 1, 2, LIP);
    rect(ctx, c - 6, m - 1, 12, 1, LIP); rect(ctx, c - 6, m, 12, 2, TEETH); rect(ctx, c - 5, m + 2, 10, 1, TEETH); rect(ctx, c - 4, m + 3, 8, 1, LIP);
    for (const k of [-3, 0, 3]) rect(ctx, c + k, m, 1, 2, '#e2d6cc');
  }
  if (form === 'lord') {
    rect(ctx, c - 10, y + 8, 20, 4, dark); for (let k = -10; k < 10; k += 2) rect(ctx, c + k, y + 12, 1, 1, dark);
    rect(ctx, c - 6, y + 10, 4, 1, light); rect(ctx, c + 3, y + 9, 4, 1, light);
    drawHat(ctx, c, y - 6, { rows: 15, narrow: 11, wide: 19 });
  } else if (form === 'juggler') {
    rect(ctx, c - 11, y + 3, 22, 7, OUTLINE); rect(ctx, c - 9, y + 1, 18, 3, OUTLINE);
    rect(ctx, c - 10, y + 4, 20, 5, dark); rect(ctx, c - 8, y + 2, 16, 3, dark); rect(ctx, c - 10, y + 9, 5, 3, dark); rect(ctx, c - 10, y + 12, 2, 3, dark); rect(ctx, c + 8, y + 9, 2, 6, dark);
    for (const [a, b, w] of [[-5, 3, 9], [-7, 5, 11], [0, 7, 8], [-9, 7, 6], [-9, 9, 3]]) rect(ctx, c + a, y + b, w, 1, light);
  } else {
    rect(ctx, c - 10, y + 4, 20, 6, OUTLINE); rect(ctx, c - 8, y + 2, 16, 3, OUTLINE);
    rect(ctx, c - 9, y + 5, 18, 5, dark); rect(ctx, c - 7, y + 3, 14, 3, dark); rect(ctx, c - 9, y + 10, 2, 4, dark); rect(ctx, c + 7, y + 10, 2, 4, dark);
    for (let i = 0; i < 34; i++) rect(ctx, c - 7 + ((i * 11) % 15), y + 3 + (i % 7), 1, 1, light);
  }
  ctx.restore();
}
