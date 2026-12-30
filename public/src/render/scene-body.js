// Christian from the neck down for the cutscenes, in the units of scene-face.js: his neck
// ends near y = 70, his feet stand at y = 480. Every pose is sculpted once and kept.

import { drawFace, FUR, GOLD, SKIN } from './scene-face.js';
import { blob, flip, keep, oval, poly, sculpt, tube } from './scene-kit.js';

const HOODIE = ['#20202c', '#30303f', '#4a4a60'];
const SWEATS = ['#5f616d', '#7d7f8c', '#9a9caa'];
const NAVY = ['#12173a', '#1c2350', '#2f3a78'];
const SHORTS = ['#15151d', '#22222c', '#3a3a4a'];
const PINK = ['#d9687f', '#ff8f9f', '#ffb3bd'];
const DRESS = ['#191528', '#2b2640', '#4b4468'];
const WHITE = ['#cfc6dd', '#f4f1fa', '#ffffff'];
const LACE = '#e8e6f0';
const both = (draw) => { draw(-1); draw(1); };
const sided = (shape, side) => (side < 0 ? shape : flip(shape));

export function hand({ part, patch }, [x, y], { skin = SKIN, size = 1, kind = 'fist', side = 1, claws = false, turn = 0 } = {}) {
  const at = (px, py) => [x + size * (px * side * Math.cos(turn) - py * Math.sin(turn)), y + size * (px * side * Math.sin(turn) + py * Math.cos(turn))];
  const finger = (from, to, r) => part(tube([[...at(...from), r * size], [...at(...to), r * size * 0.86]]), skin, { deep: 1.6, shine: 0.8 });
  if (kind === 'fist') {
    part({ points: oval(0, 0, 15, 13).points.map(([px, py]) => at(px, py)) }, skin, { deep: 5, shine: 2 });
    for (let i = -1; i < 3; i++) patch(tube([[...at(i * 6 - 3, -9), 0.6], [...at(i * 6 - 3, 2), 0.6]]), skin[0]);
    part(tube([[...at(-10, 5), 4.4 * size], [...at(4, 6), 4 * size]]), skin, { deep: 1.5, shine: 1 });
  } else {
    // Spread: an open hand, fingers up
    const spread = kind === 'point' ? [[-7, -9, -8, -8], [-1, -10, 0, -30], [5, -8, 6, -6], [10, -5, 11, -3]] : [[-9, -8, -14, -27], [-3, -10, -4, -32], [4, -10, 7, -30], [10, -6, 17, -23]];
    for (const [ax, ay, bx, by] of spread) {
      finger([ax, ay], [bx, by], 3.8);
      if (claws) part(poly([at(bx - 2.6, by - 1), at(bx + 2.6, by - 1), at(bx * 1.15, by - 14)]), ['#d8cda8', '#f7f0dc', '#ffffff'], { deep: 1 });
    }
    part({ points: oval(1, 0, 12, 12).points.map(([px, py]) => at(px, py)) }, skin, { deep: 4, shine: 1.5 });
    finger([-9, 4], [-20, -6], 4);
    if (claws) part(poly([at(-21, -3), at(-18, -9), at(-29, -14)]), ['#d8cda8', '#f7f0dc', '#ffffff'], { deep: 1 });
  }
}

// Shoulder to elbow to wrist. `girth` scales the muscles.
export function arm(tools, side, [sx, sy], elbow, wrist, { ramp, girth = 1, sleeve, fur, fist = 'fist', claws, handSize = 1, turn = 0, skin = SKIN }) {
  const { part, patch } = tools;
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const s = [sx, sy];
  const g = girth;
  part(tube([[...mid(elbow, wrist, 0), 12 * g], [...mid(elbow, wrist, 0.3), 14 * g], [...mid(elbow, wrist, 0.75), 10 * g], [...wrist, 9 * Math.min(g, 1.25)]]), ramp, { deep: 5 * g, shine: 2 });
  if (g > 1.2) {
    // Biceps, triceps and a shoulder like a bowling ball
    const flexed = wrist[1] < elbow[1] - 20;
    const [mx, my] = mid(s, elbow, 0.6);
    const along = Math.atan2(elbow[1] - sy, elbow[0] - sx);
    part(tube([[...s, 13 * g], [mx, my + (flexed ? 5 * g : 0), 12 * g], [...elbow, 11 * g]]), ramp, { deep: 6 * g, shine: 2 });
    const [bx, by] = flexed ? [mx - side * 2, my - 7 * g] : [mx, my];
    part(oval(bx, by, 17 * g, flexed ? 13 * g : 12.5 * g, along), ramp, { deep: 5 * g, shine: 3, edge: ramp[0] });
    patch(oval(bx - 4 * g, by - 6 * g, 6 * g, 2.2 * g, along), ramp[2]);
    part(oval(sx - side * 3, sy + 1, 17 * g, 15.5 * g, side * 0.35), ramp, { deep: 5 * g, shine: 3, edge: ramp[0] });
    patch(oval(sx - side * 3 - 4 * g, sy - 8 * g, 6 * g, 2 * g, -0.2), ramp[2]);
    const vein = [mid(elbow, wrist, 0.2), mid(elbow, wrist, 0.45), mid(elbow, wrist, 0.7)];
    if (!fur) patch(tube(vein.map(([x, y], i) => [x + (i % 2 ? 4 : -2), y - 2, 0.9])), ramp[0]);
  }
  else part(tube([[...s, 16 * g], [...mid(s, elbow, 0.5), 16.5 * g], [...elbow, 11.5 * g]]), ramp, { deep: 6 * g, shine: 2.4 });
  if (sleeve) part(tube([[...s, 17 * g], [...mid(s, elbow, 0.45), 17 * g]]), sleeve, { deep: 5, shine: 2 });
  if (fur) for (const k of [0.2, 0.5, 0.8]) { const [fx, fy] = mid(elbow, wrist, k); patch(poly([[fx - side * 4, fy - 6], [fx + side * 9, fy + 2], [fx - side * 5, fy + 4]]), ramp[2]); }
  hand(tools, wrist, { side, kind: fist, claws, size: handSize, turn, skin });
}

const BODIES = {
  chud: {
    neck: 22, shoulder: [52, 100], arms: { ramp: HOODIE, girth: 1.12, handSize: 0.95 }, rest: [[-74, 158], [-60, 208]],
    legs({ part }) {
      both((s) => { part(sided(blob([[-46, 250], [-4, 250], [-6, 340], [-10, 446], [-40, 446], [-52, 330]]), s), SWEATS, { deep: 8 }); part(sided(blob([[-52, 450], [-34, 440], [-10, 446], [-6, 474], [-58, 474]]), s), WHITE, { deep: 6 }); });
    },
    torso({ part, patch }) {
      part(blob([[-16, 72], [16, 72], [48, 84], [64, 112], [70, 180], [68, 246], [58, 268], [-58, 268], [-68, 246], [-70, 180], [-64, 112], [-48, 84]]), HOODIE, { deep: 12, shine: 4 });
      part(blob([[-34, 80], [0, 72], [34, 80], [26, 98], [0, 106], [-26, 98]]), ['#181822', '#3b3b4d', '#55556d'], { deep: 4 });
      part(blob([[-17, 76], [0, 70], [17, 76], [0, 92]]), ['#c48f86', '#d8a294', '#eac0ab'], { deep: 3 });
      for (const x of [-15, 14]) { patch(tube([[x, 98, 1.4], [x + 1, 116, 1.4], [x - 1, 130, 1.4]]), LACE); patch(tube([[x - 1, 131, 1.8], [x - 1, 136, 1.8]]), '#8b96a3'); }
      part(blob([[-42, 206], [42, 206], [52, 252], [-52, 252]]), ['#1a1a24', '#282835', '#3c3c4e'], { deep: 4 }); // the pocket: a second pantry
      // The pizza on his shirt
      part(poly([[8, 134], [52, 128], [38, 172]]), ['#d98f1a', '#ffb83d', '#ffd982'], { deep: 3 });
      part(tube([[6, 134, 4], [30, 128, 4.4], [53, 127, 4]]), ['#8a4f26', '#b5703c', '#d9965a'], { deep: 2 });
      for (const [x, y] of [[24, 142], [38, 140], [34, 156]]) patch(oval(x, y, 4.4, 3.8), '#d8432f', { clip: false });
    },
  },
  alpha: {
    neck: 14, shoulder: [84, 100], arms: { ramp: SKIN, girth: 1.7, handSize: 1.25 }, rest: [[-128, 168], [-104, 232]],
    legs({ part, patch }) {
      both((s) => {
        part(sided(blob([[-44, 320], [-12, 320], [-10, 372], [-14, 448], [-34, 448], [-46, 380]]), s), SKIN, { deep: 7 });
        part(sided(blob([[-56, 236], [-2, 236], [-2, 290], [-6, 346], [-56, 346], [-62, 290]]), s), SHORTS, { deep: 8 });
        patch(sided(poly([[-62, 250], [-54, 250], [-50, 346], [-58, 346]]), s), GOLD[1]);
        part(sided(blob([[-48, 446], [-30, 438], [-12, 446], [-6, 474], [-56, 474]]), s), GOLD, { deep: 6 });
      });
    },
    torso(tools) { chest(tools, SKIN, false); },
  },
  // Half way: the hoodie still believes in itself
  swole: {
    neck: 14, shoulder: [84, 100], arms: { ramp: HOODIE, girth: 1.7, handSize: 1.25, fur: true }, rest: [[-128, 168], [-104, 232]],
    legs: (tools) => BODIES.chud.legs(tools),
    torso({ part, patch }) {
      part(blob([[-60, 150], [60, 150], [56, 200], [50, 256], [-50, 256], [-56, 200]]), SKIN, { deep: 10 });
      for (const s of [-1, 1]) for (const y of [196, 214, 232]) part(blob([[s * 4, y - 8], [s * 24, y - 8], [s * 26, y + 4], [s * 14, y + 8], [s * 4, y + 5]]), SKIN, { deep: 4, shine: 2, edge: SKIN[0] });
      part(poly([[-26, 60], [26, 60], [52, 72], [84, 82], [98, 106], [90, 144], [76, 172], [64, 180], [52, 172], [40, 186], [26, 174], [12, 188], [-4, 176], [-18, 190], [-34, 174], [-50, 184], [-66, 174], [-78, 168], [-90, 144], [-98, 106], [-84, 82], [-52, 72]]), HOODIE, { deep: 12, shine: 4 });
      part(blob([[-36, 74], [0, 66], [36, 74], [28, 90], [0, 98], [-28, 90]]), ['#181822', '#3b3b4d', '#55556d'], { deep: 4 });
      for (const s of [-1, 1]) patch(tube([[s * 60, 140, 1.4], [s * 34, 152, 2], [s * 5, 146, 1.4]]), HOODIE[0]);
      for (const [x, y] of [[-60, 104], [48, 96], [-20, 128]]) part(poly([[x, y], [x + 8, y + 12], [x + 5, y + 26], [x - 3, y + 14]]), SKIN, { deep: 2 }); // seams, leaving
      part(poly([[10, 108], [66, 100], [44, 146]]), ['#d98f1a', '#ffb83d', '#ffd982'], { deep: 3 });
      part(tube([[8, 108, 4], [38, 101, 4.4], [67, 99, 4]]), ['#8a4f26', '#b5703c', '#d9965a'], { deep: 2 });
      for (const [x, y] of [[28, 115], [46, 112], [42, 128]]) patch(oval(x, y, 5, 4), '#d8432f', { clip: false });
    },
  },
  wolf: {
    neck: 12, shoulder: [82, 100], arms: { ramp: FUR, girth: 1.65, handSize: 1.45, fur: true, claws: true, skin: FUR, fist: 'spread' }, rest: [[-130, 160], [-116, 226]],
    legs({ part, patch }) {
      part(tube([[40, 250, 10], [90, 268, 15], [128, 234, 17], [138, 196, 5]]), FUR, { deep: 6 });
      both((s) => {
        part(sided(poly([[-46, 310], [-8, 310], [-14, 350], [-30, 392], [-16, 440], [-14, 474], [-60, 474], [-46, 452], [-52, 396], [-62, 350]]), s), FUR, { deep: 7 });
        part(sided(poly([[-58, 236], [-2, 236], [-2, 300], [-12, 322], [-22, 308], [-34, 326], [-46, 308], [-60, 322], [-64, 280]]), s), SHORTS, { deep: 8 });
        for (const x of [-56, -42, -28]) patch(sided(poly([[x - 4, 470], [x + 4, 470], [x, 480]]), s), '#f7f0dc', { clip: false });
      });
    },
    torso(tools) { chest(tools, FUR, true); },
  },
  bestie: {
    neck: 17, shoulder: [50, 98], arms: { ramp: SKIN, girth: 0.86, handSize: 0.95 }, rest: [[-72, 158], [-62, 212]],
    legs({ part }) {
      both((s) => { part(sided(blob([[-36, 300], [-4, 300], [-8, 380], [-12, 450], [-32, 450], [-38, 380]]), s), WHITE, { deep: 7 }); part(sided(blob([[-42, 450], [-26, 444], [-12, 450], [-8, 474], [-50, 474]]), s), DRESS, { deep: 5, shine: 3 }); });
    },
    torso({ part, patch }) {
      // A dress with a skirt to the knees, lace all the way round
      for (let x = -88; x <= 88; x += 16) part(oval(x, 334 - Math.abs(x) * 0.06, 9, 9), WHITE, { deep: 2 });
      part(blob([[-34, 188], [34, 188], [62, 240], [92, 326], [0, 336], [-92, 326], [-62, 240]]), DRESS, { deep: 10, shine: 3 });
      for (const x of [-64, -40, 40, 64]) patch(tube([[x * 0.55, 210, 1], [x, 268, 1.8], [x * 1.2, 326, 1.4]]), DRESS[0]);
      part(blob([[-14, 72], [14, 72], [42, 84], [46, 130], [38, 200], [-38, 200], [-46, 130], [-42, 84]]), DRESS, { deep: 8, shine: 3 });
      for (const s of [-1, 1]) { part(sided(blob([[-34, 84], [-58, 80], [-76, 102], [-70, 130], [-48, 134], [-36, 112]]), s), DRESS, { deep: 7, shine: 4 }); part(sided(tube([[-70, 134, 4], [-58, 139, 4], [-46, 136, 4]]), s), WHITE, { deep: 2 }); }
      // The apron
      part(blob([[-30, 200], [30, 200], [46, 250], [56, 312], [0, 322], [-56, 312], [-46, 250]]), WHITE, { deep: 6 });
      part(poly([[-24, 112], [24, 112], [30, 198], [-30, 198]]), WHITE, { deep: 5 });
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) part(oval(s * (34 - i * 1.5), 84 + i * 13, 8, 8), WHITE, { deep: 2 }); // frills
      part(tube([[-38, 199, 6], [0, 202, 6], [38, 199, 6]]), PINK, { deep: 2 });
      part(blob([[0, 272], [-17, 254], [-13, 242], [-4, 242], [0, 249], [4, 242], [13, 242], [17, 254]]), ['#d9487f', '#ff7ab8', '#ffc2de'], { deep: 3 });
      // The collar, and a bow that means business
      for (const s of [-1, 1]) part(sided(blob([[-2, 78], [-24, 72], [-32, 92], [-12, 98]]), s), WHITE, { deep: 3 });
      for (const s of [-1, 1]) { part(sided(blob([[-3, 96], [-28, 82], [-32, 104], [-24, 114]]), s), ['#d9487f', '#ff7ab8', '#ffc2de'], { deep: 4, shine: 2 }); part(sided(poly([[-2, 100], [-8, 102], [-18, 130], [-7, 126]]), s), ['#d9487f', '#ff7ab8', '#ffc2de'], { deep: 2 }); }
      part(oval(0, 98, 7, 7), ['#d9a441', '#ffd36b', '#fff0c0'], { deep: 2, shine: 1 }); // a bell. You will hear him coming.
      patch(tube([[-4, 100, 0.8], [4, 100, 0.8]]), '#8a5a1f');
    },
  },
};

// Mostly shoulders
function chest({ part, patch }, skin, torn) {
  part(blob([[-26, 58], [-52, 72], [-84, 82], [-98, 106], [-90, 144], [-70, 186], [-54, 244], [54, 244], [70, 186], [90, 144], [98, 106], [84, 82], [52, 72], [26, 58]]), skin, { deep: 12, shine: 4 });
  for (const s of [-1, 1]) for (const y of [146, 162, 178]) patch(tube([[s * (84 - (y - 146) * 0.6), y - 6, 1], [s * (68 - (y - 146) * 0.4), y, 1.6]]), skin[0]);
  part(torn
    ? poly([[-50, 72], [-37, 72], [-29, 100], [0, 112], [29, 100], [37, 72], [50, 72], [60, 116], [66, 158], [52, 206], [46, 194], [38, 226], [24, 200], [14, 232], [2, 206], [-10, 236], [-22, 204], [-34, 230], [-44, 196], [-52, 214], [-66, 158], [-60, 116]])
    : blob([[-52, 71], [-39, 72], [-30, 100], [0, 112], [30, 100], [39, 72], [52, 71], [58, 112], [70, 150], [56, 196], [54, 248], [-54, 248], [-56, 196], [-70, 150], [-58, 112]]), NAVY, { deep: 9, shine: 3 });
  // Pecs and abs, visible through anything
  for (const s of [-1, 1]) {
    patch(blob([[s * 66, 146], [s * 40, 160], [s * 6, 152], [s * 4, 156], [s * 36, 168], [s * 62, 160]]), NAVY[0]);
    patch(tube([[s * 48, 118, 1.2], [s * 32, 115, 2], [s * 16, 120, 1.2]]), NAVY[2]);
    if (!torn) for (const y of [188, 206, 224]) patch(blob([[s * 5, y - 6], [s * 24, y - 7], [s * 26, y + 3], [s * 14, y + 6], [s * 5, y + 4]]), '#232b60');
    patch(tube([[s * 6, 80, 1], [s * 24, 85, 1.4], [s * 34, 80, 0.8]]), skin[0], { clip: false });
  }
  if (!torn) patch(tube([[0, 180, 0.8], [0, 236, 0.8]]), NAVY[0]);
  if (torn) for (const [x, y] of [[-10, 88], [2, 94], [12, 86], [-2, 82]]) patch(poly([[x - 4, y], [x + 4, y], [x, y + 11]]), skin[2], { clip: false });
  // The anchor
  const w = '#ffffff';
  patch(tube([[0, 132, 2], [0, 172, 2]]), w); patch(tube([[-11, 142, 1.6], [11, 142, 1.6]]), w);
  patch(tube([[-19, 158, 1.8], [-13, 170, 2], [0, 175, 2.2], [13, 170, 2], [19, 158, 1.8]]), w); patch(oval(0, 129, 5, 5), w); patch(oval(0, 129, 2.2, 2.2), NAVY[1]);
}

/**
 * Draws all of him with his eyes at (x, y). `pose` is { left: [elbow, wrist], right, fist, turn, front }
 * with `front` for arms in front of his face. `face` goes to drawFace.
 */
export function drawFigure(ctx, x, y, { form, s = 1, pose = {}, face = {}, head = [0, 0], tint, rim, sun, low = 0, legs = true }) {
  const B = BODIES[form];
  const { left = B.rest, right = B.rest.map(([px, py]) => [-px, py]), fist = B.arms.fist, turn = [0, 0], front = false } = pose;
  const [w, h] = [Math.round(470 * s), Math.round((legs ? 590 : 380) * s)];
  const origin = [w / 2, (104 - B.neck) * s];
  // Seen from below, everything gets bigger towards the feet
  const warp = low ? ([px, py]) => [px * (1 + Math.max(0, py) * low), py] : undefined;
  const make = (part) => keep(`body/${form}/${s}/${JSON.stringify([pose, tint, rim, sun, low, legs])}/${part}`, () => sculpt(w, h, { origin, scale: s, tint, rim, sun, warp }, (tools) => {
    const [sx, sy] = B.shoulder;
    if (part === 'body') { if (legs) B.legs(tools); B.torso(tools); }
    if ((part === 'arms') !== front) return;
    [left, right].forEach((joints, i) => arm(tools, i ? 1 : -1, [i ? sx : -sx, sy], ...joints, { ...B.arms, fist: Array.isArray(fist) ? fist[i] : fist, turn: turn[i] }));
  }));
  const [px, py] = [Math.round(x - w / 2), Math.round(y - 104 * s)];
  ctx.drawImage(make('body'), px, py);
  drawFace(ctx, x + head[0], y + head[1], { form: form === 'swole' ? 'chud' : form, s, tint, rim, sun, ...face });
  if (front) ctx.drawImage(make('arms'), px, py);
}
