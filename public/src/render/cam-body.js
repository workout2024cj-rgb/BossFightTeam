// Cameron's two bodies. Origin (0, 0) is the floor between his feet. Which pose he takes is in cam-moves.js.

import { GOLD, SKIN, drawCamHead } from './cam-head.js';
import { OUTLINE, bones, capsule, disc, joint, makeCanvas, rect, turned } from './pixels.js';
import { keep } from './scene-kit.js';

const KNIT = ['#c27fb0', '#efb0d6', '#ffd3ea', '#fff0f8'];
const SKIRT = ['#1f2350', '#333a7e', '#4a55a8', '#7c8ae0'];
const SOCK = ['#ffffff', '#5cb8ff'];
const NAILS = ['#4ff0c8', '#ff7ac0', '#ffe066'];
const PANTS = ['#a9a3c2', '#d8d4e6', '#ffffff'];
const FLESH = [SKIN[1], SKIN[2], SKIN[3]];
const at = (x, y) => [Math.round(x), Math.round(y)];
const prerender = (name, w, h, x, y, paint) => keep(`cam-body/${name}`, () => { const made = makeCanvas(w, h); made.ctx.translate(x, y); paint(made.ctx); return made.canvas; });

// --- The sweater is two sizes too large. That is the point. ---

const KNIT_HALF = [4, 7, 9, 10, 10, 11, 11, 11, 12, 12, 12, 12, 12, 11, 10, 10];
function sweater(ctx, back) {
  KNIT_HALF.forEach((h, i) => rect(ctx, -h - 1, i, h * 2 + 2, 1, OUTLINE)); rect(ctx, -4, -1, 8, 1, OUTLINE); rect(ctx, -10, 16, 20, 1, OUTLINE);
  KNIT_HALF.forEach((h, i) => {
    const wide = i > 6 && i < 11; // one broad stripe, and two thin ones
    const thin = i === 5 || i === 12;
    const [shade, base, light] = wide ? ['#8fb8d8', '#bfe6f5', '#e6fbff'] : thin ? ['#d9c8a8', '#fff3d6', '#ffffff'] : KNIT;
    rect(ctx, -h, i, h * 2, 1, base); rect(ctx, -h, i, 3, 1, light); rect(ctx, h - 4, i, 4, 1, shade);
    if (i > 13) for (let x = -h; x < h; x += 2) rect(ctx, x, i, 1, 1, KNIT[0]); // ribbed hem
  });
  for (const [x, y] of [[-5, 4], [-1, 12], [3, 4], [-8, 12], [6, 12]]) rect(ctx, x, y, 2, 1, KNIT[0]); // folds
  if (back) { rect(ctx, -4, 0, 8, 2, KNIT[0]); return; }
  rect(ctx, -4, 0, 8, 2, SKIN[1]); rect(ctx, -5, 0, 2, 3, '#ffffff'); rect(ctx, 3, 0, 2, 3, '#dfe3f2'); rect(ctx, -4, 2, 2, 2, '#ffffff'); rect(ctx, 2, 2, 2, 2, '#dfe3f2'); rect(ctx, -2, 2, 4, 1, OUTLINE); // a collar, for the intellect
  for (const [x, y, w, c] of [[-3, 7, 2, '#ff8fbc'], [1, 7, 2, '#ff6fa8'], [-3, 8, 6, '#ff6fa8'], [-2, 9, 4, '#ff6fa8'], [-1, 10, 2, '#d8488a']]) rect(ctx, x, y, w, 1, c);
  for (const [x, y, c, d] of [[5, 3, '#ffe066', '#c99a20'], [8, 5, '#6fe08a', '#2f8a4a'], [5, 6, '#ff6b76', '#a82440']]) { rect(ctx, x, y, 2, 2, c); rect(ctx, x + 1, y + 1, 1, 1, d); } // pins. He has opinions.
}

function skirt(ctx, sway, spin, clock) {
  const rows = spin ? 9 : 9;
  for (let i = 0; i < rows + 1; i++) {
    const half = Math.round(spin ? 9 + Math.sin((i / rows) * Math.PI * 0.55) * 11 : 8.5 + i * 0.55);
    const s = Math.round((sway * i) / rows);
    const y = -23 + (spin ? Math.round(i * 0.85) : i);
    rect(ctx, -half - 1 + s, y, half * 2 + 2, 2, OUTLINE);
    if (i === rows) break;
    for (let x = -half; x < half; x++) {
      const pleat = (((Math.round((x / half) * 11 + (spin ? clock * 60 : 0)) % 4) + 4) % 4);
      rect(ctx, x + s, y, 1, 1, i === rows - 2 ? '#dfe6ff' : SKIRT[pleat === 0 ? 0 : pleat === 1 ? 3 : pleat === 2 ? 2 : 1]);
    }
  }
}

function sneaker(ctx, x, y, s) {
  const [fx, fy] = at(x, y);
  const l = fx - (s < 0 ? 7 : 4);
  rect(ctx, l, fy - 6, 11, 8, OUTLINE); rect(ctx, l + (s < 0 ? 2 : 1), fy - 7, 8, 2, OUTLINE);
  rect(ctx, l + 1, fy - 5, 9, 4, '#ffffff'); rect(ctx, l + (s < 0 ? 3 : 2), fy - 6, 6, 2, '#ff9fcb'); rect(ctx, l + 3, fy - 4, 5, 1, '#9fdcff'); rect(ctx, l + (s < 0 ? 8 : 1), fy - 4, 2, 2, '#d8dbea');
  rect(ctx, l + 1, fy - 1, 9, 2, '#ffe9b8'); rect(ctx, l + 1, fy, 9, 1, '#e0b878'); // soles for two
}

function sockLeg(ctx, hip, foot, bend) {
  const ankle = [foot[0], foot[1] - 5];
  const knee = joint(hip, ankle, 7.5, 7.5, bend);
  capsule(ctx, ...hip, ...knee, 3.6, 3.4, OUTLINE); capsule(ctx, ...knee, ...ankle, 3.4, 3.2, OUTLINE);
  capsule(ctx, ...hip, ...knee, 2.6, 2.4, SKIN[1]); capsule(ctx, hip[0] - 1, hip[1], knee[0] - 1, knee[1], 1.2, 1.2, SKIN[2]);
  const along = (t) => (t < 0 ? [knee[0] + (hip[0] - knee[0]) * -t, knee[1] + (hip[1] - knee[1]) * -t] : [knee[0] + (ankle[0] - knee[0]) * t, knee[1] + (ankle[1] - knee[1]) * t]);
  for (let i = 0; i < 6; i++) { const a = along(-0.5 + i * 0.25); const b = along(-0.5 + i * 0.25 + 0.1); capsule(ctx, ...a, ...b, 2.3, 2.3, SOCK[i % 2]); rect(ctx, Math.round(a[0]) + 1, Math.round(a[1]) - 1, 2, 3, i % 2 ? '#2f86d8' : '#c9d3ea'); }
}

function sleeve(ctx, [hx, hy], s, high) {
  const from = [s * 9, -33];
  const elbow = joint(from, [hx, hy], 9, 9, high ? s : -s);
  bones(ctx, [[from, elbow, 3.3, 3.3, KNIT], [elbow, [hx, hy], 3.3, 3.5, KNIT]]);
  const d = Math.atan2(hy - elbow[1], hx - elbow[0]);
  const [cos, sin] = [Math.cos(d), Math.sin(d)];
  for (let i = -2; i <= 2; i++) { // fingertips, freshly painted
    const [px, py] = at(hx + cos * 4 - sin * i, hy + sin * 4 + cos * i);
    rect(ctx, px - 1, py - 1, 3, 3, OUTLINE);
  }
  for (let i = -2; i <= 2; i++) { const [px, py] = at(hx + cos * 4 - sin * i, hy + sin * 4 + cos * i); rect(ctx, px, py, 1, 1, i % 2 ? SKIN[2] : NAILS[(i + 2) / 2]); }
  capsule(ctx, hx - sin * 2.4, hy + cos * 2.4, hx + sin * 2.4, hy - cos * 2.4, 1.5, 1.5, '#fff3d6'); // the cuff
}

/**
 * Both bodies take the same pose: face, look, back, left, right (hands), feet [left, right], lift (down), lean, sway,
 * head [x, y], sit, air, shake, tilt (radians), spin, behind(ctx), middle(ctx) before the arms, front(ctx)
 */
const held = (middle, body) => (ctx, pose = {}) => {
  ctx.save();
  ctx.translate(Math.round(pose.shake ?? 0) - (pose.lying ?? 0) * 34, -Math.round(pose.air ?? 0) - (pose.lying ? 5 : 0));
  const paint = (art) => { art.save(); pose.behind?.(art); body(art, pose); art.restore(); };
  if (pose.lying) turned(ctx, (pose.lying * Math.PI) / 2, 0, paint); else if (pose.tilt) turned(ctx, pose.tilt, middle, paint); else paint(ctx);
  ctx.restore();
};

export const drawLiberal = held(-26, (ctx, pose) => {
  const { left = [-13, -20], right = [13, -20], feet = [[-4, 0], [4, 0]], lift = 0, lean = 0, sway = 0, back = false, sit = false, head = [0, 0], clock = 0, spin = false } = pose;
  const down = Math.round(lift + (sit ? 11 : 0));
  (sit ? [[-10, 1], [10, 1]] : feet).forEach(([x, y], i) => {
    const s = i ? 1 : -1;
    sockLeg(ctx, [s * 3.5 + lean * 0.4, -19 + down], [x, y], -s); sneaker(ctx, x, y, s);
  });
  ctx.translate(Math.round(lean), down);
  const arm = (hand, s) => sleeve(ctx, hand, s, hand[1] < -38);
  const early = (h) => h[1] < -40 || pose.reach || back;
  if (back) { arm(left, -1); arm(right, 1); }
  skirt(ctx, sway, spin, clock);
  ctx.drawImage(prerender(`sweater${back}`, 30, 22, 15, 2, (art) => sweater(art, back)), -15, -40);
  if (!back && early(left)) arm(left, -1);
  if (!back && early(right)) arm(right, 1);
  pose.middle?.(ctx);
  drawCamHead(ctx, Math.round(head[0]), -55 + Math.round(head[1]), { form: 'liberal', back, look: pose.look ?? 0, face: pose.face });
  if (!early(left)) arm(left, -1);
  if (!early(right)) arm(right, 1);
  pose.front?.(ctx);
});

// --- Daddy ---

const TORSO_HALF = [7, 11, 13, 14, 15, 15, 15, 14, 14, 13, 13, 12, 12, 11, 11, 11, 10, 10, 10, 10, 10, 9, 9, 9, 9, 9];
export const ABS = [0, -32]; // the middle of all eight, for the light that comes out of them

// Every one of the eight has its own highlight, and its own fans
function chest(ctx, back, glow) {
  const [deep, shade, base, light] = glow ? ['#fff6c8', '#cf7f3c', '#f2b272', '#ffe0a8'] : ['#a3644a', ...SKIN.slice(1)];
  const cut = deep; // in his final form the lines between them burn
  TORSO_HALF.forEach((h, i) => rect(ctx, -h - 1, i, h * 2 + 2, 1, OUTLINE));
  TORSO_HALF.forEach((h, i) => { rect(ctx, -h, i, h * 2, 1, base); rect(ctx, h - 3, i, 3, 1, shade); rect(ctx, -h, i, 1, 1, light); });
  const px = (x, y, w, h, c) => rect(ctx, x, y, w, h, c);
  if (back) {
    for (let i = 2; i < 22; i++) px(-1, i, 2, 1, shade);
    for (const s of [-1, 1]) { const m = (x, w) => (s < 0 ? -x - w : x); px(m(3, 7), 4, 7, 1, cut); px(m(9, 2), 5, 2, 3, shade); px(m(3, 2), 5, 2, 5, shade); px(m(4, 5), 2, 5, 1, light); px(m(5, 3), 12, 3, 1, cut); px(m(4, 4), 14, 4, 5, light); px(m(7, 1), 13, 1, 8, shade); }
    return;
  }
  // Collarbones
  for (const s of [-1, 1]) { const m = (x, w) => (s < 0 ? -x - w : x); px(m(1, 7), 1, 7, 1, light); px(m(2, 6), 2, 6, 1, shade); }
  // Two pecs, each with weather of its own
  for (const s of [-1, 1]) {
    const m = (x, w) => (s < 0 ? -x - w : x);
    px(m(1, 11), 3, 11, 6, base); px(m(2, 9), 3, 9, 1, light); px(m(s < 0 ? 4 : 2, 6), 4, 6, 2, light); px(m(s < 0 ? 7 : 3, 2), 4, 2, 1, '#ffffff');
    px(m(1, 11), 7, 11, 1, shade); px(m(1, 10), 8, 10, 1, shade); px(m(1, 9), 9, 9, 1, cut); px(m(10, 2), 8, 2, 1, cut); px(m(11, 1), 5, 1, 3, shade);
    px(m(7, 1), 7, 1, 1, '#b06a58');
  }
  px(-1, 3, 1, 7, shade); px(0, 3, 1, 7, cut);
  // Eight.
  px(-1, 10, 2, 16, cut);
  for (let row = 0; row < 4; row++) for (const s of [-1, 1]) {
    const y = 10 + row * 4;
    const w = row === 3 ? 4 : 5;
    const x = s < 0 ? -1 - w : 1;
    px(x - 1, y, w + 2, 4, cut); px(x, y, w, 3, base); px(x, y + 2, w, 1, shade); px(x + w - 1, y, 1, 3, shade); px(x, y, w - 1, 1, light); px(x + 1, y, 2, 1, '#ffffff'); px(x, y + 1, 1, 1, light);
  }
  // The muscles beside the muscles
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const o = 7 + (i < 2 ? 1 : 0); const x = s < 0 ? -o - 3 : o; const y = 10 + i * 3; px(x, y, 3, 1, s < 0 ? light : base); px(x + (s < 0 ? 0 : 1), y + 1, 2, 1, cut); }
  px(-8, 22, 2, 1, cut); px(-7, 23, 2, 1, cut); px(6, 22, 2, 1, cut); px(5, 23, 2, 1, cut);
}

function belt(ctx) {
  rect(ctx, -11, -24, 22, 6, OUTLINE); rect(ctx, -10, -23, 20, 4, '#2b2030'); rect(ctx, -10, -23, 20, 1, '#5a4560');
  for (const s of [-9, 5]) { rect(ctx, s, -24, 4, 6, OUTLINE); rect(ctx, s, -23, 4, 4, GOLD[1]); rect(ctx, s, -23, 3, 1, GOLD[3]); }
  disc(ctx, 0, -21, 5, OUTLINE); disc(ctx, 0, -21, 4, GOLD[1]); disc(ctx, -1, -22, 3, GOLD[2]); rect(ctx, -3, -24, 3, 1, GOLD[4]);
  rect(ctx, -1, -23, 3, 1, GOLD[0]); rect(ctx, -2, -22, 1, 3, GOLD[0]); rect(ctx, -1, -19, 3, 1, GOLD[0]); // a C. Nobody had to ask.
}

function trouser(ctx, hip, foot, bend, wide) {
  const ankle = [foot[0], foot[1] - 5];
  const knee = joint(hip, ankle, 8.4, 8.4, bend);
  bones(ctx, [[hip, knee, 4.8, 4.2, PANTS], [knee, ankle, 4.2, wide ? 4.4 : 3.6, PANTS]]);
  const o = Math.sign(bend || 1) * 2.6;
  capsule(ctx, hip[0] + o, hip[1], knee[0] + o, knee[1], 0.6, 0.6, GOLD[1]); capsule(ctx, knee[0] + o, knee[1], ankle[0] + o * 0.8, ankle[1], 0.6, 0.6, GOLD[1]);
  const [kx, ky] = at(...knee); rect(ctx, kx - 2, ky + 1, 4, 1, PANTS[0]); rect(ctx, kx - 1, ky + 3, 3, 1, PANTS[1]);
}
function boot(ctx, x, y, s) {
  const [fx, fy] = at(x, y);
  const l = fx - (s < 0 ? 7 : 4);
  rect(ctx, l, fy - 5, 11, 7, OUTLINE); rect(ctx, l + 1, fy - 4, 9, 3, '#ffffff'); rect(ctx, l + (s < 0 ? 7 : 1), fy - 4, 3, 3, '#cfc9de'); rect(ctx, l + 2, fy - 3, 6, 1, GOLD[2]); rect(ctx, l + 1, fy - 1, 9, 2, GOLD[2]); rect(ctx, l + 1, fy, 9, 1, GOLD[1]);
}

const GLOWING = ['#cf7f3c', '#f2b272', '#ffe0a8'];
function muscle(ctx, [hx, hy], s, { high, glow, pump = 0 }) {
  const tones = glow ? GLOWING : FLESH;
  const from = [s * 15, -43];
  const elbow = joint(from, [hx, hy], 11, 11, high ? s : -s);
  const mid = [from[0] + (elbow[0] - from[0]) * 0.55, from[1] + (elbow[1] - from[1]) * 0.55 - (high ? 1.5 + pump : 0)];
  const wrist = [elbow[0] + (hx - elbow[0]) * 0.62, elbow[1] + (hy - elbow[1]) * 0.62];
  bones(ctx, [[from, mid, 4.8, 4.2 + pump, tones], [mid, elbow, 4.2 + pump, 3, tones], [elbow, [(elbow[0] * 2 + wrist[0]) / 3, (elbow[1] * 2 + wrist[1]) / 3], 3.2, 3.8, tones], [[(elbow[0] * 2 + wrist[0]) / 3, (elbow[1] * 2 + wrist[1]) / 3], wrist, 3.8, 2.8, tones], [wrist, [hx, hy], 2.5, 3, ['#b9b4cc', '#ffffff', null]]]);
  const cut = glow ? '#fff6c8' : SKIN[0];
  const [mx, my] = at(...mid); rect(ctx, mx - 2, my + 3, 4, 1, cut); rect(ctx, mx - 2, my - 3, 3, 1, high ? '#ffffff' : tones[2]); // the biceps, and the biceps of the biceps
  const [sx, sy] = at(...from); rect(ctx, sx + s * 1 - 2, sy + 4, 4, 1, cut);
  for (const t of [0.3, 0.75]) { const [wx, wy] = at(wrist[0] + (hx - wrist[0]) * t, wrist[1] + (hy - wrist[1]) * t); rect(ctx, wx - 1, wy - 1, 2, 1, '#b9b4cc'); } // wraps
  const d = Math.atan2(hy - elbow[1], hx - elbow[0]);
  const [kx, ky] = at(hx + Math.cos(d) * 2.4, hy + Math.sin(d) * 2.4);
  disc(ctx, kx, ky, 2, tones[1]); rect(ctx, kx, ky + 1, 2, 1, tones[0]); rect(ctx, kx - 1, ky - 1, 1, 1, tones[2]);
}

// Short, golden and always in the wind. In his final form it is light.
function cape(ctx, sway, clock, burning) {
  const rows = burning ? 36 : 24;
  const edge = (i, s) => s * (burning ? 15 + i * 0.55 : 13 + i * 0.5) + (sway * i * i) / 300 + Math.sin(clock * (burning ? 11 : 4) - i * 0.28 + s) * (i / rows) * 2.4;
  for (let i = 0; i < rows; i++) {
    const [l, r] = [Math.round(edge(i, -1)), Math.round(edge(i, 1))];
    const y = -47 + i;
    if (!burning) rect(ctx, l - 1, y, r - l + 3, i === rows - 1 ? 2 : 1, OUTLINE);
    for (let x = l; x <= r; x++) {
      const fold = Math.sin(x * 0.75 + i * 0.05 + clock * 2);
      if (burning) { const ragged = i - rows + 10 + Math.sin(x * 0.9 + clock * 13) * 4 + Math.sin(x * 0.37 - clock * 9) * 5; if (ragged > 4) continue; rect(ctx, x, y, 1, 1, ragged > 1 ? '#ff7a1a' : ragged > -3 ? '#ffa62a' : ragged > -8 ? '#ffcb42' : fold > 0 ? '#fff6d0' : '#ffe27a'); continue; }
      rect(ctx, x, y, 1, 1, i > rows - 3 ? '#ffffff' : fold > 0.6 ? GOLD[2] : fold > -0.3 ? GOLD[1] : GOLD[0]);
    }
  }
}

// Locks that only know one direction: heroic
function blown(ctx, x, y, clock, wind) {
  const d = wind < 0 ? -1 : 1;
  const locks = [[7, 0, 9, 0], [8, 4, 12, 2], [8, 8, 12, 5], [6, 12, 9, 7]].map(([a, b, far, drop], i) => {
    const w = Math.sin(clock * 6 + i * 1.3);
    return [[x + a * d, y + b], [x + (a + far * 0.5) * d, y + b + drop * 0.3 + w], [x + (a + far) * d, y + b + drop - 2 + w * 2.2]];
  });
  for (const [a, b, c] of locks) { capsule(ctx, ...a, ...b, 4, 3.2, OUTLINE); capsule(ctx, ...b, ...c, 3.2, 1.2, OUTLINE); }
  for (const [i, [a, b, c]] of locks.entries()) { capsule(ctx, ...a, ...b, 3, 2.2, i % 2 ? '#452b20' : '#54382a'); capsule(ctx, ...b, ...c, 2.2, 0.2, i % 2 ? '#452b20' : '#54382a'); capsule(ctx, a[0], a[1] - 1, b[0], b[1] - 1, 0, 0, i % 2 ? '#94664a' : '#6b4530'); }
}

function laurel(ctx, x, y, lit) {
  const leaf = lit ? ['#ffb52e', '#fff2b0', '#ffffff'] : ['#3f7a34', '#7cc04e', '#ffd24a'];
  const spots = [];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = 0.12 + i * 0.31; spots.push([...at(x - (s < 0 ? 1 : 0) + s * Math.cos(a) * 11.5, y + 5 - Math.sin(a) * 11), s, i]); }
  for (const [lx, ly, s] of spots) { rect(ctx, lx - 2, ly - 1, 5, 4, OUTLINE); rect(ctx, lx - (s < 0 ? 3 : -1), ly - 3, 3, 4, OUTLINE); }
  for (const [lx, ly, s, i] of spots) { rect(ctx, lx - 1, ly, 3, 2, leaf[0]); rect(ctx, lx - (s < 0 ? 2 : -2), ly - 2, 1, 3, leaf[1]); rect(ctx, lx - (s < 0 ? 1 : 0), ly, 2, 1, leaf[1]); if (i % 2) rect(ctx, lx, ly + 1, 1, 1, leaf[2]); }
}

// What everybody on his team wears
export function headband(ctx, x, y, back, clock = 0) {
  rect(ctx, x - 11, y + 1, 22, 5, OUTLINE); rect(ctx, x - 10, y + 2, 20, 3, GOLD[1]); rect(ctx, x - 10, y + 2, 19, 1, GOLD[3]); rect(ctx, x - 10, y + 3, 13, 1, GOLD[2]);
  if (!back) { rect(ctx, x - 2, y + 2, 4, 3, GOLD[3]); rect(ctx, x - 1, y + 2, 2, 1, GOLD[0]); rect(ctx, x - 1, y + 2, 1, 3, GOLD[0]); rect(ctx, x - 1, y + 4, 2, 1, GOLD[0]); return; }
  for (const [dx, h] of [[1, 9], [4, 7]]) { const w = Math.round(Math.sin(clock * 5 + dx)); rect(ctx, x + dx - 1 + w, y + 5, 4, h + 1, OUTLINE); rect(ctx, x + dx + w, y + 5, 2, h, GOLD[2]); }
}
function medal(ctx) { // for being first at everything
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) rect(ctx, s * (8 - i) - (s > 0 ? 1 : 0), -47 + i, 2, 2, i % 2 ? '#3f6fd0' : '#ffffff');
  disc(ctx, 0, -36, 4, OUTLINE); disc(ctx, 0, -36, 3, GOLD[1]); disc(ctx, -1, -37, 2, GOLD[2]); rect(ctx, -1, -38, 1, 1, GOLD[4]); rect(ctx, 0, -37, 1, 3, GOLD[0]);
}

/** On top of the shared pose: act, cape (how far it blows), crown false when it fell off, pump (how hard he flexes), glow */
export const drawDaddy = held(-28, (ctx, pose) => {
  const { left = [-20, -22], right = [20, -22], feet = [[-7, 0], [7, 0]], lift = 0, lean = 0, back = false, sit = false, head = [0, 0], clock = 0, act = 1, wind = 1, crown = true } = pose;
  const final = act >= 3;
  const bare = act >= 2 && !final; // he has put away the crown and the cape, and is almost paying attention
  const glow = pose.glow ?? final;
  const down = Math.round(lift + (sit ? 13 : 0));
  const upper = () => { ctx.save(); ctx.translate(Math.round(lean), down); };
  upper(); if (!back && !pose.lying && !bare) cape(ctx, (pose.sway ?? 0) + wind * 9, clock, final); ctx.restore();
  (sit ? [[-14, 1], [14, 1]] : feet).forEach(([x, y], i) => {
    const s = i ? 1 : -1;
    trouser(ctx, [s * 4.5 + lean * 0.5, -21 + down], [x, y], -s, !sit); boot(ctx, x, y, s);
  });
  upper();
  const arm = (hand, s) => muscle(ctx, hand, s, { high: (pose.high ?? hand[1] < -46), glow, pump: pose.pump });
  const early = (h) => h[1] < -50 || back || pose.reach;
  const [hx, hy] = [Math.round(head[0]), -64 + Math.round(head[1])];
  if (back) { arm(left, -1); arm(right, 1); }
  ctx.drawImage(prerender(`chest${back}${glow}`, 34, 28, 17, 1, (art) => chest(art, back, glow)), -17, -49);
  belt(ctx);
  if (!back) {
    for (let i = 0; i < 13; i++) rect(ctx, -6 + i, -46 + Math.round(Math.sin((i / 12) * Math.PI) * 4), 1, 1, i % 2 ? '#ffffff' : '#9aa6bd'); // the chain
    if (early(left)) arm(left, -1);
    if (early(right)) arm(right, 1);
  } else if (!bare) { cape(ctx, (pose.sway ?? 0) + wind * 6, clock, final); }
  if (!bare) for (const s of [-1, 1]) { rect(ctx, s < 0 ? -13 : 7, -49, 6, 4, OUTLINE); rect(ctx, s < 0 ? -12 : 8, -48, 4, 2, GOLD[2]); rect(ctx, s < 0 ? -12 : 8, -48, 2, 1, GOLD[4]); }
  if (bare && !back) medal(ctx);
  pose.middle?.(ctx);
  if (!final && !back) blown(ctx, hx, hy, clock, wind);
  drawCamHead(ctx, hx, hy, { form: 'daddy', back, look: pose.look ?? 0, face: pose.face, hair: final ? 'up' : '', lit: final });
  if (crown && act < 2) laurel(ctx, hx, hy, false);
  if (act === 2) headband(ctx, hx, hy, back, clock);
  if (!back) { if (!early(left)) arm(left, -1); if (!early(right)) arm(right, 1); }
  pose.front?.(ctx);
  ctx.restore();
});
