// Which pose Mi-Cuh and his girlfriend take, from their states and attacks. The bodies are in micah-view.js.

import { CONFIG } from '../config.js';
import { drawPurse, drawShoe, drawWheel, stars } from './micah-props.js';
import { drawDonkey, drawPerson, drawStuck } from './micah-view.js';
import { drawText } from './font.js';
import { OUTLINE, disc, drawTwinkle, rect } from './pixels.js';
import { clamp01, ease, mixNumber } from './scene-kit.js';

const wave = (t, speed, phase = 0) => Math.sin(t * speed + phase);
const side = (angle) => (Math.cos(angle) < 0 ? -1 : 1);

// Seconds since the last of each; renderer.js keeps the time.
export const MI_MOOD = { miThrow: 'since', hurt: 'gloat', haw: 'haw', hee: 'hee', danceStep: 'step', trick: 'trick', blocked: 'smug', goodBoy: 'praise', scold: 'scold', miShotHit: 'ouch' };
export const miAir = (boss) => boss.air ?? 0;

const trot = (walk) => [[-17 + wave(walk, 1.3) * 5, -Math.max(0, wave(walk, 1.3, 1.5)) * 4], [-10 + wave(walk, 1.3, 3.1) * 5, -Math.max(0, wave(walk, 1.3, 4.6)) * 4], [11 + wave(walk, 1.3, 3.1) * 5, -Math.max(0, wave(walk, 1.3, 4.6)) * 4], [18 + wave(walk, 1.3) * 5, -Math.max(0, wave(walk, 1.3, 1.5)) * 4]];
const STAND = [[-17, 0], [-10, 0], [11, 0], [18, 0]];

function donkeyPose({ boss, walk, clock, mood }) {
  const { state, attack: a, facing } = boss;
  const dir = side(facing);
  if (state === 'dead') return { dir, sit: 1, eyes: mood.fall < 0.6 ? 'dizzy' : 'shut', mouth: 'grin', ears: 1, head: [0, 4 + wave(clock, 2)] };
  if (state === 'kneel') return { dir, sit: 1, eyes: 'dizzy', ears: 1, head: [wave(clock, 3) * 2, 3], mouth: 'grin', dizzy: true };
  if (state === 'slide') return { dir: side(Math.atan2(boss.vy, boss.vx) + Math.PI), feet: [[-24, -2], [-19, 0], [4, 0], [9, -2]], ears: 1, eyes: 'dizzy', mouth: 'open', tail: 1, tilt: 0.16 };
  if (state === 'eat') return { dir, mouth: Math.floor(clock * 6) % 2 ? 'chew' : 'grin', eyes: 'shut', head: [2, 8 + wave(clock, 12)], tail: wave(clock, 8), ears: 0.2, carrot: true };
  if (a?.name === 'backkick') {
    // Rump towards you. The ears go back first.
    const [cos, sin] = [Math.cos(a.angle), Math.sin(a.angle)];
    const p = clamp01(a.time / a.windup);
    const out = a.phase === 'active' ? 1 : a.index && a.time < 0.1 ? 1 - a.time / 0.1 : 0;
    const tuck = a.phase === 'active' ? 0 : ease((p - 0.2) / 0.6);
    const foot = (off) => [mixNumber(-14 + tuck * 13 + off, -Math.abs(cos) * 50 - 12 + off, out), mixNumber(-tuck * 9, -18 + sin * 40, out)];
    return { dir: -side(a.angle), ears: clamp01(p * 3 - 0.2), feet: [foot(-3), foot(4), [13, 0], [20, 0]], head: [2, 10 * Math.max(tuck, out)], lift: -Math.round(out * 5) + Math.round(tuck * 2), tilt: out * 0.16, eyes: 'open', mouth: out ? 'open' : 'grin', tail: 0.5 + tuck * 0.5 };
  }
  if (a?.name === 'stampede') {
    if (a.phase === 'active') { const g = clock * 26; return { dir: side(a.angle), feet: [[-20 + wave(g, 1) * 11, -Math.max(0, wave(g, 1, 1.5)) * 6], [-13 + wave(g, 1, 0.6) * 11, -Math.max(0, wave(g, 1, 2)) * 6], [12 + wave(g, 1, 3.4) * 11, -Math.max(0, wave(g, 1, 4.8)) * 6], [19 + wave(g, 1, 3.9) * 11, -Math.max(0, wave(g, 1, 5.2)) * 6]], head: [7, 11], ears: 1, mouth: 'open', air: Math.abs(wave(g, 1)) * 4, tail: 1 }; }
    const scrape = a.locked ? 0 : wave(clock, 16) * 6;
    return { dir: side(a.angle), head: [5, 11], ears: clamp01(a.time * 3), feet: [[-17, 0], [-10, 0], [11, 0], [16 + scrape, -Math.max(0, scrape) * 0.6]], lift: 1, mouth: 'grin', tail: wave(clock, 14) * 0.5 };
  }
  if (a?.name === 'heehaw') {
    if (mood.haw < 0.3) return { dir, mouth: 'open', head: [6, -2 + mood.haw * 10], ears: 1, eyes: 'shut', tail: 1, feet: STAND, lift: 2 };
    const breath = clamp01(a.time / a.windup);
    const holding = a.call === 'haw' || a.call === 'breath';
    return { dir, mouth: mood.hee < 0.25 ? 'open' : 'shut', head: holding ? [-5 * breath, -8 * breath] : [1, -3 + wave(clock, 30)], ears: holding ? breath * 0.4 : 0, eyes: holding ? 'shut' : 'open', lift: holding ? -Math.round(breath * 3) : 0, shake: holding ? wave(clock, 60) * breath : 0 };
  }
  if (a?.name === 'bales') { const kick = mood.since < 0.14 ? 1 - mood.since / 0.14 : 0; return { dir: -side(a.angle), ears: 0.7, feet: [[-17 - kick * 22, -kick * 18], [-10 - kick * 22, -kick * 16], [11, 0], [18, 0]], head: [1, 4 + kick * 8], tail: kick, mouth: kick ? 'open' : 'grin' }; }
  if (a?.name === 'sit') return { dir: side(a.angle), sit: 1, eyes: mood.smug < 0.5 ? 'open' : 'shut', mouth: mood.smug < 0.7 ? 'grin' : 'shut', ears: 0, head: [0, mood.smug < 0.15 ? -2 : wave(clock, 2)], zzz: true };
  if (boss.stunned) return { dir, eyes: 'dizzy', ears: 0.8, head: [wave(clock, 5) * 2, 5], dizzy: true, mouth: 'grin' };
  return { dir, feet: walk ? trot(walk) : STAND, head: [walk ? wave(walk, 1.3) * 1.5 : 0, wave(clock, 3) * 1.2], tail: wave(clock, 4) * 0.4, mouth: mood.gloat < 1.4 ? 'open' : 'shut', eyes: mood.gloat < 1.4 ? 'shut' : 'open', lift: walk && wave(walk, 2.6) > 0.3 ? -1 : 0 };
}

function drawDonkeyBoss(ctx, s) {
  const { boss, clock } = s;
  if (boss.state === 'downed') return drawStuck(ctx, clock);
  const pose = donkeyPose(s);
  ctx.translate(Math.round(pose.shake ?? 0), 0);
  drawDonkey(ctx, pose);
  if (pose.carrot) { const x = pose.dir * 45; rect(ctx, x - 3, -36, 7, 5, OUTLINE); rect(ctx, x - 2, -35, 5, 3, '#ff8a2a'); }
  if (pose.dizzy) { ctx.save(); ctx.translate(pose.dir * 26, 0); stars(ctx, -66, clock); ctx.restore(); }
  if (pose.zzz && s.mood.smug > 0.7) for (let i = 0; i < 3; i++) { const t = (clock * 0.5 + i / 3) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); drawText(ctx, 'z', pose.dir * (34 + Math.round(wave(t, 6) * 3)), Math.round(-64 - t * 18), '#ffffff', { scale: t > 0.5 ? 2 : 1 }); ctx.globalAlpha = 1; }
}

// --- The Onewheel ---

const BOARD = [[-11, -9], [11, -9]];
function wheelPose(s) {
  const { boss, clock, mood } = s;
  const { state, attack: a } = boss;
  const charge = boss.battery / CONFIG.mi.battery.max;
  const heading = a?.angle ?? boss.heading;
  const d = side(heading);
  const under = (extra) => (ctx) => drawWheel(ctx, 0, 0, { charge, clock, spin: clock * 14 * d, ...extra });
  if (state === 'dead' || state === 'crashed' || state === 'kneel') {
    const t = state === 'crashed' ? boss.time : 1;
    const lying = (ctx) => drawWheel(ctx, -d * 34, 2, { charge: 0, clock, tilt: 5, spin: clock });
    if (t < 0.28 && state === 'crashed') return { air: Math.sin((t / 0.28) * Math.PI) * 12, tilt: d * ease(t / 0.28) * 1.4, face: 'gasp', left: [-15, -50], right: [15, -50], reach: true, behind: lying };
    if (state === 'dead') return { sit: true, face: mood.fall < 0.6 ? 'gasp' : 'pout', behind: lying, left: [-15, -6], right: [15, -6], front: (ctx) => { if (mood.fall > 0.8) for (const [x, y] of [[-7, -36], [-6, -35], [-5, -34], [-7, -34], [-5, -36]]) rect(ctx, x, y - 6, 1, 1, '#ffffff'); } };
    return { sit: true, face: 'dizzy', lean: wave(clock, 3) * 2, left: [-15, -5], right: [15, -5], behind: lying, front: (ctx) => stars(ctx, -56, clock) };
  }
  if (state === 'backflip') {
    const F = CONFIG.mi.backflip;
    const t = (boss.time - F.up) / F.air;
    if (t < 0) { const p = clamp01(boss.time / F.up); return { behind: under({ tilt: wave(clock, 40) * p }), feet: BOARD, lift: -6 + p * 9, face: 'shout', left: [-16, -30 - p * 14], right: [16, -30 - p * 14], shake: wave(clock, 50) * p }; }
    return { behind: under(), feet: BOARD, tilt: -d * clamp01(t) * Math.PI * 1.85, lift: -2, face: 'gasp', left: [-17, -38], right: [17, -38] };
  }
  if (a?.name === 'kickflip') {
    const go = a.phase === 'active';
    const p = clamp01(a.time / a.windup);
    if (go) { const f = clamp01(a.time / 0.42); return { behind: (ctx) => drawWheel(ctx, 0, 0, { charge, clock, flip: f, spin: clock * 30 }), feet: [[-9, -20], [9, -20]], lift: -13, face: 'shout', left: [-19, -40], right: [19, -40], lean: d * 4, look: d, sway: -d }; }
    return { behind: under({ tilt: -d * p * 5 }), feet: [[-11, -9 - d * p * 5], [11, -9 + d * p * 5]], lift: -8 + p * 7, face: 'smirk', left: [-17, -24 + p * 6], right: [17, -24 + p * 6], lean: -d * p * 4, look: d };
  }
  if (a?.name === 'grind') {
    const go = a.phase === 'active';
    const p = clamp01(a.time / a.windup);
    return { behind: under({ tilt: go ? d * 4 : wave(clock, 40) * p * 1.5 }), feet: BOARD, lift: go ? -2 : -8 + p * 8, face: go ? 'shout' : 'stern', lean: go ? d * 7 : -d * p * 3, left: go ? [-19, -30] : [-14, -14], right: go ? [19, -30] : [14, -14], look: d, sway: -d * 3 };
  }
  if (a?.name === 'ollie') {
    const p = clamp01(a.time / a.windup);
    const flying = boss.air > 0;
    return { behind: under({ tilt: flying ? wave(clock, 20) * 3 : 0 }), feet: BOARD, lift: flying ? -4 : a.phase === 'active' ? 2 : -8 + p * 9, face: flying ? 'happy' : 'smirk', left: flying ? [-17, -46] : [-15, -18], right: flying ? [17, -46] : [15, -18], reach: flying, look: d };
  }
  if (state === 'recover' && boss.stunned) return { behind: under({ tilt: wave(clock, 16) * 4 }), feet: BOARD, lift: -7, face: 'dizzy', lean: wave(clock, 16) * 5, left: [-18, -34 + wave(clock, 20) * 6], right: [18, -34 - wave(clock, 20) * 6] };
  const carve = wave(clock, 2.4);
  return { behind: under({ tilt: carve * 2 }), feet: BOARD, lift: -8 + (wave(clock, 5) > 0 ? 1 : 0), lean: d * 3 + carve * 2, face: mood.gloat < 1.4 ? 'happy' : charge < 0.3 ? 'gasp' : 'smirk', look: d, left: [-15, -22 + carve * 3], right: [15, -22 - carve * 3] };
}

// --- With her ---

function couplePose(s) {
  const { boss, walk, clock, mood, mi } = s;
  const { state, attack: a, facing } = boss;
  const d = side(facing);
  if (state === 'dead') return { sit: true, face: 'pout', left: [-14, -5], right: [14, -5] };
  if (state === 'kneel') return { sit: true, face: 'dizzy', lean: wave(clock, 3) * 2, left: [-14, -5], right: [14, -5], front: (ctx) => stars(ctx, -56, clock) };
  if (state === 'tangled') return { face: 'gasp', lean: wave(clock, 14) * 2, left: [-7, -24], right: [7, -24], feet: [[-3, 0], [3, 0]], look: -1, front: wrapped(clock) };
  if (state === 'argue') return { face: Math.floor(clock * 1.2) % 2 ? 'gasp' : 'pout', left: [-14, -28 + wave(clock, 9) * 4], right: [14, -28 - wave(clock, 9) * 4], look: d, lift: 1 };
  if (a?.name === 'fetch') {
    if (a.phase === 'active') { const back = a.way === 'back'; const hang = a.way === 'hang'; const go = side(a.angle); return hang ? { face: 'stern', lean: -go * 3, left: [-18, -24], right: [18, -24], feet: [[-9, 0], [9, 0]], look: go } : { tilt: (back ? -1 : 1) * go * 1.25, air: 8, face: back ? 'gasp' : 'shout', left: [-9, -58], right: [9, -58], reach: true, feet: [[-4, 3 + wave(clock, 30) * 3], [4, 3 - wave(clock, 30) * 3]] }; }
    const p = clamp01(a.time / a.windup);
    return { face: 'gasp', shake: wave(clock, 40) * p, left: [-16, -40 + wave(clock, 26) * 6], right: [16, -40 - wave(clock, 26) * 6], feet: [[-7, 0], [7, 0]], lift: p * 3 };
  }
  if (a?.name === 'leash' && a.phase === 'active') { const g = clock * 24; return { face: 'shout', lean: 6 * d, left: [-17, -34], right: [17, -34], feet: [[-5 + wave(g, 1) * 9, -Math.max(0, wave(g, 1, 1.5)) * 5], [5 + wave(g, 1, 3.1) * 9, -Math.max(0, wave(g, 1, 4.6)) * 5]] }; }
  if (a?.name === 'both') {
    const due = a.windup + (a.first === 'him' ? 0 : CONFIG.mi.attacks.both.gap);
    const p = clamp01(a.time / due);
    const at = a.angle;
    const out = a.time >= due && a.time < due + 0.2;
    const hand = out ? [Math.cos(at) * 26, -24 + Math.sin(at) * 16] : [-side(at) * 4 * p + side(at) * 12, -30 - p * 22];
    const other = [-side(at) * 14, -20];
    const r = side(at) > 0;
    return { face: out ? 'shout' : 'stern', look: side(at), lean: out ? side(at) * 5 : -side(at) * 3 * p, left: r ? other : hand, right: r ? hand : other, feet: [[-7, 0], [7, 0]] };
  }
  if (boss.stunned) return mood.scold < 1.2 ? { face: 'pout', head: [0, 3], left: [-9, -14], right: [9, -14], feet: [[-3, 0], [3, 0]], lift: 1 } : { face: 'dizzy', lean: wave(clock, 5) * 2, front: (ctx) => stars(ctx, -58, clock) };
  const step = wave(walk, 1.2) * 4;
  return { face: mood.praise < 1.6 ? 'happy' : mi?.praise ? 'smirk' : 'pout', feet: [[-5, Math.min(0, -step)], [5, Math.min(0, step)]], lift: walk && Math.abs(step) > 2 ? -1 : 0, look: d, left: mood.praise < 1.6 ? [-11, -42 + wave(clock, 14) * 2] : undefined, right: mood.praise < 1.6 ? [11, -42 - wave(clock, 14) * 2] : undefined };
}
const wrapped = (clock) => (ctx) => { for (let i = 0; i < 4; i++) { const y = -33 + i * 5; rect(ctx, -13, y - 1, 27, 4, OUTLINE); rect(ctx, -12, y + (Math.floor(clock * 6) % 2 && i % 2 ? 1 : 0), 25, 2, i % 2 ? '#ffd0a8' : '#ff5a4a'); } };

export function drawGirlfriend(ctx, gf, { boss, clock, mood, walk, jealous }) {
  const { state, attack: a } = boss;
  const d = side(gf.facing);
  const reach = (angle, length, y = -24) => (Math.cos(angle) < 0 ? { left: [Math.cos(angle) * length, y + Math.sin(angle) * length * 0.7] } : { right: [Math.cos(angle) * length, y + Math.sin(angle) * length * 0.7] });
  const purse = (hand) => (art) => drawPurse(art, Math.round(hand[0]), Math.round(hand[1]) + 11);
  let pose = { face: mood.praise < 1.6 ? 'happy' : 'mad', look: d, sway: wave(clock, 3) };
  if (state === 'dead') pose = { face: 'calm', left: [-6, -22], right: [6, -22] };
  else if (state === 'tangled') pose = { face: 'mad', left: [-6, -20], right: [6, -20], lean: wave(clock, 14, 2) * 2, front: wrapped(clock) };
  else if (state === 'argue') pose = { face: 'mad', look: d, lean: d * 2, ...reach(gf.facing, 17, -30 + wave(clock, 11) * 4), sway: wave(clock, 8) * 2 };
  else if (state === 'kneel') pose = { face: 'gasp', left: [-6, -38], right: [6, -38] };
  else if (a?.name === 'fetch') pose = { face: a.phase === 'active' ? 'shout' : 'stern', lean: a.phase === 'active' ? Math.cos(a.angle) * (a.way === 'back' ? -5 : 5) : 0, ...reach(a.angle, 18), feet: [[-7, 0], [7, 0]], look: d };
  else if (a?.name === 'leash') pose = { face: a.phase === 'active' ? 'shout' : 'stern', left: [-4 + Math.cos(a.at) * 10, -28 + Math.sin(a.at) * 6], right: [4 + Math.cos(a.at) * 10, -28 + Math.sin(a.at) * 6], look: Math.sign(Math.round(Math.cos(a.at))), sway: wave(clock, 20) * 3, feet: [[-7, 0], [7, 0]] };
  else if (a?.name === 'shoes') { const out = mood.since < 0.14; const hand = out ? [d * 19, -30] : [-d * 4, -46]; pose = { face: 'mad', look: d, left: d < 0 ? hand : [-10, -14], right: d < 0 ? [10, -14] : hand, reach: !out, lean: out ? d * 3 : -d, front: (art) => { if (!out && a.thrown < a.count) drawShoe(art, Math.round(hand[0]), Math.round(hand[1]) - 4, clock * 3); } }; } else if (a?.name === 'both') {
    const due = a.windup + (a.first === 'her' ? 0 : CONFIG.mi.attacks.both.gap);
    const p = clamp01(a.time / due);
    const out = a.time >= due && a.time < due + 0.22;
    const hand = out ? [d * 20, -8] : [d * 8, -36 - p * 16];
    pose = { face: out ? 'shout' : 'mad', look: d, left: d < 0 ? hand : [-10, -14], right: d < 0 ? [10, -14] : hand, reach: !out, lift: out ? 2 : 0, lean: out ? d * 4 : -d * 2, front: purse(hand) };
  } else if (mood.praise < 1.6) Object.assign(pose, { left: [-7, -34 + Math.abs(wave(clock, 12)) * 3], right: [7, -34 + Math.abs(wave(clock, 12)) * 3] });
  else if (boss.stunned) Object.assign(pose, { ...reach(gf.facing, 15, -32), face: 'mad' });
  else { const step = wave(walk, 1.2) * 4; Object.assign(pose, { feet: [[-4, Math.min(0, -step)], [4, Math.min(0, step)]], front: purse([-d * 11, -16]) }); }
  drawPerson(ctx, 'gf', { clock, ...pose });
  if (jealous) for (let i = 0; i < 3; i++) { const t = (clock * 1.6 + i / 3) % 1; disc(ctx, Math.round(-7 + i * 7), Math.round(-54 - t * 10), 1 + Math.round((1 - t) * 1.6), t < 0.5 ? '#ff5a4a' : '#ffb35c'); }
}

// --- The recital ---

const ARABESQUE = { feet: [[-3, -2], [22, -24]], left: [-22, -42], right: [16, -40], lean: -4 };
function recitalPose(s) {
  const { boss, clock, mood } = s;
  const { state, attack: a, facing } = boss;
  const d = side(facing);
  if (state === 'wake') { const p = clamp01(boss.time / 1.2); return p < 0.4 ? { sit: true, face: 'calm', head: [0, 4] } : { lift: (1 - p) * 10, face: p > 0.95 ? 'stern' : 'calm', left: [-8 - p * 12, -20 - p * 30], right: [8 + p * 12, -20 - p * 30], front: glory(clock) }; }
  if (state === 'bow') return { head: [0, 9 + wave(clock, 7)], lift: 6, lean: wave(clock, 7), face: 'dizzy', left: [-18, -12], right: [15, -26], feet: [[-9, 0], [6, 0]], front: (ctx) => { for (let i = 0; i < 3; i++) { const t = (clock * 1.3 + i / 3) % 1; rect(ctx, -10 + i * 9, Math.round(-46 + t * 26), 1, 2, '#8fd8ff'); } } };
  if (state === 'dead') return mood.fall < 0.7 ? { ...ARABESQUE, face: 'gasp', shake: wave(clock, 60) } : { sit: true, face: 'pout', left: [-16, -8], right: [16, -8], front: glory(clock) };
  if (state === 'kneel') return { sit: true, face: 'dizzy', lean: wave(clock, 3) * 2, left: [-14, -5], right: [14, -5], front: (ctx) => stars(ctx, -56, clock) };
  if (a?.name === 'phrase') {
    if (a.phase === 'show') {
      const step = a.steps[a.shown];
      if (!step) return { face: 'calm', left: [-11, -44], right: [11, -44], feet: [[-2, 0], [3, 0]], lift: -2 };
      const t = (a.time - CONFIG.mi.attacks.phrase.windup) % CONFIG.mi.attacks.phrase.show;
      const pop = t < 0.08 ? -3 : 0;
      return step === 'parry' ? { face: 'stern', left: [-20, -34], right: [20, -34], feet: [[-9, 0], [9, 0]], lift: 3 + pop } : { face: 'calm', left: [-8, -60], right: [8, -60], feet: [[-1, 0], [13, -14]], lift: -3 + pop, reach: true };
    }
    if (a.phase === 'active' || mood.step < 0.12) return { face: 'shout', left: [-22, -24], right: [22, -24], feet: [[-10, 0], [10, 0]], lift: 5, sway: 2 };
    const t = clamp01(a.time / a.windup);
    return { air: Math.sin(t * Math.PI) * 20, face: 'calm', left: [-21, -44], right: [21, -44], feet: [[-20 * Math.sin(t * Math.PI) - 3, -8], [20 * Math.sin(t * Math.PI) + 3, -8]], sway: wave(clock, 12) * 2, look: d };
  }
  if (a?.name === 'beam') return { face: a.phase === 'active' ? 'happy' : 'calm', head: [Math.cos(a.angle) * 3, 4], lift: 2, left: [-19, -30], right: [19, -30], feet: [[-8, 0], [8, 0]], front: glory(clock, a.phase === 'active' ? 1 : clamp01(a.time / a.windup)) };
  if (a?.name === 'pirouette') {
    const go = a.phase === 'active';
    const turn = clock * (go ? 26 : 8);
    return { back: Math.cos(turn) < -0.2, face: 'calm', look: Math.round(Math.cos(turn)), left: go ? [-7 * Math.cos(turn), -60] : [-14, -36], right: go ? [7 * Math.cos(turn), -60] : [14, -36], reach: go, feet: [[0, 0], [8 * Math.cos(turn), -11]], lift: -4, spin: go };
  }
  if (a?.name === 'glide') {
    const g = side(a.angle);
    if (a.phase === 'active') return { air: 10, face: 'calm', left: [-24, -44], right: [24, -44], feet: [[-27, -8], [27, -8]], lean: g * 3, sway: -g * 2, look: g };
    return { face: 'stern', lift: 5 * clamp01(a.time / a.windup), lean: -g * 3, left: [-15, -14], right: [15, -14], feet: [[-9, 0], [9, 0]], look: g };
  }
  if (a?.name === 'tap') { const k = wave(clock, 32); return { face: mood.haw < 0.25 ? 'shout' : 'happy', left: [-16, -26 + k * 3], right: [16, -26 - k * 3], feet: [[-6, -Math.max(0, k) * 7], [6, -Math.max(0, -k) * 7]], lift: a.call === 'haw' ? -5 : mood.haw < 0.2 ? 4 : 0, lean: k * 2 }; }
  if (boss.stunned) return { face: 'dizzy', lean: wave(clock, 6) * 4, left: [-17, -30 + wave(clock, 9) * 5], right: [17, -30 - wave(clock, 9) * 5], feet: [[-7, 0], [4, 0]], front: (ctx) => stars(ctx, -58, clock) };
  if (mood.gloat < 1.4) return { ...ARABESQUE, face: 'happy' };
  const t = wave(clock, 2.2);
  return { face: 'calm', left: [-18, -32 - t * 9], right: [18, -32 + t * 9], feet: [[-3, 0], [4 + t * 3, -Math.max(0, t) * 5]], lift: -2 + (Math.abs(wave(clock, 9)) > 0.6 ? -1 : 0), sway: t * 2, look: d };
}
// The light loves him.
const glory = (clock, amount = 0.6) => (ctx) => { for (let i = 0; i < 6; i++) { const a = clock * 1.4 + (i / 6) * Math.PI * 2; drawTwinkle(ctx, Math.round(Math.cos(a) * (14 + amount * 6)), Math.round(-50 + Math.sin(a) * (9 + amount * 4)), 1 + Math.round(amount * (1 + wave(clock, 9, i))), i % 2 ? '#ffffff' : '#ffe08a'); } };

/** `s`: { boss, mi, walk, clock, bonk, mood } */
export function drawMiBoss(ctx, form, s) {
  if (form === 'donkey') return drawDonkeyBoss(ctx, s);
  const pose = (form === 'wheel' ? wheelPose : form === 'couple' ? couplePose : recitalPose)(s);
  const ouch = s.boss.state !== 'dead' && (s.mood.ouch < 0.3 || s.bonk > 0);
  drawPerson(ctx, form, { clock: s.clock, ...pose, face: ouch ? 'dizzy' : pose.face });
}
