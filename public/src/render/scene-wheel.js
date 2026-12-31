// The Donkey to the Onewheeler. Evolution took four million years. He does it in three seconds, for a trick.

import { OUTLINE, makeCanvas } from './pixels.js';
import { backdrop, bigText, burst, caption, drawText, flash, glow, gradient, impact, motes, rays, rect, shade, shake, shockwave, slam, tremor, twinkle, vignette } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mix, mixNumber, oval, overshoot, poly, sculpt, silhouette, smooth, stamp, tube } from './scene-kit.js';
import { hand } from './scene-body.js';
import { nameCard } from './scene-kj-card.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { drawBigMi } from './scene-mi-body.js';
import { HOOF, drawBigDonkey, drawDonkeyFace, drawUpright } from './scene-mi-donkey.js';
import { FUR, SKIN } from './scene-mi-face.js';
import { drawBoard } from './scene-mi-props.js';

const LOW_SUN = { rim: { color: '#ffd9a0', width: 2, side: [1, -0.4] } };
const DUSK = ['#33205e', '#64307a', '#a8407c', '#e0626c', '#ff9a62', '#ffd08a'];

// --- The skate park at sundown ---

const parkSky = () => backdrop('mi-park-sky', (ctx, r) => {
  gradient(ctx, DUSK, 0, 190, 640);
  for (let i = 0; i < 50; i++) r(chance(i) * 640, chance(i, 1) * 56, 1, 1, '#ffe0f4');
  for (let y = -52; y < 40; y++) { const half = Math.round(Math.sqrt(52 * 52 - y * y)); if (y < 0 || (y + 1) % 8 > 1 + y / 14) r(420 - half, 128 + y, half * 2, 1, y < -20 ? '#fff6d0' : '#ffe2a0'); }
  for (let i = 0; i < 46; i++) { const h = 16 + Math.round(chance(i, 2) * 44); r(i * 15, 178 - h, 13, h, i % 3 ? '#5a2c62' : '#4a2456'); for (let k = 0; k < 6; k++) if (chance(i, k + 5) > 0.55) r(i * 15 + 2 + (k % 3) * 4, 184 - h + (k >> 1) * 8, 2, 3, '#ffc978'); }
}, 640);
const palmAt = (r, ctx, x, y, h, c) => { fillShape(ctx, tube([[x, y, 3], [x + h * 0.06, y - h * 0.5, 2.4], [x + h * 0.03, y - h, 2]]), c); for (const [dx, dy] of [[-26, 8], [-22, -8], [-6, -18], [14, -15], [26, -2], [22, 14]]) fillShape(ctx, blob([[0, -2], [dx * 0.5, dy * 0.6 - 6], [dx, dy + 4], [dx * 0.5, dy * 0.5], [0, 3]]), c, x + h * 0.03, y - h); };
const ramps = () => backdrop('mi-ramps', (ctx, r) => {
  for (const [x, h] of [[30, 110], [150, 86], [330, 100], [560, 116], [690, 90]]) palmAt(r, ctx, x, 186, h, '#2c1836');
  // Quarter pipes, with opinions sprayed on them
  for (const [x, w, k] of [[0, 190, 1], [470, 200, -1], [820, 170, 1]]) {
    for (let i = 0; i < w; i++) { const p = k > 0 ? i / w : 1 - i / w; const top = 132 + (1 - Math.cos(p * Math.PI * 0.5)) * 62; r(x + i, top, 1, 200 - top, mix('#8d86a8', '#5c5478', p)); r(x + i, top, 1, 2, '#efe6f4'); }
  }
  for (const [text, x, y, c, s] of [['Send it', 14, 160, '#ff7ac0', 2], ['Float on', 560, 164, '#ffd36b', 2], ['Micuh was here', 846, 178, '#8ff0ff', 1]]) { drawText(ctx, text, x + 1, y + 1, '#2c1836', { scale: s }); drawText(ctx, text, x, y, c, { scale: s }); }
  r(250, 172, 150, 4, OUTLINE); r(251, 173, 148, 2, '#ff5a7a'); for (const x of [258, 388]) r(x, 176, 4, 18, OUTLINE);
  for (let y = 192; y < 270; y++) { const p = (y - 192) / 78; r(0, y, 960, 1, mix('#b08aa4', '#5a4a72', p)); }
  r(0, 192, 960, 2, '#ffc99a');
  for (let i = 0; i < 260; i++) r(chance(i) * 960, 198 + chance(i, 1) * 66, 6 + chance(i, 2) * 14, 1, ['#c89ab0', '#7a6488', '#ffcfa8'][i % 3]);
}, 960);
export function park(ctx, x = 0, t = 0) {
  ctx.drawImage(parkSky(), Math.round(-120 + x * 0.03), 0);
  glow(ctx, 300 + x * 0.03, 128, 170, '#ffd9a0', 0.75);
  ctx.drawImage(ramps(), Math.round(((x % 960) - 960) % 960), 0); ctx.drawImage(ramps(), Math.round(((x % 960) - 960) % 960) + 960, 0);
  for (let i = 0; i < 4; i++) { const gx = ((80 + i * 110 + t * 14) % 560) - 40; const gy = 58 + (i * 19) % 36; const f = Math.sin(t * 7 + i * 2) > 0 ? 2 : -1; for (const k of [-1, 1]) rect(ctx, gx + k * 3, gy - f, 3, 1, '#4a2456'); }
}

// --- Still a donkey ---

const pasture = () => backdrop('mi-pasture', (ctx, r) => {
  gradient(ctx, ['#4a3a72', '#8a5484', '#d87a78', '#ffb070', '#ffdc9a'], 0, 190);
  for (let x = 0; x < W; x++) { const y = 150 + Math.sin(x * 0.02) * 10; r(x, y, 1, 60, '#7a4a6c'); r(x, y, 1, 2, '#ffb88a'); }
  for (let y = 186; y < 270; y++) r(0, y, W, 1, mix('#c08a58', '#6a4a3c', (y - 186) / 84)); r(0, 186, W, 2, '#ffd9a0');
  for (let i = 0; i < 160; i++) r(chance(i) * W, 192 + chance(i, 1) * 74, 5, 1, ['#e8b870', '#8a6448'][i % 2]);
  for (let x = 6; x < W; x += 58) { r(x - 1, 158, 9, 36, OUTLINE); r(x, 159, 7, 34, '#8a6450'); r(x, 159, 2, 34, '#ffc89a'); } for (const y of [164, 177]) { r(0, y, W, 6, OUTLINE); r(0, y + 1, W, 4, '#9a7258'); r(0, y + 1, W, 1, '#ffc89a'); }
});
const bird = (up) => keep(`mi-bird/${up}`, () => sculpt(30, 26, {}, ({ part, patch }) => {
  const c = ['#c25a2a', '#ff9a4a', '#ffd08a'];
  part(oval(0, 2, 7, 6), c, { deep: 2, shine: 1 }); part(oval(6, -4, 4.6, 4.6), c, { deep: 1.4, shine: 1 }); part(poly([[10, -5], [14, -3], [10, -2]]), ['#6a4a2a', '#8a6a3a', '#c8a86a'], { deep: 0.6 }); patch(oval(7, -5, 1.1, 1.1), OUTLINE);
  part(up ? blob([[-3, 0], [-9, -11], [1, -7], [3, 0]]) : blob([[-5, 0], [3, 0], [0, 6], [-7, 6]]), ['#a84a22', '#e07a34', '#ffb070'], { deep: 1 });
}));
function down(ctx, t) {
  ctx.drawImage(pasture(), 0, 0);
  const hit = t - 0.2;
  const drop = easeIn(during(t, 0, 0.2));
  fillShape(ctx, oval(240, 226, 110, 9), '#5a3a34');
  const twitch = Math.sin(t * 26) * Math.max(0, Math.sin(t * 2.6 - 0.4)) * 7;
  const step = Math.round(twitch / 2) * 2;
  ctx.save(); ctx.translate(222, 104 - (1 - drop) * 190 - Math.max(0, Math.sin(hit * 13)) * Math.max(0, 12 - hit * 30)); ctx.scale(1, -1);
  // Legs up, hair down, dignity elsewhere
  drawBigDonkey(ctx, 0, 0, { s: 0.8, feet: [[-70 + step, -10], [-34, 6], [40, 4], [76 - step, -8]], neck: [146, -84], tail: -0.3, mane: false, rim: { color: '#ffd9a0', width: 2, side: [1, 0.5] }, face: { dizzy: true, clock: t, open: hit > 0 && hit < 0.4 ? 2 : 0, grin: hit > 0.4, ears: { turn: 0.5 } } });
  ctx.restore();
  for (let i = 0; i < 14; i++) { const p = during(hit, 0, 1.4); if (hit > 0) glow(ctx, 240 + (chance(i) - 0.5) * (160 + p * 280), 224 - chance(i, 1) * 34 * p, 22 + (i % 3) * 10, '#e8c8a0', (1 - p) * 0.8); }
  burst(ctx, 240, 220, hit, { colors: ['#c08a58', '#e8b870', '#f3d070'], count: 40, speed: 260, size: 5 });
  // A place to sit
  const fly = during(t, 0.75, 1.35);
  if (fly > 0) stamp(ctx, bird(fly < 1 && Math.sin(t * 40) > 0), mixNumber(470, 249, ease(fly)), mixNumber(40, 90, ease(fly)) + (fly < 1 ? Math.sin(t * 9) * 5 : 0), { flipped: true, scale: 1.3 });
  if (t > 1.5) caption(ctx, 'Tweet', 268, 58, { back: '#ffffff', color: '#4a2456' });
  vignette(ctx, 0.7);
  return { shift: shake(hit, 12, 0.6), zoom: 1 + smooth(t / 2.2) * 0.1, at: [250, 130] };
}

function stand(ctx, t, S, line, cues) {
  const since = t - S.stand;
  ctx.drawImage(pasture(), 0, 0);
  rays(ctx, 240, 180, t * 0.1, { color: '#fff0c0', count: 14, alpha: 0.2 });
  const up = overshoot(during(since, 0, 0.55));
  const wobble = Math.sin(t * 7) * (1 - during(since, 1.6, 2.5) * 0.75);
  const w = Math.round(wobble * 2) / 2;
  fillShape(ctx, oval(240, 235, 58, 7), '#5a3a34');
  ctx.save(); ctx.translate(240, 234); ctx.rotate(wobble * 0.045);
  drawUpright(ctx, 0, -146 + (1 - up) * 100, { s: 0.55, ...LOW_SUN, knees: 10 + Math.abs(w) * 8, arms: [[[-64, 96 - w * 12], [-96, 74 - w * 30]], [[64, 96 + w * 12], [96, 74 + w * 30]]], face: { open: mouthAt(cues, line, t), lids: 1, look: [0, since > 2.4 ? 0.9 : 0], brow: { up: 4, angry: -0.5 }, ears: { turn: 0.15 + Math.abs(w) * 0.2 } } });
  ctx.restore();
  drawBigKnight(ctx, 70, 190, { s: 0.5, ...LOW_SUN, look: [0.8, -0.6], squint: 0.25 });
  if (since > 2.45) caption(ctx, 'Oh no, it worked', 400, 60, { back: '#64307a' });
  motes(ctx, t, { color: '#fff0c0', count: 24, alpha: 0.6, speed: 10 });
  vignette(ctx, 0.7);
  return { zoom: 1 + smooth(since / 2.9) * 0.14, at: [240, 40] };
}

// --- The change ---

function cosmos(ctx, t, tone) {
  gradient(ctx, ['#160c38', '#34165e', '#6a2a86', '#c0508c', '#ff9a6a'], 24, 216);
  rays(ctx, 240, 140, t * 0.9, { color: tone, count: 20, alpha: 0.3 });
  for (let i = 0; i < 60; i++) { const a = i * 2.4 + t * 1.6; const d = 230 - ((t * 120 + i * 37) % 210); rect(ctx, 240 + Math.cos(a) * d * 1.3, 138 + Math.sin(a) * d, 2, 2, i % 2 ? '#fff0c0' : '#ffb0e0'); }
}
const FINGERS = ['spread', 'point', 'spread', 'fist'];
const limb = (kind) => keep(`mi-change/${kind}`, () => sculpt(200, 250, { origin: [100, 130], scale: 2.3, rim: { color: '#fff0c0', width: 2, side: [1, -0.4] } }, (tools) => {
  tools.part(tube([[-3, 60, 15], [0, 30, 11], [0, 10, 10]]), FUR, { deep: 5, shine: 2 });
  if (kind !== 'hoof') { hand(tools, [0, -4], { skin: SKIN, kind, side: 1 }); tools.part(blob([[-12, 14], [-6, 8], [0, 13], [6, 8], [12, 14], [12, 22], [-12, 22]]), FUR, { deep: 2, shine: 1 }); return; }
  tools.part(poly([[-11, 6], [11, 6], [15, -20], [-15, -20]]), HOOF, { deep: 4, shine: 3 });
}));
// A picture of the whole of somebody, to fill with light
const whole = (who) => keep(`mi-whole/${who}`, () => {
  const { canvas, ctx } = makeCanvas(260, 230);
  if (who === 'donkey') drawUpright(ctx, 130, 74, { s: 0.6, arms: [[[-60, 110], [-96, 90]], [[60, 110], [96, 90]]] });
  else drawBigMi(ctx, 130, 70, { form: 'wheel', s: 0.38, pose: { left: [[-84, 120], [-120, 96]], right: [[84, 120], [120, 96]], fist: 'spread' } });
  return canvas;
});
const PULSES = [0.1, 0.9, 1.7, 2.4]; // when the sound goes boing
function change(ctx, t, S) {
  const since = t - S.change;
  const step = PULSES.filter((at) => since >= at).length;
  const local = since - (PULSES[step - 1] ?? 0);
  const pop = step ? 1 + Math.sin(during(local, 0, 0.35) * Math.PI * 3) * 0.12 * (1 - during(local, 0, 0.35)) : 1;
  cosmos(ctx, t, ['#ffe08a', '#ffe08a', '#ff9ad0', '#8ff0ff', '#ffffff'][step]);
  if (step <= 1) { // one hoof becomes a hand
    const changed = step === 1 && local > 0.12;
    glow(ctx, 240, 120, 120, '#fff0c0', 0.9);
    const picture = limb(changed ? FINGERS[Math.floor(local * 7) % 4] : 'hoof');
    stamp(ctx, picture, 240 + tremor(t, changed ? 0 : 2)[0], 154, { scale: pop });
    if (changed) { flash(ctx, local - 0.12, 0.2, '#fff0c0', 0.5); burst(ctx, 240, 120, local - 0.12, { colors: ['#ffffff', '#ffe08a', '#6d6673'], count: 26, speed: 260, size: 4 }); }
    if (changed && local > 0.35) caption(ctx, 'Fingers!', 340, 74, { back: '#ffffff', color: '#6a2a86' });
  } else if (step === 2) { // the snout goes in
    const q = Math.round(during(local, 0.08, 0.5) * 6) / 6;
    drawDonkeyFace(ctx, 240, 122, { s: 1.5 * (2 - pop), rim: { color: '#ffe0f4', width: 2, side: [1, -0.4] }, snout: mixNumber(1, 0.35, q), lids: 1.25, look: [0, 0.9], brow: { up: 5 }, open: q > 0.9 ? 1 : 0 });
    if (local > 0.1 && local < 0.6) bigText(ctx, 'Fwip', 372, 84, { scale: 4, zoom: slam(local - 0.1), colors: ['#ffffff', '#ff9ad0'], drop: '#34165e' });
  } else if (step === 3) { // and the ears. Almost.
    const left = 1 - easeIn(during(local, 0.06, 0.26)); const right = 1 - 0.45 * easeIn(during(local, 0.3, 0.46)) + 0.45 * overshoot(during(local, 0.5, 0.64));
    drawDonkeyFace(ctx, 240, 158, { s: 1.35, rim: { color: '#c8f6ff', width: 2, side: [1, -0.4] }, snout: 0.35, lids: 1.2, look: [local < 0.3 ? -0.9 : 0.9, -0.9], brow: { up: 4 }, ears: { grow: [left, right] } });
    if (local < 0.3) caption(ctx, 'Slurp', 150, 60, { back: '#ffffff', color: '#34165e' }); else if (local > 0.48) caption(ctx, 'Boing', 340, 60, { back: '#ffffff', color: '#34165e' });
  } else { // the rest of him, in light
    const p = smooth(during(local, 0.05, 0.6));
    glow(ctx, 240, 130, 200, '#ffffff', 0.6 + p * 0.4);
    const grow = 1 + p * 0.12;
    stamp(ctx, silhouette('mi-whole/donkey', whole('donkey'), '#ffffff'), 240, 146, { scale: grow, alpha: 1 - p }); stamp(ctx, silhouette('mi-whole/wheel', whole('wheel'), '#ffffff'), 240, 146 - p * 6, { scale: grow, alpha: p });
    for (let i = 0; i < 3; i++) { const q = (local * 1.4 + i / 3) % 1; shockwave(ctx, 240, 240 - q * 190, q * 0.3, { color: '#fff0c0', speed: 300, length: 0.5, flat: 0.2 }); }
  }
  if (step) shockwave(ctx, 240, 140, local, { color: '#fff0c0', speed: 600 });
  vignette(ctx, 0.7);
  const last = during(t, S.human - 0.2, S.human);
  flash(ctx, 1 - last, 1, '#ffffff', last);
  return { shift: step ? shake(local, 5, 0.3) : tremor(t, 1), zoom: 1 + (step ? (1 - during(local, 0, 0.5)) * 0.08 : 0) + local * 0.06, at: [240, 140] };
}

// --- A person ---

const HIPS = [[-84, 142], [-50, 184]];
function human(ctx, t, S) {
  const since = t - S.human;
  park(ctx, 0, t);
  rays(ctx, 240, 130, t * 0.5, { color: '#fff0c0', count: 18, alpha: 0.32 });
  const rise = overshoot(during(since, 0, 0.35));
  const flick = Math.sin(during(since, 0.1, 0.75) * Math.PI); // the hair, once, for the camera
  const push = since > 1.12 && since < 1.42;
  const ear = since < 1.12 ? 1 : since < 1.42 ? 1 - ease(during(since, 1.16, 1.28)) : since > 1.66 ? overshoot(during(since, 1.66, 1.76)) : 0;
  const hands = since < 0.55 ? { left: [[-98, 84], [-92, 20]], right: [[98, 84], [92, 20]], fist: 'spread' } : push ? { left: HIPS, right: [[92, 60], [44, -52]], fist: ['fist', 'spread'], front: true } : { left: HIPS, right: [[84, 142], [50, 184]] };
  drawBigMi(ctx, 240, 142 + (1 - rise) * 60, { form: 'wheel', s: 0.94, legs: false, ...LOW_SUN, pose: hands, head: [flick * -7, flick * -4], face: { ears: [0, ear], hair: [flick * 9, flick * -7], mood: since > 0.6 && since < 1.12 ? 'gasp' : since > 1.66 ? 'stern' : since < 0.5 ? 'smile' : 'smirk', lids: since < 0.5 ? 0.05 : since > 0.7 && since < 1.42 ? 1.2 : 0.8, look: since > 0.7 && since < 1.42 ? [0.9, -0.9] : [0, 0], brow: { up: since > 0.7 && since < 1.42 ? 4 : 0, angry: since > 1.66 ? 0.6 : 0 } } });
  if (since < 1) for (let i = 0; i < 12; i++) { const a = i * 0.52 + since * 2; const d = 60 + since * 90; twinkle(ctx, 240 + Math.cos(a) * d * 1.2, 110 + Math.sin(a) * d * 0.8, Math.sin(during(since, i * 0.04, 0.6 + i * 0.04) * Math.PI) * 9, i % 2 ? '#ffffff' : '#ffe08a'); }
  if (since > 1.66) bigText(ctx, 'Boing', 384, 52, { scale: 3, zoom: slam(since - 1.66), colors: ['#ffffff', '#ffd0a0'], drop: '#64307a' });
  motes(ctx, t, { color: '#fff0c0', count: 40, alpha: 0.8, speed: 20 });
  vignette(ctx, 0.6);
  flash(ctx, since, 0.5);
  return { zoom: 1 + smooth(since / 1.8) * 0.06, at: [240, 40] };
}

// --- The Onewheel ---

const legsArt = () => keep('mi-shins', () => sculpt(150, 220, { origin: [70, 200], ...LOW_SUN }, ({ part, patch }) => {
  part(poly([[-26, -220], [28, -220], [24, -34], [-20, -34]]), ['#a2a5b6', '#cdd0db', '#f0f2f8'], { deep: 9, shine: 4 }); for (const y of [-60, -46]) patch(tube([[-18, y, 1.2], [4, y + 5, 1.6], [20, y, 1]]), '#a2a5b6');
  part(blob([[-26, -44], [14, -46], [34, -24], [62, -16], [70, 0], [-28, 0], [-30, -20]]), ['#c9c6da', '#f4f3fa', '#ffffff'], { deep: 6, shine: 3 }); part(poly([[-31, -5], [72, -5], [70, 5], [-29, 5]]), ['#8a8ea4', '#b5b9cc', '#e0e3ee'], { deep: 2 });
  for (let i = 0; i < 4; i++) patch(tube([[10 + i * 7, -38 + i * 5, 1.4], [18 + i * 8, -27 + i * 3, 1.4]]), '#a2a5b6');
}));
function arrival(ctx, t, since) {
  park(ctx, -120, t);
  // It comes when it is ready
  const x = mixNumber(-150, 214, ease(during(since, 0.05, 0.85)));
  const settle = Math.sin(during(since, 0.85, 1.3) * Math.PI * 3) * (1 - during(since, 0.85, 1.3)) * 0.14;
  ctx.globalAlpha = 0.34 * during(since, 0.5, 0.9); fillShape(ctx, poly([[x - 26, 20], [x + 26, 20], [x + 96, 224], [x - 96, 224]]), '#fff6d0'); ctx.globalAlpha = 1;
  glow(ctx, x, 190, 120, '#fff0b0', 0.5 + during(since, 0.5, 0.9) * 0.5);
  fillShape(ctx, oval(x, 228, 80, 6), '#4a3a62');
  for (let i = 0; i < 16; i++) rect(ctx, x - 90 - i * 16 - chance(i) * 20, 170 + chance(i, 1) * 50, 24, 1, '#ffe2a0');
  stamp(ctx, legsArt(), 372, 130);
  drawBoard(ctx, x, 194, { s: 0.98, spin: x / 16, turn: settle, rim: LOW_SUN.rim });
  for (let i = 0; i < 9; i++) { const p = (t * 0.5 + chance(i)) % 1; if (since > 0.6) twinkle(ctx, x + (chance(i, 1) - 0.5) * 170, 210 - p * 150, Math.sin(p * Math.PI) * 6, '#ffffff'); }
  if (since > 0.6) caption(ctx, '(A choir, somewhere)', 100, 60, { back: '#4a2456' });
  vignette(ctx, 0.6);
  return { zoom: 1.06, at: [240, 200], shift: tremor(t, since < 0.8 ? 1 : 0) };
}
function pitch(ctx, t, S, line, cues) {
  const since = t - S.wheel - 1.15;
  park(ctx, 60, t);
  glow(ctx, 330, 160, 130, '#fff0b0', 0.8);
  const done = since > 2.05;
  drawBigMi(ctx, 208, 112, { form: 'wheel', s: 0.98, legs: false, ...LOW_SUN, pose: { left: since > 1.05 && !done ? [[-92, 110], [-70, 40]] : HIPS, right: [[84, 126], [112, 82]], fist: [since > 1.05 && !done ? 'point' : 'fist', 'fist'] }, face: { open: mouthAt(cues, line, t), mood: done ? 'smile' : 'stern', lids: done ? 0.05 : 0.95, look: [since < 0.4 ? 0.7 : 0, 0], brow: { angry: done ? 0 : 0.9, up: done ? 3 : 0 } } });
  // Exhibit A
  drawBoard(ctx, 330, 168, { s: 0.92, turn: -1.42 + Math.sin(t * 3) * 0.02, spin: t * 3, rim: LOW_SUN.rim });
  if (since > 0.25 && since < 1.05) { bigText(ctx, 'Skateboard', 402, 58, { scale: 2, colors: ['#ffffff'] }); rect(ctx, 358, 62, 88 * during(since, 0.45, 0.65), 2, '#ff4f5e'); }
  if (since > 1.1) { bigText(ctx, '1', 398, 52, { scale: 9, zoom: slam(since - 1.1), colors: ['#ffffff', '#ffe08a', '#ff9a62'], drop: '#64307a' }); drawText(ctx, 'wheel', 398, 108, '#ffffff', { align: 'center', scale: 2 }); }
  motes(ctx, t, { color: '#fff0c0', count: 24, alpha: 0.6 });
  vignette(ctx, 0.6);
  return { zoom: 1 + smooth(since / 2.4) * 0.1, at: [230, 130] };
}

// --- Sending it ---

const RIDE = { legs: [[[-62, 262], [-66, 330], -1], [[62, 262], [66, 330], 1]] };
function ride(ctx, t, S) {
  const since = t - S.ride;
  const x = -since * 620;
  park(ctx, x, t);
  const carve = Math.sin(since * 6.2);
  for (let i = 0; i < 34; i++) { const px = ((chance(i) * 700 - t * (900 + chance(i, 2) * 500)) % 700 + 700) % 700 - 110; rect(ctx, px, 34 + chance(i, 1) * 200, 60 + chance(i, 3) * 90, i % 5 ? 1 : 2, i % 3 ? '#ffe2c0' : '#ffffff'); }
  const [cx, floor] = [220 + carve * 34 + since * 14, 226];
  fillShape(ctx, oval(cx + 4, floor + 3, 82, 6), '#4a3a62');
  // Sparks, because the tail is dragging and he thinks it looks good
  for (let i = 0; i < 44; i++) { const p = (t * 2.6 + chance(i)) % 1; rect(ctx, cx - 62 - p * (90 + chance(i, 1) * 130), floor - 4 - Math.sin(p * 2.6) * (12 + chance(i, 2) * 60), 4 - p * 2, 2, ['#ffffff', '#ffe08a', '#ff9a4a'][i % 3]); }
  glow(ctx, cx - 66, floor - 6, 40, '#ffd36b', 0.9);
  const lean = 0.1 + carve * 0.14;
  ctx.save(); ctx.translate(Math.round(cx), floor - 21); ctx.rotate(lean);
  drawBoard(ctx, 0, 0, { s: 0.56, spin: t * 30, rim: LOW_SUN.rim, turn: -0.05 });
  drawBigMi(ctx, -2, -146, { form: 'wheel', s: 0.41, ...LOW_SUN, pose: { ...RIDE, left: [[-90, 96], [-130, 74]], right: [[90, 104], [134, 96]], fist: 'spread' }, face: { mood: 'grin', lids: 1, look: [0.8, 0], hair: [-5 - Math.abs(carve) * 3, 1], brow: { angry: 0.8 } } });
  ctx.restore();
  // One cone, no longer standing
  const cone = since - 0.75;
  if (cone > -0.4) { const [kx, ky] = cone < 0 ? [cx + 74 - cone * 620, floor] : [cx + 74 + cone * 260, floor - cone * 420 + cone * cone * 500]; ctx.save(); ctx.translate(Math.round(kx), Math.round(ky)); ctx.rotate(Math.max(0, cone) * 14); fillShape(ctx, poly([[-13, 1], [-3, -30], [3, -30], [13, 1]]), OUTLINE); fillShape(ctx, poly([[-11, 0], [-2, -28], [2, -28], [11, 0]]), '#ff8a2a'); fillShape(ctx, poly([[-7, -11], [-5, -18], [5, -18], [7, -11]]), '#ffffff'); ctx.restore(); }
  if (cone > 0) burst(ctx, cx + 74, floor - 10, cone, { colors: ['#ff8a2a', '#ffffff'], count: 14, speed: 200, size: 4 });
  vignette(ctx, 0.6);
  return { zoom: 1.03, at: [240, 40], shift: tremor(t, 1) };
}

const flyer = () => keep('mi-flyer', () => {
  const { canvas, ctx } = makeCanvas(300, 300);
  drawBigMi(ctx, 150, 90, { form: 'wheel', s: 0.36, rim: { color: '#ffd08a', width: 2, side: [0.7, -0.7] }, tint: ['#2a1244', 0.82], pose: { legs: [[[-66, 250], [-46, 320], -1], [[66, 250], [46, 320], 1]], left: [[-96, 80], [-120, 10]], right: [[70, 170], [66, 280]], fist: ['spread', 'fist'] }, face: { mood: 'grin', lids: 0.05 } });
  drawBoard(ctx, 150, 220, { s: 0.44, tint: ['#2a1244', 0.8], rim: { color: '#ffd08a', width: 2, side: [0.7, 0.7] } });
  return canvas;
});
// For as long as it takes, which is longer than it was
function air(ctx, t, S) {
  const since = t - S.air;
  const p = since / (S.card - S.air);
  gradient(ctx, ['#5a1f5e', '#a83268', '#e8604e', '#ff9a4a', '#ffc860'], 24, 216);
  rays(ctx, 240, 138, t * 0.12, { color: '#fff0b0', count: 18, alpha: 0.25 });
  for (let y = -98; y <= 98; y++) { const half = Math.round(Math.sqrt(98 * 98 - y * y)); if (y < 10 || (y - 10) % 15 > 1 + (y - 10) / 14) rect(ctx, 240 - half, 138 + y, half * 2, 1, y < -30 ? '#fffbe4' : y < 30 ? '#fff0b8' : '#ffdf90'); }
  glow(ctx, 240, 138, 190, '#fff0b0', 0.6);
  for (let i = 0; i < 9; i++) { const x = i * 62 - 20 - since * 12; fillShape(ctx, tube([[x, 250, 3], [x + 3, 232 - chance(i) * 26, 2]]), '#3a1448'); for (const [dx, dy] of [[-14, 5], [-9, -7], [9, -7], [14, 5]]) fillShape(ctx, tube([[x + 3, 232 - chance(i) * 26, 2], [x + 3 + dx, 232 - chance(i) * 26 + dy, 1]]), '#3a1448'); }
  const turn = -smooth(p * 1.02) * Math.PI * 2;
  const [x, y] = [216 + p * 46, 150 - Math.sin(p * Math.PI) * 26];
  for (const [back, alpha] of [[0.5, 0.14], [0.26, 0.24]]) { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x - back * 12), Math.round(y)); ctx.rotate(turn + back * Math.sin(p * Math.PI) * 1.4); ctx.drawImage(silhouette('mi-flyer', flyer(), '#5a1f5e'), -150, -150); ctx.restore(); }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(turn); ctx.drawImage(flyer(), -150, -150); ctx.restore();
  motes(ctx, t, { color: '#fff6d8', count: 40, alpha: 0.8, speed: 6, size: 2 });
  if (since > 0.55) caption(ctx, 'Altitude: 40 cm', 66, 54, { back: '#3a1448' });
  vignette(ctx, 0.5);
  const last = during(t, S.card - 0.16, S.card);
  flash(ctx, 1 - last, 1, '#fff0c0', last);
  return { zoom: 1.02 + p * 0.1 + easeIn(last) * 0.4, at: [240, 138], shift: since < 0.3 ? shake(since, 4, 0.3) : [0, 0] };
}

function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 2, over: 'Mi-Cuh', overScale: 5, name: 'Onewheeler', scale: 5, colors: ['#ffffff', '#b8fff0', '#5ce0ff', '#ff7ac0'], drop: '#2a1050', tint: '#6dffd0',
    rows: [['Wheels', '1'], ['Helmet', 'Ruins the curls'], ['Battery', 'Eleven minutes']],
    back() {
      gradient(ctx, ['#1c0c3c', '#3a1460', '#7a2484', '#d03c8c', '#ff7a6a'], 0, 176);
      for (let y = -64; y < 40; y++) { const half = Math.round(Math.sqrt(64 * 64 - y * y)); if (y < -10 || (y + 10) % 9 > 2) rect(ctx, 132 - half, 136 + y, half * 2, 1, y < -20 ? '#fff0a8' : '#ffb06a'); }
      // A floor that goes on for ever, like his stories about it
      rect(ctx, 0, 176, W, 94, '#1a0a34');
      for (let i = 0; i < 12; i++) { const p = ((i + t * 3) % 12) / 12; rect(ctx, 0, 176 + p * p * 94, W, 1 + p * 2, '#ff5ab0'); }
      for (let k = -14; k <= 14; k++) for (let i = 0; i < 47; i++) rect(ctx, 132 + k * (14 + i * 1.6), 176 + i * 2, 1, 2, '#c03ca0');
      rect(ctx, 0, 175, W, 2, '#8ff0ff');
      ctx.globalAlpha = 0.62; fillShape(ctx, poly([[262, 0], [W, 0], [W, 270], [226, 270]]), '#12062a'); ctx.globalAlpha = 1;
      for (let i = 0; i < 20; i++) { const p = (t * (0.7 + chance(i) * 0.6) + chance(i, 1)) % 1; rect(ctx, 500 - p * 760, 30 + chance(i, 2) * 214, 70, 1, i % 2 ? '#8ff0ff' : '#ff9ad8'); }
    },
    who() {
      const p = overshoot(t / 0.3);
      const bob = Math.sin(t * 2.4) * 3;
      const board = [126, 224 + bob + (1 - p) * 160];
      const rim = { color: '#8ff0ff', width: 2, side: [1, -0.5] };
      ctx.save(); ctx.translate(board[0], Math.round(board[1])); ctx.rotate(-0.16 - kick * 0.05);
      drawBoard(ctx, 0, 0, { s: 0.86, spin: t * 20, rim });
      drawBigMi(ctx, 6, -140 - kick * 5, { form: 'wheel', s: 0.54, rim, pose: { legs: [[[-66, 214], [-62, 238], -1], [[66, 214], [62, 238], 1]], left: [[-100, 60], [-104, -10]], right: [[104, 110], [150, 86]], fist: ['point', 'spread'] }, face: { mood: 'grin', lids: 0.85, wink: Math.floor(t / 1.714) % 2 === 1, hair: [0, -kick * 4], brow: { angry: 0.7, up: 2 } } });
      ctx.restore();
      for (let i = 0; i < 20; i++) { const q = (t * 2 + chance(i)) % 1; rect(ctx, board[0] - 74 - q * 90, board[1] + 14 - Math.sin(q * 3) * 40 * chance(i, 1), 3, 2, i % 2 ? '#8ff0ff' : '#ffffff'); }
    },
  });
}

export function toWheel(ctx, t, { shots: S, cues }, line) {
  if (t < S.stand) return down(ctx, t);
  if (t < S.change) return stand(ctx, t, S, line, cues);
  if (t < S.human) return change(ctx, t, S);
  if (t < S.wheel) return human(ctx, t, S);
  if (t < S.wheel + 1.15) return arrival(ctx, t, t - S.wheel);
  if (t < S.ride) return pitch(ctx, t, S, line, cues);
  if (t < S.air) return ride(ctx, t, S);
  if (t < S.card) return air(ctx, t, S);
  return card(ctx, t - S.card, kickAt('wheel', t, S.card));
}
