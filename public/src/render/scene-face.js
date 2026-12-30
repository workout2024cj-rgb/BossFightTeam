// Christian's face for close-ups, at any size: the same curls, grey-blue eyes and pout as his
// portrait. The head is sculpted once; eyes, brows and mouth are drawn live.
// Units: his eyes are at y = 0, his chin at 50, the top of his hair near -62.

import { OUTLINE } from './pixels.js';
import { blob, chance, fillShape, flip, keep, mix, oval, poly, sculpt, tube } from './scene-kit.js';

export const SKIN = ['#d0917b', '#f0c3a8', '#ffdcc6'];
export const HAIR = ['#33201a', '#4b3222', '#7a5539'];
export const FUR = ['#4b3529', '#6e5240', '#94725a'];
export const GOLD = ['#c47a18', '#ffb52e', '#ffe08a'];
const PALE = ['#c48f86', '#eac0ab', '#fbdccb']; // no sun since spring
const GLINT = '#a07a55';
const NECK = { chud: 68, alpha: 78, bestie: 72 }; // where it disappears into his clothes

const CURLS = [
  [-37, 0, 8], [37, 0, 8], [-39, -14, 10], [39, -14, 10], [-34, -31, 12], [34, -31, 12], [-19, -45, 13], [20, -45, 13], [0, -51, 13],
  [-25, -23, 9], [26, -23, 9], [-9, -32, 11], [11, -33, 11], [-18, -21, 6], [2, -23, 7], [18, -22, 6],
];

function curls({ part, patch }, list, line) {
  for (const [x, y, r] of list) part(oval(x, y, r + 1, r + 1), HAIR[0], { line });
  list.forEach(([x, y, r], i) => {
    const side = chance(i) > 0.5 ? 1 : -1;
    part(oval(x, y, r, r), HAIR, { deep: r * 0.55, shine: r * 0.18, line: 1, edge: HAIR[0] });
    // One curl of hair winding into the middle
    const spiral = Array.from({ length: 9 }, (_, k) => { const a = -2.4 + k * 0.62; const d = r * (0.72 - k * 0.07); return [x + side * Math.cos(a) * d, y + Math.sin(a) * d, r * 0.09]; });
    patch(tube(spiral), HAIR[2]);
    patch(tube(spiral.slice(1, 3)), GLINT);
  });
}

function humanHead(form, jaw) {
  return (tools) => {
    const { part, patch } = tools;
    const skin = form === 'chud' && jaw < 0.5 ? PALE : SKIN;
    const j = (narrow, wide) => narrow + (wide - narrow) * jaw;
    const line = 1;
    const soft = form === 'chud' ? 6 : 2;
    // Neck and ears
    const end = NECK[form];
    part(blob([[-j(16, 28), 28], [j(16, 28), 28], [j(18, 36), end - 8], [j(10, 24), end], [-j(10, 24), end], [-j(18, 36), end - 8]]), [skin[0], skin[0], skin[1]], { deep: 5, line });
    patch(tube([[-j(11, 26), end - 1, 1.6], [j(11, 26), end - 1, 1.6]]), skin[0], { clip: false });
    if (jaw > 0.5) for (const s of [-1, 1]) patch(tube([[s * 22, 50, 1.4], [s * 13, 62, 2], [s * 6, end - 4, 2]]), skin[1]);
    for (const ear of [blob([[-33, -4], [-40, -7], [-42, 3], [-38, 15], [-32, 15]])]) for (const e of [ear, flip(ear)]) part(e, skin, { deep: 3, line });
    // The face itself, from soft to all jaw
    part(blob([[-32, -24], [0, -42], [32, -24], [33, 4], [j(soft + 27, 35), 26], [j(soft + 18, 33), j(42, 43)], [j(9, 20), j(51, 54)], [-j(9, 20), j(51, 54)], [-j(soft + 18, 33), j(42, 43)], [-j(soft + 27, 35), 26], [-33, 4]]), skin, { deep: 5, shine: 2, line });
    if (jaw > 0.6) { patch(tube([[0, 48, 0.8], [0, 53, 0.8]]), skin[0]); for (const s of [-1, 1]) patch(tube([[s * 29, 14, 0.6], [s * 25, 26, 1.6], [s * 19, 33, 0.6]]), skin[0]); }
    // Cheeks and nose
    for (const s of [-1, 1]) patch(oval(s * 21, 19, 7, 3.6), form === 'bestie' ? '#f5a09a' : '#eaa795', { dither: form !== 'bestie' });
    patch(blob([[1, -4], [5, 6], [8, 15], [4, 19], [-5, 19], [-7, 16], [2, 15]]), skin[0]);
    patch(blob([[-3, 0], [2, 0], [4, 13], [1, 16], [-4, 15]]), skin[1]);
    patch(oval(-1, 13, 2.2, 1.6), skin[2]);
    for (const s of [-1, 1]) patch(oval(s * 4, 18.4, 1.6, 0.9), '#a1604f');
    patch(tube([[0, 22, 0.5], [0, 25, 0.5]]), skin[0]);
    if (form === 'chud' && jaw < 0.5) for (const s of [-1, 1]) { patch(blob([[s * 7, 8], [s * 15, 11], [s * 23, 7], [s * 15, 14]]), '#b98f9c'); }
    curls(tools, CURLS, line);
    if (form === 'chud') headset(tools);
    if (form === 'alpha') band(tools);
  };
}

function headset({ part, patch }) {
  const plastic = ['#0f0e15', '#23222f', '#4a4860'];
  part(tube([[-42, 0, 3], [-41, -32, 3.4], [-24, -58, 4], [0, -66, 4.4], [24, -58, 4], [41, -32, 3.4], [42, 0, 3]]), plastic, { deep: 2, shine: 1.5 });
  for (const s of [-1, 1]) {
    part(blob([[s * 36, -12], [s * 48, -13], [s * 53, 4], [s * 48, 22], [s * 36, 21], [s * 33, 4]]), plastic, { deep: 4, shine: 2 });
    patch(blob([[s * 42, -5], [s * 47, -4], [s * 48, 12], [s * 42, 13]]), '#8fe08a');
    patch(blob([[s * 43, -2], [s * 45, -2], [s * 45, 8], [s * 43, 8]]), '#d8ffd0');
  }
  part(tube([[-44, 20, 1.6], [-40, 36, 1.6], [-26, 42, 1.6]]), plastic, { deep: 1, shine: 1 });
  part(oval(-20, 42, 6, 4.4), ['#0b0a10', '#15141c', '#3a3950'], { deep: 2, shine: 1 });
}

function band({ part }) {
  part(blob([[-36, -22], [-18, -27], [0, -28], [18, -27], [36, -22], [36, -11], [18, -16], [0, -17], [-18, -16], [-36, -11]]), GOLD, { deep: 2, shine: 2 });
}

const wolfHead = (droop) => (tools) => {
  const { part, patch } = tools;
  for (const s of [-1, 1]) {
    if (droop) { // sorry about the pouncing
      part(blob([[s * 22, -40], [s * 48, -42], [s * 74, -22], [s * 77, -10], [s * 48, -12], [s * 30, -18]]), FUR, { deep: 6 });
      patch(blob([[s * 42, -34], [s * 56, -30], [s * 68, -17], [s * 48, -19]]), '#b98078');
      continue;
    }
    part(blob([[s * 14, -36], [s * 34, -78], [s * 40, -80], [s * 45, -40], [s * 40, -18]]), FUR, { deep: 6 });
    patch(blob([[s * 25, -40], [s * 35, -66], [s * 38, -42], [s * 34, -28]]), '#b98078');
  }
  // Neck ruff and cheek tufts
  part(poly([[-34, 24], [34, 24], [50, 60], [40, 58], [44, 74], [32, 70], [30, 88], [-30, 88], [-32, 70], [-44, 74], [-40, 58], [-50, 60]]), FUR, { deep: 6 });
  part(poly([[-30, -30], [30, -30], [40, -8], [50, 2], [42, 6], [52, 18], [42, 20], [48, 34], [36, 34], [30, 48], [14, 56], [-14, 56], [-30, 48], [-36, 34], [-48, 34], [-42, 20], [-52, 18], [-42, 6], [-50, 2], [-40, -8]]), FUR, { deep: 6, shine: 3 });
  for (const s of [-1, 1]) {
    for (const [x, y] of [[36, 6], [38, 20], [33, 34]]) patch(poly([[s * x, y], [s * (x + 9), y + 4], [s * (x - 2), y + 5]]), FUR[2]);
    patch(blob([[s * 4, -9], [s * 16, -14], [s * 30, -8], [s * 28, 8], [s * 14, 9], [s * 5, 4]]), FUR[0]);
  }
  curls(tools, CURLS.slice(4), 1); // the hair survived the change
};
const RUFF = blob([[-14, 6], [0, 2], [14, 6], [20, 22], [18, 38], [8, 46], [-8, 46], [-18, 38], [-20, 22]]);

// `jaw` 0 to 1 is how far a chud has become an Alpha
function headPicture({ form, s = 1, jaw = form === 'alpha' ? 1 : 0, droop = false, tint, rim, sun }) {
  const key = `head/${form}/${droop}/${s}/${jaw}/${tint ?? ''}/${rim ? Object.values(rim).join() : ''}/${sun ?? ''}`;
  return keep(key, () => sculpt(Math.round(160 * s), Math.round(180 * s), { origin: [80 * s, 88 * s], scale: s, tint, rim, sun }, form === 'wolf' ? wolfHead(droop) : humanHead(form, jaw)));
}

const EYE = blob([[-9, 1], [-6, -4], [0, -5.5], [6, -4], [9, 0], [6, 4], [0, 5], [-6, 4]]);
// Draws one eye; `open` is 0 (shut) to 1.4 (staring)
export function eye(ctx, x, y, s, side, { open, look, iris, white, dark, skin, beast, big = 1 }) {
  const wide = 9 * s;
  if (open < 0.12) return fillShape(ctx, tube([[-9, 0, 0.9], [0, 2.4, 1.2], [9, 0, 0.9]]), dark, x, y, s);
  const tall = EYE.points.map(([px, py]) => [px, py * open]);
  fillShape(ctx, { points: tall.map(([px, py]) => [px * 1.14, py * 1.3 - 0.4]) }, dark, x, y, s);
  fillShape(ctx, { points: tall }, white, x, y, s);
  ctx.save();
  ctx.beginPath();
  const reach = 5.2 * s * open;
  ctx.rect(Math.round(x - wide), Math.round(y - reach), Math.round(wide * 2), Math.round(reach * 1.9));
  ctx.clip();
  const [ix, iy] = [x + look[0] * 4 * s, y + look[1] * 3 * s];
  const r = 4.6 * big;
  fillShape(ctx, oval(0, 0, r + 0.7, r + 0.7), dark, ix, iy, s);
  fillShape(ctx, oval(0, 0, r, r), iris, ix, iy, s);
  if (!beast) fillShape(ctx, oval(0, 1.8, r * 0.7, r * 0.45), mix(iris, '#ffffff', 0.35), ix, iy, s);
  fillShape(ctx, beast ? oval(0, 0, 1.2 * big, r * 0.95) : oval(0, 0, r * 0.45, r * 0.45), dark, ix, iy, s);
  fillShape(ctx, oval(-1.6 * big, -1.8 * big, 1.3 * big, 1.3 * big), '#ffffff', ix, iy, s);
  if (big > 1.2) fillShape(ctx, oval(1.9 * big, 1.6 * big, 0.8 * big, 0.8 * big), '#ffffff', ix, iy, s);
  ctx.restore();
  // The heavy upper lid
  fillShape(ctx, tube([[-9.5, -0.5 * open, 1], [-5, -4.6 * open, 1.4], [0, -6 * open, 1.5], [6, -4.6 * open, 1.4], [10, -0.6 * open, 1]]), dark, x, y, s);
  if (skin) fillShape(ctx, tube([[-6, -8 * open - 0.5, 0.5], [0, -9.4 * open - 0.5, 0.6], [7, -8 * open - 0.5, 0.5]]), skin, x, y, s);
}

function tears(ctx, x, y, s, amount, clock) {
  for (const side of [-1, 1]) {
    const run = Math.min(1, amount) * 40;
    fillShape(ctx, tube([[side * 17, 5, 1.6], [side * 20, 5 + run * 0.6, 1.5], [side * 21, 5 + run, 2.2]]), '#8fd8ff', x, y, s);
    fillShape(ctx, tube([[side * 17 - 0.5, 6, 0.5], [side * 20 - 0.5, 5 + run * 0.6, 0.5]]), '#e4f7ff', x, y, s);
    const drop = (clock * 1.3 + (side > 0 ? 0.5 : 0)) % 1;
    if (amount > 0.9) fillShape(ctx, oval(side * 21, 46 + drop * 40, 2, 2.8), '#8fd8ff', x, y, s);
  }
}

// `open` 0 to 3 is how loud he is right now; `mood` is what his mouth does between words
function mouth(ctx, x, y, s, { open, mood, dark, jaw, tone }) {
  const my = 33 + jaw * 2;
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  const smile = mood === 'smile' ? 1 : 0;
  if (mood === 'grit') {
    draw(blob([[-15, my - 4], [0, my - 6], [15, my - 4], [16, my + 4], [0, my + 7], [-16, my + 4]]), OUTLINE);
    draw(blob([[-13, my - 3], [0, my - 4], [13, my - 3], [14, my + 3], [0, my + 5], [-14, my + 3]]), '#fbf6ea');
    for (let i = -2; i < 3; i++) draw(tube([[i * 5, my - 4, 0.4], [i * 5, my + 5, 0.4]]), '#b8aeb0');
    return draw(tube([[-14, my, 0.4], [14, my, 0.4]]), '#b8aeb0');
  }
  if (mood === 'wobble' && open < 1) {
    draw(tube([[-10, my + 3, 1.2], [-5, my - 1, 1.3], [0, my + 1, 1.3], [5, my - 1, 1.3], [10, my + 3, 1.2]]), '#8f4547');
    draw(tube([[-6, my + 5, 1], [6, my + 5, 1]]), '#de8b86');
    return;
  }
  if (open < 1) {
    if (smile) {
      draw(blob([[-15, my - 5], [-6, my - 1], [0, my], [6, my - 1], [15, my - 5], [10, my + 5], [0, my + 9], [-10, my + 5]]), '#8f4547');
      draw(blob([[-12, my - 3], [0, my + 1], [12, my - 3], [8, my + 3], [0, my + 5], [-8, my + 3]]), '#fbf6ea');
      return;
    }
    // The pout. It is not a mood, it is his face.
    const smirk = mood === 'smirk' ? 3 : 0;
    draw(blob([[-11, my], [-4, my - 4], [0, my - 2.6], [4, my - 4], [11, my - smirk], [0, my + 1.4]]), '#c76c6a');
    draw(blob([[-10, my + 0.6], [0, my + 1.4], [10, my + 0.4 - smirk], [6, my + 6], [0, my + 7], [-6, my + 6]]), '#de8b86');
    draw(tube([[-11.5, my, 0.8], [-3, my + 0.6, 0.8], [0, my, 0.8], [3, my + 0.6, 0.8], [12, my - smirk, 0.8]]), '#8f4547');
    draw(tube([[-3, my + 4, 0.6], [3, my + 4, 0.6]]), '#f3b3aa');
    return;
  }
  const w = [0, 9, 11, 13][open] + smile * 3;
  const h = [0, 4, 8, 13][open];
  draw(blob([[-w - 2, my - 3 - smile * 3], [-w * 0.4, my - 6], [0, my - 5], [w * 0.4, my - 6], [w + 2, my - 3 - smile * 3], [w * 0.8, my + h * 0.7], [0, my + h + 3], [-w * 0.8, my + h * 0.7]]), '#c76c6a');
  draw(blob([[-w, my - 3 - smile * 2], [0, my - 3.4], [w, my - 3 - smile * 2], [w * 0.7, my + h * 0.6], [0, my + h], [-w * 0.7, my + h * 0.6]]), dark);
  draw(blob([[-w + 1, my - 3 - smile * 2], [0, my - 3.4], [w - 1, my - 3 - smile * 2], [w * 0.8, my + 0.4], [0, my + 1.4], [-w * 0.8, my + 0.4]]), '#fbf6ea');
  if (open > 1) draw(blob([[-w * 0.5, my + h * 0.7], [0, my + h * 0.4], [w * 0.5, my + h * 0.7], [0, my + h]]), '#e07f86');
}

function muzzle(ctx, x, y, s, { open, mood, tone }) {
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y, s);
  const drop = mood === 'smile' ? Math.max(open, 1) : open;
  const gape = drop * 5;
  const bare = mood === 'grit' || open > 0;
  if (gape || bare) {
    draw(blob([[-17, 28], [17, 28], [15, 40 + gape], [0, 48 + gape * 1.2], [-15, 40 + gape]]), OUTLINE);
    draw(blob([[-14, 30], [14, 30], [12, 38 + gape], [0, 44 + gape * 1.2], [-12, 38 + gape]]), '#5d1f27');
    draw(blob([[-8, 38 + gape], [0, 34 + gape], [8, 38 + gape], [0, 43 + gape * 1.2]]), '#e07f86');
    for (const tx of [-10, 10]) draw(poly([[tx - 2.5, 41 + gape], [tx + 2.5, 41 + gape], [tx, 33 + gape]]), '#fbf6ea');
  }
  draw({ points: RUFF.points.map(([px, py]) => [px * 1.08, 25 + (py - 25) * (bare ? 0.66 : 1.05) - (bare ? 4 : 0)]) }, OUTLINE);
  draw({ points: RUFF.points.map(([px, py]) => [px, 25 + (py - 25) * (bare ? 0.6 : 0.98) - (bare ? 4 : 0)]) }, FUR[2]);
  draw(blob([[-9, 5], [0, 2], [9, 5], [6, 13], [0, 16], [-6, 13]]), '#1b1418');
  draw(oval(-3, 6, 2.6, 1.3), '#6b5a60');
  const lip = bare ? 31 : 36;
  draw(tube([[0, 15, 0.8], [0, lip - 5, 0.8]]), OUTLINE);
  if (mood !== 'grit') draw(tube([[-15, lip - 3, 0.9], [-7, lip, 1], [0, lip - 5, 0.9], [7, lip, 1], [15, lip - 3, 0.9]]), OUTLINE);
  if (mood === 'grit') for (const k of [-1, 1]) draw(tube([[k * 8, 12, 0.7], [k * 15, 15, 0.7]]), FUR[0]);
  for (const tx of bare ? [-11, -4, 4, 11] : [-8, 8]) draw(poly([[tx - 2.4, lip - 2], [tx + 2.4, lip - 2], [tx, lip + (Math.abs(tx) > 6 ? 7 : 4)]]), '#fbf6ea');
  if (mood === 'smile') { draw(blob([[-6, 36 + gape], [6, 36 + gape], [7, 52 + gape], [0, 58 + gape], [-7, 52 + gape]]), '#f08a94'); draw(tube([[0, 38 + gape, 0.6], [0, 52 + gape, 0.6]]), '#c75f6c'); }
}

// Cat ears on a frilly band. `on` 0 is above the frame, 1 is on his head.
function catEars(ctx, x, y, s, { on = 1, tone = (c) => c, twitch = 0 } = {}) {
  const draw = (shape, color) => fillShape(ctx, shape, tone(color), x, y - (1 - on) * 150 * s, s);
  for (const side of [-1, 1]) {
    const tip = [side * (43 + (side > 0 ? twitch * 5 : 0)), -92 + (side > 0 ? twitch * 7 : 0)];
    draw(poly([[side * 9, -58], tip, [side * 47, -38]]), OUTLINE);
    draw(poly([[side * 13, -58], [tip[0] - side * 1.5, tip[1] + 6], [side * 44, -41]]), HAIR[1]);
    draw(poly([[side * 20, -57], [tip[0] - side * 3, tip[1] + 14], [side * 39, -46]]), '#ff9fcb');
  }
  const band = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI * (0.13 + i * 0.074); return [Math.cos(a) * 45, -14 + Math.sin(a) * 45]; });
  for (const [px, py] of band) draw(oval(px, py, 8, 8), OUTLINE);
  for (const [px, py] of band) draw(oval(px, py, 6.8, 6.8), '#ffffff');
  for (const [px, py] of band) draw(oval(px * 0.98, py + 3, 3, 2.2), '#e6d3e2');
  draw(tube(band.map(([px, py]) => [px * 0.88, -14 + (py + 14) * 0.88, 2.2])), '#ff7ab8');
}

/**
 * Draws his whole head with his eyes at (x, y).
 * open 0-3 mouth, mood 'pout' | 'smirk' | 'smile' | 'grit' | 'wobble', lids 0-1.4, look [-1..1, -1..1],
 * brow { up, angry }, crying 0-1, droop: ears down, ears 0 (above the frame) to 1 (on his head), wink
 */
export function drawFace(ctx, x, y, { form, s = 1, jaw = form === 'alpha' ? 1 : 0, open = 0, mood = 'pout', lids = 0.75, look = [0, 0], brow = {}, crying = 0, clock = 0, iris, big, ears, wink, droop, tint, rim, sun }) {
  const tone = (color) => (tint ? mix(color, tint[0], tint[1]) : color);
  const picture = headPicture({ form, s, jaw, droop, tint, rim, sun });
  ctx.drawImage(picture, Math.round(x - 80 * s), Math.round(y - 88 * s));
  const beast = form === 'wolf';
  const { up = 0, angry = 0 } = brow;
  for (const side of [-1, 1]) {
    eye(ctx, x + side * 16 * s, y + (beast ? -1 : 0) * s, s, side, {
      open: wink && side > 0 ? 0.05 : lids, look, big, beast, iris: tone(iris ?? (beast ? '#ffd84a' : '#7d9db4')), white: tone(beast ? '#fff3c4' : '#ffffff'), dark: OUTLINE, skin: beast ? null : tone(SKIN[0]),
    });
    const inner = -12 - up + angry * 5;
    const outer = -13 - up - angry * 2 + (angry < 0 ? -angry * 4 : 0);
    fillShape(ctx, tube([[side * 6, inner, 1.8], [side * 15, (inner + outer) / 2 - 1.5, 2.2], [side * 26, outer + 1, 1.2]]), tone(beast ? FUR[0] : HAIR[0]), x, y, s);
  }
  if (crying) tears(ctx, x, y, s, crying, clock);
  if (beast) muzzle(ctx, x, y, s, { open, mood, tone });
  else mouth(ctx, x, y, s, { open, mood, jaw, tone, dark: '#5d1f27' });
  if (form === 'chud' && jaw < 0.9) { // the microphone sits in front of whatever he is shouting
    fillShape(ctx, oval(-23, 42, 6.6, 5), OUTLINE, x, y, s);
    fillShape(ctx, oval(-23, 42, 5.4, 3.8), tone('#23222f'), x, y, s);
    fillShape(ctx, oval(-25, 40.6, 2, 1), tone('#4a4860'), x, y, s);
  }
  if (form === 'bestie') {
    catEars(ctx, x, y, s, { on: ears ?? 1, tone, twitch: Math.max(0, Math.sin((clock || performance.now() / 1000) * 2.3) * 20 - 19) });
    for (const k of [-1, 1]) for (const i of [0, 1, 2]) fillShape(ctx, tube([[k * (17 + i * 4) + 1.5, 16, 0.7], [k * (17 + i * 4) - 1.5, 21, 0.7]]), tone('#f0708f'), x, y, s);
  }
}
