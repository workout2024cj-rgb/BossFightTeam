// Mi-Cuh from the neck down, in the units of scene-mi-face.js: his neck ends near y = 76, his hips are at 205 and
// his feet at 410. Camouflage, a tuxedo with a backpack for toddlers, and what he has trained eleven years for.
// Every pose is sculpted once and kept. His girlfriend is built the same way, in scene-mi-girlfriend.js.

import { arm } from './scene-body.js';
import { blob, chance, flip, keep, oval, poly, sculpt, tube } from './scene-kit.js';
import { chain } from './scene-mi-donkey.js';
import { SKIN, drawMiFace } from './scene-mi-face.js';

const NAVY = ['#1c2750', '#2f3f78', '#5468ab'];
const CAMO = ['#55613f', '#7a8760', '#a3ae86'];
const CLOTH = ['#a2a5b6', '#cdd0db', '#f0f2f8'];
const BLACK = ['#0f0e18', '#232232', '#4d4b6b'];
const WHITE = ['#c9c6da', '#f4f3fa', '#ffffff'];
export const STRAP = ['#b03228', '#ff5a4a', '#ffa596'];
const VIOLET = ['#5f2499', '#8d3fd0', '#c98aff'];
const TIGHTS = ['#d3b8cc', '#f6e8f2', '#ffffff'];
const SLIPPER = ['#d9709c', '#ff9fc4', '#ffd3e4'];
const TULLE = [['#c4608f', '#e98abb', '#ffb6d8'], ['#d977ab', '#ff9fd0', '#ffd0e8'], ['#e9b8d2', '#fff0f8', '#ffffff']];
const both = (shape) => [shape, flip(shape)];

// A shoe on the end of a leg. `toe`: 0 faces you, -1 or 1 points sideways, 'point' follows the shin
export function shoe({ part, patch }, [kx, ky], [x, y], toe, ramp, { sole, ribbon } = {}) {
  if (toe === 'point') {
    const a = Math.atan2(y - ky, x - kx);
    const at = (d, o, r) => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o, r];
    part(tube([at(-2, 0, 8), at(12, 0, 8.5), at(30, 0, 4)]), ramp, { deep: 3, shine: 2 });
    if (ribbon) for (const d of [-10, -20]) patch(tube([at(d, -8, 1.4), at(d + 5, 8, 1.4)]), ramp[1], { clip: false });
    return;
  }
  const shape = toe ? [[x - toe * 13, y - 8], [x + toe * 10, y - 10], [x + toe * 22, y + 2], [x + toe * 38, y + 8], [x + toe * 38, y + 18], [x - toe * 14, y + 18]] : [[x - 11, y - 8], [x + 11, y - 8], [x + 16, y + 10], [x + 14, y + 18], [x - 14, y + 18], [x - 16, y + 10]];
  part(blob(shape), ramp, { deep: 4, shine: 2 });
  if (sole) patch(poly([[x - 40, y + 13], [x + 40, y + 13], [x + 40, y + 22], [x - 40, y + 22]]), sole);
}

const TUTU = [[104, 214, 16, 0], [112, 206, 15, 1], [98, 198, 14, 2]];
// Seen a little from above, so that nobody has to wonder
function tutu({ part, patch }) {
  TUTU.forEach(([wide, y, deep, ramp]) => {
    const edge = Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * Math.PI * 2; const f = i % 2 ? 1.06 : 0.95; return [Math.cos(a) * wide * f, y + Math.sin(a) * deep * f + (Math.abs(Math.cos(a)) ** 3) * 10]; });
    part(poly(edge), TULLE[ramp], { deep: 4, shine: 2 });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + 0.1; patch(tube([[Math.cos(a) * 34, y - 2 + Math.sin(a) * 4, 0.6], [Math.cos(a) * wide * 0.94, y + Math.sin(a) * deep * 0.94 + (Math.abs(Math.cos(a)) ** 3) * 10, 0.6]]), TULLE[ramp][i % 2 ? 0 : 2]); }
  });
}

const REST = [[-68, 146], [-60, 200]];
const FORMS = {
  wheel: {
    arms: { ramp: NAVY, girth: 1.02, handSize: 0.95, skin: SKIN }, leg: [20, 16, 14, CLOTH], shoes: [WHITE, { sole: '#9da1b4' }],
    torso(tools) {
      const { part, patch } = tools;
      part(blob([[-15, 74], [15, 74], [42, 84], [48, 108], [42, 160], [40, 208], [-40, 208], [-42, 160], [-48, 108], [-42, 84]]), NAVY, { deep: 7, shine: 3 });
      // Camouflage. You can still see him.
      for (const s of both(blob([[-17, 76], [-44, 82], [-55, 108], [-50, 160], [-49, 204], [-8, 206], [-6, 150], [-10, 108]]))) {
        part(s, CAMO, { deep: 7, shine: 3 });
        for (let i = 0; i < 16; i++) { const [x, y] = [(chance(i) - 0.5) * 110, 84 + chance(i, 1) * 118]; patch(blob([[x - 11, y], [x - 3, y - 6], [x + 9, y - 3], [x + 12, y + 4], [x, y + 6]]), ['#4c5a3e', '#3a4632', '#6a5238', '#93a078'][i % 4]); }
      }
      for (const k of [-1, 1]) { part(poly([[k * 16, 152], [k * 40, 152], [k * 39, 180], [k * 17, 180]]), CAMO, { deep: 3, shine: 2 }); patch(oval(k * 28, 157, 2, 2), '#e8d9a8'); }
      for (let y = 112; y < 200; y += 9) patch(tube([[-8, y, 1.1], [-8, y + 4, 1.1]]), '#d9cfae', { clip: false });
      chain(tools, Array.from({ length: 11 }, (_, i) => [-20 + i * 4, 82 + Math.sin((i / 10) * Math.PI) * 26]), 2.2);
    },
  },
  tux: {
    arms: { ramp: BLACK, girth: 1, handSize: 0.95, skin: SKIN }, leg: [18, 14, 12, BLACK], shoes: [BLACK, {}],
    torso({ part, patch }) {
      part(blob([[-15, 74], [15, 74], [44, 84], [53, 108], [46, 160], [48, 214], [-48, 214], [-46, 160], [-53, 108], [-44, 84]]), BLACK, { deep: 8, shine: 3 });
      part(poly([[-17, 75], [17, 75], [0, 158]]), WHITE, { deep: 3, shine: 1 });
      for (const y of [112, 126, 140]) patch(oval(0, y, 1.6, 1.6), BLACK[1]);
      for (const s of both(poly([[-17, 74], [-34, 84], [-28, 108], [-32, 112], [-2, 160], [-14, 110]]))) part(s, ['#0a0912', '#363450', '#6d6a94'], { deep: 3, shine: 2 });
      for (const y of [172, 188]) part(oval(0, y, 3, 3), BLACK, { deep: 1, shine: 1 });
      part(poly([[-38, 122], [-22, 118], [-26, 134], [-34, 134]]), ['#a02038', '#e5486a', '#ff9aae'], { deep: 2 }); // her idea
      // The bow is plaid. That was his.
      for (const s of both(blob([[-2, 86], [-24, 76], [-27, 88], [-23, 100], [-2, 92]]))) { part(s, ['#7d1424', '#c42a3b', '#e8636e'], { deep: 3, shine: 2 }); for (const x of [-20, -11, 11, 20]) patch(tube([[x, 72, 1.6], [x, 104, 1.6]]), '#2f7a4a'); patch(tube([[-28, 88, 1.3], [28, 88, 1.3]]), '#f0d070'); }
      part(oval(0, 89, 5, 6), ['#7d1424', '#c42a3b', '#e8636e'], { deep: 2, shine: 1 });
    },
  },
  recital: {
    arms: { ramp: VIOLET, girth: 0.9, handSize: 0.88, skin: SKIN }, leg: [17, 13, 9.5, TIGHTS], shoes: [SLIPPER, { ribbon: true }],
    torso({ part, patch }) {
      part(blob([[-15, 76], [15, 76], [40, 84], [48, 104], [36, 160], [36, 206], [-36, 206], [-36, 160], [-48, 104], [-40, 84]]), VIOLET, { deep: 8, shine: 3 });
      patch(blob([[-17, 74], [17, 74], [10, 88], [0, 92], [-10, 88]]), SKIN[1]);
      patch(tube([[-17, 76, 1.4], [-10, 89, 1.4], [0, 93, 1.4], [10, 89, 1.4], [17, 76, 1.4]]), '#ffd0f4');
      for (let i = 0; i < 40; i++) patch(oval((chance(i) - 0.5) * 84, 98 + chance(i, 1) * 100, i % 5 ? 1 : 1.8, i % 5 ? 1 : 1.8), ['#ffffff', '#ffd0f4', '#8ff0ff', '#e0b8ff'][i % 4]);
    },
    skirt: tutu,
  },
};
// The backpack goes under his arms and over his dignity
FORMS.couple = {
  ...FORMS.tux,
  cape({ part, patch }) {
    part(blob([[-52, 86], [0, 70], [52, 86], [70, 130], [66, 190], [-66, 190], [-70, 130]]), STRAP, { deep: 7, shine: 4 });
    for (const s of both(oval(-56, 84, 14, 14))) { part(s, ['#c4901c', '#ffd36b', '#fff0b8'], { deep: 4, shine: 2 }); } for (const k of [-1, 1]) patch(oval(k * 56, 85, 6, 6), '#e58a4a', { clip: false }); // it has little ears
  },
  torso(tools) {
    FORMS.tux.torso(tools);
    const { part, patch } = tools;
    for (const k of [-1, 1]) { part(tube([[k * 33, 80, 5], [k * 37, 116, 5], [k * 38, 170, 5]]), STRAP, { deep: 2, shine: 1.4 }); patch(tube([[k * 35, 92, 0.8], [k * 38, 166, 0.8]]), '#ffd0a8'); }
    part(tube([[-38, 146, 4], [0, 150, 4], [38, 146, 4]]), STRAP, { deep: 2, shine: 1 });
    part(poly([[-12, 141], [12, 141], [12, 159], [-12, 159]]), ['#c4901c', '#ffd36b', '#fff0b8'], { deep: 3, shine: 2 });
    patch(oval(-4, 148, 1.6, 2), '#14101c'); patch(oval(4, 148, 1.6, 2), '#14101c'); patch(tube([[-4, 154, 0.7], [0, 155.6, 0.8], [4, 154, 0.7]]), '#14101c');
  },
};

const LEGS = [[[-20, 304], [-22, 392], -1], [[20, 304], [22, 392], 1]];
/** Builds a drawer for somebody. `forms` are the clothes, `face(ctx, x, y, options)` is the head. */
export const person = (forms, face, headSize) =>
  /**
   * Eyes at (x, y). pose: { left: [elbow, wrist], right, fist, turn, front: arms before the face, legs: [[knee, ankle, toe] x 2], reach: arms behind the body }
   */
  (ctx, x, y, { form, s = 1, pose = {}, face: look = {}, head = [0, 0], legs = true, low = 0, tint, rim, sun }) => {
    const B = forms[form];
    const { left = REST, right = REST.map(([px, py]) => [-px, py]), fist = 'fist', turn = [0, 0], front = false, legs: stand = LEGS } = pose;
    const [w, h] = [Math.round(430 * s), Math.round((legs ? 590 : 370) * s)];
    const warp = low ? ([px, py]) => [px * (1 + Math.max(0, py) * low), py] : undefined;
    const make = (piece) => keep(`mi-body/${form}/${s}/${JSON.stringify([pose, tint, rim, sun, legs, low])}/${piece}`, () => sculpt(w, h, { origin: [w / 2, 130 * s], scale: s, tint, rim, sun, warp }, (tools) => {
      if (piece === 'body') {
        B.cape?.(tools);
        const [hip, knee, ankle, ramp] = B.leg;
        if (legs) stand.forEach(([k, a, toe], i) => {
          const from = [(i ? 1 : -1) * 19, 206];
          if (B.feet) B.feet(tools, a, toe); else shoe(tools, k, a, toe, ...B.shoes);
          tools.part(tube([[...from, hip], [(from[0] + k[0]) / 2, (from[1] + k[1]) / 2, (hip + knee) / 2 + 1], [...k, knee], [(k[0] + a[0]) / 2, (k[1] + a[1]) / 2, (knee + ankle) / 2 + 1], [...a, ankle]]), ramp, { deep: 6, shine: 2.4 });
        });
        B.torso(tools); B.skirt?.(tools);
      }
      if ((piece === 'arms') !== front) return;
      [left, right].forEach(([elbow, wrist], i) => arm(tools, i ? 1 : -1, [(i ? 1 : -1) * (B.wide ?? 44), 98], elbow, wrist, { ...B.arms, fist: Array.isArray(fist) ? fist[i] : fist, turn: turn[i] }));
    }));
    const [px, py] = [Math.round(x - w / 2), Math.round(y - 130 * s)];
    ctx.drawImage(make('body'), px, py);
    face(ctx, x + head[0], y + head[1] + 11 * s, { s: s * headSize, tint, rim, sun, ...look });
    if (front) ctx.drawImage(make('arms'), px, py);
  };

/** form: 'wheel' | 'tux' | 'couple' | 'recital'. He goes bald for the last one. */
const draw = person(FORMS, drawMiFace, 1.1);
export const drawBigMi = (ctx, x, y, { face = {}, ...rest }) => draw(ctx, x, y, { ...rest, face: { bald: rest.form === 'recital', ...face } });
