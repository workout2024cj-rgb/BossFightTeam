// Which pose KJ Lark takes, from his state and attack. The body itself is in kj-view.js.

import { CONFIG } from '../config.js';
import { RIDE_RADIUS, drawRideBall } from './kj-balls.js';
import { GOLD } from './kj-head.js';
import { drawBrokenStilts, drawCannonball, drawFirePin, drawGel, drawGelGun, drawGrenade, drawKeyboard, drawSpyglass, drawWhiteFlag, juggle, drawJugglingBall } from './kj-props.js';
import { drawKj, drawProne } from './kj-view.js';
import { OUTLINE, disc, drawTwinkle, limb, rect } from './pixels.js';
import { clamp01, ease, easeIn, mixNumber, overshoot, smooth } from './scene-kit.js';

const TURN = Math.PI * 2;
const HIP = 30; // how far up he stands on his stilts
const HIGH = CONFIG.arena.top - 49; // how much of his height in the air is the balcony
const wave = (t, speed, phase = 0) => Math.sin(t * speed + phase);
const between = (a, b, t) => a.map((v, i) => mixNumber(v, b[i], t));

// What the last events did to him: seconds since each. renderer.js keeps the time.
export const KJ_MOOD = {
  ballThrow: 'since', rifleFire: 'since', grenadeThrow: 'since', cannonFire: 'since', ballBat: 'since',
  stiltStomp: 'stomp', wallHit: 'wall', hurt: 'gloat', gelHit: 'gel', pianoNote: 'key', swordBounces: 'smug', shotHit: 'ouch', shotReflect: 'worry',
};

// On the balcony his height comes from where he stands, so only the rest of it is in the air.
export const airOf = (boss) => (boss.air > 0 ? Math.max(0, boss.air - HIGH * clamp01((94 - boss.y) / 45)) : 0);

function stars(ctx, y, clock, reach = 12) {
  for (let i = 0; i < 4; i++) {
    const a = clock * 5 + (i / 4) * TURN;
    drawTwinkle(ctx, Math.round(Math.cos(a) * reach), Math.round(y + Math.sin(a) * 4), Math.sin(a) > 0 ? 2 : 1, i % 2 ? '#ffffff' : '#ffe08a');
  }
}

const LORD = {
  perch({ clock, mood, kj }) {
    const wall = kj?.wall;
    if (mood.wall < 0.45) return { face: 'gasp', shake: Math.round(wave(clock, 60) * 2), hatOff: 5, left: [-13, -22 + wave(clock, 40) * 3], right: [13, -22 - wave(clock, 40) * 3] };
    if (mood.gloat < 1.5) return laugh(clock);
    if (wall && wall.hp < wall.maxHp * 0.4) return { face: 'gasp', look: Math.round(wave(clock, 7)), left: [-10, -33], right: [10, -33], lift: Math.abs(wave(clock, 14)) > 0.5 ? 1 : 0 };
    const beat = clock % 6;
    if (beat < 2.4) return { face: 'grin', left: [-11, -8], right: [11, -8], lift: wave(clock, 5) > 0 ? 0 : 1, sway: wave(clock, 2) };
    if (beat < 4) return { face: 'shout', right: [15, -17 + Math.round(wave(clock, 16))], left: [-11, -8], lean: 1 };
    return laugh(clock);
  },
  // An eye to the spyglass, and an arm for whichever cannon is next
  cannons({ clock, mood, kj }) {
    if (mood.since < 0.22) return { face: 'happy', hatOff: 3, left: [-9, -31], right: [9, -31], lift: 1 };
    const next = kj?.cannons.at(-1);
    const dir = (next ? CONFIG.kj.cannonsAt?.[next.index] ?? 240 : 240 + wave(clock, 3)) < 240 ? -1 : 1;
    const [hold, point] = [[dir * 6, -22], [dir * -12, -20 + Math.round(wave(clock, 12))]];
    return { face: 'grin', look: dir, lean: dir, left: dir < 0 ? hold : point, right: dir < 0 ? point : hold, front: (ctx) => drawSpyglass(ctx, dir * 3, -23, dir) };
  },
  minions: ({ clock }) => ({ face: 'shout', left: [-11, -8], right: [10 + Math.round(wave(clock, 14) * 4), -30 + Math.round(wave(clock, 14, 1.5) * 3)], lift: wave(clock, 14) > 0 ? 1 : 0, sway: 2 }),
  fall: ({ clock }) => ({ face: 'gasp', hatOff: 9, stride: Math.round(wave(clock, 34) * 4), sway: wave(clock, 30) * 4, left: [-13 + wave(clock, 40) * 2, -19 + wave(clock, 38) * 9], right: [13 - wave(clock, 40) * 2, -19 + wave(clock, 38, 2) * 9] }),
  downed({ boss, clock }) {
    const left = (boss.wait || 4) - boss.time;
    if (left < 0.7) return { sit: left > 0.35, face: 'stern', lean: Math.round(wave(clock, 40)), left: [-8, -4], right: [8, -4] };
    return { sit: true, face: 'dizzy', lift: boss.time < 0.1 ? 3 : 0, lean: Math.round(wave(clock, 3) * 2), hatOff: boss.time < 0.2 ? 4 : 0, left: [-11, -1], right: [11, -1], front: (ctx) => stars(ctx, -42, clock, 15) };
  },
  climb({ boss, clock }) {
    if (!boss.air) return { face: 'stern', lift: Math.round(3 * smooth(boss.time / 0.3)), left: [-10, -3], right: [10, -3], sway: 2 };
    const reach = wave(clock, 26);
    return { back: true, reach: true, left: [-8, -25 - reach * 8], right: [8, -25 + reach * 8], stride: Math.round(reach * 4), sway: wave(clock, 18) * 2 };
  },
  mount({ boss, clock }) {
    const p = overshoot(clamp01((boss.time / (boss.wait || 1.7) - 0.15) / 0.6));
    const hip = -HIP * p;
    const shaky = (1 - clamp01(boss.time / (boss.wait || 1.7))) * 5 + 1;
    const x = wave(clock, 11) * shaky * p;
    return p <= 0.02 ? { face: 'grin', left: [-9, -4], right: [9, -4], lift: 2 }
      : { face: p > 1 ? 'gasp' : 'shout', stilts: { hip: [x, hip], left: [-7, 0], right: [7, 0] }, left: [-14, -18 + wave(clock, 17) * 4], right: [14, -18 - wave(clock, 17) * 4], sway: -x };
  },
  kick(s) {
    const { boss: { attack: a, facing }, clock } = s;
    const angle = a.angle ?? facing;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const range = CONFIG.kj.attacks.kick.range ?? 66;
    const out = a.phase === 'active' ? 1 : a.index && a.time < 0.12 ? 1 - a.time / 0.12 : 0;
    const back = a.phase === 'active' ? 0 : ease((a.time - (a.index ? 0.1 : 0)) / (a.windup * 0.7));
    const kicking = [mixNumber(-cos * 16 * back, cos * (range - 5), out), mixNumber(-sin * 8 * back - 9 * back, sin * (range - 5), out)];
    const lean = out ? -cos * 5 : cos * 4 * back;
    const pose = onStilts({ right: cos >= 0 ? kicking : [6, 0], left: cos >= 0 ? [-6, 0] : kicking, x: lean, y: out * 4 });
    const arms = 10 * back;
    return { ...pose, face: out ? 'shout' : 'stern', look: Math.sign(Math.round(cos)), left: [-14, -14 - arms * (cos > 0 ? 1 : 0.2)], right: [14, -14 - arms * (cos > 0 ? 0.2 : 1)], sway: -cos * 4,
      before: a.punt && a.phase !== 'active' ? (ctx) => drawCannonball(ctx, Math.round(cos * 14), Math.round(sin * 9) - 5 - Math.round(Math.abs(wave(clock, 9)) * 3), a.time > a.windup * 0.6) : null };
  },
  stomp({ boss: { attack: a }, clock }) {
    const p = clamp01(a.time / a.windup);
    const up = p < 0.82 ? ease(p / 0.75) : 1 - easeIn((p - 0.82) / 0.18);
    const s = a.index % 2 ? -1 : 1;
    const high = [s * (9 + up * 5), -30 * up];
    return { ...onStilts({ [s > 0 ? 'right' : 'left']: high, x: -s * 5 * up + wave(clock, 30) * up, y: -6 * up }), face: up > 0.6 ? 'shout' : 'stern', left: [-14, -13 - 12 * up], right: [14, -13 - 12 * up], sway: s * 3 };
  },
  sweep({ boss: { attack: a, facing }, clock }) {
    const range = (CONFIG.kj.attacks.sweep.range ?? 82) - 6;
    const angle = a.angle ?? facing;
    const active = a.phase === 'active';
    const p = clamp01(a.time / a.windup);
    const swing = active ? clamp01(a.time / (CONFIG.kj.attacks.sweep.active ?? 0.1)) : 0;
    const at = angle - Math.PI / 2 + Math.PI * swing;
    const reach = active ? range : range * (0.25 + 0.6 * smooth(p));
    const leg = [Math.cos(at) * reach, Math.sin(at) * reach * (active ? 1 : 0.8) - (active ? 0 : 6 * (1 - p))];
    const s = Math.cos(at) < 0 ? 'left' : 'right';
    return { ...onStilts({ [s]: leg, x: -Math.cos(at) * 7, y: 7 }), face: active ? 'shout' : 'stern', left: [-15, -16 + wave(clock, 20) * 2], right: [15, -16 - wave(clock, 20) * 2], sway: Math.cos(at) * -5, look: Math.sign(Math.round(Math.cos(angle))) };
  },
  stilted({ boss, walk, clock, mood }) {
    if (mood.stomp < 0.22) return { ...onStilts({ y: 7 * (1 - mood.stomp / 0.22) }), face: 'shout', left: [-14, -8], right: [14, -8] };
    if (mood.gloat < 1.4 && boss.state !== 'recover') return { ...laugh(clock), ...onStilts({ x: wave(clock, 8) * 2 }) };
    const step = walk * 0.55;
    const [a, b] = [wave(step, 1), wave(step, 1, Math.PI)];
    const lift = (v) => -Math.max(0, Math.cos(step + (v ? Math.PI : 0))) * 7 * (walk ? 1 : 0);
    const tip = wave(clock, 2.6) * 3 + (walk ? a * 2 : 0);
    const tired = boss.state === 'recover';
    return { ...onStilts({ left: [-7 + a * (walk ? 5 : 0), lift(0)], right: [7 + b * (walk ? 5 : 0), lift(1)], x: tip }), face: tired ? 'gasp' : 'grin', look: Math.sign(Math.round(Math.cos(boss.facing) * 1.4)),
      left: [-14, -14 + tip * 1.6 + (tired ? wave(clock, 18) * 3 : 0)], right: [14, -14 - tip * 1.6 - (tired ? wave(clock, 18) * 3 : 0)], sway: -tip };
  },
  // Timber
  kneel({ boss, clock }) {
    const t = boss.time / 0.42;
    const dir = Math.cos(boss.facing) < 0 ? -1 : 1;
    if (t < 1) return { ...onStilts({ x: dir * 26 * t * t, y: HIP * t * t, left: [-7, 0], right: [7, 0] }), face: 'gasp', hatOff: 4 + t * 10, lean: dir * 3 * t, left: [-13, -20 + wave(clock, 40) * 8], right: [13, -20 - wave(clock, 40) * 8] };
    const hop = Math.max(0, Math.sin(clamp01((boss.time - 0.42) / 0.2) * Math.PI)) * 5;
    return { sit: true, air: hop, face: 'dizzy', lean: Math.round(wave(clock, 3) * 2), left: [-11, -1], right: [11, -1], behind: (ctx) => drawBrokenStilts(ctx), front: (ctx) => stars(ctx, -42, clock, 15) };
  },
};

const onStilts = ({ x = 0, y = 0, left = [-7, 0], right = [7, 0] } = {}) => ({ stilts: { hip: [x, -HIP + y], left: left.map(Math.round), right: right.map(Math.round) } });
const laugh = (clock) => ({ face: 'happy', lift: wave(clock, 22) > 0 ? 1 : 0, hatOff: wave(clock, 22) > 0 ? 0 : 1, left: [-5, -9], right: [15, -18 + Math.round(wave(clock, 11))], lean: -1 });

const JUGGLER = {
  stalk({ boss, walk, clock, mood }) {
    const n = boss.enraged ? 5 : 3;
    const hand = (phase) => -24 + Math.round(wave(clock, 10, phase) * 3);
    return { face: mood.gloat < 1.4 ? 'happy' : 'grin', stride: Math.round(wave(walk, 1.1) * 2), lift: wave(clock, 5) > 0 ? 0 : 1, sway: wave(clock, 3) * 2, look: Math.round(wave(clock, 2)),
      left: [-16, hand(0)], right: [16, hand(Math.PI)], front: (ctx) => juggle(ctx, clock, n, { width: 17, height: boss.enraged ? 54 : 46, base: -28 }) };
  },
  throw({ boss: { attack: a, facing }, clock, mood }) {
    const angle = a.angle ?? facing;
    const s = Math.cos(angle) < 0 ? -1 : 1;
    const left = a.count - a.thrown;
    const thrown = mood.since < 0.13;
    const p = a.phase === 'windup' ? ease(a.time / a.windup) : clamp01(a.time / 0.3);
    const arm = thrown ? [s * 11 + Math.cos(angle) * 15, -28 + Math.sin(angle) * 13] : [-s * -12 - s * 9 * p, -30 - 17 * p];
    const other = [-s * 15, -23 + Math.round(wave(clock, 12) * 3)];
    return { face: thrown ? 'shout' : 'grin', look: s, lean: thrown ? s * 3 : -s * 2 * p, sway: s * 3, reach: !thrown, left: s < 0 ? arm : other, right: s < 0 ? other : arm,
      front(ctx) {
        if (left > 0 && !thrown) drawJugglingBall(ctx, Math.round(arm[0]), Math.round(arm[1]) - 5, a.thrown, 4);
        for (let i = 1; i < left; i++) { const t = (clock * 1.4 + i / Math.max(1, left - 1)) % 1; drawJugglingBall(ctx, Math.round(other[0] + wave(t * TURN, 1) * 3), Math.round(other[1] - 6 - Math.sin(t * Math.PI) * 26), a.thrown + i, 3); }
      } };
  },
  five: (s) => JUGGLER.throw(s),
  ride({ boss: { attack: a, facing }, clock }) {
    const angle = a.angle ?? facing;
    const go = a.phase === 'active';
    const p = clamp01(a.time / a.windup);
    const s = Math.cos(angle) < 0 ? -1 : 1;
    const mount = a.index ? 1 : ease(p / 0.35);
    const rev = go ? a.time * 18 : -easeIn(p) * 9;
    const run = wave(clock, go ? 34 : 10 + p * 24);
    const y = -RIDE_RADIUS * 2 + 5;
    return { air: Math.round(-y * mount + Math.sin(clamp01(mount) * Math.PI) * 14), stride: Math.round(run * 4), face: go ? 'shout' : 'grin', look: s, lean: go ? s * 3 : -Math.round(s * 2 * p + wave(clock, 14)),
      sway: go ? -s * 5 : 0, left: [-17, -34 + Math.round(wave(clock, 16) * 5)], right: [17, -34 - Math.round(wave(clock, 16) * 5)],
      before: (ctx) => drawRideBall(ctx, go ? 0 : Math.round(wave(clock, 50) * p), y / 2 - 3, angle, rev) };
  },
  // It ends the way it always ends
  tumble({ boss, clock }) {
    const t = boss.time;
    const s = Math.cos(boss.facing) < 0 ? -1 : 1;
    const away = (ctx) => { if (t < 0.9) drawRideBall(ctx, Math.round(-s * (14 + ease(t / 0.9) * 46)), -14 - Math.round(Math.abs(Math.sin(t * 9)) * 16 * (1 - t)), boss.facing + Math.PI, t * 8); };
    if (t < 0.34) return { air: Math.round(28 * (1 - easeIn(t / 0.34))), lying: t > 0.17 ? s : 0, face: 'gasp', left: [-16, -44], right: [16, -44], before: away };
    return { sit: true, face: 'dizzy', air: Math.round(Math.max(0, Math.sin(clamp01((t - 0.34) / 0.18) * Math.PI)) * 5), lean: Math.round(wave(clock, 3) * 2), left: [-15, -4], right: [15, -4], before: away, front: (ctx) => stars(ctx, -52, clock) };
  },
  pins({ boss: { attack: a }, clock, mood }) {
    const up = mood.since < 0.16;
    const hands = up ? [[-15, -58], [15, -58]] : [[-15, -26 + Math.round(wave(clock, 14) * 4)], [15, -26 - Math.round(wave(clock, 14) * 4)]];
    return { face: up ? 'shout' : 'grin', lift: up ? -2 : 1, left: hands[0], right: hands[1], sway: wave(clock, 8) * 3,
      front(ctx) {
        if (a.wave >= a.waves) return;
        for (let i = 0; i < 3; i++) { const t = (clock * 1.1 + i / 3) % 1; drawFirePin(ctx, Math.round(-17 + 34 * t), Math.round(-28 - Math.sin(t * Math.PI) * 42), t * 12 + i, clock); }
      } };
  },
  piano({ boss, clock, mood, beat }) {
    const a = boss.attack;
    const wild = a?.name === 'scale';
    const hit = mood.key < 0.16;
    const x = (k) => Math.round(((k + 0.5) / 8 - 0.5) * 56);
    const key = mood.keyIndex ?? 3;
    const run = wild ? x((clock * 14) % 8) : 0;
    const idle = (phase) => -13 - Math.round(Math.max(0, wave(clock, 7, phase)) * 4);
    const [l, r] = wild ? [[run - 6, -12], [run + 6, -12]] : hit ? [[Math.min(x(key), 6) - 4, key < 4 ? -11 : -20], [Math.max(x(key), -6) + 4, key < 4 ? -20 : -11]] : [[-13, idle(0)], [13, idle(2)]];
    return { face: wild ? 'shout' : mood.gloat < 1.4 ? 'happy' : hit ? 'shout' : 'grin', look: Math.sign(run || (hit ? x(key) : 0)), lift: 9 + (beat > 0.5 ? 1 : 0), head: [Math.round(wave(clock, 7) * 1.4), hit ? 1 : 0], left: l, right: r,
      front: (ctx) => { ctx.translate(0, -9 - (beat > 0.5 ? 1 : 0)); drawKeyboard(ctx, 0, 10, { pressed: wild ? Math.floor((clock * 28) % 16) : hit ? key * 2 : -1, bow: true }); } };
  },
  kneel: ({ clock }) => ({ sit: true, face: 'dizzy', lean: Math.round(wave(clock, 3) * 2), left: [-15, -5], right: [15, -5], front(ctx) {
    for (let i = 0; i < 4; i++) drawJugglingBall(ctx, [-26, -20, 22, 29][i], [2, 6, 6, 1][i], i, 4);
    stars(ctx, -50, clock);
  } }),
  recover: (s) => (s.boss.stunned ? { face: 'dizzy', lean: Math.round(wave(s.clock, 6) * 2), left: [-14, -14], right: [14, -14], front: (ctx) => stars(ctx, -56, s.clock) }
    : { face: 'gasp', lift: wave(s.clock, 9) > 0 ? 1 : 0, left: [-13, -15], right: [11, -40], sway: wave(s.clock, 9) }), // out of balls, wiping his forehead
};

const gun = (angle, x, y, kick = 0) => {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const at = (d) => [Math.round(x + cos * (d - kick)), Math.round(y + sin * (d - kick))];
  const [near, far] = [at(1), at(10)];
  return { left: cos < 0 ? far : near, right: cos < 0 ? near : far, look: Math.sign(Math.round(cos * 1.4)), front: (ctx) => {
    drawGelGun(ctx, ...at(0), angle, true);
    for (const [hx, hy] of [near, far]) { disc(ctx, hx, hy + 1, 3, OUTLINE); disc(ctx, hx, hy + 1, 2, '#3a3e46'); }
  } };
};
const SEAL = {
  stalk({ boss, walk, clock, mood }) {
    const s = Math.cos(boss.facing) < 0 ? -1 : 1;
    if (mood.smug < 0.9) return { face: 'happy', lean: -s, left: s < 0 ? [-14, -16] : [6, -30 + Math.round(wave(clock, 22) * 2)], right: s < 0 ? [-6, -30 + Math.round(wave(clock, 22) * 2)] : [14, -16] }; // brushes it off his shoulder
    const pose = gun(Math.sin(boss.facing) < -0.3 ? -0.5 : 0.35, 0, -20);
    const mirrored = gun(s < 0 ? Math.PI - 0.35 : 0.35, 0, -20);
    return { ...(s < 0 ? mirrored : pose), face: mood.gloat < 1.4 ? 'happy' : 'stern', look: s, stride: Math.round(wave(walk, 1.2) * 3), lift: walk && Math.abs(wave(walk, 1.2)) > 0.6 ? 1 : wave(clock, 4) > 0.5 ? 1 : 0 };
  },
  rifle({ boss: { attack: a, facing }, mood }) {
    const kick = mood.since < 0.12 ? 5 * (1 - mood.since / 0.12) : 0;
    const angle = a.angle ?? facing;
    return { ...gun(angle, Math.cos(angle) * 6, -25, kick), face: kick ? 'shout' : 'stern', lean: -Math.round(Math.cos(angle) * kick * 0.6), lift: 2 };
  },
  grenades({ boss: { attack: a, facing }, mood, clock }) {
    const s = Math.cos(facing) < 0 ? -1 : 1;
    const out = mood.since < 0.16;
    const p = a.phase === 'windup' ? ease(a.time / a.windup) : clamp01(a.time / 0.25);
    const arm = out ? [s * 24, -32] : [-s * 2 + s * 16 * (1 - p), -34 - 22 * p];
    const other = out ? [-s * 16, -24] : [s * 18, -30];
    return { face: out ? 'shout' : 'stern', look: s, lean: out ? s * 4 : -s * 3 * p, reach: !out, left: s < 0 ? arm : other, right: s < 0 ? other : arm,
      front: (ctx) => { if (!out && a.thrown < a.count) { drawGrenade(ctx, Math.round(arm[0]), Math.round(arm[1]) - 5); if (Math.floor(clock * 12) % 2) rect(ctx, Math.round(arm[0]) + 3, Math.round(arm[1]) - 12, 2, 2, '#ff5a5f'); } } };
  },
  tackle({ boss: { attack: a, facing }, clock }) {
    const angle = a.angle ?? facing;
    const s = Math.cos(angle) < 0 ? -1 : 1;
    if (a.phase !== 'active') { // low start, one foot scraping
      const p = ease(a.time / a.windup);
      return { face: 'stern', look: s, lift: Math.round(6 * p), lean: s * Math.round(5 * p), stride: a.locked ? 0 : Math.round(wave(clock, 26) * 3), left: [s < 0 ? -16 : -17 * p - 8, -16 + 14 * p], right: [s < 0 ? 17 * p + 8 : 16, -16 + 14 * p] };
    }
    if (Math.abs(Math.cos(angle)) > 0.45) return { lying: s, air: 14, face: 'shout', left: [-7, -62], right: [7, -62], reach: true, stride: Math.round(wave(clock, 40) * 3) };
    const down = Math.sin(angle) > 0;
    return { air: 8, back: !down, face: 'shout', stride: Math.round(wave(clock, 40) * 4), reach: !down, left: down ? [-9, -12] : [-9, -60], right: down ? [9, -12] : [9, -60] };
  },
  pushups({ boss: { attack: a, facing }, clock }) {
    const p = clamp01(a.time / a.windup);
    const down = p < 0.6 ? smooth(p / 0.6) : 1 - easeIn((p - 0.6) / 0.4); // slowly down, then up with everything he has
    return { prone: { dir: Math.cos(facing) < 0 ? -1 : 1, down: a.index >= a.count ? 0 : down, clock } };
  },
  shark({ boss: { attack: a, facing }, clock, kj }) {
    const angle = kj?.shark?.angle ?? facing;
    const s = Math.cos(angle) < 0 ? -1 : 1;
    if (a.phase === 'windup' && !a.index && a.time < 0.4) return { face: 'shout', left: [-8, -46], right: [8, -46], lift: 1 }; // calls it with both hands
    const arm = [Math.cos(angle) * 24, -30 + Math.sin(angle) * 14];
    return { face: 'shout', look: s, lean: s * 2, left: s < 0 ? arm : [-12, -20], right: s < 0 ? [12, -20] : arm, lift: wave(clock, 18) > 0 ? 1 : 0 };
  },
  kneel: ({ clock }) => ({ sit: true, face: 'dizzy', lean: Math.round(wave(clock, 5) * 2), shake: wave(clock, 30) > 0.8 ? 1 : 0, left: [-15, -5], right: [15, -5], front: (ctx) => stars(ctx, -52, clock) }),
  recover: ({ boss, clock }) => (boss.stunned ? { face: 'dizzy', lean: Math.round(wave(clock, 6) * 2), front: (ctx) => stars(ctx, -58, clock) } : { face: 'gasp', lift: wave(clock, 9) > 0 ? 2 : 0, lean: 1, left: [-10, -13], right: [10, -13] }),
};

function poseOf(form, s) {
  const { boss, clock } = s;
  const { state, attack } = boss;
  if (state === 'dead') {
    if (form === 'lord' && s.mood.fall < 0.45) return LORD.kneel({ ...s, boss: { ...boss, time: s.mood.fall } });
    if (s.mood.fall < 0.5) return { face: 'gasp', shake: Math.round(wave(clock, 60) * 2), hatOff: 6, left: [-14, form === 'lord' ? -26 : -52], right: [14, form === 'lord' ? -26 : -52] };
    const y = form === 'lord' ? -10 : -20;
    return { sit: true, face: 'gasp', lean: Math.round(wave(clock, 2)), left: [form === 'lord' ? -10 : -15, -3], right: [form === 'lord' ? 13 : 18, y], front: (ctx) => drawWhiteFlag(ctx, form === 'lord' ? 13 : 18, y + 3, clock) };
  }
  if (form === 'lord') {
    if (LORD[state]) return LORD[state](s);
    if (attack && LORD[attack.name]) return LORD[attack.name](s);
    if (boss.stunned) return { face: 'dizzy', lean: Math.round(wave(clock, 6) * 2), front: (ctx) => stars(ctx, -44, clock, 15) };
    return boss.stilts ? LORD.stilted(s) : boss.perched ? LORD.perch(s) : laugh(clock);
  }
  const moves = form === 'juggler' ? JUGGLER : SEAL;
  if (boss.piano && !['kneel', 'santa'].includes(state)) return moves.piano(s);
  if (attack && moves[attack.name]) return moves[attack.name](s);
  if (state === 'recover' && boss.stunned && boss.lastAttack === 'ride') return moves.tumble(s);
  return (moves[state] ?? moves.stalk)(s);
}

// Gel sticks. The more of it, the nearer he is to his knees.
const SPOTS = [[-6, -28], [5, -20], [-3, -42], [8, -30], [-10, -14], [3, -36], [-8, -22], [6, -45], [0, -25], [10, -18], [-5, -48], [2, -15]];
function gelled(ctx, stagger, clock) {
  const n = Math.ceil((stagger / CONFIG.boss.stagger.max) * SPOTS.length);
  for (let i = 0; i < n; i++) {
    const [x, y] = SPOTS[i];
    drawGel(ctx, x, y, 1);
    const drip = Math.floor((clock * 3 + i * 1.7) % 5);
    rect(ctx, x, y + 2, 1, drip, '#35d07a');
  }
}

/** `s`: { boss, kj, walk, clock, bonk, mood, beat } */
export function drawKjBoss(ctx, form, s) {
  const pose = poseOf(form, s);
  const { boss, clock, mood } = s;
  if (pose.prone) return drawProne(ctx, pose.prone);
  pose.before?.(ctx);
  const twitch = mood.gel < 0.14 ? Math.round(wave(clock, 90)) : 0;
  const ouch = mood.ouch < 0.3 || s.bonk > 0;
  const { front } = pose;
  drawKj(ctx, form, { ...pose, air: (pose.air ?? 0), shake: (pose.shake ?? 0) + twitch, face: ouch && boss.state !== 'dead' ? 'dizzy' : twitch ? 'gasp' : pose.face, front(art) {
    if (form === 'seal' && (boss.armored || boss.state === 'kneel') && !pose.lying) gelled(art, boss.state === 'kneel' ? CONFIG.boss.stagger.max : boss.stagger, clock);
    front?.(art);
  } });
}
