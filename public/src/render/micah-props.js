// Things in Mi-Cuh's fights: his wheel, what they throw, the leash and what it gets caught on.

import { CONFIG } from '../config.js';
import { OUTLINE, disc, drawTwinkle, limb, rect } from './pixels.js';
import { drawHead } from './micah-head.js';

const TURN = Math.PI * 2;
export const SEQUINS = ['#ff9fd6', '#ffe08a', '#8ff0ff', '#d9a6ff'];

// A tube that gets thicker or thinner on its way
export function tube(ctx, [x1, y1], [x2, y2], r1, r2, color) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    disc(ctx, Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t), Math.max(0, Math.round(r1 + (r2 - r1) * t)), color);
  }
}
// Several of them with one outline around all
export function tubes(ctx, list) {
  for (const [a, b, r1, r2] of list) tube(ctx, a, b, r1 + 1, r2 + 1, OUTLINE);
  for (const [a, b, r1, r2, color] of list) tube(ctx, a, b, r1, r2, color);
}

export function stars(ctx, y, clock, reach = 13) {
  for (let i = 0; i < 4; i++) {
    const a = clock * 5 + (i / 4) * TURN;
    drawTwinkle(ctx, Math.round(Math.cos(a) * reach), Math.round(y + Math.sin(a) * 4), Math.sin(a) > 0 ? 2 : 1, i % 2 ? '#ffffff' : '#ffe08a');
  }
}

// It's not a skateboard. `tilt` lifts one end, `flip` 0 to 1 turns it over
export function drawWheel(ctx, x, y, { tilt = 0, spin = 0, charge = 1, clock = 0, flip = 0 } = {}) {
  const thin = Math.abs(Math.cos(flip * TURN));
  const l = [x - 18, y - 6 + tilt];
  const r = [x + 18, y - 6 - tilt];
  tubes(ctx, [[l, r, thin > 0.5 ? 2 : 1, thin > 0.5 ? 2 : 1, '#3a3d48']]);
  limb(ctx, l[0], l[1] - 2, r[0], r[1] - 2, 1, '#757a8c');
  disc(ctx, x, y - 6, 8, OUTLINE); disc(ctx, x, y - 6, 7, '#23252d'); disc(ctx, x, y - 6, 4, '#565b69'); disc(ctx, x, y - 6, 2, '#a7adbd');
  for (let i = 0; i < 4; i++) { const a = spin + (i / 4) * TURN; rect(ctx, Math.round(x + Math.cos(a) * 6), Math.round(y - 6 + Math.sin(a) * 6), 1, 1, '#7b8092'); }
  const light = charge > 0.5 ? '#6dff9a' : charge > 0.3 ? '#ffd36b' : Math.floor(clock * 8) % 2 ? '#ff4f5e' : '#5a1a24';
  rect(ctx, l[0] - 1, Math.round(l[1]), 3, 2, light); rect(ctx, r[0] - 1, Math.round(r[1]), 3, 2, light);
}

export function drawBale(ctx, x, y, turn = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(Math.round(turn / (Math.PI / 4)) * (Math.PI / 4));
  rect(ctx, -9, -7, 18, 14, OUTLINE); rect(ctx, -8, -6, 16, 12, '#d9a83e'); rect(ctx, -8, -6, 16, 3, '#f3d070'); rect(ctx, -8, 3, 16, 3, '#a87a28');
  for (const [a, b] of [[-6, -2], [-1, 0], [4, -3], [2, 2], [-4, 2], [6, 1]]) rect(ctx, a, b, 3, 1, '#f3d070');
  rect(ctx, -4, -6, 1, 12, '#b0483a'); rect(ctx, 3, -6, 1, 12, '#b0483a');
  ctx.restore();
}

export function drawShoe(ctx, x, y, turn = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(turn);
  rect(ctx, -7, -3, 14, 6, OUTLINE); rect(ctx, -7, -5, 5, 5, OUTLINE); rect(ctx, -6, -2, 12, 4, '#e5486a'); rect(ctx, -6, -4, 3, 3, '#e5486a'); rect(ctx, -6, 2, 12, 1, '#ffffff'); rect(ctx, 2, -2, 3, 1, '#ffb3c4');
  ctx.restore();
}

export function drawCarrot(ctx, x, y, clock) {
  for (let i = 0; i < 9; i++) { const half = Math.max(0, 3 - Math.floor(i / 2.6)); rect(ctx, x - half - 1, y - 4 + i, half * 2 + 3, 1, OUTLINE); rect(ctx, x - half, y - 4 + i, half * 2 + 1, 1, i % 3 === 2 ? '#d9641e' : '#ff8a2a'); }
  rect(ctx, x, y + 5, 1, 1, OUTLINE);
  for (const [dx, h] of [[-3, 5], [0, 7], [3, 5]]) { rect(ctx, x + dx - 1, y - 5 - h, 3, h + 1, OUTLINE); rect(ctx, x + dx, y - 4 - h, 1, h, '#5fc05a'); }
  drawTwinkle(ctx, x + Math.round(Math.cos(clock * 3) * 7), y + Math.round(Math.sin(clock * 3) * 6), 1, '#ffffff');
}

export function drawSequin(ctx, x, y, color, clock) {
  const wide = Math.round(Math.abs(Math.sin(clock * 7)) * 3);
  disc(ctx, x, y, 4, OUTLINE); rect(ctx, x - wide, y - 3, wide * 2 + 1, 7, SEQUINS[color % 4]); rect(ctx, x - Math.min(1, wide), y - 2, 1, 2, '#ffffff');
}

export function drawRose(ctx, x, y, bomb, clock) {
  limb(ctx, x, y, x + 3, y + 9, 3, OUTLINE); limb(ctx, x, y, x + 3, y + 9, 1, '#4fae5a');
  disc(ctx, x, y, 4, OUTLINE); disc(ctx, x, y, 3, bomb ? '#3a3444' : '#e5263c'); rect(ctx, x - 1, y - 2, 2, 2, bomb ? '#7b7490' : '#ff8a9c'); rect(ctx, x + 1, y, 1, 2, bomb ? '#1c1826' : '#8f1a29');
  if (bomb && Math.floor(clock * 12) % 2) drawTwinkle(ctx, x + 3, y - 5, 2, '#ffd36b');
}

// Bent ones are no use to anybody for a while.
export function drawPost(ctx, x, y, bent, clock) {
  ctx.save();
  ctx.translate(x, y);
  const lean = bent ? Math.min(1, (CONFIG.mi.post.bent - bent) * 6) * Math.min(1, bent * 2) : 0;
  for (let i = 0; i < 58; i++) { const dx = Math.round(lean * (i / 58) ** 2 * 17); rect(ctx, dx - 2, -i, 5, 1, OUTLINE); rect(ctx, dx - 1, -i, 3, 1, '#39465e'); rect(ctx, dx - 1, -i, 1, 1, '#7288ab'); }
  rect(ctx, -6, -5, 13, 6, OUTLINE); rect(ctx, -5, -4, 11, 4, '#39465e'); rect(ctx, -5, -4, 11, 1, '#7288ab'); rect(ctx, -3, -9, 7, 4, OUTLINE); rect(ctx, -2, -8, 5, 3, '#4c5b78');
  const [lx, ly] = [Math.round(lean * 17), -62 + Math.round(lean * 6)];
  const lit = !bent || Math.floor(clock * 11) % 3 === 0;
  rect(ctx, lx - 6, ly - 7, 13, 14, OUTLINE); rect(ctx, lx - 5, ly - 5, 11, 10, lit ? '#ffe9a8' : '#565b72'); rect(ctx, lx - 2, ly - 4, 5, 8, lit ? '#ffffff' : '#6b708a'); rect(ctx, lx, ly - 5, 1, 10, '#39465e'); rect(ctx, lx - 6, ly - 8, 13, 3, '#39465e'); rect(ctx, lx - 3, ly - 11, 7, 3, OUTLINE); rect(ctx, lx - 2, ly - 10, 5, 2, '#4c5b78');
  ctx.restore();
}

// Sags when nobody pulls
export function drawLeash(ctx, from, to, { tight = false, clock = 0 } = {}) {
  const gap = Math.hypot(to.x - from.x, to.y - from.y);
  const sag = tight ? 0 : Math.max(0, (CONFIG.mi.leashLength - gap) * 0.24);
  const steps = Math.ceil(gap / 1.4) + 4;
  for (const [grow, color] of [[1, OUTLINE], [0, '#ff5a4a']]) for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(from.x + (to.x - from.x) * t + (tight ? Math.sin(t * Math.PI) * Math.sin(clock * 50) : 0));
    const y = Math.round(from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * sag);
    rect(ctx, x - grow, y - grow, 2 + grow * 2, 2 + grow * 2, grow ? color : i % 6 < 3 ? color : '#ffd0a8');
  }
}

export function drawPurse(ctx, x, y) {
  limb(ctx, x - 4, y - 5, x, y - 12, 1, '#8a5a1a'); limb(ctx, x + 4, y - 5, x, y - 12, 1, '#8a5a1a');
  rect(ctx, x - 7, y - 6, 15, 11, OUTLINE); rect(ctx, x - 6, y - 5, 13, 9, '#d79a2e'); rect(ctx, x - 6, y - 5, 13, 3, '#f3c85e'); rect(ctx, x - 1, y - 3, 3, 3, '#fff2b8');
}

// She holds up a number. She has seen better.
export function drawBox(ctx, x, y, { points = null, face = 'calm', clock = 0, clap = false } = {}) {
  const bob = clap ? Math.abs(Math.round(Math.sin(clock * 12) * 2)) : 0;
  rect(ctx, x - 9, y - 11 - bob, 19, 14, OUTLINE); rect(ctx, x - 8, y - 10 - bob, 17, 14, '#d8344f');
  drawHead(ctx, x, y - 27 - bob, { form: 'gf', face, swing: Math.sin(clock * 2) });
  if (points !== null) {
    rect(ctx, x + 11, y - 27, 21, 16, OUTLINE); rect(ctx, x + 12, y - 26, 19, 14, '#fffaf0');
    limb(ctx, x + 8, y - 4, x + 18, y - 10, 3, '#f0c6a8');
    return true;
  }
  if (clap) for (const s of [-1, 1]) disc(ctx, x + s * 3, y - 6 - bob, 2, '#f0c6a8');
  return false;
}

// Something to eat, from whoever is watching. 12 x 12, around (x, y).
export const MI_SNACKS = {
  donkey(ctx, x, y) { // an apple
    disc(ctx, x, y + 1, 5, OUTLINE); disc(ctx, x, y + 1, 4, '#e5263c'); rect(ctx, x - 2, y - 1, 2, 2, '#ff9a9a'); rect(ctx, x, y - 5, 1, 3, '#5a3a20'); rect(ctx, x + 1, y - 5, 3, 2, '#5fc05a');
  },
  wheel(ctx, x, y) { // a can of something loud
    rect(ctx, x - 4, y - 5, 8, 11, OUTLINE); rect(ctx, x - 3, y - 4, 6, 9, '#6dff9a'); rect(ctx, x - 3, y - 4, 1, 9, '#d6ffe2'); rect(ctx, x - 1, y - 2, 2, 2, '#1f1b26'); rect(ctx, x, y, 2, 2, '#1f1b26'); rect(ctx, x - 3, y - 5, 6, 1, '#dfe3ee');
  },
  couple(ctx, x, y) { // a breadstick
    limb(ctx, x - 4, y + 3, x + 4, y - 4, 5, OUTLINE); limb(ctx, x - 4, y + 3, x + 4, y - 4, 3, '#d99a4a'); for (const i of [-3, 0, 3]) rect(ctx, x + i, y - i - 1, 2, 1, '#fff0c0');
  },
  recital(ctx, x, y) { // her roses, the nice ones
    drawRose(ctx, x - 1, y - 2, false, 0);
  },
};
