// Cameron from the neck down, in one costume per act. `pose` is described in boss-poses.js.

import { SKIN, drawHead } from './boss-head.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';
import { drawChairSeat } from './throne.js';

const CHAIN = ['#8b96a3', '#dfe6ee'];
const WARDROBE = {
  1: { top: '#22212d', light: '#3b3a50', leg: '#6d6479', legDark: '#524a5e' },
  2: { top: '#2c4a8f', light: '#4d74c9', leg: '#ece6da', legDark: '#bfb6a6' },
  3: { top: '#8b36b8', light: '#c86cf0', leg: '#2b2836', legDark: '#1c1a26' },
};
const SEQUINS = ['#ffffff', '#ffb3e6', '#8fe8ff', '#5e1f86', '#e79bff'];

const sway = (clock, offset, reach) => Math.round(Math.sin(clock * 4 + offset) * reach);

function drawHand(ctx, x, y, side, jazz) {
  if (jazz) {
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + side * (i - 1.6) * 0.55;
      limb(ctx, x, y, x + Math.cos(angle) * 5, y + Math.sin(angle) * 5, 3, OUTLINE);
    }
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + side * (i - 1.6) * 0.55;
      limb(ctx, x, y, x + Math.cos(angle) * 5, y + Math.sin(angle) * 5, 1, SKIN);
    }
    disc(ctx, x, y, 2, SKIN);
    return;
  }
  disc(ctx, x, y, 3, OUTLINE);
  disc(ctx, x, y, 2, SKIN);
}

function drawShoe(ctx, x, y, act) {
  rect(ctx, x - 4, y - 1, 8, 4, OUTLINE);
  rect(ctx, x - 3, y, 6, 2, act === 2 ? '#8a5a34' : '#2f2d3b');
  rect(ctx, x - 3, y, 2, 1, act === 2 ? '#ffd36b' : '#f4efe9');
}

function drawLegs(ctx, { stride = 0, act = 1 }) {
  const { leg, legDark } = WARDROBE[act];
  for (const side of [-1, 1]) {
    const step = Math.max(0, side * stride);
    const x = side * 5;
    drawShoe(ctx, x, 1 - step, act);
    rect(ctx, x - 4, -13, 8, 14 - step, OUTLINE);
    rect(ctx, x - 3, -13, 6, 13 - step, leg);
    rect(ctx, x + (side > 0 ? 1 : -3), -13, 2, 13 - step, legDark);
    if (act === 1) for (const y of [-10, -6]) rect(ctx, x - 3, y, 6, 1, '#867c92'); // checked trousers
    if (act === 3) for (let y = -11; y < -1 - step; y += 3) rect(ctx, x + (side > 0 ? 2 : -3), y, 1, 1, '#e79bff');
  }
  if (act === 2) drawPumpkinPants(ctx, -14);
}

function drawPumpkinPants(ctx, y) {
  for (const x of [-6, 5]) {
    rect(ctx, x - 6, y + 1, 12, 7, OUTLINE);
    rect(ctx, x - 5, y, 10, 9, OUTLINE);
    for (let i = 0; i < 10; i++) rect(ctx, x - 5 + i, y + 1, 1, 6 + (i > 1 && i < 8 ? 1 : 0), i % 4 < 2 ? '#d9a441' : '#6b3fa0');
  }
}

// Whatever trails behind him: scarf tail, cape or the end of the feather boa
function drawBehind(ctx, top, { act = 1, clock = 0, back }) {
  if (act === 2) {
    if (back) return;
    for (let i = 0; i < 26; i++) {
      const half = 11 + Math.floor(i / 5);
      const drift = i > 12 ? sway(clock, i * 0.12, 1.5) : 0;
      rect(ctx, -half - 1 + drift, top + i, half * 2 + 3, 2, OUTLINE);
      rect(ctx, -half + drift, top + i, half * 2 + 1, 1, i > 22 ? '#d9a441' : '#6b3fa0');
    }
    return;
  }
  const [main, stripe] = act === 3 ? ['#ffd0ea', '#ff9dcf'] : ['#2f9f97', '#efe3bf'];
  const part = (i, grow, color) => rect(ctx, 6 + i - grow, top + 2 + sway(clock, i * -0.45, i / 6) - Math.round(i / 5) - grow, 1 + grow * 2, 4 + grow * 2, color);
  for (let i = 0; i < 17; i++) part(i, 1, OUTLINE);
  for (let i = 0; i < 17; i++) part(i, 0, i % 5 > 2 || i === 16 ? stripe : main);
}

function drawChain(ctx, y) {
  for (const [x, dy] of [[-6, 0], [-5, 2], [-4, 3], [-2, 4], [0, 5], [2, 4], [4, 3], [5, 2], [6, 0]]) {
    rect(ctx, x, y + dy, 1, 1, CHAIN[x % 2 ? 0 : 1]);
    rect(ctx, x, y + dy + 1, 1, 1, CHAIN[1]);
  }
}

const NECKWEAR = {
  1(ctx, top, { clock = 0, back }) {
    const end = sway(clock, 1, 1);
    rect(ctx, -9, top - 2, 19, 6, OUTLINE);
    rect(ctx, -8, top - 1, 17, 4, '#2f9f97');
    for (const x of [-6, -1, 4]) rect(ctx, x, top - 1, 2, 4, '#efe3bf');
    if (back) return;
    rect(ctx, -8, top + 2, 6, 15, OUTLINE);
    for (let i = 0; i < 14; i++) rect(ctx, -7 + (i > 8 ? end : 0), top + 2 + i, 4, 1, i % 5 > 2 ? '#efe3bf' : '#2f9f97');
    for (const x of [-7, -5]) rect(ctx, x + end, top + 16, 1, 2, '#efe3bf');
  },
  2(ctx, top) {
    rect(ctx, -12, top - 2, 25, 5, OUTLINE);
    for (let i = 0; i < 12; i++) {
      const x = -11 + i * 2;
      rect(ctx, x, top - 2 + (i % 2), 2, 4, i % 2 ? '#cfc8dc' : '#ffffff');
    }
  },
  3(ctx, top, { clock = 0 }) {
    for (let i = 0; i < 9; i++) disc(ctx, -10 + Math.round(i * 2.5), top + (i % 2), 2, OUTLINE);
    for (const side of [-9, 9]) disc(ctx, side, top + 4, 3, OUTLINE);
    for (const side of [-9, 9]) disc(ctx, side, top + 4, 2, '#ff9dcf');
    for (let i = 0; i < 9; i++) disc(ctx, -10 + Math.round(i * 2.5), top + (i % 2), 1, (i + Math.floor(clock * 3)) % 2 ? '#ffd0ea' : '#ff9dcf');
  },
};

function drawShirt(ctx, top, { act = 1, back, clock = 0 }) {
  const { top: cloth, light } = WARDROBE[act];
  rect(ctx, -10, top, 21, 20, OUTLINE);
  rect(ctx, -11, top + 3, 23, 9, OUTLINE);
  rect(ctx, -9, top + 1, 19, 18, cloth);
  rect(ctx, -10, top + 4, 21, 7, cloth);
  rect(ctx, -10, top + 4, 2, 7, light);
  rect(ctx, -9, top + 11, 1, 7, light);
  if (act === 2) {
    rect(ctx, 0, top + 2, 1, 16, '#d9a441');
    for (let y = 9; y < 18; y += 3) rect(ctx, -1, top + y, 3, 1, '#ffe08a');
    rect(ctx, -9, top + 17, 19, 2, '#d9a441');
  }
  if (act === 3) {
    if (!back) rect(ctx, -3, top + 1, 7, 18, '#1a1822');
    for (let i = 0; i < 34; i++) {
      const x = -9 + ((i * 7) % 19);
      if (!back && x > -4 && x < 4) continue;
      rect(ctx, x, top + 2 + ((i * 5) % 17), 1, 1, SEQUINS[(i + Math.floor(clock * 9)) % SEQUINS.length]);
    }
  }
  if (!back) drawChain(ctx, top + (act === 1 ? 5 : 3));
  if (back && act === 2) {
    rect(ctx, -12, top, 25, 29, OUTLINE);
    rect(ctx, -11, top + 1, 23, 27, '#6b3fa0');
    rect(ctx, -5, top + 3, 1, 23, '#53307d');
    rect(ctx, 5, top + 3, 1, 23, '#53307d');
    rect(ctx, -11, top + 26, 23, 2, '#d9a441');
  }
}

function drawTorso(ctx, drop, pose) {
  const { left = [-12, -11], right = [12, -11], lean = 0, head = [0, 0], jazz, act = 1, clock = 0 } = pose;
  const { top: cloth, light } = WARDROBE[act];
  const arm = (side, [hx, hy]) => {
    const sx = side * 8;
    const sy = -25 + drop;
    limb(ctx, sx, sy, hx, hy + drop, 7, OUTLINE);
    limb(ctx, sx, sy, hx, hy + drop, 5, cloth);
    limb(ctx, sx - 1, sy - 1, hx - 1, hy + drop - 1, 1, light);
    drawHand(ctx, hx, hy + drop, side, jazz);
  };
  // Hands above his shoulders or across his body go on top; the rest behind it.
  const inFront = ([x, y]) => y < -30 || Math.abs(x) < 9;
  const top = -30 + drop;
  ctx.save();
  ctx.translate(lean, 0);
  drawBehind(ctx, top, { ...pose, act, clock });
  if (!inFront(left)) arm(-1, left);
  if (!inFront(right)) arm(1, right);
  drawShirt(ctx, top, pose);
  NECKWEAR[act](ctx, top, pose);
  drawHead(ctx, head[0], -46 + drop + head[1], { back: false, look: 0, face: 'smirk', ...pose });
  if (inFront(left)) arm(-1, left);
  if (inFront(right)) arm(1, right);
  ctx.restore();
}

export function drawBody(ctx, pose) {
  const { leg, legDark } = WARDROBE[pose.act ?? 1];
  if (pose.kneel) {
    rect(ctx, -11, -8, 23, 11, OUTLINE);
    rect(ctx, -10, -7, 21, 8, leg);
    rect(ctx, -10, -1, 21, 2, legDark);
    if (pose.act === 2) drawPumpkinPants(ctx, -12);
    drawTorso(ctx, 6 + (pose.lift ?? 0), pose);
    return;
  }
  drawLegs(ctx, pose);
  drawTorso(ctx, pose.lift ?? 0, pose);
}

export function drawSitting(ctx, pose = {}) {
  const act = pose.act ?? 1;
  drawTorso(ctx, -3, pose);
  drawChairSeat(ctx, 0, 0);
  for (const side of [-1, 1]) {
    rect(ctx, side * 6 - 4, -13, 8, 10, OUTLINE);
    rect(ctx, side * 6 - 3, -12, 6, 8, WARDROBE[act].leg);
    drawShoe(ctx, side * 6, -2, act);
  }
}
