// Which pose Cameron takes, from his state and attack. The bodies are in cam-body.js.

import { ABS, drawDaddy, drawLiberal } from './cam-body.js';
import { GOLD } from './cam-head.js';
import { drawBarbell, drawCancelled, drawIcedCoffee, drawMegaphone, drawPhone, drawPlate, drawPoem, drawSign, drawStamp, stars } from './cam-props.js';
import { OUTLINE, drawTwinkle, rect } from './pixels.js';
import { clamp01, ease, easeIn, mixNumber, smooth } from './scene-kit.js';

const TURN = Math.PI * 2;
const wave = (t, speed, phase = 0) => Math.sin(t * speed + phase);
const side = (angle) => (Math.cos(angle ?? 0) < 0 ? -1 : 1);
const between = (a, b, t) => a.map((v, i) => mixNumber(v, b[i], t));
const due = (a) => clamp01(a.time / (a.windup || 1)); // how far the wind-up is
const gaze = (angle) => Math.sign(Math.round(Math.cos(angle ?? Math.PI / 2) * 1.4));
const away = (angle) => Math.sin(angle ?? 0) < -0.75; // he looks at the back wall
// One hand does something, the other something else. `s` is the side of the first
const hands = (s, one, other) => (s < 0 ? { left: one, right: other } : { left: other, right: one });
const toward = (angle, far, y = -33, flat = 0.7) => [Math.cos(angle) * far, y + Math.sin(angle) * far * flat];

// Seconds since the last of each; renderer.js keeps the time, and what they said in `told`.
export const CAM_MOOD = {
  hurt: 'gloat', absBlock: 'abs', guardBreak: 'guard', camThrow: 'since', camShotHit: 'ouch', boyCrash: 'ouch', boyThrown: 'threw', flexCount: 'count', fullFlex: 'flex',
  poseGo: 'struck', pose: 'shown', cancelStamp: 'stamp', heCancelled: 'self', megaphoneShout: 'shout', megaphoneCount: 'beat', commentDrop: 'typed', halfBoom: 'boom',
  arrow: 'arrow', deadliftSlam: 'slam', auraTurn: 'turn', eightPack: 'eight', wallStart: 'wall', actStart: 'act', actOver: 'over', finalBow: 'bowed',
};
export const camAir = (boss) => boss.air ?? 0;

const steps = (walk, wide, stride = 4, speed = 1.1) => { const v = walk ? wave(walk, speed) : 0; return [[-wide, -Math.max(0, v) * stride], [wide, -Math.max(0, -v) * stride]]; };

// --- Open mic night ---

const LIBERAL = {
  twirl({ boss, clock }) {
    const a = boss.attack;
    const p = due(a);
    const s = side(a.angle ?? boss.facing);
    const going = a.phase === 'active' || (a.index > 0 && a.time < 0.16);
    if (going) { // one foot on the floor, and a shoe where your face was
      const turn = clock * 30;
      return { spin: true, back: Math.cos(turn) < -0.3, face: 'shout', lift: 1, left: [-19, -33 + wave(turn, 1) * 3], right: [19, -33 - wave(turn, 1) * 3], feet: [[0, 0], [Math.cos(turn) * 22, -5 + Math.sin(turn) * 3]] };
    }
    const tip = a.held ? wave(clock, 38) * 0.7 * p : 0; // wait for it
    const c = ease(p * 1.3);
    return { face: a.held && p > 0.35 ? 'happy' : 'smug', look: s, lean: -s * 4 * c + tip, lift: 4 * c, sway: -s * 4 * c, ...hands(s, [-s * 2, -27], [-s * 17, -30 - c * 4]), feet: s < 0 ? [[-3 - c * 2, -c * 7], [5, 0]] : [[-5, 0], [3 + c * 2, -c * 7]] };
  },
  signs({ boss, clock, mood }) {
    const a = boss.attack;
    const s = side(a.angle ?? boss.facing);
    const out = mood.since < 0.16;
    const p = a.thrown ? clamp01(mood.since / 0.3) : ease(due(a));
    const hand = out ? toward(a.angle ?? boss.facing, 20, -33) : between([s * 13, -24], [-s * 9, -50], p);
    return { face: out ? 'shout' : 'smug', look: s, lean: out ? s * 4 : -s * 3 * p, sway: out ? -s * 3 : s * 2, lift: out ? 2 : 0, feet: [[-6, 0], [6, 0]], ...hands(s, hand, [-s * 14, -24]),
      behind: (ctx) => { const left = (a.count ?? 3) - (a.thrown ?? 0); for (let i = 1; i < left; i++) drawSign(ctx, -s * (17 + i * 5), -34 + i * 2, (a.thrown ?? 0) + i, -s * (0.25 + i * 0.16)); },
      front: (ctx) => { if (!out && (a.thrown ?? 0) < (a.count ?? 3)) drawSign(ctx, hand[0], hand[1] - 12, a.thrown ?? 0, -s * 0.5 * p + wave(clock, 30) * 0.03); } };
  },
  cancel({ boss, clock, mood }) {
    const a = boss.attack;
    if (a.phase === 'active' || mood.stamp < 0.3) return { face: 'shout', lift: 6, lean: side(boss.facing) * 2, sway: wave(clock, 30), left: [-7, -19], right: [7, -19], feet: [[-9, 0], [9, 0]], front: (ctx) => drawStamp(ctx, 0, -13) };
    const p = due(a);
    const up = ease(p * 1.8);
    const y = -30 - up * 38;
    return { face: p > 0.75 ? 'shout' : 'smug', lift: p > 0.75 ? -2 : 2 - up * 2, left: [-5, y + 6], right: [5, y + 6], reach: true, shake: p > 0.6 ? wave(clock, 60) * 0.8 : 0, feet: [[-6, 0], [6, 0]], front: (ctx) => drawStamp(ctx, 0, y + Math.round(wave(clock, 12))) };
  },
  // A tray, and a good arm
  latte({ boss, clock, mood }) {
    const a = boss.attack;
    const s = side(boss.facing);
    const out = mood.since < 0.15;
    const p = a.thrown ? clamp01(mood.since / 0.26) : ease(due(a));
    const hand = out ? [s * 19, -52] : between([s * 13, -25], [s * 7, -49], p);
    const tray = [-s * 18, -32 + Math.round(wave(clock, 9))];
    return { face: out ? 'happy' : 'smug', look: s, lean: out ? s * 2 : -s * p, lift: out ? -2 : 0, feet: [[-5, 0], [5, out ? -3 : 0]], ...hands(s, hand, tray), front(ctx) {
      rect(ctx, tray[0] - 11, tray[1] - 5, 23, 4, OUTLINE); rect(ctx, tray[0] - 10, tray[1] - 4, 21, 2, '#c9ccd8'); rect(ctx, tray[0] - 10, tray[1] - 4, 21, 1, '#ffffff');
      for (const dx of [-5, 5]) drawIcedCoffee(ctx, tray[0] + dx, tray[1] - 12);
      if (!out) drawIcedCoffee(ctx, hand[0], hand[1] - 6, -s * 0.3 * p);
    } };
  },
  // Nobody asked. That has never stopped him.
  hottake({ boss, clock, mood }) {
    const s = side(boss.facing);
    const beat = Math.floor(clock * 2.3) % 3;
    const talk = Math.floor(clock * 9) % 3;
    const hand = mood.wall < 0.3 ? [s * 21, -40] : [[s * 14, -46], [s * 17, -36], [s * 5, -30]][beat];
    return { face: mood.wall < 0.3 ? 'shout' : talk ? (talk > 1 ? 'shout' : 'smug') : 'calm', look: beat - 1, head: [0, talk ? 0 : 1], lean: mood.wall < 0.3 ? s * 2 : 0, ...hands(s, hand, [-s * 10, -32]), feet: [[-5, 0], [5, 0]], front: (ctx) => drawPoem(ctx, -s * 11, -38) };
  },
  left({ boss, clock, mood }) {
    const a = boss.attack;
    const arrow = a.phase === 'show' ? a.arrows?.[a.shown] : null;
    const pop = mood.arrow < 0.09 ? 2 : 0;
    if (arrow === 'left' || arrow === 'right') { const s = arrow === 'left' ? -1 : 1; return { face: 'shout', look: s, lean: s * (3 + pop), sway: -s * 2, left: [s < 0 ? -25 : 3, -35], right: [s < 0 ? -3 : 25, -35], feet: s < 0 ? [[-9, 0], [4, 0]] : [[-4, 0], [9, 0]], lift: 2 }; }
    if (arrow === 'up') return { face: 'shout', left: [-6, -64 - pop], right: [6, -64 - pop], reach: true, lift: -2, feet: [[-3, 0], [3, 0]] };
    if (arrow === 'down') return { face: 'shout', lift: 6, head: [0, 1 + pop], left: [-9, -10], right: [9, -10], feet: [[-9, 0], [9, 0]] };
    if (mood.boom < 0.3) return { face: 'happy', lift: 3, left: [-11, -48], right: [11, -48], shake: wave(clock, 60), feet: [[-7, 0], [7, 0]] }; // he knew it was coming
    if (a.phase === 'show') return { face: 'smug', left: [-12, -38], right: [10, -21], feet: [[-5, 0], [5, 0]], look: Math.round(wave(clock, 8)) };
    return { face: 'smug', left: [-10, -21], right: [14, -44 + Math.round(Math.max(0, wave(clock, 14)) * 3)], feet: [[-5, 0], [5, 0]] };
  },
  megaphone({ boss, clock, mood }) {
    const a = boss.attack;
    const angle = a.angle ?? boss.facing;
    const s = side(angle);
    const loud = a.phase === 'active';
    const back = away(angle);
    const grip = [s * 8 + Math.cos(angle) * 4, -38 + Math.sin(angle) * 3];
    const horn = { [back ? 'behind' : 'front']: (ctx) => drawMegaphone(ctx, grip[0] + Math.cos(angle) * 5, grip[1] + Math.sin(angle) * 4, angle, loud && wave(clock, 50) > 0 ? 2 : 0) };
    if (loud) return { face: 'shout', back, look: s, lean: -Math.cos(angle) * 4, lift: 4, sway: -s * 4, shake: wave(clock, 70), feet: [[-10, 0], [10, 0]], ...hands(s, grip, [-s * 15, -46 + wave(clock, 40)]), head: [-s, -1], ...horn };
    const beat = mood.beat < 0.12 ? 2 : 0;
    return { face: (a.count ?? 3) < 1 ? 'gasp' : 'smug', back, look: s, lift: beat, lean: -s * ease(due(a)) * 2, feet: [[-7, 0], [7, 0]], ...hands(s, grip, [-s * 15, -47 - beat]), ...horn };
  },
  // The group chat has been informed
  comments({ clock, mood }) {
    if (mood.typed < 0.28) return { face: 'happy', lift: -2, left: [-12, -23], right: [13, -58], feet: [[-4, 0], [4, 0]], front: (ctx) => drawPhone(ctx, 13, -64, clock) };
    const tap = Math.floor(clock * 16) % 2;
    return { face: 'smug', head: [0, 3], lift: 1, left: [-5, -27 - tap], right: [6, -28 + tap], feet: [[-3, 0], [5, 0]], front: (ctx) => drawPhone(ctx, 1, -28, clock) };
  },
};

function liberalPose(s) {
  const { boss, cam, walk, clock, mood } = s;
  const { state, attack: a, facing } = boss;
  const d = gaze(facing);
  const marked = (pose) => ({ ...pose, front(ctx) { pose.front?.(ctx); drawCancelled(ctx, 0, -27, -0.22); } });
  if (state === 'dead') {
    const { fall } = mood;
    if (fall < 0.55) return { face: 'gasp', shake: wave(clock, 50), lean: -4, left: [-20, -38], right: [6, -51], feet: [[-6, 0], [8, -3]], lift: 1 }; // oh, the drama
    if (fall < 1) { const t = (fall - 0.55) / 0.45; return { face: 'calm', tilt: -t * t * 0.5, lift: t * 10, left: [-20, -34], right: [6, -50], feet: [[-7, 0], [9, 0]] }; }
    return { sit: true, face: 'cry', head: [0, 2], lean: Math.round(wave(clock, 2)), left: [-15, -13], right: [7, -48], behind: (ctx) => spilled(ctx, 24) };
  }
  if (state === 'kneel') return { sit: true, face: 'dizzy', lean: wave(clock, 3) * 2, left: [-17, -13], right: [17, -13], behind: (ctx) => spilled(ctx, 25), front: (ctx) => stars(ctx, -59, clock) };
  const ruined = mood.self < 9 && boss.stunned;
  if (mood.self < 1.1 || (cam?.fizzle && a)) { const t = mood.self; return marked({ face: 'gasp', head: [0, 2], shake: t < 0.25 ? wave(clock, 70) * 2 : 0, left: [-14, -40 + wave(clock, 22) * 2], right: [14, -40 - wave(clock, 22) * 2], feet: [[-5, 0], [5, 0]], lift: t < 0.2 ? 4 : 1 }); }
  if (boss.stunned) { const dizzy = { face: 'dizzy', lean: wave(clock, 5) * 3, lift: 3, left: [-15, -24 + wave(clock, 7) * 4], right: [15, -24 - wave(clock, 7) * 4], feet: [[-7, 0], [5, 0]], front: (ctx) => stars(ctx, -63, clock) }; return ruined ? marked(dizzy) : dizzy; }
  if (LIBERAL[a?.name]) return LIBERAL[a.name](s);
  if (state === 'taunt' || mood.gloat < 1.4) { // peace
    const f = wave(clock, 7);
    const up = Math.round(Math.max(0, f) * 3);
    return { face: 'happy', look: 1, lean: f * 2, sway: f * 2, lift: Math.abs(f) > 0.5 ? 0 : 1, left: [-16, -44 - up], right: [11, -21], feet: [[-4, 0], [6, f > 0 ? -2 : 0]], front: (ctx) => { for (const x of [-19, -16]) { rect(ctx, x - 1, -55 - up, 3, 7, OUTLINE); rect(ctx, x, -54 - up, 1, 6, '#f3c4a0'); } } };
  }
  if (state === 'recover') { const fan = wave(clock, 20) * 3; return { face: 'yawn', lift: 2, head: [0, 1], left: [-8, -36 + fan], right: [11, -21], feet: [[-5, 0], [6, 0]], sway: fan / 3 }; } // that was a lot
  // A walk with opinions, and a sip now and then
  const sip = !walk && clock % 5 > 3.6;
  const v = walk ? wave(walk, 1.1) : wave(clock, 2.2) * 0.3;
  const cup = sip ? [6, -33] : [15, -29 + Math.round(wave(clock, 2.2))];
  return { face: sip ? 'calm' : 'smug', look: sip ? 0 : d, lean: v * 1.6, sway: v * 2, lift: walk && Math.abs(v) > 0.6 ? -1 : wave(clock, 4.4) > 0.4 ? 1 : 0, left: [-12 - v * 2, -21 - Math.abs(v)], right: cup, feet: steps(walk, 4, 4), front: (ctx) => drawIcedCoffee(ctx, cup[0], cup[1] - 5) };
}
function spilled(ctx, x) { rect(ctx, x - 9, 0, 20, 3, '#8a5632'); rect(ctx, x - 6, -1, 14, 5, '#8a5632'); rect(ctx, x - 4, 0, 8, 1, '#c08a58'); rect(ctx, x + 6, 2, 3, 2, '#dff4ff'); drawIcedCoffee(ctx, x, -3, 1.5); }

// --- The legend ---

const CROSSED = { left: [8, -36], right: [-8, -35] };
const PROUD = { left: [-12, -23], right: [12, -23] };
const BICEPS = { left: [-20, -62], right: [20, -62], pump: 1, high: true };
const CRUNCH = { left: [6, -33], right: [-6, -32], lift: 3, pump: 1, head: [0, 3], feet: [[-9, 0], [9, 0]] };
// The two poses of the group photo. One is as wide as a door, the other as tall as one.
export const WIDE = { left: [-34, -50], right: [34, -50], pump: 1, lift: 5, feet: [[-15, 0], [15, 0]], face: 'stern' };
export const TALL = { left: [-5, -84], right: [6, -76], lift: -3, feet: [[-1, 0], [8, -13]], reach: true, face: 'calm', look: -1 };

// Which pose the whole group holds right now, and for how long
export function shownPose({ boss, cam, mood, told }) {
  if (boss.attack?.name !== 'photo') return null;
  const now = cam?.poses?.steps?.[cam.poses.index];
  if (boss.attack.phase === 'show') return now ? { step: now, since: mood.shown } : null;
  return mood.struck < 0.32 || boss.attack.phase === 'active' ? { step: told?.step ?? now, since: mood.struck } : null;
}

const DADDY = {
  // One hand. The other has a day off.
  reps({ boss, clock }) {
    const a = boss.attack;
    const angle = a.angle ?? boss.facing;
    const p = due(a);
    const s = (a.index ?? 0) % 2 ? -side(angle) : side(angle);
    const out = a.phase === 'active' || ((a.index ?? 0) > 0 && a.time < 0.09);
    const lead = out && a.phase !== 'active' ? -s : s;
    const aside = lead * 11 * (1 - Math.abs(Math.cos(angle))); // never straight down the middle
    const fist = out ? [Math.cos(angle) * 38 + aside, -38 + Math.sin(angle) * 28] : between([lead * 17, -30], [lead * 20 - Math.cos(angle) * 9, -44], ease(p * 1.4));
    return { back: away(angle), face: out ? 'stern' : a.late && p > 0.25 ? 'yawn' : 'smug', look: gaze(angle), lean: Math.cos(angle) * (out ? 5 : -3 * p), lift: out ? 3 : 1, pump: out ? 1 : 0, high: false, ...hands(lead, fist, [-lead * 11, -24]), feet: [[-9, 0], [9, 0]], shake: a.late && !out ? wave(clock, 40) * 0.5 : 0, sway: out ? -Math.cos(angle) * 6 : 0 };
  },
  plates({ boss, clock, mood }) {
    const a = boss.attack;
    const angle = a.angle ?? boss.facing;
    const s = side(angle);
    const out = mood.since < 0.16;
    const left = (a.count ?? 3) - (a.thrown ?? 0);
    const p = a.thrown ? clamp01(mood.since / 0.35) : ease(due(a));
    const hand = out ? toward(angle, 31, -36) : between([s * 19, -26], [-s * 7, -33], p);
    return { face: out ? 'stern' : 'smug', look: gaze(angle), lean: out ? s * 5 : -s * 4 * p, lift: 2, sway: out ? -s * 8 : s * 4, ...hands(s, hand, [-s * 21, -25]), feet: [[-9, 0], [9, 0]],
      front(ctx) { if (!out && left > 0) drawPlate(ctx, hand[0], hand[1] + 2, clock * 3); for (let i = 0; i < Math.min(2, left - 1); i++) drawPlate(ctx, -s * (23 + i * 3), -20 - i * 3, i); } };
  },
  deadlift({ boss, clock, mood }) {
    if (mood.slam < 0.22) return { face: 'stern', lift: 8, head: [0, 2], left: [-16, -9], right: [16, -9], feet: [[-10, 0], [10, 0]], shake: wave(clock, 70) * (1 - mood.slam / 0.22) * 2, front: (ctx) => drawBarbell(ctx, 0, -8, { bend: -2 }) };
    const p = due(boss.attack);
    const up = p < 0.8 ? smooth(p / 0.72) : 1 - easeIn((p - 0.8) / 0.2) * 0.55;
    const y = mixNumber(-10, -76, up);
    const strain = p > 0.5 && p < 0.8;
    return { face: strain ? 'yawn' : p > 0.8 ? 'shout' : 'smug', lift: mixNumber(7, -1, clamp01(up * 1.6)), pump: up > 0.4 ? 1 : 0, high: y < -50, left: [-17, y], right: [17, y], feet: [[-10, 0], [10, 0]], shake: strain ? wave(clock, 40) * 0.6 : 0, front: (ctx) => drawBarbell(ctx, 0, y, { bend: 3 + up * 2 }) };
  },
  charge({ boss, clock }) {
    const a = boss.attack;
    const angle = a.angle ?? boss.facing;
    const s = side(angle);
    const flat = Math.abs(Math.cos(angle));
    const back = away(angle);
    if (a.phase === 'active') {
      const g = clock * 26;
      return { back, face: 'shout', look: s, tilt: s * 0.5 * flat, air: Math.abs(wave(g, 1)) * 3, lean: s * 5 * flat, lift: 3, high: false, ...hands(s, [s * 8, -32], [-s * 23, -34]), feet: [[-6 + wave(g, 1) * 11, -Math.max(0, wave(g, 1, 1.5)) * 7], [6 + wave(g, 1, 3.1) * 11, -Math.max(0, wave(g, 1, 4.6)) * 7]], sway: -s * 24 * flat, wind: -s };
    }
    const p = ease(due(a) * 1.5);
    const scrape = a.locked ? 0 : wave(clock, 18) * 4 * p;
    return { back, face: 'stern', look: s, tilt: s * 0.22 * p * flat, lift: 7 * p, lean: s * 3 * p, high: false, ...hands(s, [s * 9, -33], [-s * 20, -24]), feet: s < 0 ? [[-9, 0], [13 + scrape, 0]] : [[-13 + scrape, 0], [9, 0]], wind: -s };
  },
  // You may look.
  aura({ boss, clock, mood }) {
    const on = boss.attack.phase === 'active';
    const t = wave(clock, 2);
    if (mood.turn < 0.4) return { glow: true, face: 'smug', look: 1, lean: 2, left: [-12, -23], right: [22, -56 + Math.round(ease(mood.turn / 0.1) * 3)], feet: [[-7, 0], [7, 0]], front: glory(clock, 1) }; // a snap of the fingers
    return { glow: on || Math.floor(clock * 12) % 2 > 0, face: 'calm', head: [0, -1], lift: -2, air: on ? 3 + t * 1.6 : 0, left: [-27, -44 - t * 2], right: [27, -44 + t * 2], high: false, feet: [[-5, 0], [5, 1]], front: glory(clock, on ? 1 : due(boss.attack)) };
  },
  flexline({ boss, clock, mood }) {
    const a = boss.attack;
    const p = due(a);
    const lean = ((a.half ?? 0) % 2 ? 2 : -2) * p;
    if (a.phase === 'active' || mood.eight < 0.2) return { glow: true, face: 'shout', head: [0, -2], lift: 1, left: [-27, -26], right: [27, -26], high: false, pump: 1, feet: [[-11, 0], [11, 0]], front: (ctx) => shine(ctx, 1, clock) };
    return { glow: p > 0.55 && Math.floor(clock * 16) % 2 > 0, face: 'smug', lift: 2 * p, lean, left: [-10, -61], right: [10, -61], high: true, pump: 1, feet: [[-9, 0], [9, 0]], front: (ctx) => shine(ctx, p * 0.7, clock) }; // hands behind his head, like the statue
  },
  spotme({ boss, clock, mood }) {
    const a = boss.attack;
    const angle = a.angle ?? boss.facing;
    const s = side(angle);
    const reach = toward(angle, 30, -40);
    if (mood.threw < 0.3 || a.phase === 'active') return { face: 'shout', look: s, lean: s * 6, lift: 3, high: false, left: [reach[0] - 5, reach[1]], right: [reach[0] + 5, reach[1]], feet: [[-11, 0], [11, 0]], sway: -s * 8 };
    const p = ease(due(a) * 2);
    return { face: 'smug', lean: -s * 3 * p, lift: 3 - p * 4, left: [-12, mixNumber(-18, -72, p)], right: [12, mixNumber(-18, -72, p)], high: p > 0.5, pump: 1, shake: wave(clock, 30) * 0.4, feet: [[-9, 0], [9, 0]] };
  },
  // Three. Two. One.
  fullflex({ boss, clock, mood }) {
    const a = boss.attack;
    if (a.phase === 'active' || mood.flex < 0.5) return { glow: true, face: 'shout', head: [0, -3], air: 6, left: [-31, -66], right: [31, -66], high: true, pump: 2, feet: [[-15, 2], [15, 2]], front: (ctx) => { shine(ctx, 1.4, clock); glory(clock, 1.5)(ctx); } };
    const left = a.left ?? 3;
    const hit = mood.count < 0.1 ? 2 : 0;
    const light = glory(clock, (4 - left) / 3);
    if (left >= 3) return { face: 'calm', lift: 2 + hit, left: [-25, -28], right: [25, -28], high: false, feet: [[-9, 0], [9, 0]], front: light };
    if (left === 2) return { ...BICEPS, glow: Math.floor(clock * 10) % 2 > 0, face: 'stern', lift: 2 + hit, feet: [[-10, 0], [10, 0]], shake: wave(clock, 50) * 0.6, front: light };
    return { ...CRUNCH, glow: true, face: 'stern', lift: 6 + hit, pump: 2, shake: wave(clock, 70) * 1.4, front: (ctx) => { light(ctx); shine(ctx, 0.9, clock); } };
  },
  photo({ boss, cam, clock, mood, told }) {
    const shown = shownPose({ boss, cam, mood, told });
    if (shown) { const pose = shown.step === 'parry' ? WIDE : TALL; return { ...pose, lift: pose.lift + (shown.since < 0.08 ? -2 : 0), front: glory(clock, 0.7) }; }
    const p = boss.attack.phase === 'windup' ? due(boss.attack) : 0;
    return { face: 'smug', lift: p * 5, left: [-12 - p * 4, -23 - p * 5], right: [12 + p * 4, -23 - p * 5], feet: [[-8, 0], [8, 0]], look: p ? 0 : Math.round(wave(clock, 3)) };
  },
};

// Light with nowhere to go: round his head, and out of the abs
const glory = (clock, amount = 0.6) => (ctx) => { for (let i = 0; i < 7; i++) { const a = clock * 1.3 + (i / 7) * TURN; drawTwinkle(ctx, Math.round(Math.cos(a) * (20 + amount * 8)), Math.round(-50 + Math.sin(a) * (16 + amount * 5)), 1 + Math.round(Math.max(0, amount * (1 + wave(clock, 9, i)))), i % 2 ? '#ffffff' : GOLD[2]); } };
const abAt = (i) => [ABS[0] + (i % 2 ? 3 : -4), ABS[1] - 6 + Math.floor(i / 2) * 4];
function shine(ctx, amount, clock) {
  for (let i = 0; i < 8; i++) if (wave(clock, 20, i) > 0.6 - amount) drawTwinkle(ctx, ...abAt(i), Math.max(1, Math.round(amount * 2)), i % 3 ? '#ffffff' : GOLD[3]);
}
const glint = (clock) => (ctx) => { const t = (clock * 0.45) % 1; if (t < 0.3) drawTwinkle(ctx, ...abAt(Math.floor(clock * 0.45) % 8), 1 + Math.round(Math.sin((t / 0.3) * Math.PI) * 2), '#ffffff'); };

function daddyPose(s) {
  const { boss, cam, walk, clock, mood, told } = s;
  const { state, attack: a, facing } = boss;
  const act = cam?.act ?? 1;
  const d = gaze(facing);
  if (state === 'dead') {
    const { fall } = mood;
    if (fall < 0.5) return { act: 2.5, face: 'gasp', shake: wave(clock, 50) * 2, lean: -3, left: [-24, -48], right: [7, -32], feet: [[-10, 0], [6, 0]], front: plaster };
    if (fall < 0.98) { const t = (fall - 0.5) / 0.48; return { act: 2.5, face: 'calm', tilt: -t * t * 1.45, ...CROSSED, feet: [[-7, 0], [7, 0]], front: plaster }; }
    return { act: 2.5, lying: -1, face: 'calm', ...CROSSED, feet: [[-6, 0], [6, 0]], front: plaster }; // even this, he does well
  }
  if (state === 'ascend') {
    const t = boss.time / (boss.wait || 3);
    const before = told?.over ?? Math.max(1, act - 1);
    const turned = t > 0.55 || (t > 0.3 && Math.floor(clock * 16) % 2 > 0);
    const up = Math.sin(clamp01(t) * Math.PI) ** 0.6;
    const open = t > 0.55;
    return { act: turned ? before + 1 : before, air: boss.air ? 0 : up * 30 + wave(clock, 2.5) * 2, glow: turned, face: open && t < 0.75 ? 'shout' : 'calm', head: [0, -2], left: open ? [-28, -60] : [-25, -26], right: open ? [28, -60] : [25, -26], high: open, pump: 1, feet: up > 0.3 ? [[-4, 4], [4, 6]] : [[-7, 0], [7, 0]], behind: (ctx) => pillar(ctx, up, clock), front: glory(clock, up * 1.4) };
  }
  if (state === 'bow') return { act: 2.5, face: wave(clock, 2.4) > 0 ? 'yawn' : 'stern', head: [0, 6 + Math.round(wave(clock, 4.8))], lift: 12, lean: -2, left: [-19, -10], right: [14, -24], high: false, feet: [[-15, 0], [11, 0]], front: plaster };
  if (state === 'kneel') return { act, sit: true, crown: false, face: 'dizzy', lean: wave(clock, 3) * 2, left: [-22, -18], right: [22, -18], behind: (ctx) => { if (act < 2) wreath(ctx, 33, 0); }, front: (ctx) => stars(ctx, -69, clock, 16) };
  if (DADDY[a?.name]) return { act, ...DADDY[a.name](s) };
  if (cam?.guardBroken > 0 && !walk) return { act, face: mood.guard < 0.5 ? 'gasp' : 'dizzy', lift: 4, lean: wave(clock, 5) * 2, shake: mood.guard < 0.3 ? wave(clock, 60) * 2 : 0, left: [-5, -32], right: [6, -29], feet: [[-10, 0], [8, 0]], front: (ctx) => { if (mood.guard > 0.3) stars(ctx, -72, clock, 16); } };
  if (boss.stunned) return { act, face: 'dizzy', lean: wave(clock, 5) * 3, lift: 3, left: [-23, -28 + wave(clock, 7) * 4], right: [23, -28 - wave(clock, 7) * 4], feet: [[-10, 0], [8, 0]], front: (ctx) => stars(ctx, -72, clock, 16) };
  const back = Math.sin(facing) < -0.6; // where the abs are not
  if (mood.abs < 0.7 && !back) return { act, ...PROUD, face: mood.abs < 0.5 ? 'calm' : 'smug', head: [0, mood.abs < 0.5 ? 3 : 0], shake: mood.abs < 0.08 ? 1 : 0, feet: [[-7, 0], [7, 0]], front: (ctx) => { if (mood.abs < 0.25) drawTwinkle(ctx, d * 5, -33, 4 - Math.round(mood.abs * 12), '#ffffff'); } }; // was that a sword?
  if (state === 'taunt' || mood.gloat < 1.5) { const f = Math.floor(clock * 2.4) % 2; return { act, ...(f ? BICEPS : { ...CRUNCH, lift: 2 }), face: f ? 'happy' : 'smug', feet: [[-8, 0], [8, 0]], front: glint(clock) }; }
  const v = walk ? wave(walk, 0.9) : 0;
  const ground = { act, back, look: d, feet: steps(walk, 7, 4, 0.9), lean: v, lift: walk && Math.abs(v) > 0.6 ? -1 : wave(clock, 2.6) > 0.3 ? 1 : 0, wind: -Math.cos(facing) * 0.8 || 0.4, sway: wave(clock, 1.7) * 5, front: back ? null : glint(clock) };
  if (act >= 3) return { ...ground, face: 'stern', air: 4 + wave(clock, 3) * 2, feet: [[-7, 1], [7, 3]], left: [-24, -27 + wave(clock, 3) * 1.5], right: [24, -27 - wave(clock, 3) * 1.5], front: back ? null : glory(clock, 0.3) }; // floors are for other people
  if (act === 2) return { ...ground, ...PROUD, face: 'smug' };
  const yawn = !back && !walk && clock % 6 > 4.4;
  return { ...ground, ...(back ? PROUD : yawn ? { left: [-12, -23], right: [5, -47] } : CROSSED), face: yawn ? 'yawn' : 'smug' };
}
function plaster(ctx) { rect(ctx, 0, -34, 8, 4, OUTLINE); rect(ctx, 1, -33, 6, 2, '#ffc9a0'); rect(ctx, 3, -33, 2, 2, '#fff0dc'); } // the scratch
function wreath(ctx, x, y) {
  const leaf = (i) => [Math.round(x + Math.cos((i / 12) * TURN) * 9), Math.round(y - 3 + Math.sin((i / 12) * TURN) * 4)];
  for (let i = 0; i < 12; i++) { const [lx, ly] = leaf(i); rect(ctx, lx - 1, ly - 1, 4, 4, OUTLINE); }
  for (let i = 0; i < 12; i++) rect(ctx, ...leaf(i), 2, 2, i % 2 ? '#7cc04e' : '#3f7a34');
}
// Somebody up there is a fan
function pillar(ctx, up, clock) {
  for (const [half, alpha] of [[34, 0.16], [24, 0.22], [13, 0.34]]) { const w = Math.round(half * up + wave(clock, 9, half) * 1.5); if (w <= 0) continue; ctx.globalAlpha = alpha * up; rect(ctx, -w, -140, w * 2, 172, '#ffe9a0'); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { const t = (clock * 0.7 + i * 0.083) % 1; rect(ctx, Math.round(wave(i, 7.3) * 28 * up), Math.round(34 - t * 130), 1, 4, i % 2 ? '#ffffff' : GOLD[2]); }
}

/** `s`: { boss, cam, walk, clock, bonk, mood, told } */
export function drawCamBoss(ctx, form, s) {
  const pose = (form === 'liberal' ? liberalPose : daddyPose)(s);
  const ouch = s.boss.state !== 'dead' && (s.mood.ouch < 0.3 || s.bonk > 0);
  (form === 'liberal' ? drawLiberal : drawDaddy)(ctx, { clock: s.clock, ...pose, face: ouch ? 'gasp' : pose.face });
}
