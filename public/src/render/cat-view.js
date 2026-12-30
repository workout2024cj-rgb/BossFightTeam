// Bingus: a small, wrinkly, hairless cat.

import { OUTLINE, drawGrid, rect } from './pixels.js';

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

const HEADSETS = ['#ff5c8a', '#5cc8ff', '#8fe08a'];
// Christian's Discord kittens: each wears a headset, one has a role badge
const MEMBERS = HEADSETS.map((color, i) => (ctx, head) => {
  rect(ctx, head.x - 1, head.y - 1, 7, 2, OUTLINE);
  rect(ctx, head.x, head.y - 1, 5, 1, color);
  rect(ctx, head.x - 1, head.y + 1, 2, 4, OUTLINE);
  rect(ctx, head.x - 1, head.y + 2, 1, 2, color);
  if (i) return;
  rect(ctx, head.x - 8, head.y + 3, 5, 6, OUTLINE); // moderator
  rect(ctx, head.x - 7, head.y + 4, 3, 3, '#5fd07a');
  rect(ctx, head.x - 6, head.y + 7, 1, 1, '#5fd07a');
});

export function drawCat(ctx, cat, clock) {
  const left = Math.cos(cat.angle) < 0;
  const fleeing = cat.state === 'flee';
  const bound = fleeing && Math.sin(clock * 24 + cat.id) > 0; // flat out, in leaps
  const leaping = cat.state === 'leap' || bound;
  const hop = cat.state === 'circle' && Math.sin(clock * 16 + cat.id) > 0 ? 1 : 0;
  const crouch = cat.state === 'aim' ? 2 : 0;
  const rows = leaping ? LEAP : crouch ? STAND.toSpliced(6, 2) : STAND;
  const top = (bound ? -10 : leaping ? -12 : -8 + crouch) - hop;
  if (left) ctx.scale(-1, 1);
  drawGrid(ctx, rows, COLORS, -8, top);
  const head = { x: leaping ? 4 : 3, y: top + 1 };
  MEMBERS[(cat.id ?? 0) % MEMBERS.length](ctx, head);
  if (!fleeing) return;
  rect(ctx, head.x - 1, top - 9, 4, 8, OUTLINE);
  rect(ctx, head.x, top - 8, 2, 4, '#ffd36b');
  rect(ctx, head.x, top - 3, 2, 1, '#ffd36b');
}
