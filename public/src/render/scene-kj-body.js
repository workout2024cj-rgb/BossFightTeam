// KJ Lark from the neck down, in the units of scene-kj-face.js: his neck ends near y = 76 and his feet stand
// at y = 291, which is not far. His head is a size too big. Every pose is sculpted once and kept.

import { arm } from './scene-body.js';
import { BLUE, GOLD, RED, SKIN, drawKjFace } from './scene-kj-face.js';
import { blob, flip, keep, oval, poly, sculpt, tube } from './scene-kit.js';

const BLACK = ['#0f0e15', '#23222f', '#4a4860'];
const WHITE = ['#cfc6dd', '#f4f1fa', '#ffffff'];
const NIGHT = ['#12173a', '#1c2350', '#3a4690'];
const OLIVE = ['#36422b', '#4e5f3a', '#71854f'];
const VEST = ['#23281e', '#363e2c', '#525d42'];
const both = (shape) => [shape, flip(shape)];
const boots = ({ part }, ramp) => { for (const b of both(blob([[-36, 292], [-8, 292], [-5, 314], [-6, 330], [-48, 330], [-48, 318], [-36, 312]]))) part(b, ramp, { deep: 5, shine: 3 }); };

const BODIES = {
  lord: {
    arms: { ramp: BLUE, girth: 1, handSize: 0.95, skin: SKIN }, rest: [[-72, 140], [-60, 186]],
    cape: ({ part, patch }) => { part(blob([[-30, 74], [30, 74], [62, 130], [80, 290], [0, 304], [-80, 290], [-62, 130]]), RED, { deep: 10, shine: 4 }); for (const x of [-60, -30, 30, 60]) patch(tube([[x * 0.6, 110, 1], [x, 200, 2], [x * 1.1, 292, 2]]), RED[0]); },
    legs(tools) {
      const { part, patch } = tools;
      for (const [k, ramp] of [[-1, RED], [1, BLUE]]) {
        part(blob([[k * 34, 214], [k * 4, 214], [k * 8, 300], [k * 34, 300]]), ramp, { deep: 6 });
        for (const y of [236, 256, 276]) patch(tube([[k * 2, y, 2], [k * 40, y + 6, 2]]), GOLD[1]);
        part(oval(k * 23, 212, 25, 20), k < 0 ? BLUE : RED, { deep: 6, shine: 3 });
        for (const x of [14, 26, 38]) patch(tube([[k * x, 194, 1.6], [k * x, 230, 1.6]]), GOLD[1]);
      }
      boots(tools, BLACK);
    },
    torso({ part, patch }) {
      part(blob([[-16, 72], [16, 72], [44, 82], [54, 104], [50, 160], [58, 206], [0, 212], [-58, 206], [-50, 160], [-54, 104], [-44, 82]]), BLUE, { deep: 9, shine: 4 });
      part(poly([[-20, 78], [20, 78], [26, 140], [18, 204], [-18, 204], [-26, 140]]), RED, { deep: 5, shine: 2 });
      for (let i = -3; i < 8; i++) for (const lean of [-1, 1]) patch(tube([[-28, 84 + i * 18, 1], [28, 84 + i * 18 + lean * 30, 1]]), GOLD[1]);
      part(tube([[-52, 176, 5], [0, 182, 5.4], [52, 176, 5]]), BLACK, { deep: 2 });
      part(poly([[-10, 172], [10, 172], [10, 190], [-10, 190]]), GOLD, { deep: 3, shine: 2 });
      for (const k of [-1, 1]) for (const [x, y] of [[36, 88], [30, 104], [18, 116]]) part(oval(k * x, y, 5, 5), GOLD, { deep: 2, shine: 1.4 }); // so heavy
      part(oval(0, 122, 11, 11), GOLD, { deep: 3, shine: 2 }); patch(tube([[-3, 116, 1.5], [-3, 127, 1.5], [4, 127, 1.5]]), RED[0]);
      for (let i = -3; i <= 3; i++) part(oval(i * 7, 74 + Math.abs(i), 6, 6), WHITE, { deep: 2 }); // the ruff
    },
    cuffs: RED, puff: RED,
  },
  juggler: {
    arms: { ramp: RED, girth: 1, handSize: 1, skin: WHITE }, rest: [[-70, 142], [-58, 188]],
    cape: ({ part }) => { for (const s of both(blob([[-20, 160], [-50, 170], [-60, 270], [-46, 296], [-26, 250]]))) part(s, RED, { deep: 8, shine: 3 }); },
    legs(tools) {
      const { part, patch } = tools;
      for (const k of [-1, 1]) { part(blob([[k * 38, 192], [k * 2, 192], [k * 7, 300], [k * 34, 300]]), GOLD, { deep: 7 }); for (const x of [10, 20, 30]) patch(tube([[k * x, 190, 2.4], [k * x, 302, 2.4]]), NIGHT[1]); }
      boots(tools, BLACK);
    },
    torso({ part, patch }) {
      part(blob([[-16, 72], [16, 72], [40, 86], [36, 190], [24, 206], [-24, 206], [-36, 190], [-40, 86]]), NIGHT, { deep: 7, shine: 3 });
      part(poly([[-14, 74], [14, 74], [0, 108]]), WHITE, { deep: 3 });
      patch(poly([[0, 118], [10, 134], [0, 150], [-10, 134]]), GOLD[1], { clip: false }); patch(poly([[0, 158], [8, 171], [0, 184], [-8, 171]]), GOLD[1], { clip: false });
      for (const s of both(blob([[-20, 72], [-46, 82], [-58, 106], [-52, 160], [-46, 204], [-30, 200], [-28, 140], [-26, 100]]))) part(s, RED, { deep: 7, shine: 3 });
      for (const s of both(poly([[-22, 74], [-38, 86], [-34, 104], [-24, 128], [-20, 100]]))) part(s, NIGHT, { deep: 3, shine: 2 });
      for (const k of [-1, 1]) for (const y of [140, 160, 180]) part(oval(k * 37, y, 3.6, 3.6), GOLD, { deep: 1.4, shine: 1 });
      for (const k of [-1, 1]) { part(blob([[k * 3, 80], [k * 22, 70], [k * 25, 90], [k * 18, 96]]), GOLD, { deep: 3, shine: 2 }); part(tube([[k * 34, 82, 5], [k * 50, 88, 6], [k * 58, 98, 5]]), GOLD, { deep: 2, shine: 1.4 }); }
      part(oval(0, 82, 6, 6), RED, { deep: 2, shine: 1 });
    },
    cuffs: GOLD,
  },
  seal: {
    arms: { ramp: OLIVE, girth: 1.06, handSize: 0.95, skin: BLACK }, rest: [[-74, 140], [-62, 188]],
    cape() {},
    legs(tools) {
      const { part, patch } = tools;
      for (const k of [-1, 1]) {
        part(blob([[k * 40, 194], [k * 2, 194], [k * 5, 300], [k * 38, 300], [k * 44, 250]]), OLIVE, { deep: 7 });
        for (const [x, y, r, c] of [[14, 214, 7, 0], [30, 238, 8, 2], [16, 262, 8, 0], [30, 284, 7, 0], [12, 288, 5, 2]]) patch(oval(k * x, y, r, r * 0.6), OLIVE[c]);
        part(poly([[k * 28, 232], [k * 48, 232], [k * 47, 258], [k * 29, 258]]), VEST, { deep: 3 });
      }
      boots(tools, BLACK);
    },
    torso({ part, patch }) {
      part(blob([[-16, 72], [16, 72], [46, 84], [56, 108], [50, 160], [46, 206], [-46, 206], [-50, 160], [-56, 108], [-46, 84]]), OLIVE, { deep: 8, shine: 3 });
      part(blob([[-34, 80], [-18, 88], [18, 88], [34, 80], [44, 110], [44, 188], [-44, 188], [-44, 110]]), VEST, { deep: 7, shine: 3 });
      for (const x of [-36, -11, 14]) { part(poly([[x, 144], [x + 21, 144], [x + 21, 176], [x, 176]]), OLIVE, { deep: 4, shine: 2 }); part(poly([[x - 1, 142], [x + 22, 142], [x + 22, 152], [x - 1, 152]]), VEST, { deep: 2 }); }
      part(poly([[-36, 106], [-8, 106], [-8, 118], [-36, 118]]), ['#1a1d16', '#23281e', '#363e2c'], { deep: 1 }); for (let i = 0; i < 5; i++) patch(poly([[-33 + i * 5, 109], [-30 + i * 5, 109], [-30 + i * 5, 115], [-33 + i * 5, 115]]), '#c8d0b0'); // LARKS, if you squint
      part(oval(24, 114, 9, 9), ['#1f5a80', '#2f7fa8', '#7fcbe4'], { deep: 2 }); patch(poly([[17, 118], [24, 106], [31, 118]]), '#ffffff'); // team shark
      part(tube([[-46, 194, 5], [0, 198, 5], [46, 194, 5]]), BLACK, { deep: 2 });
      part(tube([[-12, 76, 2], [-6, 96, 2], [0, 102, 2], [6, 96, 2], [12, 76, 2]]), ['#7f8aa3', '#c4c9d6', '#ffffff'], { deep: 1 }); part(oval(1, 108, 4, 6), ['#7f8aa3', '#c4c9d6', '#ffffff'], { deep: 1 });
    },
  },
};

const short = ([x, y]) => [x, y > 200 ? 200 + (y - 200) * 0.7 : y]; // legs, as far as they go
const HEAD = 1.18;

/**
 * All of him with his eyes at (x, y). `pose` is { left: [elbow, wrist], right, fist, turn, front } as in
 * drawFigure; `face` goes to drawKjFace; `head` moves his head on his neck.
 */
export function drawBigKj(ctx, x, y, { form, s = 1, pose = {}, face = {}, head = [0, 0], tint, rim, sun, legs = true, low = 0 }) {
  const B = BODIES[form];
  const { left = B.rest, right = B.rest.map(([px, py]) => [-px, py]), fist = 'fist', turn = [0, 0], front = false } = pose;
  const [w, h] = [Math.round(380 * s), Math.round((legs ? 470 : 340) * s)];
  const warp = (point) => { const [px, py] = short(point); return [px * (1 + Math.max(0, py) * low), py]; };
  const make = (piece) => keep(`kj-body/${form}/${s}/${JSON.stringify([pose, tint, rim, sun, legs, low])}/${piece}`, () => sculpt(w, h, { origin: [w / 2, 120 * s], scale: s, tint, rim, sun, warp }, (tools) => {
    if (piece === 'body') { B.cape(tools); if (legs) B.legs(tools); B.torso(tools); }
    if ((piece === 'arms') !== front) return;
    [left, right].forEach(([elbow, wrist], i) => {
      const k = i ? 1 : -1;
      arm(tools, k, [k * 48, 96], elbow, wrist, { ...B.arms, fist: Array.isArray(fist) ? fist[i] : fist, turn: turn[i] });
      if (B.puff) { const [px, py] = [(k * 48 + elbow[0]) / 2, (96 + elbow[1]) / 2]; tools.part(oval(px, py - 4, 19, 19), B.puff, { deep: 5, shine: 3 }); for (const d of [-8, 0, 8]) tools.patch(tube([[px + d, py - 20, 1.3], [px + d * 1.3, py + 12, 1.3]]), GOLD[1]); }
      if (B.cuffs) { const [cx, cy] = [wrist[0] + (elbow[0] - wrist[0]) * 0.32, wrist[1] + (elbow[1] - wrist[1]) * 0.32]; tools.part(oval(cx, cy, 11, 10), B.cuffs, { deep: 3, shine: 2 }); }
    });
  }));
  const [px, py] = [Math.round(x - w / 2), Math.round(y - 120 * s)];
  ctx.drawImage(make('body'), px, py);
  drawKjFace(ctx, x + head[0], y + head[1] + 6 * s, { s: s * HEAD, tint, rim, sun, ...face });
  if (front) ctx.drawImage(make('arms'), px, py);
}
