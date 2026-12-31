// What Mi-Cuh's cutscenes are full of: one wheel, one leash, one pigeon, a lot of roses.

import { OUTLINE, rect } from './pixels.js';
import { blob, chance, fillShape, keep, oval, poly, sculpt, stamp, tube } from './scene-kit.js';
import { STRAP } from './scene-mi-body.js';
import { loneHair } from './scene-mi-face.js';

const RUBBER = ['#14151c', '#2a2c36', '#4c5060'];
const STEEL = ['#5b6072', '#9aa1b6', '#e6eaf5'];
const boardArt = (s, look) => keep(`mi-board/${s}/${JSON.stringify(look)}`, () => sculpt(Math.round(210 * s), Math.round(90 * s), { scale: s, ...look }, ({ part, patch }) => {
  part(oval(0, 0, 34, 34), RUBBER, { deep: 7, shine: 3 });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; patch(tube([[Math.cos(a) * 29, Math.sin(a) * 29, 1.4], [Math.cos(a) * 34, Math.sin(a) * 34, 1.4]]), RUBBER[0]); }
  for (const k of [-1, 1]) { part(blob([[k * 26, -7], [k * 60, -8], [k * 90, -13], [k * 97, -6], [k * 88, 6], [k * 60, 8], [k * 26, 8]]), ['#23252f', '#3d414f', '#6d7387'], { deep: 4, shine: 2 }); part(poly([[k * 40, -12], [k * 84, -15], [k * 86, -9], [k * 40, -7]]), RUBBER, { deep: 2, shine: 1 }); }
  part(oval(0, 0, 16, 16), STEEL, { deep: 4, shine: 2 }); part(oval(0, 0, 6, 6), RUBBER, { deep: 2, shine: 1 });
}));
/** It's not a skateboard. The middle of the wheel is at (x, y); `turn` tips it, `spin` turns the wheel, `charge` is the lights. */
export function drawBoard(ctx, x, y, { s = 1, turn = 0, spin = 0, lights = true, tint, rim } = {}) {
  const art = boardArt(s, { tint, rim });
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (turn) ctx.rotate(turn);
  ctx.drawImage(art, -Math.round(art.width / 2), -Math.round(art.height / 2));
  for (let i = 0; i < 5; i++) { const a = spin + (i / 5) * Math.PI * 2; fillShape(ctx, oval(Math.cos(a) * 11, Math.sin(a) * 11, 2, 2), '#3d414f', 0, 0, s); }
  if (lights) for (const [k, c] of [[-1, '#ff4f5e'], [1, '#eafff0']]) { fillShape(ctx, oval(k * 94, -6, 4, 4), c, 0, 0, s); fillShape(ctx, oval(k * 94, -6, 2, 2), '#ffffff', 0, 0, s); }
  ctx.restore();
}

/** The leash, hanging `sag` pixels lower in the middle */
export function drawBigLeash(ctx, [x1, y1], [x2, y2], { sag = 0, wide = 4, shiver = 0, t = 0 } = {}) {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) + Math.abs(sag)) + 1;
  for (const [grow, dark] of [[1, true], [0, false]]) for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const x = Math.round(x1 + (x2 - x1) * p - wide / 2);
    const y = Math.round(y1 + (y2 - y1) * p + Math.sin(p * Math.PI) * (sag + Math.sin(t * 60) * shiver) - wide / 2);
    rect(ctx, x - grow, y - grow, wide + grow * 2, wide + grow * 2, dark ? OUTLINE : i % 14 < 3 ? '#ffd0a8' : STRAP[1]);
  }
}

// A pigeon. It has seen things. Its feet are at the bottom middle, its head near (12, -34).
export const pigeon = (look = {}) => keep(`mi-pigeon/${JSON.stringify(look)}`, () => sculpt(80, 70, { origin: [36, 62], ...look }, ({ part, patch }) => {
  for (const x of [-3, 5]) { part(tube([[x, -12, 1.2], [x, -2, 1.2]]), ['#c25a4a', '#e8806a', '#ffb09a'], { deep: 0.6 }); part(tube([[x - 3, -1, 1.1], [x + 5, -1, 1.1]]), ['#c25a4a', '#e8806a', '#ffb09a'], { deep: 0.6 }); }
  part(blob([[-30, -12], [-14, -26], [2, -32], [10, -30], [16, -20], [10, -10], [-8, -8]]), ['#5a6078', '#8a92ac', '#b9c0d6'], { deep: 4, shine: 2 });
  part(blob([[-26, -13], [-12, -24], [2, -22], [2, -14], [-12, -10]]), ['#4a4f66', '#6d7590', '#9aa2ba'], { deep: 3 }); patch(tube([[-20, -14, 1], [0, -15, 1]]), '#3a3e52');
  part(blob([[4, -26], [4, -36], [9, -43], [17, -43], [21, -37], [18, -29], [16, -20], [8, -20]]), ['#3a7a6a', '#5aa68a', '#b08ad0'], { deep: 3, shine: 2 });
  part(blob([[6, -34], [8, -42], [14, -45], [21, -41], [21, -34], [14, -31]]), ['#5a6078', '#7a829c', '#a9b0c8'], { deep: 2, shine: 1 });
  part(poly([[20, -39], [30, -35], [20, -33]]), ['#4a4048', '#8a7a78', '#c8b8b0'], { deep: 1 });
  patch(oval(16, -38, 2.6, 2.6), '#ff9a3a'); patch(oval(16.4, -38, 1.3, 1.3), OUTLINE);
}));

const ROSE = ['#8f1a29', '#e5263c', '#ff8a9c'];
export const bigRose = (i = 0) => keep(`mi-rose/${i}`, () => sculpt(44, 60, { origin: [22, 18] }, ({ part, patch }) => {
  part(tube([[0, 4, 1.8], [3, 22, 1.6], [0, 38, 1.4]]), ['#2f6a3a', '#4fae5a', '#8fe08a'], { deep: 1 }); part(blob([[2, 20], [12, 14], [14, 22], [4, 26]]), ['#2f6a3a', '#4fae5a', '#8fe08a'], { deep: 1.6 });
  part(oval(0, 0, 11, 10), ROSE, { deep: 4, shine: 2 }); patch(oval(1, -1, 6, 5), ROSE[0]); patch(oval(1, -2, 4.4, 3.4), ROSE[1]); patch(oval(1, -2, 1.8, 1.4), ROSE[0]); patch(tube([[-8, -3, 1], [-4, -7, 1.2], [2, -8, 1]]), ROSE[2]);
}));
// Petals and whole roses coming down on whoever deserved them
export function roseRain(ctx, t, { count = 26, speed = 70, stems = true, from = 0, to = 480 } = {}) {
  for (let i = 0; i < count * 2; i++) {
    const y = ((chance(i) * 300 + t * speed * (0.5 + chance(i, 1) * 0.7)) % 300) - 24;
    const x = from + chance(i, 2) * (to - from) + Math.sin(t * 2 + i) * 9;
    fillShape(ctx, oval(0, 0, 3, 1.4 + Math.abs(Math.sin(t * 4 + i)) * 1.4), ROSE[1 + (i % 2)], x, y);
  }
  if (stems) for (let i = 0; i < count; i++) {
    const y = ((chance(i, 3) * 340 + t * speed * (1.3 + chance(i, 4) * 0.6)) % 340) - 40;
    ctx.save(); ctx.translate(Math.round(from + chance(i, 5) * (to - from)), Math.round(y)); ctx.rotate(Math.round((t * 3 + i) * 2) / 2); ctx.drawImage(bigRose(), -22, -30); ctx.restore();
  }
}

// The pigeon that found a nest. (x, y) is what it stands on, `lift` how far the hair still is above it.
export function wigPigeon(ctx, x, y, s = 1, { lift = 0, blink, look = {} } = {}) {
  stamp(ctx, pigeon(look), x, y - 27 * s, { scale: s });
  const hair = loneHair(0.44 * s, look);
  ctx.drawImage(hair, Math.round(x + 12 * s - hair.width / 2), Math.round(y - 68 * s - lift));
  if (lift < 8) for (const k of [-1, 1]) { const [ex, ey] = [x + (13 + k * 5) * s, y - 38 * s]; if (blink) rect(ctx, ex - 2 * s, ey, 4 * s, 1, '#ffffff'); else { fillShape(ctx, oval(0, 0, 3, 3), '#ffffff', ex, ey, s); fillShape(ctx, oval(0.6, 0, 1.3, 1.5), OUTLINE, ex, ey, s); } }
}
