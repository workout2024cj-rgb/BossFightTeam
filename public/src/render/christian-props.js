// What Christian fights with. Origins are noted per prop.

import { OUTLINE, disc, rect, limb } from './pixels.js';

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

// A serving tray, edge first, with somebody's order still on it
export function drawTray(ctx, x, y) {
  rect(ctx, x - 12, y + 2, 25, 5, OUTLINE);
  rect(ctx, x - 11, y + 3, 23, 2, '#e8edf6');
  rect(ctx, x - 9, y + 5, 19, 1, '#9aa3ba');
  rect(ctx, x - 5, y - 4, 11, 7, OUTLINE);
  rect(ctx, x - 4, y, 9, 3, '#c98a4c');
  rect(ctx, x - 4, y - 3, 9, 3, '#ffb3d4');
  rect(ctx, x - 1, y - 7, 3, 4, OUTLINE);
  rect(ctx, x, y - 6, 1, 2, '#ff3d5e');
}

// A latte with a heart in the foam
export function drawLatte(ctx, x, y) {
  rect(ctx, x - 6, y - 4, 12, 9, OUTLINE);
  rect(ctx, x + 5, y - 2, 4, 5, OUTLINE);
  rect(ctx, x + 6, y - 1, 2, 3, '#ffffff');
  rect(ctx, x - 5, y - 3, 10, 7, '#ffffff');
  rect(ctx, x - 5, y + 2, 10, 2, '#e6d3e2');
  rect(ctx, x - 4, y - 3, 8, 2, '#b98050');
  rect(ctx, x - 2, y, 2, 1, '#ff7ab8'); rect(ctx, x + 1, y, 2, 1, '#ff7ab8'); rect(ctx, x - 2, y + 1, 5, 1, '#ff7ab8'); rect(ctx, x - 1, y + 2, 3, 1, '#ff7ab8');
}

export function drawHeart(ctx, x, y, color = '#ff5f9f') {
  for (const [dx, dy, w] of [[-4, -3, 3], [1, -3, 3], [-5, -2, 10], [-5, -1, 10], [-4, 0, 8], [-3, 1, 6], [-2, 2, 4], [-1, 3, 2]]) rect(ctx, x + dx - 1, y + dy - 1, w + 2, 3, OUTLINE);
  for (const [dx, dy, w] of [[-4, -3, 3], [1, -3, 3], [-5, -2, 10], [-5, -1, 10], [-4, 0, 8], [-3, 1, 6], [-2, 2, 4], [-1, 3, 2]]) rect(ctx, x + dx, y + dy, w, 1, color);
  rect(ctx, x - 3, y - 2, 2, 1, '#ffd6e6');
}

// For corners, shelves and enemies
export function drawDuster(ctx, x, y, clock) {
  const wave = Math.round(Math.sin(clock * 30) * 2);
  limb(ctx, x, y, x + 7, y - 7, 3, OUTLINE);
  limb(ctx, x, y, x + 7, y - 7, 1, '#ffd36b');
  for (const [dx, dy, r] of [[9, -10, 5], [13, -13, 5], [15, -18, 4]]) disc(ctx, x + dx + wave, y + dy, r + 1, OUTLINE);
  for (const [dx, dy, r] of [[9, -10, 5], [13, -13, 5], [15, -18, 4]]) disc(ctx, x + dx + wave, y + dy, r, '#ff9fcb');
  for (const [dx, dy] of [[7, -12], [12, -16], [14, -20]]) rect(ctx, x + dx + wave, y + dy, 3, 1, '#ffd6e6');
}

// An instant camera: the picture is already coming out
export function drawCamera(ctx, x, y) {
  rect(ctx, x - 7, y - 6, 14, 12, OUTLINE);
  rect(ctx, x - 6, y - 5, 12, 10, '#a8e4ff');
  rect(ctx, x - 6, y + 2, 12, 3, '#ffffff');
  disc(ctx, x, y, 3, OUTLINE); disc(ctx, x, y, 2, '#3a4a78'); rect(ctx, x - 1, y - 1, 1, 1, '#ffffff');
  rect(ctx, x + 3, y - 4, 2, 2, '#fff3b0');
  rect(ctx, x - 5, y + 6, 10, 5, OUTLINE); rect(ctx, x - 4, y + 6, 8, 4, '#ffffff');
}

export function drawBall(ctx, x, y) {
  disc(ctx, x, y, 4, OUTLINE);
  disc(ctx, x, y, 3, '#c9f04a');
  rect(ctx, x - 2, y - 2, 1, 4, '#ffffff');
  rect(ctx, x + 2, y - 1, 1, 3, '#ffffff');
}

// Omurice from above: an omelette on a plate, with a ketchup heart. `turn` spins it.
export function drawOmurice(ctx, x, y, size = 11, turn = 0) {
  disc(ctx, x, y, size + 1, OUTLINE);
  disc(ctx, x, y, size, '#ffffff');
  disc(ctx, x, y, size - 2, '#ffd9ea');
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const at = (dx, dy, color, s = 2) => rect(ctx, Math.round(x + dx * cos - dy * sin) - (s >> 1), Math.round(y + dx * sin + dy * cos) - (s >> 1), s, s, color);
  const k = size / 11;
  for (let a = -7; a <= 7; a++) for (let b = -4; b <= 4; b++) if ((a / 7.4) ** 2 + (b / 4.6) ** 2 <= 1) at(a * k, b * k, b < -1 ? '#ffe98a' : b > 2 ? '#eba93a' : '#ffd24a');
  for (const [dx, dy] of [[-2, -1], [2, -1], [-1, 0], [0, 0], [1, 0], [0, 2]]) at(dx * k, dy * k, '#e5263c');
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

const drawSnack = (ctx, x, y) => drawOmurice(ctx, x, y, 6);

// What falls from above, and what the crowd throws, in each stage
export const FALLING = { chud: drawLaundry, alpha: drawPlate };
export const SNACKS = { chud: drawPizzaRoll, alpha: drawProteinBar, wolf: drawSteak, bestie: drawSnack };
