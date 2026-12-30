// What Christian fights with. Origins are noted per prop.

import { OUTLINE, disc, rect } from './pixels.js';

const RED = '#d1364b';

// Gaming chair, origin on the floor between its wheels
export function drawGamerChairBack(ctx, x, y, behind) {
  rect(ctx, x - 12, y - 42, 25, 34, OUTLINE);
  rect(ctx, x - 11, y - 41, 23, 32, '#23222e');
  rect(ctx, x - 11, y - 41, 4, 32, RED);
  rect(ctx, x + 8, y - 41, 4, 32, RED);
  if (!behind) return;
  rect(ctx, x - 5, y - 37, 11, 5, RED);
  rect(ctx, x - 3, y - 26, 7, 8, '#3b3a4b');
  rect(ctx, x - 1, y - 24, 3, 4, '#ffd36b'); // the price tag is still on
}

export function drawGamerChairSeat(ctx, x, y) {
  rect(ctx, x - 13, y - 12, 27, 6, OUTLINE);
  rect(ctx, x - 12, y - 11, 25, 4, RED);
  rect(ctx, x - 1, y - 6, 3, 5, '#6b6f80');
  rect(ctx, x - 11, y - 1, 23, 2, '#4b4e5c');
  for (const wx of [-12, -1, 10]) disc(ctx, x + wx, y + 2, 1, OUTLINE);
}

export function drawController(ctx, x, y) {
  rect(ctx, x - 6, y - 3, 12, 6, OUTLINE);
  rect(ctx, x - 6, y + 2, 4, 3, OUTLINE);
  rect(ctx, x + 2, y + 2, 4, 3, OUTLINE);
  rect(ctx, x - 5, y - 2, 10, 4, '#e8e6f0');
  rect(ctx, x - 5, y + 2, 2, 2, '#c6c3d6');
  rect(ctx, x + 3, y + 2, 2, 2, '#c6c3d6');
  rect(ctx, x - 4, y - 1, 2, 1, '#4b4e5c');
  rect(ctx, x + 2, y - 1, 1, 1, '#54c96b');
  rect(ctx, x + 3, y, 1, 1, '#e5484d');
}

export function drawCan(ctx, x, y) {
  rect(ctx, x - 3, y - 6, 7, 11, OUTLINE);
  rect(ctx, x - 2, y - 5, 5, 9, '#2fd07a');
  rect(ctx, x - 2, y - 5, 5, 1, '#dfe6ee');
  rect(ctx, x, y - 3, 1, 3, '#0f3d2a');
  rect(ctx, x - 1, y - 1, 1, 2, '#0f3d2a');
}

export function drawPhone(ctx, x, y, clock) {
  rect(ctx, x - 4, y - 7, 8, 13, OUTLINE);
  rect(ctx, x - 3, y - 6, 6, 11, '#7289da');
  for (let i = 0; i < 3; i++) rect(ctx, x - 2, y - 5 + ((i * 3 + Math.floor(clock * 8)) % 9), 3 + (i % 2), 1, '#ffffff');
}

// Full laundry basket. (x, y) is the middle of its base.
export function drawLaundry(ctx, x, y) {
  disc(ctx, x - 3, y - 11, 4, OUTLINE);
  disc(ctx, x + 3, y - 11, 4, OUTLINE);
  disc(ctx, x - 3, y - 11, 3, '#7a4b6b');
  disc(ctx, x + 3, y - 11, 3, '#4468ad');
  rect(ctx, x - 1, y - 14, 3, 4, '#f4efe9');
  rect(ctx, x + 5, y - 9, 5, 7, OUTLINE); // one sock is making a run for it
  rect(ctx, x + 6, y - 9, 3, 5, '#ffffff');
  rect(ctx, x + 6, y - 7, 3, 1, '#d1364b');
  rect(ctx, x - 8, y - 9, 16, 10, OUTLINE);
  rect(ctx, x - 7, y - 8, 14, 8, '#e8e6f0');
  for (let i = 0; i < 5; i++) rect(ctx, x - 6 + i * 3, y - 6, 1, 5, '#8b96a3');
  rect(ctx, x - 7, y - 8, 14, 1, '#ffffff');
}

// A single pizza roll, fresh from Mom. (x, y) is its middle.
export function drawPizzaRoll(ctx, x, y) {
  rect(ctx, x - 5, y - 3, 10, 6, OUTLINE);
  rect(ctx, x - 4, y - 2, 8, 4, '#e0a04a');
  rect(ctx, x - 4, y - 2, 8, 1, '#ffd08a');
  rect(ctx, x - 1, y, 2, 1, '#9c5a24');
  rect(ctx, x + 3, y, 2, 2, '#d8432f');
}

export function drawDumbbell(ctx, x, y) {
  rect(ctx, x - 5, y - 2, 10, 4, OUTLINE);
  rect(ctx, x - 4, y - 1, 8, 2, '#c4c9d6');
  for (const side of [-10, 4]) { rect(ctx, x + side, y - 5, 6, 10, OUTLINE); rect(ctx, x + side + 1, y - 4, 4, 8, '#3a3b4a'); rect(ctx, x + side + 1, y - 4, 1, 8, '#6b6f80'); }
}

export function drawPlate(ctx, x, y) {
  disc(ctx, x, y - 6, 8, OUTLINE);
  disc(ctx, x, y - 6, 7, '#3a3b4a');
  disc(ctx, x, y - 6, 5, '#d1364b');
  disc(ctx, x, y - 6, 3, '#3a3b4a');
  disc(ctx, x, y - 6, 1, '#c4c9d6');
}

export function drawBarbell(ctx, x, y) {
  rect(ctx, x - 34, y - 1, 69, 4, OUTLINE);
  rect(ctx, x - 33, y, 67, 2, '#c4c9d6');
  for (const side of [-1, 1]) for (const [d, h, c] of [[24, 9, '#d1364b'], [29, 7, '#3f74d1']]) {
    rect(ctx, x + side * d - 3, y - h, 6, h * 2 + 2, OUTLINE);
    rect(ctx, x + side * d - 2, y - h + 1, 4, h * 2, c);
  }
}

export function drawShaker(ctx, x, y) {
  rect(ctx, x - 4, y - 9, 8, 14, OUTLINE);
  rect(ctx, x - 3, y - 5, 6, 9, '#e9dcc0');
  rect(ctx, x - 3, y - 8, 6, 3, '#22222c');
  rect(ctx, x - 1, y - 11, 3, 3, '#ffb52e');
  rect(ctx, x - 2, y - 2, 4, 1, '#8fe08a');
}

export function drawTote(ctx, x, y) {
  rect(ctx, x - 9, y - 7, 18, 16, OUTLINE);
  rect(ctx, x - 8, y - 6, 16, 14, '#f3e6cf');
  rect(ctx, x - 8, y + 6, 16, 2, '#d8c5a4');
  rect(ctx, x - 4, y - 2, 3, 2, '#ff5f8f'); rect(ctx, x + 1, y - 2, 3, 2, '#ff5f8f');
  rect(ctx, x - 4, y, 8, 2, '#ff5f8f'); rect(ctx, x - 2, y + 2, 4, 1, '#ff5f8f'); rect(ctx, x - 1, y + 3, 2, 1, '#ff5f8f');
}

export function drawIcedCoffee(ctx, x, y) {
  rect(ctx, x + 1, y - 12, 1, 7, '#ff7ab8');
  rect(ctx, x - 5, y - 7, 10, 13, OUTLINE);
  rect(ctx, x - 4, y - 5, 8, 10, '#a8703f');
  rect(ctx, x - 5, y - 7, 10, 2, '#ffffff');
  for (const [dx, dy] of [[-3, -3], [1, -2], [-1, 1]]) rect(ctx, x + dx, y + dy, 2, 2, '#e8d2b8');
}

export function drawSelfiePhone(ctx, x, y) {
  rect(ctx, x - 4, y - 7, 8, 13, OUTLINE);
  rect(ctx, x - 3, y - 6, 6, 11, '#ff9fcb');
  rect(ctx, x - 2, y - 5, 3, 3, '#22212d');
  rect(ctx, x + 2, y - 5, 1, 1, '#ffffff');
}

// Bottomless. That was the problem.
export function drawMimosa(ctx, x, y) {
  rect(ctx, x - 5, y - 14, 10, 9, OUTLINE);
  rect(ctx, x - 4, y - 13, 8, 7, '#ffb347');
  rect(ctx, x - 4, y - 13, 8, 2, '#fff0c9');
  rect(ctx, x - 2, y - 5, 4, 4, OUTLINE);
  rect(ctx, x - 1, y - 6, 2, 5, '#ffffff');
  rect(ctx, x - 4, y - 1, 8, 2, OUTLINE);
  rect(ctx, x + 2, y - 16, 4, 4, '#ff8a3d');
}

export function drawBall(ctx, x, y) {
  disc(ctx, x, y, 4, OUTLINE);
  disc(ctx, x, y, 3, '#c9f04a');
  rect(ctx, x - 2, y - 2, 1, 4, '#ffffff');
  rect(ctx, x + 2, y - 1, 1, 3, '#ffffff');
}

// A folding fan, open, held at its pivot. `spread` 0 to 1.
export function drawFan(ctx, x, y, angle = -Math.PI / 2, spread = 1, size = 13) {
  const ribs = 6;
  for (const [grow, paint] of [[1, () => OUTLINE], [0, (i) => (i % 2 ? '#ffc2de' : '#ff5fa0')]]) {
    for (let i = 0; i <= ribs * 3; i++) {
      const a = angle + ((i / (ribs * 3)) * 2 - 1) * 1.15 * spread;
      for (let d = 3; d <= size + grow; d++) rect(ctx, Math.round(x + Math.cos(a) * d) - grow, Math.round(y + Math.sin(a) * d) - grow, 1 + grow * 2, 1 + grow * 2, d > size - 2 && !grow ? '#ffe08a' : paint(Math.floor(i / 2)));
    }
  }
  rect(ctx, Math.round(x) - 1, Math.round(y) - 1, 3, 3, '#ffe08a');
}

// Teapot by its handle. `dir` is the side the spout points to.
export function drawTeapot(ctx, x, y, dir = 1) {
  const box = (dx, dy, w, h, color) => rect(ctx, dir > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, color);
  box(1, -6, 13, 11, OUTLINE);
  box(13, -4, 4, 4, OUTLINE);
  box(15, -7, 4, 5, OUTLINE);
  box(-1, -5, 4, 8, OUTLINE);
  box(2, -5, 11, 9, '#fff4fa');
  box(2, 2, 11, 2, '#e3c8dc');
  box(13, -3, 3, 2, '#fff4fa');
  box(16, -6, 2, 3, '#fff4fa');
  box(5, -3, 2, 2, '#ff7ab8'); box(9, -1, 2, 2, '#ff7ab8'); box(7, 0, 1, 1, '#69bb7c');
  box(4, -8, 7, 3, OUTLINE);
  box(5, -7, 5, 1, '#ffd36b');
  box(6, -10, 3, 3, OUTLINE);
  box(7, -9, 1, 1, '#ffd36b');
}

// A werewolf under the lawn: ears, a few curls and two eyes. `rising` 0 to 1 pushes it up.
export function drawMound(ctx, clock, rising = 0) {
  const wobble = Math.round(Math.sin(clock * (26 + rising * 50)));
  const h = 9 + Math.round(rising * 7);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    rect(ctx, side * 7 - 1 - (i >> 1) + wobble, -h - 6 + i, 3 + (i & 6), 1, OUTLINE);
    if (i > 1) rect(ctx, side * 7 - (i >> 1) + wobble, -h - 6 + i, 1 + (i & 6), 1, '#94725a');
  }
  for (let y = 0; y < h + 3; y++) {
    const half = Math.round(Math.sqrt(1 - ((h - y) / (h + 1)) ** 2 || 0) * 19);
    rect(ctx, -half - 1, y - h, half * 2 + 3, 2, OUTLINE);
  }
  for (let y = 1; y < h + 2; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 1 - ((h - y) / (h + 1)) ** 2)) * 18);
    rect(ctx, -half, y - h, half * 2 + 1, 1, y < 3 ? '#8a6a4c' : y < h - 1 ? '#6b4d38' : '#4f382b');
  }
  for (let i = 0; i < 9; i++) rect(ctx, ((i * 11 + Math.floor(clock * 14) * 5) % 31) - 15, 1 - ((i * 7) % h), 2, 1, i % 2 ? '#9c7b5a' : '#3e2c23');
  for (const x of [-7, 4]) { rect(ctx, x - 1 + wobble, -h + 3, 5, 4, OUTLINE); rect(ctx, x + wobble, -h + 4, 3, 2, rising > 0.6 ? '#ff5a4a' : '#ffd84a'); }
  for (const [x, c] of [[-14, '#4f8a5c'], [-9, '#31524a'], [11, '#4f8a5c'], [15, '#31524a']]) rect(ctx, x, -3 - (x & 3), 1, 4, c);
}

function drawProteinBar(ctx, x, y) {
  rect(ctx, x - 6, y - 3, 12, 6, OUTLINE);
  rect(ctx, x - 5, y - 2, 5, 4, '#ffb52e');
  rect(ctx, x, y - 2, 5, 4, '#7a4b2f');
  rect(ctx, x + 2, y - 1, 1, 1, '#b98a5c');
}

function drawSteak(ctx, x, y) {
  disc(ctx, x, y, 4, OUTLINE);
  disc(ctx, x, y, 3, '#c9484a');
  rect(ctx, x - 1, y - 1, 3, 2, '#fff0e0');
  rect(ctx, x + 2, y - 2, 1, 2, '#f7b0a8');
}

function drawToast(ctx, x, y) {
  rect(ctx, x - 5, y - 4, 10, 8, OUTLINE);
  rect(ctx, x - 4, y - 3, 8, 6, '#d99a55');
  rect(ctx, x - 3, y - 2, 6, 4, '#9ccc4f');
  rect(ctx, x - 1, y - 1, 2, 2, '#fff4c4');
}

// What falls from above, and what the fans throw, in each stage
export const FALLING = { chud: drawLaundry, alpha: drawPlate, bestie: drawMimosa };
export const SNACKS = { chud: drawPizzaRoll, alpha: drawProteinBar, wolf: drawSteak, bestie: drawToast };
