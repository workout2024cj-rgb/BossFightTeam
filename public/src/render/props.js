// Small hand-drawn props that several files share. Origins are noted per prop.

import { OUTLINE, disc, drawGrid, rect } from './pixels.js';

// Microphone, held by the handle. (x, y) is the middle of its head.
export function drawMic(ctx, x, y, dir = 1) {
  for (let i = 0; i < 9; i++) rect(ctx, x + dir * i - 1, y + i - 1, 4, 4, OUTLINE);
  for (let i = 0; i < 9; i++) rect(ctx, x + dir * i, y + i, 2, 2, i > 6 ? '#ffd36b' : '#4b4e5c');
  disc(ctx, x, y, 4, OUTLINE);
  disc(ctx, x, y, 3, '#aeb4c2');
  rect(ctx, x - 2, y - 1, 5, 1, '#6b6f80');
  rect(ctx, x - 1, y + 1, 4, 1, '#6b6f80');
  rect(ctx, x - 1, y - 2, 2, 1, '#ffffff');
}

const SKULL = [
  '..ooooo...',
  '.owwwwwoo.',
  'owwwwwwwwo',
  'owwwwwwwwo',
  'owoowwoowo',
  'owoowwoowo',
  'owwwoowwwo',
  '.owwwwwwo.',
  '..owowow..',
];

// The skull talks back. (x, y) is the hand below it.
export function drawSkull(ctx, x, y, talking) {
  const jaw = talking ? 2 : 0;
  drawGrid(ctx, SKULL, { o: OUTLINE, w: '#efe6d0' }, x - 5, y - 12 - jaw);
  rect(ctx, x - 3, y - 3, 6, 3, OUTLINE);
  rect(ctx, x - 2, y - 3, 4, 2, '#cfc3a4');
}

// A box of cat treats, held in the middle.
export function drawTreats(ctx, x, y) {
  rect(ctx, x - 5, y - 11, 10, 13, OUTLINE);
  rect(ctx, x - 4, y - 10, 8, 11, '#3f9fd6');
  rect(ctx, x - 4, y - 10, 8, 2, '#e8f4ff');
  rect(ctx, x - 3, y - 5, 4, 3, '#ffd36b');
  rect(ctx, x + 1, y - 6, 1, 1, '#ffd36b');
  rect(ctx, x + 1, y - 2, 1, 1, '#ffd36b');
  rect(ctx, x + 2, y - 7, 1, 7, '#ffd36b');
}

const ROSE = [
  '..ooo...',
  '.oprpo..',
  'oprPrpo.',
  'orPrPro.',
  '.orrro..',
  '..ogo.o.',
  '.ogogogo',
  '..oggGo.',
  '...ogo..',
  '...ogo..',
];
const ROSE_COLORS = { o: OUTLINE, r: '#ff5fa8', p: '#ffc1dd', P: '#c93a80', g: '#4fc06a', G: '#8fe08a' };

// (x, y) is the middle of the flower and its stem.
export const drawRose = (ctx, x, y) => drawGrid(ctx, ROSE, ROSE_COLORS, x - 4, y - 5);

export function drawTomato(ctx, x, y) {
  disc(ctx, x, y, 3, OUTLINE);
  disc(ctx, x, y, 2, '#d8432f');
  rect(ctx, x - 1, y - 1, 1, 1, '#ff9d80');
  rect(ctx, x - 1, y - 3, 3, 1, '#4fc06a');
}

export function drawCup(ctx, x, y) {
  rect(ctx, x - 3, y - 4, 6, 8, OUTLINE);
  rect(ctx, x - 2, y - 3, 4, 6, '#f4efe9');
  rect(ctx, x - 2, y - 1, 4, 2, '#5c9bd6');
}

// Eighth note, 5 by 7. (x, y) is its middle.
export function drawNote(ctx, x, y, color, shade = OUTLINE) {
  rect(ctx, x - 2, y + 1, 4, 3, shade);
  rect(ctx, x, y - 4, 3, 6, shade);
  rect(ctx, x - 2, y + 1, 3, 2, color);
  rect(ctx, x + 1, y - 3, 1, 5, color);
  rect(ctx, x + 2, y - 3, 1, 2, color);
}

export function drawTwinkle(ctx, x, y, size, color) {
  rect(ctx, x - size, y, size * 2 + 1, 1, color);
  rect(ctx, x, y - size, 1, size * 2 + 1, color);
}

// Canvas sack on its rope. (x, y) is the middle of its base.
export function drawSandbag(ctx, x, y) {
  for (let i = 0; i < 46; i++) {
    if (y - 14 - i < 0) break;
    ctx.globalAlpha = 1 - i / 46;
    rect(ctx, x + Math.round(Math.sin(i * 0.25)), y - 14 - i, 1, 1, i % 3 ? '#d8b77a' : '#8a6840');
  }
  ctx.globalAlpha = 1;
  rect(ctx, x - 3, y - 15, 6, 6, OUTLINE);
  rect(ctx, x - 2, y - 14, 4, 4, '#d8c49a');
  rect(ctx, x - 7, y - 9, 14, 11, OUTLINE);
  rect(ctx, x - 6, y - 10, 12, 13, OUTLINE);
  rect(ctx, x - 6, y - 8, 12, 9, '#c4ad80');
  rect(ctx, x - 5, y - 9, 10, 11, '#c4ad80');
  rect(ctx, x - 5, y - 9, 3, 9, '#e6d6b0');
  rect(ctx, x - 3, y - 11, 6, 2, '#8a5a34');
  rect(ctx, x + 1, y - 5, 3, 1, '#8a6840'); // a patch
  rect(ctx, x + 2, y - 6, 1, 3, '#8a6840');
}
