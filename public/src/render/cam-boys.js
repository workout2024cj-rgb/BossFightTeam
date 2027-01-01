// Christian, KJ and Mi-Cuh when they fight for Cameron: their own bodies, his headband.
// Each kept one thing from his old job. Origin (0, 0) is the floor under the boy.

import { CONFIG } from '../config.js';
import { GOLD } from './cam-head.js';
import { shownPose } from './cam-moves.js';
import { drawHandCannon, drawMic } from './cam-props.js';
import { drawChristian } from './christian-view.js';
import { drawKj } from './kj-view.js';
import { drawPerson } from './micah-view.js';
import { drawWheel, stars } from './micah-props.js';
import { OUTLINE, disc, limb, rect, turned } from './pixels.js';
import { clamp01, ease } from './scene-kit.js';

// Seconds and sizes, in case the numbers are not there yet
const B = CONFIG.cam.boyAttacks ?? { mic: { windup: 0.95, active: 0.09, range: 54, halfAngle: 1.05 }, cannon: { windup: 0.9 }, ride: { windup: 0.95 } };
const BUILD = { // where the shoulders are, the head, and the edges of the headband on it
  christian: { shoulder: [9, -25], head: -46, band: [-8, 8, 4] },
  kj: { shoulder: [10, -31], head: -51, band: [-7, 7, 4] },
  micah: { shoulder: [10, -32], head: -53, band: [-7, 7, 4] },
};
const FACES = { calm: ['smirk', 'grin', 'smirk'], happy: ['happy', 'happy', 'happy'], shout: ['shout', 'shout', 'shout'], gasp: ['gasp', 'gasp', 'gasp'], dizzy: ['dizzy', 'dizzy', 'dizzy'], stern: ['belt', 'stern', 'mad'] };
const WHO = ['christian', 'kj', 'micah'];
const wave = (t, speed, phase = 0) => Math.sin(t * speed + phase);
const side = (angle) => (Math.cos(angle ?? 0) < 0 ? -1 : 1);

// Team Cameron. They paid for these themselves.
function band(ctx, x, y, [from, to, row], back, clock) {
  const w = to - from;
  rect(ctx, x + from - 1, y + row - 1, w + 2, 5, OUTLINE); rect(ctx, x + from, y + row, w, 3, GOLD[1]); rect(ctx, x + from, y + row, w, 1, GOLD[3]); rect(ctx, x + from, y + row + 1, w - 4, 1, GOLD[2]);
  if (!back) { rect(ctx, x - 1, y + row, 3, 3, '#ffffff'); rect(ctx, x, y + row + 1, 2, 1, GOLD[0]); return; }
  for (const [dx, h] of [[0, 8], [3, 6]]) { const s = Math.round(wave(clock, 6, dx)); rect(ctx, x + dx - 1 + s, y + row + 3, 4, h + 1, OUTLINE); rect(ctx, x + dx + s, y + row + 3, 2, h, GOLD[2]); }
}

// Everybody's pose in the same words: hands are measured from his own shoulders, outwards and down.
function body(ctx, id, { face = 'calm', look = 0, back = false, left = [4, 14], right = [4, 14], lift = 0, lean = 0, sit = false, head = [0, 0], air = 0, shake = 0, step = 0, feet, board, front }, clock) {
  const { shoulder: [sx, sy], head: top, band: shape } = BUILD[id];
  const [l, r] = [[-sx - left[0], sy + left[1]], [sx + right[0], sy + right[1]]].map((h) => h.map(Math.round));
  const pose = { face: FACES[face][WHO.indexOf(id)], look, back, left: l, right: r, lift: Math.round(lift), lean: Math.round(lean), head, air: Math.round(air), shake: Math.round(shake), clock };
  const extras = (art) => {
    band(art, head[0], top + head[1], shape, back, clock);
    for (const [hx, hy] of [l, r]) { rect(art, hx - 2, hy - 2, 5, 3, OUTLINE); rect(art, hx - 1, hy - 1, 3, 1, GOLD[2]); } // and the wristbands
    front?.(art, { left: l, right: r });
  };
  if (id === 'christian') {
    const down = pose.lift + (sit ? 6 : 0);
    drawChristian(ctx, 'chud', { state: 'stalk', facing: Math.PI / 2, pose: { ...pose, stride: Math.round(step), kneel: sit, front(art) { art.save(); art.translate(pose.lean, down); extras(art); art.restore(); } } }, 0, clock);
  } else if (id === 'kj') drawKj(ctx, 'juggler', { ...pose, stride: Math.round(step), sit, front: extras });
  else drawPerson(ctx, 'wheel', { ...pose, sit, feet: feet ?? [[-5, -Math.max(0, -step)], [5, -Math.max(0, step)]], behind: board, front: extras });
}

// Mi-Cuh does not walk. Not since 2019.
const riding = (clock, d, { tilt = 0, fast = 8 } = {}) => ({ board: (ctx) => drawWheel(ctx, 0, 0, { clock, tilt, spin: clock * fast * d }), feet: [[-11, -9 + tilt], [11, -9 - tilt]], lift: -8 });

const MOVES = {
  // The microphone goes round. Then it goes out.
  mic(boy, clock, t, go) {
    const a = boy.angle ?? 0;
    const s = side(a);
    const range = B.mic.range - 4;
    const late = boy.time > B.mic.windup - 0.16;
    const sweep = (go ? clamp01(boy.time / (B.mic.active || 0.1)) * 2 - 1 : -1.3) * B.mic.halfAngle * s;
    const spot = go ? [Math.cos(a + sweep) * range, Math.sin(a + sweep) * range - 6] : late ? [Math.cos(a + sweep) * 26, Math.sin(a + sweep) * 20 - 26] : [Math.cos(clock * 16) * 25, Math.sin(clock * 16) * 7 - 60];
    const arm = go ? [13, 2] : late ? [8, -2] : [1, -24];
    return { face: go ? 'shout' : 'calm', look: s, lean: go ? s * 4 : 0, lift: go ? 2 : 0, [s < 0 ? 'left' : 'right']: arm, [s < 0 ? 'right' : 'left']: [5, 6], front(ctx, h) {
      const [hx, hy] = s < 0 ? h.left : h.right;
      limb(ctx, hx, hy, spot[0], spot[1], 3, OUTLINE); limb(ctx, hx, hy, spot[0], spot[1], 1, GOLD[2]);
      const [mx, my] = spot.map(Math.round);
      if (go) for (let i = 1; i < 6; i++) { const b = a + sweep - s * i * 0.16; disc(ctx, Math.round(Math.cos(b) * range), Math.round(Math.sin(b) * range - 6), 4 - Math.floor(i / 2), i < 3 ? '#ffffff' : GOLD[2]); }
      disc(ctx, mx, my, 5, OUTLINE); disc(ctx, mx, my, 4, '#8d94a8'); disc(ctx, mx - 1, my - 1, 2, '#dfe5f2'); rect(ctx, mx - 3, my + 1, 7, 1, '#565b69');
    } };
  },
  cannon(boy, clock, t, go) {
    const a = boy.angle ?? 0;
    const s = side(a);
    const kick = go || boy.state === 'recover' ? Math.max(0, 1 - boy.time / 0.25) : 0;
    const [ox, oy] = [-Math.cos(a) * kick * 8, -Math.sin(a) * kick * 5];
    return { face: kick ? 'shout' : 'calm', look: s, lean: -Math.cos(a) * (t * 2 + kick * 5), lift: 2 + kick * 2, shake: !kick && t > 0.6 ? wave(clock, 60) * 0.7 : 0,
      left: s < 0 ? [6 - ox, 13 + oy] : [-12 - ox, 16 + oy], right: s < 0 ? [-12 + ox, 16 + oy] : [6 + ox, 13 + oy], front: (ctx) => drawHandCannon(ctx, s * 5 + ox, -19 + oy, a, kick ? 0 : t, clock) };
  },
  ride(boy, clock, t, go) {
    const s = side(boy.angle);
    const flat = Math.abs(Math.cos(boy.angle ?? 0));
    if (go) return { ...riding(clock, s, { tilt: s * 3 * flat, fast: 34 }), face: 'shout', look: s, lean: s * 7 * flat, lift: -5, left: [11, -4 + wave(clock, 24) * 2], right: [11, -4 - wave(clock, 24) * 2] };
    return { ...riding(clock, s, { tilt: -s * 4 * t, fast: 20 }), look: s, lean: -s * 5 * t, lift: -8 + t * 6, left: [8, 2 + t * 4], right: [8, 2 + t * 4], shake: t > 0.5 ? wave(clock, 50) * 0.7 : 0 };
  },
};
const MOVE = { christian: 'mic', kj: 'cannon', micah: 'ride' };

function poseOf(boy, { boss, cam, clock, walk, mood, told }) {
  const { id, state, time = 0 } = boy;
  const d = side(boy.facing);
  const me = WHO.indexOf(id);
  const on = id === 'micah' ? riding(clock, d) : {};
  const move = boy.move ?? MOVE[id];
  if (state === 'windup') return MOVES[move](boy, clock, clamp01(time / B[move].windup), false);
  if (state === 'act') return MOVES[move](boy, clock, 1, true);
  if (state === 'recover') {
    if (boy.dazed) return { sit: true, face: 'dizzy', left: [5, 24], right: [5, 24], front: (ctx) => stars(ctx, BUILD[id].head - 4, clock) };
    if (move === 'cannon' && time < 0.25) return MOVES.cannon(boy, clock, 1, false);
    return { ...on, face: 'gasp', lift: (on.lift ?? 0) + 2 + (wave(clock, 12) > 0 ? 1 : 0), left: [3, 16], right: [3, 16], head: [0, 1] };
  }
  if (state === 'pose') {
    const shown = shownPose({ boss, cam, mood, told });
    const pop = shown && shown.since < 0.08 ? 2 : 0;
    if (shown?.step === 'parry') return { face: 'stern', lift: 3 - pop, left: [15, -5], right: [15, -5], ...(id === 'micah' && { feet: [[-10, 0], [10, 0]] }) }; // wide
    if (shown) return { face: 'happy', lift: -2 - pop, left: [2, -32], right: [2, -29], step: 10 }; // tall
    if (boss.attack?.name === 'fullflex') return { face: 'gasp', lift: 4, left: [-12, -7], right: [-12, -7], shake: wave(clock, 50, me) * 0.7 }; // somebody has to stand here
    return { left: [5, 12], right: [5, 12], lift: wave(clock, 5, me) > 0 ? 1 : 0 };
  }
  if (state === 'cheer') {
    if (walk) return { ...on, face: 'happy', look: d, step: wave(walk, 1) * 4, left: [5, 10], right: [5, 10] };
    const v = Math.abs(wave(clock, 7, me * 1.3));
    return { ...on, face: v > 0.5 ? 'shout' : 'happy', air: v * 5, left: [4, -18 - v * 5], right: [4, -18 - v * 5], look: Math.round(wave(clock, 2, me)) };
  }
  if (state === 'arrive') { const v = wave(time, 18); return { ...on, face: 'happy', step: v * 5, air: Math.sin(clamp01(time / (CONFIG.cam.boys?.arrive ?? 1.4)) * Math.PI) * 26, left: [8, -14 + v * 4], right: [8, -14 - v * 4] }; }
  // Somewhere round his knight, looking busy
  const back = Math.sin(boy.facing ?? 1) < -0.6;
  const base = { ...on, look: d, back, step: walk ? wave(walk, 1) * 4 : 0, lift: (on.lift ?? 0) + (wave(clock, 4, me) > 0.3 ? 1 : 0) };
  if (id === 'kj') return { ...base, left: [-10, 16], right: [3, 13], front: back ? undefined : (ctx) => drawHandCannon(ctx, d * 3, -18, d < 0 ? Math.PI - 0.5 : 0.5) };
  if (id === 'christian') return { ...base, left: [4, 12], right: [-1, 4], front: back ? undefined : (ctx, h) => drawMic(ctx, h.right[0], h.right[1] - 5) };
  return { ...base, lean: d * 2, left: [6, 7 + wave(clock, 5) * 2], right: [6, 7 - wave(clock, 5) * 2] };
}

/** `s`: { boss, cam, clock, walk, mood, told } */
export function drawBoy(ctx, boy, s) {
  const { id, time = 0 } = boy;
  const { clock } = s;
  const state = boy.state === 'launched' && s.boss?.state === 'dead' ? 'down' : boy.state; // time stops when the legend falls, so they land first
  const whole = (pose) => (art) => body(art, id, pose, clock);
  if (state === 'down') {
    const d = side(boy.angle);
    ctx.save();
    ctx.translate(d * 24, -8);
    turned(ctx, (-d * Math.PI) / 2, 0, whole({ face: 'dizzy', left: [7, -12], right: [7, 8] }));
    ctx.restore();
    if (id === 'micah') drawWheel(ctx, d * 36, 3, { clock, tilt: 5, spin: clock * 2 });
    ctx.save(); ctx.translate(-d * 22, 0); stars(ctx, -26, clock, 11); ctx.restore();
    return;
  }
  if (state === 'thrown' || state === 'launched') {
    const held = state === 'thrown' && boy.phase !== 'fly';
    const d = held ? 1 : side(boy.angle);
    const flap = wave(clock, 30) * 4;
    const up = held ? ease(time / 0.25) * 66 + 18 + wave(clock, 30) * 0.5 : state === 'thrown' ? 26 : 22 + Math.sin(clamp01(time / 0.85) * Math.PI) * 18;
    const turn = state === 'thrown' ? (d * Math.PI) / 2 : Math.round(clock * 14) * (Math.PI / 8) * d; // a human torpedo, or a human boomerang
    ctx.save();
    ctx.translate(0, -Math.round(up) + 28);
    turned(ctx, turn, -28, whole({ face: held ? 'gasp' : 'shout', left: [5, -16 + flap], right: [5, -16 - flap], step: flap }));
    ctx.restore();
    return;
  }
  body(ctx, id, poseOf(boy, s), clock);
}
