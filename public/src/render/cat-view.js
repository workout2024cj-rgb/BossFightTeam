// Bingus: a small, wrinkly, hairless cat. Each one has his own idea of a costume.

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

function drawRuff(ctx, x, y) {
  rect(ctx, x - 1, y - 1, 9, 5, OUTLINE);
  for (let i = 0; i < 7; i++) rect(ctx, x + i, y + (i % 2), 1, 2, i % 2 ? '#cfc8dc' : '#ffffff');
}

function drawCape(ctx, y, color, trim, flutter) {
  rect(ctx, -6, y - 1, 9, 6, OUTLINE);
  rect(ctx, -10, y + flutter, 6, 5, OUTLINE);
  rect(ctx, -5, y, 7, 4, color);
  rect(ctx, -9, y + 1 + flutter, 5, 3, color);
  rect(ctx, -9, y + 3 + flutter, 5, 1, trim);
  rect(ctx, 2, y - 1, 2, 2, '#ffe08a');
}

// `head` is the top left of the face, `back` the height of the spine.
const COSTUMES = [
  (ctx, head) => { // the leading man
    drawRuff(ctx, head.x - 2, head.y + 5);
    rect(ctx, head.x, head.y - 2, 6, 3, OUTLINE);
    for (const i of [0, 2, 4]) rect(ctx, head.x + i, head.y - 2, 1, 2, '#f7cf3d');
    rect(ctx, head.x, head.y - 1, 5, 1, '#f7cf3d');
  },
  (ctx, head, back, flutter) => drawCape(ctx, back, '#6b3fa0', '#d9a441', flutter),
  (ctx, head) => { // the villain
    rect(ctx, head.x + 1, head.y + 4, 5, 1, OUTLINE);
    rect(ctx, head.x, head.y + 3, 1, 1, OUTLINE);
    rect(ctx, head.x + 6, head.y + 3, 1, 1, OUTLINE);
    rect(ctx, head.x - 1, head.y, 8, 1, OUTLINE);
    rect(ctx, head.x + 1, head.y - 5, 5, 5, OUTLINE);
    rect(ctx, head.x + 1, head.y - 1, 5, 1, '#b04a9c');
  },
  (ctx, head, back, flutter) => { // understudy to all of the above
    drawCape(ctx, back, '#2f9f97', '#efe3bf', flutter);
    drawRuff(ctx, head.x - 2, head.y + 5);
  },
];

const HEADSETS = ['#ff5c8a', '#5cc8ff', '#8fe08a'];
// Christian's Discord kittens: the same cat, now with a role badge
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

export function drawCat(ctx, cat, clock, online = false) {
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
  const flutter = leaping ? -2 : Math.sin(clock * 10 + cat.id) > 0 ? 1 : 0;
  const costumes = online ? MEMBERS : COSTUMES;
  costumes[(cat.id ?? 0) % costumes.length](ctx, head, top + (leaping ? 4 : 6), flutter);
  if (!fleeing) return;
  rect(ctx, head.x - 1, top - 9, 4, 8, OUTLINE);
  rect(ctx, head.x, top - 8, 2, 4, '#ffd36b');
  rect(ctx, head.x, top - 3, 2, 1, '#ffd36b');
}
