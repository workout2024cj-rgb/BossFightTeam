// Christian's face. Until there is a photo to draw from he is a mystery in a hood: the glare
// of his monitors hides his eyes. Small on his sprite, big next to his health bar.

import { OUTLINE, disc, rect } from './pixels.js';

const SKIN = '#ecb99c';
const SHADE = '#cd8f76';
const HOOD = '#30303f';
const HOOD_LIGHT = '#4a4a60';
const HAIR = '#4a3024';
const HAIR_LIGHT = '#6b4a34';
const TEAR = '#8fd8ff';
const MOUTH = '#5d1f27';
const TEETH = '#fbf6ea';

const glare = (rage) => (rage ? ['#ff3d5e', '#ffc1cc'] : ['#5cc8ff', '#e4f6ff']);

function headset(ctx, x, y, rage) {
  rect(ctx, x - 9, y - 1, 18, 2, OUTLINE);
  rect(ctx, x - 7, y - 2, 14, 2, '#15141c');
  for (const side of [-12, 8]) {
    rect(ctx, x + side, y + 6, 5, 9, OUTLINE);
    rect(ctx, x + side + 1, y + 7, 3, 7, '#22212d');
    rect(ctx, x + side + 2, y + 9, 1, 3, rage ? '#ff3d5e' : '#8fe08a');
  }
}

export function drawChudHead(ctx, x, y, { back, look = 0, face = 'smirk', rage }) {
  disc(ctx, x, y + 9, 10, OUTLINE);
  disc(ctx, x, y + 9, 9, HOOD);
  rect(ctx, x - 6, y + 1, 9, 1, HOOD_LIGHT);
  if (back) {
    rect(ctx, x, y + 3, 1, 13, '#22222e');
    headset(ctx, x, y, rage);
    return;
  }
  rect(ctx, x - 7, y + 4, 14, 13, OUTLINE);
  rect(ctx, x - 6, y + 5, 12, 12, SKIN);
  rect(ctx, x - 6, y + 15, 12, 2, SHADE);
  // Hair that has not met a comb this week
  rect(ctx, x - 6, y + 4, 12, 3, HAIR);
  for (const [dx, h] of [[-6, 3], [-3, 2], [0, 3], [2, 1], [5, 3]]) rect(ctx, x + dx, y + 6, 1, h, HAIR);
  rect(ctx, x - 4, y + 4, 4, 1, HAIR_LIGHT);

  const [lens, shine] = glare(rage);
  for (const lx of [x - 6, x + 1]) {
    rect(ctx, lx, y + 8, 5, 4, OUTLINE);
    if (face === 'dizzy') {
      for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) rect(ctx, lx + 1 + dx, y + 8 + dy, 1, 1, '#ffffff');
      continue;
    }
    rect(ctx, lx + 1, y + 9, 3, 2, face === 'gasp' ? '#ffffff' : lens);
    rect(ctx, lx + 2 + look, y + 9, 1, 1, face === 'gasp' ? OUTLINE : shine);
  }
  rect(ctx, x - 1, y + 9, 2, 1, OUTLINE);

  if (face === 'shout' || face === 'belt') {
    const big = face === 'belt' ? 1 : 0;
    rect(ctx, x - 3 - big, y + 13, 6 + big * 2, 4, OUTLINE);
    rect(ctx, x - 2 - big, y + 13, 4 + big * 2, 3, MOUTH);
    rect(ctx, x - 2, y + 13, 4, 1, TEETH);
  } else if (face === 'cry') {
    rect(ctx, x - 3, y + 14, 6, 2, MOUTH);
    for (const side of [-5, 4]) rect(ctx, x + side, y + 12, 2, 5, TEAR);
  } else if (face === 'inhale' || face === 'gasp' || face === 'dizzy') {
    rect(ctx, x - 1, y + 13, 3, 3, MOUTH);
  } else {
    rect(ctx, x - 3, y + 14, 6, 1, '#a9654f');
    rect(ctx, x + 2, y + 13, 2, 1, '#a9654f');
  }
  headset(ctx, x, y, rage);
  rect(ctx, x - 9, y + 14, 5, 1, OUTLINE);
  rect(ctx, x - 5, y + 14, 2, 2, '#15141c');
}

const FRAME = {
  taunting: ['#8d5cff', '#2f2750'], staggered: ['#ffd36b', '#4c3140'], crying: ['#5cc8ff', '#24364f'], singing: ['#8fe08a', '#24402f'],
};

export function drawChudPortrait(ctx, x, y, face, act = 1) {
  const [border, back] = FRAME[face] ?? ['#8fe08a', '#1c1a2c'];
  rect(ctx, x - 2, y - 2, 40, 40, OUTLINE);
  rect(ctx, x - 1, y - 1, 38, 38, border);
  rect(ctx, x, y, 36, 36, back);
  drawChudPortraitOnly(ctx, x, y, face, act);
}

export function drawChudPortraitOnly(ctx, x, y, face, act = 1) {
  const rage = act > 1;
  // Shoulders, then the hood around his face
  rect(ctx, x + 2, y + 30, 32, 6, OUTLINE);
  rect(ctx, x + 3, y + 31, 30, 5, HOOD);
  disc(ctx, x + 18, y + 17, 16, OUTLINE);
  disc(ctx, x + 18, y + 17, 15, HOOD);
  rect(ctx, x + 9, y + 3, 14, 1, HOOD_LIGHT);
  rect(ctx, x + 6, y + 5, 3, 1, HOOD_LIGHT);
  rect(ctx, x + 7, y + 9, 22, 22, OUTLINE);
  rect(ctx, x + 8, y + 10, 20, 20, SKIN);
  rect(ctx, x + 8, y + 27, 20, 3, SHADE);
  rect(ctx, x + 10, y + 30, 16, 1, SHADE);

  rect(ctx, x + 8, y + 9, 20, 4, HAIR);
  for (const [dx, h] of [[8, 6], [9, 4], [12, 3], [13, 4], [16, 2], [19, 4], [20, 3], [24, 3], [26, 5], [27, 6]]) rect(ctx, x + dx, y + 12, 1, h, HAIR);
  for (const [dx, w] of [[11, 4], [18, 3], [23, 2]]) rect(ctx, x + dx, y + 10, w, 1, HAIR_LIGHT);

  const [lens, shine] = glare(rage);
  for (const lx of [x + 8, x + 19]) {
    rect(ctx, lx, y + 15, 9, 7, OUTLINE);
    if (face === 'staggered') {
      rect(ctx, lx + 1, y + 16, 7, 5, '#ffffff');
      for (let i = 0; i < 5; i++) { rect(ctx, lx + 2 + i, y + 16 + i, 1, 1, OUTLINE); rect(ctx, lx + 6 - i, y + 16 + i, 1, 1, OUTLINE); }
      continue;
    }
    rect(ctx, lx + 1, y + 16, 7, 5, lens);
    // A tiny reflection of whatever he is really looking at
    for (let i = 0; i < 4; i++) rect(ctx, lx + 5 - i, y + 16 + i, 2, 1, shine);
    if (face === 'crying') rect(ctx, lx + 3, y + 22, 3, 9, TEAR);
  }
  rect(ctx, x + 16, y + 17, 4, 1, OUTLINE);
  if (face === 'taunting') rect(ctx, x + 20, y + 13, 7, 1, HAIR);

  if (face === 'singing') {
    rect(ctx, x + 12, y + 23, 12, 8, OUTLINE);
    rect(ctx, x + 13, y + 24, 10, 6, MOUTH);
    rect(ctx, x + 13, y + 24, 10, 1, TEETH);
    rect(ctx, x + 15, y + 28, 6, 2, '#e07f86');
  } else if (face === 'crying' || face === 'staggered') {
    rect(ctx, x + 14, y + 25, 8, 4, OUTLINE);
    rect(ctx, x + 15, y + 26, 6, 2, MOUTH);
  } else {
    rect(ctx, x + 14, y + 26, 9, 1, '#a9654f');
    rect(ctx, x + 22, y + 25, 2, 1, '#a9654f');
    if (face === 'taunting') rect(ctx, x + 15, y + 27, 7, 1, TEETH);
    for (const [dx, dy] of [[12, 28], [17, 29], [22, 28], [24, 27], [20, 28]]) rect(ctx, x + dx, y + dy, 1, 1, '#a9654f');
  }
  // Headset with a microphone he never mutes
  rect(ctx, x + 6, y + 1, 24, 3, OUTLINE);
  rect(ctx, x + 7, y + 1, 22, 2, '#15141c');
  for (const side of [1, 29]) {
    rect(ctx, x + side, y + 12, 6, 13, OUTLINE);
    rect(ctx, x + side + 1, y + 13, 4, 11, '#22212d');
    rect(ctx, x + side + 2, y + 16, 2, 5, rage ? '#ff3d5e' : '#8fe08a');
  }
  rect(ctx, x + 4, y + 25, 1, 4, OUTLINE);
  rect(ctx, x + 4, y + 28, 8, 1, OUTLINE);
  rect(ctx, x + 11, y + 27, 3, 3, '#15141c');
}
