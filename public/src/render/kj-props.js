// What KJ Lark fights with, and who helps him. Origins are noted per thing.

import { OUTLINE, disc, limb, rect } from './pixels.js';
import { BLUE, GOLD, RED, SKIN } from './kj-head.js';

export const BALLS = ['#ff5a5f', '#ffd24a', '#4fc3ff', '#6fdc7a', '#c77dff'];

export function drawJugglingBall(ctx, x, y, i = 0, r = 4) {
  disc(ctx, x, y, r, OUTLINE); disc(ctx, x, y, r - 1, BALLS[i % BALLS.length]);
  rect(ctx, x - r + 2, y, r * 2 - 3, 1, '#ffffff');
  rect(ctx, x - 1, y - r + 2, 1, 1, '#ffffff');
}

// Balls going round above his hands
export function juggle(ctx, clock, n, { width = 17, height = 34, base = -26 } = {}) {
  for (let i = 0; i < n; i++) {
    const t = (clock * 0.8 + i / n) % 1;
    const over = t < 0.72;
    const k = over ? t / 0.72 : (t - 0.72) / 0.28;
    drawJugglingBall(ctx, Math.round((over ? -1 + 2 * k : 1 - 2 * k) * width), Math.round(base - (over ? 4 * k * (1 - k) * height : 0)), i, 3);
  }
}

export function drawCannonball(ctx, x, y, hot) {
  if (hot) { disc(ctx, x, y, 7, '#ff9b3d'); disc(ctx, x, y, 6, '#ffd36b'); }
  disc(ctx, x, y, 5, OUTLINE); disc(ctx, x, y, 4, '#3c3e4c'); rect(ctx, x - 2, y - 2, 2, 1, '#a5a9bb'); rect(ctx, x - 2, y - 1, 1, 1, '#a5a9bb');
}

// In its gun port, aimed at whoever is on the floor. (x, y) is the middle of the port; `kick` 0 to 1 is the
// recoil, `heat` 0 to 1 how close it is to going off.
export function drawCannon(ctx, x, y, { angle = Math.PI / 2, kick = 0, heat = 0, clock = 0 } = {}) {
  const [cos, sin] = [Math.cos(angle), Math.max(0.55, Math.sin(angle))];
  const back = kick * 5;
  const at = (d) => [x + Math.round(cos * (d - back)), y + Math.round(sin * (d - back))];
  for (const s of [-1, 1]) { disc(ctx, x + s * 9, y + 3, 6, OUTLINE); disc(ctx, x + s * 9, y + 3, 5, '#8a5a32'); disc(ctx, x + s * 9, y + 3, 3, '#5f3a20'); rect(ctx, x + s * 9, y - 1, 1, 9, '#b98050'); rect(ctx, x + s * 9 - 4, y + 3, 9, 1, '#b98050'); disc(ctx, x + s * 9, y + 3, 1, GOLD); }
  const [ax, ay] = at(-7);
  const [bx, by] = at(10);
  limb(ctx, ax, ay, bx, by, 15, OUTLINE); limb(ctx, ax, ay, bx, by, 13, '#3d404f'); limb(ctx, ax - 3, ay, bx - 3, by, 4, '#5b6076'); limb(ctx, ax - 4, ay, bx - 4, by, 1, '#a5acc4');
  for (const d of [-4, 4]) { const [cx, cy] = at(d); rect(ctx, cx - 7, cy - 1, 15, 3, '#8a6a20'); rect(ctx, cx - 7, cy - 1, 15, 1, GOLD); }
  disc(ctx, bx, by, 8, OUTLINE); disc(ctx, bx, by, 7, '#5b6076'); disc(ctx, bx - 1, by - 1, 6, '#7a8098'); disc(ctx, bx, by, 5, '#0d0b12');
  if (heat <= 0) return;
  // The fuse burns down, and the ball inside starts to glow
  disc(ctx, bx, by, Math.round(1 + heat * 3), heat > 0.75 && Math.floor(clock * 20) % 2 ? '#fff2b8' : '#ff7a2a'); disc(ctx, bx, by, Math.round(heat * 2), '#ffd36b');
  const [fx, fy] = at(-9 - (1 - heat) * 4);
  rect(ctx, fx, fy - 3, 1, 4, '#e8dcc0'); rect(ctx, fx - 1, fy - 5, 3, 3, '#ffd36b'); if (Math.floor(clock * 24) % 2) { rect(ctx, fx - 3, fy - 4, 7, 1, '#ffffff'); rect(ctx, fx, fy - 7, 1, 7, '#ffffff'); }
}

// A guard in a big helmet and a small amount of armour. Origin: floor. `aim` pulls the spear back (0 to 1), `stab`
// is how far it is out, `angle` where it points, `scared` drops it altogether.
export function drawMinion(ctx, x, y, { step = 0, aim = 0, stab = 0, angle = 0, scared = false, clock = 0 } = {}) {
  const dir = Math.cos(angle) < 0 ? -1 : 1;
  const bob = Math.abs(step) > 1 ? 1 : 0;
  const armed = aim > 0 || stab > 0;
  const box = (dx, dy, w, h, c) => rect(ctx, dir > 0 ? x + dx : x - dx - w + 1, y + dy - bob, w, h, c);
  const spear = () => {
    const reach = armed ? -aim * 7 + stab * 9 : 0;
    const [cos, sin] = armed ? [Math.cos(angle), Math.sin(angle)] : [0, -1];
    const [hx, hy] = armed ? [x + cos * 5, y - 9 - bob + sin * 3] : [x + dir * 9, y - 10 - bob];
    const at = (d) => [Math.round(hx + cos * (d + reach)), Math.round(hy + sin * (d + reach))];
    limb(ctx, ...at(-10), ...at(17), 3, OUTLINE); limb(ctx, ...at(14), ...at(20), 5, OUTLINE);
    limb(ctx, ...at(-9), ...at(15), 1, '#b98050'); limb(ctx, ...at(14), ...at(19), 3, '#dfe6ee'); limb(ctx, ...at(19), ...at(21), 1, '#ffffff');
    const [gx, gy] = at(0); disc(ctx, gx, gy, 2, OUTLINE); disc(ctx, gx, gy, 1, SKIN);
  };
  for (const s of [-1, 1]) { const up = Math.max(0, Math.round(s * step)); rect(ctx, x + s * 3 - 2, y - 5 - up, 5, 6, OUTLINE); rect(ctx, x + s * 3 - 1, y - 4 - up, 3, 4, '#5a6078'); rect(ctx, x + s * 3 - 1, y - 1 - up, 3, 1, '#8a4a2c'); }
  if (!scared && (!armed || Math.sin(angle) < -0.3)) spear();
  box(-7, -15, 15, 12, OUTLINE); box(-6, -14, 7, 10, BLUE); box(1, -14, 6, 10, RED); box(-6, -14, 13, 1, '#6d86e8'); box(-6, -6, 13, 1, GOLD);
  rect(ctx, x - 2, y - 12 - bob, 5, 5, GOLD); rect(ctx, x - 1, y - 11 - bob, 1, 3, RED); rect(ctx, x - 1, y - 9 - bob, 3, 1, RED); // L, for Lark
  if (scared) for (const s of [-1, 1]) { const wave = Math.round(Math.sin(clock * 26 + s) * 2); limb(ctx, x + s * 6, y - 12, x + s * 10, y - 22 + wave, 4, OUTLINE); limb(ctx, x + s * 6, y - 12, x + s * 10, y - 22 + wave, 2, SKIN); }
  // The helmet is a size too large, so it bounces on its own
  const h = y - 19 - bob * 2;
  disc(ctx, x, h, 7, OUTLINE); disc(ctx, x, h, 6, '#8f98b0'); disc(ctx, x - 1, h - 1, 5, '#aeb6ca'); rect(ctx, x - 4, h - 4, 3, 1, '#ffffff'); rect(ctx, x - 6, h + 3, 13, 1, GOLD);
  rect(ctx, x - 6, h, 13, 3, OUTLINE);
  const look = dir * (armed ? 1 : 0);
  for (const e of [-4, 2]) { rect(ctx, x + e + look, h + (scared ? 0 : 1), 2, scared ? 2 : 1, armed ? '#ffb347' : '#ffffff'); }
  rect(ctx, x, h + 3, 1, 4, OUTLINE);
  const flutter = Math.round(Math.sin(clock * 9 + x) * 1);
  rect(ctx, x - 1, h - 11, 3, 5, OUTLINE); rect(ctx, x, h - 10, 1, 4, RED); rect(ctx, x + (dir > 0 ? -4 : 1), h - 11 + flutter, 4, 3, OUTLINE); rect(ctx, x + (dir > 0 ? -3 : 1), h - 10 + flutter, 3, 1, '#e5505f');
  if (!scared && armed && Math.sin(angle) >= -0.3) spear();
}

// `pressed` is the key that is down, of 16. Origin: the middle of its front edge.
export function drawKeyboard(ctx, x, y, { pressed = -1, bow = false } = {}) {
  rect(ctx, x - 34, y - 13, 69, 15, OUTLINE); rect(ctx, x - 33, y - 12, 67, 13, '#34324a'); rect(ctx, x - 33, y - 12, 67, 1, '#7d79a6'); rect(ctx, x - 33, y, 67, 1, '#211f33');
  for (let i = 0; i < 16; i++) { const down = i === pressed; rect(ctx, x - 32 + i * 4, y - 7 + (down ? 1 : 0), 3, 7, down ? BALLS[i % 5] : '#ffffff'); rect(ctx, x - 32 + i * 4, y - 1, 3, 1, down ? '#ffffff' : '#c9c4dc'); }
  for (let i = 0; i < 15; i++) if (![2, 6].includes(i % 7)) rect(ctx, x - 29 + i * 4, y - 7, 2, 4, OUTLINE);
  for (let i = 0; i < 5; i++) rect(ctx, x - 29 + i * 4, y - 10, 2, 2, BALLS[i]);
  rect(ctx, x + 12, y - 11, 16, 3, '#1c3b2a'); for (let i = 0; i < 7; i++) rect(ctx, x + 13 + i * 2, y - 9 - ((i * 5 + Math.max(0, pressed)) % 3), 1, 1, '#8fe08a');
  if (bow) { for (const s of [-1, 1]) { rect(ctx, x + s * 4 - 3, y - 16, 7, 6, OUTLINE); rect(ctx, x + s * 4 - 2, y - 15, 5, 4, '#e5263c'); rect(ctx, x + s * 4 - 1, y - 14, 2, 1, '#ff7a86'); } rect(ctx, x - 2, y - 15, 5, 5, OUTLINE); rect(ctx, x - 1, y - 14, 3, 3, '#ff7a86'); }
}

// Stilts from `hip`, where he stands on them, to two feet, all [x, y] with the floor at y = 0
export function drawStilts(ctx, [hx, hy], left, right) {
  for (const [s, [fx, fy]] of [[-1, left], [1, right]]) {
    const x = Math.round(hx + s * 6);
    limb(ctx, x, hy, fx, fy, 5, OUTLINE);
    limb(ctx, x, hy, fx, fy, 3, '#b87a40'); limb(ctx, x - 1, hy, fx - 1, fy, 1, '#e3a765');
    for (let k = 0.12; k < 0.95; k += 0.16) limb(ctx, x + (fx - x) * k, hy + (fy - hy) * k, x + (fx - x) * (k + 0.06), hy + (fy - hy) * (k + 0.06), 3, Math.round(k * 100) % 32 < 16 ? RED : BLUE);
    rect(ctx, fx - 5, fy - 3, 11, 5, OUTLINE); rect(ctx, fx - 4, fy - 2, 9, 2, '#3a3850'); rect(ctx, fx - 4, fy - 2, 9, 1, '#6d6a90'); // shoes, for the look
    rect(ctx, x - 5, hy - 1, 11, 4, OUTLINE); rect(ctx, x - 4, hy, 9, 2, GOLD);
  }
}

// What is left of them
export function drawBrokenStilts(ctx) {
  for (const [x1, y1, x2, y2, c] of [[-32, 2, -14, -3, RED], [12, 4, 33, -2, BLUE], [-24, -7, -12, 5, BLUE], [18, -8, 28, 5, RED]]) {
    limb(ctx, x1, y1, x2, y2, 5, OUTLINE); limb(ctx, x1, y1, x2, y2, 3, '#b87a40'); limb(ctx, (x1 + x2) / 2 - 1, (y1 + y2) / 2, (x1 + x2) / 2 + 2, (y1 + y2) / 2, 3, c);
    rect(ctx, x2, y2 - 2, 2, 1, '#e3a765'); rect(ctx, x2 + 1, y2 + 1, 2, 1, '#e3a765'); // splinters
  }
}

// A toy, unmistakably: bright plastic, orange tip, a hopper of gel. Grip at (x, y), points along `dir`.
export function drawGelBlaster(ctx, x, y, dir = 1) {
  const r = (dx, dy, w, h, c) => rect(ctx, dir > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, c);
  r(-7, -6, 26, 7, OUTLINE); r(-2, -12, 9, 8, OUTLINE); r(-2, 0, 6, 7, OUTLINE); r(17, -6, 5, 6, OUTLINE);
  r(-6, -5, 23, 5, '#2fa8ff'); r(-6, -5, 23, 1, '#9fdcff'); r(4, -3, 11, 2, '#ffffff'); r(-1, 0, 4, 6, '#1f6fc0'); r(18, -5, 3, 4, '#ff8a2a');
  r(-1, -11, 7, 6, '#c8f5ff'); for (const [a, b] of [[0, -8], [2, -9], [4, -8], [1, -7], [3, -7]]) r(a, b, 1, 1, '#35d07a');
}

// The same toy held in two hands and pointed anywhere. `long` is his: it has a stock, a scope and a budget.
export function drawGelGun(ctx, x, y, angle, long = false) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const side = cos < 0 ? -1 : 1;
  const line = (from, to, off, size, c) => limb(ctx, x + cos * from - sin * off * side, y + sin * from + cos * off * side, x + cos * to - sin * off * side, y + sin * to + cos * off * side, size, c);
  const [tail, tip] = long ? [-12, 24] : [-5, 15];
  line(tail, tip, 0, 7, OUTLINE); line(3, 7, -5, 8, OUTLINE); line(tip, tip + 3, 0, 6, OUTLINE); line(1, 2, 4, 5, OUTLINE);
  line(1, 2, 4, 3, '#1f6fc0'); line(tail, tip, 0, 5, '#2fa8ff'); line(tail + 1, tip - 1, -1.5, 1, '#9fdcff'); line(5, tip - 3, 1, 1, '#ffffff');
  line(4, 6, -5, 5, '#c8f5ff'); line(4, 6, -4, 3, '#35d07a'); line(tip + 1, tip + 3, 0, 4, '#ff8a2a');
  if (long) { line(tail, tail + 4, 1, 5, '#1b4f8a'); line(11, 17, -5, 4, OUTLINE); line(12, 16, -5, 2, '#5cf0a0'); line(17, 20, 3, 3, '#1f6fc0'); }
}

// His is blue, the player's is green
export function drawGel(ctx, x, y, i = 0) { disc(ctx, x, y, 2, i % 2 ? '#1f9f5c' : '#1f7fc0'); rect(ctx, x - 1, y - 1, 2, 2, i % 2 ? '#7dffb0' : '#9fe6ff'); }

export function drawGrenade(ctx, x, y) {
  disc(ctx, x, y, 4, OUTLINE); disc(ctx, x, y, 3, '#5f7a3f'); rect(ctx, x - 1, y - 3, 1, 6, '#3f552a'); rect(ctx, x - 3, y, 6, 1, '#3f552a');
  rect(ctx, x - 1, y - 7, 4, 4, OUTLINE); rect(ctx, x, y - 6, 2, 2, '#c4c9d6'); rect(ctx, x + 3, y - 6, 2, 1, GOLD);
}

// Santa, with the keyboard he should not have brought. Origin: floor.
export function drawSanta(ctx, x, y, { clock = 0, gift = true } = {}) {
  const bob = Math.sin(clock * 6) > 0 ? 1 : 0;
  for (const s of [-1, 1]) { rect(ctx, x + s * 7 - 5, y - 9, 11, 11, OUTLINE); rect(ctx, x + s * 7 - 4, y - 8, 9, 9, '#23222e'); }
  const t = y + bob;
  disc(ctx, x, t - 24, 18, OUTLINE); disc(ctx, x, t - 24, 17, '#d42a3a'); rect(ctx, x - 16, t - 15, 33, 5, OUTLINE); rect(ctx, x - 15, t - 14, 31, 3, '#23222e');
  rect(ctx, x - 4, t - 16, 9, 7, OUTLINE); rect(ctx, x - 3, t - 15, 7, 5, GOLD); rect(ctx, x - 1, t - 13, 3, 1, '#23222e');
  rect(ctx, x - 2, t - 40, 5, 25, '#ffffff'); rect(ctx, x + 2, t - 40, 1, 24, '#d8dbe8');
  disc(ctx, x, t - 47, 10, OUTLINE); disc(ctx, x, t - 47, 9, SKIN);
  disc(ctx, x, t - 40, 10, OUTLINE); disc(ctx, x, t - 40, 9, '#ffffff'); disc(ctx, x, t - 33, 5, '#ffffff'); rect(ctx, x - 6, t - 34, 3, 1, '#d8dbe8'); rect(ctx, x + 3, t - 36, 4, 1, '#d8dbe8');
  rect(ctx, x - 6, t - 46, 13, 3, '#ffffff'); rect(ctx, x - 3, t - 42, 7, 3, '#8f2f3a'); disc(ctx, x, t - 47, 2, '#f0918a');
  for (const e of [-5, 3]) { rect(ctx, x + e, t - 51, 3, 1, OUTLINE); rect(ctx, x + e + 1, t - 52, 1, 1, OUTLINE); rect(ctx, x + e - 1, t - 54, 4, 1, '#ffffff'); }
  // Hat
  for (let i = 0; i < 12; i++) { const h = 10 - Math.floor(i * 0.7); const dx = Math.floor(i * i / 16); rect(ctx, x - h + dx - 1, t - 57 - i, h * 2 + 3, 2, OUTLINE); rect(ctx, x - h + dx, t - 57 - i, h * 2 + 1, 2, '#d42a3a'); }
  disc(ctx, x + 12, t - 66, 4, OUTLINE); disc(ctx, x + 12, t - 66, 3, '#ffffff');
  rect(ctx, x - 12, t - 59, 25, 6, OUTLINE); rect(ctx, x - 11, t - 58, 23, 4, '#ffffff');
  for (const s of [-1, 1]) { limb(ctx, x + s * 15, t - 31, x + s * 21, t - 18, 9, OUTLINE); limb(ctx, x + s * 15, t - 31, x + s * 21, t - 18, 7, '#d42a3a'); disc(ctx, x + s * 21, t - 16, 4, OUTLINE); disc(ctx, x + s * 21, t - 16, 3, '#2f7a44'); }
  if (gift) drawKeyboard(ctx, x, t - 14, { bow: true });
}

export function drawSpyglass(ctx, x, y, dir) {
  const r = (dx, dy, w, h, c) => rect(ctx, dir >= 0 ? x + dx : x - dx - w + 1, y + dy, w, h, c);
  r(-1, -2, 7, 5, OUTLINE); r(5, -3, 7, 7, OUTLINE); r(0, -1, 6, 3, '#8a5a1f'); r(0, -1, 6, 1, GOLD); r(6, -2, 5, 5, GOLD); r(6, -2, 5, 1, '#fff0b8'); r(10, -1, 1, 3, '#bfe8ff');
}

// A juggling pin with one end on fire
export function drawFirePin(ctx, x, y, turn, clock) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (d) => [x + cos * d, y + sin * d];
  limb(ctx, ...at(-8), ...at(7), 5, OUTLINE); limb(ctx, ...at(1), ...at(6), 8, OUTLINE);
  limb(ctx, ...at(-7), ...at(6), 3, '#f2e3cf'); limb(ctx, ...at(1), ...at(5), 6, '#ffffff'); limb(ctx, ...at(-3), ...at(-1), 3, '#e5263c'); limb(ctx, ...at(2), ...at(3), 6, '#e5263c');
  const [fx, fy] = at(9).map(Math.round);
  const lick = Math.floor(clock * 14 + x) % 3;
  disc(ctx, fx, fy - 1, 4, '#ff5a1f'); disc(ctx, fx, fy - 2 - (lick > 1 ? 1 : 0), 3, '#ff9b3d'); disc(ctx, fx, fy - 2, 1, '#fff2b8'); rect(ctx, fx - 1 + lick, fy - 8 - lick, 2, 3, '#ff9b3d'); rect(ctx, fx - 2, fy - 6, 1, 2, '#ffd36b');
}

export function drawWhiteFlag(ctx, x, y, clock) {
  limb(ctx, x, y, x, y - 20, 3, OUTLINE); rect(ctx, x, y - 20, 1, 20, '#b98050');
  for (let i = 0; i < 13; i++) { const wave = Math.round(Math.sin(clock * 6 - i * 0.6) * 1.5 * (i / 12)); rect(ctx, x + 1 + i, y - 21 + wave, 1, 10, OUTLINE); rect(ctx, x + 1 + i, y - 20 + wave, 1, 8, i % 5 > 3 ? '#d8d3e4' : '#ffffff'); }
}

// What his own people throw, for the player. 12 x 12, around (x, y).
export const KJ_SNACKS = {
  lord(ctx, x, y) { // a turkey leg
    limb(ctx, x - 3, y + 3, x - 5, y + 5, 3, OUTLINE); disc(ctx, x + 1, y - 1, 4, OUTLINE); disc(ctx, x + 1, y - 1, 3, '#b8622c'); rect(ctx, x, y - 3, 3, 1, '#e59a55'); rect(ctx, x - 1, y - 2, 1, 2, '#e59a55'); limb(ctx, x - 2, y + 2, x - 4, y + 4, 1, '#fff6e0'); rect(ctx, x - 5, y + 4, 1, 1, '#ffffff');
  },
  juggler(ctx, x, y) { // popcorn
    rect(ctx, x - 4, y - 1, 9, 7, OUTLINE); for (let i = 0; i < 7; i++) rect(ctx, x - 3 + i, y, 1, 5, i % 2 ? '#ffffff' : '#e5263c');
    for (const [dx, dy] of [[-3, -2], [0, -3], [3, -2]]) disc(ctx, x + dx, y + dy, 2, OUTLINE); for (const [dx, dy] of [[-3, -2], [0, -3], [3, -2]]) { disc(ctx, x + dx, y + dy, 1, '#fff0c0'); rect(ctx, x + dx, y + dy, 1, 1, '#ffd24a'); }
  },
  seal(ctx, x, y) { // a coconut with a straw
    disc(ctx, x, y + 1, 5, OUTLINE); disc(ctx, x, y + 1, 4, '#7d5230'); rect(ctx, x - 3, y - 2, 7, 2, '#fff6e0'); rect(ctx, x - 2, y + 1, 1, 2, '#a87646'); limb(ctx, x + 1, y - 2, x + 3, y - 6, 1, '#ff5a5f'); rect(ctx, x - 4, y - 4, 3, 2, '#ff8ac0');
  },
};
