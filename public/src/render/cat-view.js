// Bingus: a small, wrinkly, hairless cat.

import { OUTLINE, drawGrid } from './pixels.js';

const COLORS = { o: OUTLINE, p: '#eeb2a2', P: '#cf8b80', e: '#ffd36b', i: '#e07f86', n: '#8a4a4c' };
const STAND = [
  '...........o..o.',
  '..........oioooo',
  '..........oipppo',
  'o.........oepepo',
  'oo........opnppo',
  '.oo.ooooooopppo.',
  '..oopPppPpppoo..',
  '...oppPppPppo...',
  '...oppppppppo...',
  '...opPopoPopo...',
  '...oo.oo.oo.o...',
];
const LEAP = [
  '............o..o',
  '...........oiooo',
  'o..........oippo',
  '.oo.ooooooopeepo',
  '..oopPppPpppnppo',
  '..opppPppPpppoo.',
  '.opPoooooooopPo.',
  '.ooo........ooo.',
];

export function drawCat(ctx, cat, clock) {
  const left = Math.cos(cat.angle) < 0;
  const hop = cat.state === 'circle' && Math.sin(clock * 16 + cat.id) > 0 ? 1 : 0;
  const crouch = cat.state === 'aim' ? 2 : 0;
  const rows = cat.state === 'leap' ? LEAP : crouch ? STAND.toSpliced(6, 2) : STAND;
  if (left) ctx.scale(-1, 1);
  drawGrid(ctx, rows, COLORS, -8, (cat.state === 'leap' ? -12 : -8 + crouch) - hop);
}
