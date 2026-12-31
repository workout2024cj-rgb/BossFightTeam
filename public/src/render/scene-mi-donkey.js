// Mi-Cuh as a donkey, for close-ups: his head from the front, looking at you, on three bodies: on all fours from
// the side, on all fours from below, and on his hind legs. The curls, the chain and the eyes are his own.

import { OUTLINE } from './pixels.js';
import { eye } from './scene-face.js';
import { blob, fillShape, flip, keep, mix, oval, poly, sculpt, tube } from './scene-kit.js';
import { FUR, HAIR, drawEar, loneHair, ringlet, spirals, tearsOf } from './scene-mi-face.js';

export const MUZZLE = ['#a79ea6', '#ddd5da', '#f6f1f3'];
export const HOOF = ['#241f28', '#443c49', '#75697b'];
export const CHAIN = ['#7f8aa3', '#c9cfdd', '#ffffff'];
const both = (shape) => [shape, flip(shape)];

// `snout` 1 is all donkey, 0.35 is nearly somebody
const headArt = (L, snout) => keep(`donkey-head/${snout}/${JSON.stringify(L)}`, () => sculpt(Math.round(100 * L.s), Math.round(150 * L.s), { origin: [50 * L.s, 56 * L.s], scale: L.s, tint: L.tint, rim: L.rim, sun: L.sun }, ({ part, patch }) => {
  const my = 14 + 38 * snout;
  part(blob([[-27, -26], [0, -42], [27, -26], [31, 0], [25, 18 + 10 * snout], [20, my], [-20, my], [-25, 18 + 10 * snout], [-31, 0]]), FUR, { deep: 6, shine: 2 });
  patch(blob([[-7, -20], [7, -20], [9, my - 20], [-9, my - 20]]), FUR[2]);
  for (const k of [-1, 1]) patch(oval(k * 17, 0, 13, 9), '#c9c0ca'); // pale round the eyes, as donkeys are
  const wide = 18 + 10 * snout;
  part(blob([[-wide * 0.72, my - 16], [0, my - 21], [wide * 0.72, my - 16], [wide, my], [wide * 0.86, my + 13], [0, my + 18], [-wide * 0.86, my + 13], [-wide, my]]), MUZZLE, { deep: 5, shine: 2.4, edge: FUR[0] });
  for (const k of [-1, 1]) patch(blob([[k * 7, my - 7], [k * 13, my - 9], [k * 15, my - 3], [k * 9, my - 1]]), '#5d5060');
  patch(tube([[0, my + 4, 0.7], [0, my + 15, 0.7]]), MUZZLE[0]);
}));
const jawArt = (L) => keep(`donkey-jaw/${JSON.stringify(L)}`, () => sculpt(Math.round(70 * L.s), Math.round(40 * L.s), { scale: L.s, tint: L.tint, rim: L.rim, sun: L.sun }, ({ part }) => part(blob([[-20, -14], [20, -14], [19, 4], [8, 13], [-8, 13], [-19, 4]]), MUZZLE, { deep: 5, shine: 2 })));

/**
 * His head with the eyes at (x, y). open 0-3; chew: seconds, or 0; ears { turn: how far back 0-1.4, twitch, grow: one number or [left, right] };
 * lids, look, brow { up, angry } as for people; snout 1 to 0.35; hay: a straw to chew on; hair: false for a mane drawn by someone else
 */
export function drawDonkeyFace(ctx, x, y, { s = 1, open = 0, chew = 0, ears = {}, lids = 0.9, look = [0, 0], brow = {}, snout = 1, hay, hair = true, big = 1.35, wink, dizzy, tears = 0, clock = 0, grin, tint, rim, sun }) {
  const tone = (color) => (tint ? mix(color, tint[0], tint[1]) : color);
  const L = { s, tint, rim, sun };
  const draw = (shape, color, dx = 0) => fillShape(ctx, shape, tone(color), x + dx, y, s);
  const { turn = 0, grow = 1, twitch = 0 } = ears;
  for (const k of [-1, 1]) drawEar(ctx, x + k * 21 * s, y - 28 * s, s, { turn: k * (0.2 + turn) + (k > 0 ? twitch : 0), grow: Array.isArray(grow) ? grow[k > 0 ? 1 : 0] : grow, look: { tint, rim, sun } });
  const my = 14 + 38 * snout;
  const side = chew ? Math.sin(chew * 9) * 5 * s : 0;
  const drop = (open * 4.6 + (chew ? 2 + Math.cos(chew * 18) * 2 : 0) + (grin ? 3 : 0)) * (0.5 + snout * 0.5);
  ctx.drawImage(jawArt(L), Math.round(x + side - 35 * s), Math.round(y + (my + 9 + drop - 20) * s));
  if (drop > 0.5) {
    draw(blob([[-15, my + 8], [15, my + 8], [13, my + 13 + drop], [-13, my + 13 + drop]]), '#5b1f29', side * 0.6);
    if (open > 1) draw(oval(0, my + 13 + drop, 8, 3.4), '#e0777c', side * 0.6);
    draw(poly([[-11, my + 10], [11, my + 10], [10, my + 17 + Math.min(4, drop * 0.4)], [-10, my + 17 + Math.min(4, drop * 0.4)]]), '#fffaf0');
    for (const k of [-4, 0, 4]) draw(tube([[k, my + 12, 0.45], [k, my + 18, 0.45]]), '#cfc2b4');
  }
  ctx.drawImage(headArt(L, snout), Math.round(x - 50 * s), Math.round(y - 56 * s));
  if (hay) for (const [i, [ax, bx, by]] of [[10, 34, 4], [8, 30, 16], [12, 38, -4]].entries()) {
    const straw = [[ax, my + 13, 1], [(ax + bx) / 2, my + 12 + by * 0.3, 0.9], [bx, my + 11 + by + Math.sin(chew * 9 + i) * 3, 0.8]];
    draw(tube(straw.map(([a, b, r]) => [a, b, r + 1])), OUTLINE, side); draw(tube(straw), i % 2 ? '#e8b84a' : '#ffdf8a', side);
  }
  if (hair) ctx.drawImage(loneHair(s * 0.72, { tint, rim, sun }), Math.round(x - 65 * s * 0.72), Math.round(y - 86 * s));
  const { up = 0, angry = 0 } = brow;
  if (dizzy) spirals(ctx, x, y, s, clock, tone('#ffffff'));
  for (const k of [-1, 1]) {
    const lid = wink && k > 0 ? 0.05 : lids;
    if (!dizzy) {
      // Lashes first. They are longer than they need to be.
      for (const [a, b, c, d] of [[7, -4, 14, -10], [9, -2, 17, -5], [9, 0, 17, 1]]) draw(tube([[k * (17 + a), b * Math.max(0.3, lid), 1.1], [k * (17 + c), d * Math.max(0.2, lid) + (lid < 0.2 ? 5 : 0), 0.7]]), OUTLINE);
      eye(ctx, x + k * 17 * s, y, s * 1.02, k, { open: lid, look, big, iris: tone('#3f9490'), white: tone('#ffffff'), dark: OUTLINE, skin: tone(FUR[0]) });
    }
    const inner = -13 - up + angry * 4.6;
    const outer = -14 - up - angry * 1.6 + (angry < 0 ? -angry * 4 : 0);
    draw(tube([[k * 7, inner, 2.2], [k * 17, (inner + outer) / 2 - 2, 2.8], [k * 28, outer + 2, 1.3]]), HAIR[0]);
  }
  if (tears) tearsOf(ctx, x, y, s, tears, clock);
}

export function chain(tools, points, r = 2.4) {
  points.forEach(([x, y], i) => tools.part(oval(x, y, r * (i % 2 ? 1.3 : 0.9), r), CHAIN, { deep: 1, shine: 1 }));
}
export const hoof = ({ part, patch }, [x, y], size = 1) => {
  part(poly([[x - 10 * size, y - 11 * size], [x + 9 * size, y - 11 * size], [x + 14 * size, y], [x - 14 * size, y]]), HOOF, { deep: 3, shine: 2 });
  patch(tube([[x - 9 * size, y - 8 * size, 0.8], [x + 8 * size, y - 8 * size, 0.8]]), HOOF[2]);
};
const leg = (tools, hip, foot, near, bend = 6) => {
  const ramp = near ? FUR : [FUR[0], '#7f7785', FUR[1]];
  const knee = [(hip[0] + foot[0]) / 2 + bend, (hip[1] + foot[1]) / 2];
  tools.part(tube([[...hip, 17], [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2, 12], [...knee, 8.6], [foot[0], foot[1] - 14, 7]]), ramp, { deep: 5, shine: 2 });
  hoof(tools, foot);
};
const tailArt = (tools, [x, y], lift) => {
  tools.part(tube([[x, y, 4], [x - 16, y + 4 - lift * 20, 3.4], [x - 26, y + 26 - lift * 50, 3]]), FUR, { deep: 1.6 });
  for (const [dx, dy, r, way] of [[-30, 40, 9, 1], [-22, 46, 8, -1], [-28, 52, 7, 1]]) ringlet(tools, [x + dx, y + dy - lift * 66, r, way]);
};

const FEET = [[-66, 0], [-40, 0], [44, 0], [70, 0]]; // hind far, hind near, front far, front near
/** On all fours, facing right, the ground under him at (x, y). `feet` as on the battlefield, times 4. `face` goes to drawDonkeyFace. */
export function drawBigDonkey(ctx, x, y, { s = 1, feet = FEET, neck = [100, -186], tail = 0, face = {}, mane = true, flipped = false, tint, rim, sun }) {
  const [w, h] = [Math.round(380 * s), Math.round(330 * s)];
  const body = keep(`donkey-side/${s}/${JSON.stringify([feet, neck, tail, tint, rim, sun])}`, () => sculpt(w, h, { origin: [170 * s, 260 * s], scale: s, tint, rim, sun }, (tools) => {
    const { part, patch } = tools;
    tailArt(tools, [-92, -122], tail);
    leg(tools, [-58, -84], feet[0], false, -6); leg(tools, [50, -84], feet[2], false);
    part(tube([[62, -112, 30], [84, -146, 23], [neck[0] - 6, neck[1] + 16, 19]]), FUR, { deep: 8, shine: 3 });
    part(blob([[-96, -120], [-80, -146], [-40, -146], [10, -138], [62, -148], [86, -126], [82, -90], [54, -70], [0, -64], [-56, -72], [-90, -90]]), FUR, { deep: 12, shine: 4 });
    patch(blob([[-60, -80], [0, -84], [54, -80], [40, -66], [0, -60], [-50, -66]]), MUZZLE[1]);
    patch(tube([[60, -146, 2], [56, -120, 2.6], [62, -96, 1.6]]), FUR[0]); // the cross every donkey has
    leg(tools, [-54, -92], feet[1], true, -6); leg(tools, [58, -88], feet[3], true);
    if (mane) for (const k of [0, 1, 2, 3, 4]) ringlet(tools, [mixed(54, neck[0] - 22, k / 4), mixed(-150, neck[1] - 6, k / 4), 11, k % 2 ? 1 : -1]);
    chain(tools, Array.from({ length: 9 }, (_, i) => [68 + i * 4.4, -118 + Math.sin((i / 8) * Math.PI) * 14 - i * 3]));
  }));
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flipped) ctx.scale(-1, 1);
  ctx.drawImage(body, Math.round(-170 * s), Math.round(-260 * s));
  drawDonkeyFace(ctx, neck[0] * s, neck[1] * s, { s: s * 0.92, tint, rim, sun, ...face });
  ctx.restore();
}
const mixed = (a, b, p) => a + (b - a) * p;

// Seen from about the height of his hooves. Eyes at (0, 0), the ground at y = 300.
export function drawHeroDonkey(ctx, x, y, { s = 1, face = {}, head = [0, 0], step = 0, tint, rim, sun }) {
  const [w, h] = [Math.round(300 * s), Math.round(420 * s)];
  const body = keep(`donkey-hero/${s}/${step}/${JSON.stringify([tint, rim, sun])}`, () => sculpt(w, h, { origin: [w / 2, 90 * s], scale: s, tint, rim, sun }, (tools) => {
    const { part, patch } = tools;
    for (const k of [-1, 1]) { part(tube([[k * 40, 150, 24], [k * 50, 220, 13], [k * 46, 282, 10]]), [FUR[0], '#7f7785', FUR[1]], { deep: 7 }); hoof(tools, [k * 48, 296], 1.2); }
    part(blob([[-30, 20], [30, 20], [60, 70], [72, 130], [58, 180], [0, 196], [-58, 180], [-72, 130], [-60, 70]]), FUR, { deep: 12, shine: 4 });
    patch(blob([[-22, 70], [22, 70], [34, 130], [0, 172], [-34, 130]]), FUR[2]);
    for (const k of [-1, 1]) { const up = k > 0 ? step * 14 : 0; part(tube([[k * 34, 146, 25], [k * 34, 196, 17], [k * 32, 236 - up, 14], [k * 34, 290 - up, 12]]), FUR, { deep: 7, shine: 3 }); part(oval(k * 33, 228 - up, 16, 13), FUR, { deep: 4, shine: 2, edge: FUR[0] }); hoof(tools, [k * 35, 310 - up], 1.6); }
    chain(tools, Array.from({ length: 13 }, (_, i) => [-42 + i * 7, 78 + Math.sin((i / 12) * Math.PI) * 30]), 3);
  }));
  ctx.drawImage(body, Math.round(x - w / 2), Math.round(y - 90 * s));
  drawDonkeyFace(ctx, x + head[0], y + head[1], { s, tint, rim, sun, ...face });
}

const ARMS = [[[-58, 118], [-66, 160]], [[58, 118], [66, 160]]];
/** On his hind legs. Eyes at (x, y), hooves on the ground at y = 262. arms: [elbow, hoof] each, spread: how wide he stands. */
export function drawUpright(ctx, x, y, { s = 1, face = {}, head = [0, 0], arms = ARMS, knees = 0, front = false, legs = true, tint, rim, sun }) {
  const [w, h] = [Math.round(320 * s), Math.round(400 * s)];
  const make = (piece) => keep(`donkey-up/${s}/${piece}/${JSON.stringify([arms, knees, front, legs, tint, rim, sun])}`, () => sculpt(w, h, { origin: [w / 2, 110 * s], scale: s, tint, rim, sun }, (tools) => {
    const { part, patch } = tools;
    const limbs = () => arms.forEach(([elbow, wrist], i) => {
      const k = i ? 1 : -1;
      part(tube([[k * 34, 90, 15], [...elbow, 11], [...wrist, 9]]), FUR, { deep: 5, shine: 2 });
      const a = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
      const at = (d, o) => [wrist[0] + Math.cos(a) * d - Math.sin(a) * o, wrist[1] + Math.sin(a) * d + Math.cos(a) * o];
      part(poly([at(4, -10), at(4, 10), at(20, 13), at(20, -13)]), HOOF, { deep: 3, shine: 2 });
    });
    if (piece === 'body') {
      tailArt(tools, [-40, 176], 0.2);
      if (legs) for (const k of [-1, 1]) { part(tube([[k * 24, 178, 22], [k * (34 + knees), 212, 13], [k * 26, 250, 9]]), FUR, { deep: 6, shine: 2 }); hoof(tools, [k * 28, 264], 1.1); }
      part(blob([[-20, 40], [20, 40], [42, 82], [46, 130], [42, 180], [0, 204], [-42, 180], [-46, 130], [-42, 82]]), FUR, { deep: 10, shine: 3 });
      patch(blob([[-18, 82], [18, 82], [30, 130], [24, 178], [0, 192], [-24, 178], [-30, 130]]), MUZZLE[1]); patch(blob([[8, 88], [18, 84], [30, 130], [24, 178], [6, 190], [20, 140]]), MUZZLE[0], { dither: true });
      chain(tools, Array.from({ length: 11 }, (_, i) => [-30 + i * 6, 74 + Math.sin((i / 10) * Math.PI) * 26]), 2.6);
    }
    if ((piece === 'arms') === front) limbs();
  }));
  const [px, py] = [Math.round(x - w / 2), Math.round(y - 110 * s)];
  ctx.drawImage(make('body'), px, py);
  drawDonkeyFace(ctx, x + head[0], y + head[1], { s: s * 0.94, tint, rim, sun, ...face });
  if (front) ctx.drawImage(make('arms'), px, py);
}
