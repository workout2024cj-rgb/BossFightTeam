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
