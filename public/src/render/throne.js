// The prop throne: gold paint and red cloth from the front, plywood from behind.
// Origin is the floor between its wheels.

import { drawText } from './font.js';
import { OUTLINE, disc, rect } from './pixels.js';

const GOLD = '#d9a441';
const GOLD_LIGHT = '#ffe08a';
const GOLD_DARK = '#9a6a24';
const VELVET = '#a8283c';
const VELVET_DARK = '#7a1c2e';

export function drawChairBack(ctx, x, y, behind) {
  // Crest and finials
  for (const fx of [-10, 0, 10]) {
    disc(ctx, x + fx, y - 41, fx ? 2 : 3, OUTLINE);
    disc(ctx, x + fx, y - 41, fx ? 1 : 2, behind ? '#b08a5c' : GOLD_LIGHT);
  }
  rect(ctx, x - 12, y - 40, 25, 32, OUTLINE);
  if (behind) {
    rect(ctx, x - 11, y - 39, 23, 30, '#b08a5c');
    for (const by of [-34, -18]) rect(ctx, x - 11, y + by, 23, 4, '#8a6840');
    rect(ctx, x - 6, y - 39, 3, 30, '#8a6840');
    rect(ctx, x + 1, y - 29, 9, 3, '#cfc8b8'); // held together with tape
    drawText(ctx, 'Prop', x - 7, y - 26, OUTLINE);
    return;
  }
  rect(ctx, x - 11, y - 39, 23, 30, GOLD);
  rect(ctx, x - 11, y - 39, 23, 1, GOLD_LIGHT);
  rect(ctx, x + 11, y - 38, 1, 29, GOLD_DARK);
  rect(ctx, x - 8, y - 36, 17, 27, VELVET);
  rect(ctx, x - 8, y - 36, 17, 2, VELVET_DARK);
  for (const [bx, by] of [[-5, -31], [0, -31], [5, -31], [-5, -24], [5, -24]]) rect(ctx, x + bx, y + by, 1, 1, GOLD_LIGHT);
}

export function drawChairSeat(ctx, x, y) {
  rect(ctx, x - 13, y - 12, 27, 6, OUTLINE);
  rect(ctx, x - 12, y - 11, 25, 4, VELVET);
  rect(ctx, x - 12, y - 8, 25, 1, GOLD);
  for (let tx = -11; tx <= 11; tx += 3) rect(ctx, x + tx, y - 7, 1, 1, GOLD_LIGHT);
  for (const side of [-11, 10]) {
    rect(ctx, x + side - 1, y - 6, 4, 6, OUTLINE);
    rect(ctx, x + side, y - 6, 2, 6, GOLD);
    disc(ctx, x + side, y + 2, 2, OUTLINE);
    rect(ctx, x + side, y + 2, 1, 1, '#aeb4c2');
  }
}
