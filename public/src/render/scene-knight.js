// You, larger than life: a helmet, a cape and no comment. Units: the visor is at y = 0,
// the chin of the helmet at 44, the feet at y = 420.

import { hand } from './scene-body.js';
import { blob, fillShape, flip, keep, mix, oval, poly, sculpt, tube } from './scene-kit.js';

const STEEL = ['#5b6785', '#8390b0', '#c3cde4'];
const DARK = ['#2c3350', '#3d4563', '#5b6785'];
const CLOTH = ['#6e1f2c', '#a83444', '#d5525f'];
const BRASS = ['#8a5a1f', '#d9a441', '#ffe08a'];
const both = (shape) => [shape, flip(shape)];

function helmet({ part, patch }, back) {
  part(blob([[-3, -44], [4, -60], [18, -72], [34, -66], [26, -56], [30, -44], [14, -46], [4, -38]]), CLOTH, { deep: 4, shine: 3 });
  part(blob([[-14, 36], [14, 36], [18, 54], [-18, 54]]), DARK, { deep: 3 });
  part(blob([[-30, -18], [-24, -40], [0, -48], [24, -40], [30, -18], [31, 20], [20, 42], [0, 50], [-20, 42], [-31, 20]]), STEEL, { deep: 9, shine: 5 });
  patch(blob([[-20, -30], [-12, -40], [-8, -38], [-14, -26], [-18, -8], [-22, -8]]), '#eef3ff');
  part(tube([[0, -48, 3], [0, -20, 3]]), STEEL, { deep: 1.5, shine: 1.5, edge: STEEL[0] });
  if (back) { part(tube([[-30, 16, 2.4], [0, 22, 2.4], [30, 16, 2.4]]), BRASS, { deep: 1, shine: 1 }); return; }
  part(tube([[-31, -9, 3], [0, -11, 3.4], [31, -9, 3]]), BRASS, { deep: 1.5, shine: 1.2 });
  patch(blob([[-26, -5], [0, -7], [26, -5], [25, 7], [6, 7], [3, 26], [-3, 26], [-6, 7], [-25, 7]]), '#14101c', { clip: false });
  for (const [x, y] of [[-19, 18], [-13, 24], [-19, 26], [-12, 33]]) for (const s of [-1, 1]) patch(oval(s * x, y, 1.5, 1.5), DARK[0]);
  for (const [x, y] of [[-26, -22], [26, -22], [-27, 14], [27, 14]]) patch(oval(x, y, 1.5, 1.5), STEEL[0]);
}

function torso({ part, patch }, back) {
  for (const s of both(blob([[-20, 50], [-52, 60], [-66, 110], [-74, 230], [-40, 244], [-30, 120]]))) part(s, CLOTH, { deep: 8 }); // the cape
  part(blob([[-30, 48], [30, 48], [46, 70], [40, 130], [32, 166], [-32, 166], [-40, 130], [-46, 70]]), STEEL, { deep: 11, shine: 5 });
  patch(tube([[0, 60, 1], [0, 130, 1]]), STEEL[0]);
  patch(tube([[-36, 104, 1.2], [0, 116, 1.2], [36, 104, 1.2]]), STEEL[0]);
  part(blob([[-35, 136], [35, 136], [34, 154], [-34, 154]]), CLOTH, { deep: 4, shine: 3 });
  part(blob([[18, 146], [32, 146], [36, 196], [22, 200]]), CLOTH, { deep: 4 });
  if (back) part(blob([[-34, 50], [34, 50], [58, 74], [66, 160], [74, 260], [-74, 260], [-66, 160], [-58, 74]]), CLOTH, { deep: 12, shine: 4 });
  if (back) for (const x of [-34, -8, 24]) patch(tube([[x * 0.6, 80, 1], [x, 170, 1.8], [x * 1.3, 256, 2.4]]), CLOTH[0]);
}

function shoulders({ part, patch }) {
  for (const s of both(blob([[-26, 54], [-46, 46], [-66, 58], [-70, 82], [-54, 88], [-32, 76]]))) part(s, STEEL, { deep: 7, shine: 4 });
  for (const s of both(tube([[-68, 80, 2], [-52, 85, 2], [-34, 74, 2]]))) part(s, BRASS, { deep: 1, shine: 1 });
  patch(oval(-52, 58, 6, 2.6, -0.4), '#eef3ff', { clip: false });
}

export function sword({ part, patch }, [x, y], angle, length = 210) {
  const at = (along, across) => [x + Math.cos(angle) * along - Math.sin(angle) * across, y + Math.sin(angle) * along + Math.cos(angle) * across];
  part(poly([at(16, -9), at(length - 18, -8), at(length, 0), at(length - 18, 8), at(16, 9)]), ['#7f8aa3', '#aeb8cc', '#eef3ff'], { deep: 5, shine: 3 });
  patch(poly([at(20, -2), at(length - 26, -1.5), at(length - 26, 1.5), at(20, 2)]), '#8b96b0');
  part(tube([[...at(-28, 0), 4], [...at(14, 0), 4]]), ['#4f2d1a', '#7a4a2c', '#a8703f'], { deep: 2 });
  part(tube([[...at(14, -26), 4], [...at(14, 26), 4]]), BRASS, { deep: 2, shine: 1.4 });
  part({ points: oval(...at(-32, 0), 6, 6).points }, BRASS, { deep: 2, shine: 1.4 });
}

const GLOVE = { skin: DARK };
function gauntlet(tools, from, elbow, wrist, { kind = 'fist', side = 1 } = {}) {
  tools.part(tube([[...from, 14], [...elbow, 12]]), DARK, { deep: 5 });
  tools.part(tube([[...elbow, 13], [...wrist, 11]]), STEEL, { deep: 5, shine: 3 });
  tools.part(oval(...elbow, 12, 12), STEEL, { deep: 4, shine: 2 });
  hand(tools, wrist, { ...GLOVE, kind, side, size: 1.05 });
}

function legs({ part }) {
  for (const s of both(blob([[-34, 160], [-3, 160], [-6, 250], [-10, 300], [-32, 300], [-38, 240]]))) part(s, DARK, { deep: 7 });
  for (const s of both(blob([[-36, 286], [-6, 286], [-8, 396], [-34, 396]]))) part(s, STEEL, { deep: 8, shine: 4 });
  for (const s of both(oval(-21, 284, 15, 13))) part(s, STEEL, { deep: 5, shine: 3 });
  for (const s of both(blob([[-38, 396], [-8, 394], [-6, 418], [-48, 418]]))) part(s, DARK, { deep: 6 });
}

// How he holds himself. Arms are [elbow, wrist], left arm first.
const POSES = {
  stand: { arms: [[[-70, 128], [-50, 170]], [[74, 124], [54, 158]]], blade: [[54, 158], -0.5] },
  shoulder: { arms: [[[-72, 128], [-54, 176]], [[76, 118], [40, 88]]], blade: [[42, 90], -0.95] },
  ground: { arms: [[[-66, 120], [-8, 150]], [[66, 120], [8, 138]]], blade: [[0, 146], Math.PI / 2] },
  offer: { arms: [[[-70, 128], [-52, 174]], [[72, 112], [92, 84]]], kinds: ['fist', 'point'] },
  idle: { arms: [[[-70, 128], [-54, 178]], [[70, 128], [54, 178]]] },
};

export function knightPicture({ s = 1, pose = 'idle', back = false, tint, rim, sun, full = false }) {
  const { arms, blade, kinds = ['fist', 'fist'] } = POSES[pose];
  return keep(`knight/${s}/${pose}/${back}/${JSON.stringify([tint, rim, sun, full])}`, () => sculpt(Math.round(400 * s), Math.round((full ? 520 : 340) * s), { origin: [160 * s, 90 * s], scale: s, tint, rim, sun }, (tools) => {
    if (full) legs(tools);
    if (back && blade) sword(tools, ...blade);
    if (!back) torso(tools, false);
    const draw = () => arms.forEach(([elbow, wrist], i) => gauntlet(tools, [i ? 50 : -50, 78], elbow, wrist, { side: i ? 1 : -1, kind: kinds[i] }));
    if (blade && !back) sword(tools, ...blade);
    draw();
    if (back) torso(tools, true);
    shoulders(tools);
    helmet(tools, back);
  }));
}

// Draws him with the visor at (x, y). His eyes are two lights: `look` moves them, `squint` narrows them, `happy` is
// as close as he gets to a smile.
export function drawBigKnight(ctx, x, y, { s = 1, look = [0, 0], squint = 0, happy = false, eyes = true, flipped = false, tint, ...rest }) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flipped) ctx.scale(-1, 1);
  ctx.drawImage(knightPicture({ s, tint, ...rest }), Math.round(-160 * s), Math.round(-90 * s));
  if (eyes && !rest.back) {
    for (const side of [-1, 1]) {
      const [ex, ey] = [side * 12 + look[0] * 5, 0.6 + look[1] * 3];
      const tall = 3.6 * (1 - squint);
      if (happy) { fillShape(ctx, tube([[ex - 6, ey + 2.4, 1.2], [ex, ey - 2.6, 1.5], [ex + 6, ey + 2.4, 1.2]]), '#ffd36b', 0, 0, s); continue; }
      if (tall < 0.8) { fillShape(ctx, tube([[ex - 5, ey, 0.8], [ex + 5, ey, 0.8]]), '#ffd36b', 0, 0, s); continue; }
      fillShape(ctx, oval(ex, ey, 5.6, tall + 1), mix('#ffd36b', '#14101c', 0.55), 0, 0, s);
      fillShape(ctx, oval(ex, ey, 4, tall), '#ffd36b', 0, 0, s);
      fillShape(ctx, oval(ex - 1, ey - 0.6, 1.6, tall * 0.5), '#fff6d0', 0, 0, s);
    }
  }
  ctx.restore();
}
