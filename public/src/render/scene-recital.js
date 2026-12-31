// Mi-Cuh & Girlfriend to the Recital. He loses his hair and finds himself.

import { makeCanvas } from './pixels.js';
import { backdrop, bigText, burst, caption, flash, glow, gradient, motes, rays, rect, shade, shake, shockwave, slam, tremor, vignette } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mix, oval, overshoot, poly, sculpt, silhouette, smooth, stamp, tube } from './scene-kit.js';
import { nameCard } from './scene-kj-card.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { drawBigMi } from './scene-mi-body.js';
import { lampPost, street } from './scene-couple.js';
import { drawMiFace, loneHair } from './scene-mi-face.js';
import { drawBigHer } from './scene-mi-girlfriend.js';
import { drawBigLeash, roseRain, wigPigeon } from './scene-mi-props.js';
import { PASSE, glint, herBox, spotlight, theater } from './scene-mi-stage.js';

const LAMP = { color: '#ffd9a0', width: 2, side: [-1, -0.5] };
const STAR = { color: '#ffffff', width: 2, side: [1, -0.6] };

// --- Unwinding ---

const spinner = (n) => keep(`mi-spinner/${n}`, () => {
  const { canvas, ctx } = makeCanvas(230, 260);
  drawBigMi(ctx, 115, 76, { form: 'couple', s: 0.44, rim: LAMP, pose: { left: [[-96, 90], [-140, 84]], right: [[96, 90], [140, 84]], fist: 'spread' }, face: { dizzy: true, clock: n * 0.3, mood: 'gasp', hair: [n ? 4 : -4, -3] } });
  return canvas;
});
function spin(ctx, t) {
  ctx.drawImage(street(), 0, 0);
  const speed = 3 + t * 11;
  const turn = t * speed;
  const wide = Math.cos(turn * 2);
  const x = 262 + Math.sin(t * 5) * 16;
  lampPost(ctx, 120, 236, t, 170);
  // The leash comes off the post one turn at a time
  const left = Math.max(0, 5 - Math.floor(t * 4));
  for (let i = 0; i < left; i++) drawBigLeash(ctx, [113, 150 + i * 9], [128, 154 + i * 9], { sag: 2, wide: 4 });
  drawBigLeash(ctx, [124, 150 + left * 9], [x, 176], { sag: 6, shiver: 3, t });
  fillShape(ctx, oval(x, 234, 40, 6), '#2a2342');
  for (const [k, alpha] of [[0.5, 0.25], [0.25, 0.4], [0, 1]]) { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x), 238); ctx.rotate(Math.sin(t * 9 - k) * 0.06); ctx.scale(Math.cos((turn - k) * 2) < 0 ? -Math.max(0.3, Math.abs(wide)) : Math.max(0.3, Math.abs(wide)), 1); ctx.scale(0.84, 0.84); ctx.drawImage(spinner(Math.floor(t * 12) % 2), -115, -256); ctx.restore(); }
  for (let i = 0; i < 16; i++) { const a = turn * 2.4 + i; const y = 80 + i * 10; const r = 34 + chance(i) * 34; rect(ctx, x + Math.cos(a) * r - 12, y + Math.sin(a) * 6, 24, 1 + (i % 2), i % 3 ? '#ffd9a0' : '#ffffff'); }
  burst(ctx, x, 232, t % 0.5, { colors: ['#8d84b4', '#ffd9a0'], count: 12, speed: 160 + t * 90, size: 3 });
  drawBigHer(ctx, 414, 118, { s: 0.6, rim: LAMP, pose: { left: [[-64, 120], [-60, 66]], right: [[66, 130], [30, 176]], fist: ['spread', 'fist'] }, face: { lids: 0.6, look: [-0.9, 0], brow: { angry: 0.6, up: 2 } } });
  if (t > 0.5) caption(ctx, 'Safety!', 340, 48, { back: '#5f1226' });
  vignette(ctx, 0.7);
  return { zoom: 1 + smooth(t / 1.4) * 0.16, at: [262, 110], shift: tremor(t, t > 0.9 ? 2 : 1) };
}

// Slow motion. The hair has places to be.
function fly(ctx, t, S) {
  const since = t - S.fly;
  gradient(ctx, ['#1c1440', '#4a2a6a', '#a8487a', '#ffa06a'], 0, 250);
  rays(ctx, 240, 190, since * 0.2, { color: '#ffe0b0', count: 18, alpha: 0.28 });
  const up = smooth(during(since, 0, 1.35));
  const y = 162;
  drawBigMi(ctx, 240, y, { form: 'couple', s: 1.02, legs: false, rim: { color: '#ffe0b0', width: 3, side: [1, -0.5] }, face: { bald: true, mood: 'gasp', lids: 1.35, look: [0.1 * Math.sin(t * 9), -1], brow: { up: 6 }, big: 1.02 } });
  ctx.save(); ctx.translate(240 + up * 46, y - 44 - up * 78); ctx.rotate(up * 0.5); const hair = loneHair(1.13, { rim: { color: '#ffe0b0', width: 3, side: [1, -0.5] } }); ctx.drawImage(hair, -Math.round(hair.width / 2), -Math.round(hair.height * 0.45)); ctx.restore();
  // First light on new land
  const shine = during(since, 0.5, 1);
  glint(ctx, 226, y - 53, shine * (30 + Math.sin(t * 20) * 3), t);
  for (let i = 0; i < 9; i++) { const p = during(since, 0, 1.3); fillShape(ctx, tube([[150 + i * 24, y - 40 - p * 60 * (0.5 + chance(i)), 1], [152 + i * 24, y - 52 - p * 60 * (0.5 + chance(i)), 1]]), '#ffe9c8'); }
  motes(ctx, t, { color: '#ffe9c8', count: 40, alpha: 0.9, speed: 10, size: 2 });
  vignette(ctx, 0.7);
  return { zoom: 1.02 + up * 0.08, at: [240, 160] };
}

// --- The landing ---

const table = () => keep('mi-table', () => sculpt(230, 100, { origin: [115, 30] }, ({ part, patch }) => {
  part(poly([[-108, 0], [108, 0], [104, 70], [-104, 70]]), ['#c8b8c8', '#fdf4f0', '#ffffff'], { deep: 6 }); for (let x = -96; x < 100; x += 24) for (let y = 12; y < 70; y += 24) patch(poly([[x, y], [x + 12, y], [x + 12, y + 12], [x, y + 12]]), '#e0506a');
  part(oval(0, 0, 34, 8), ['#b8b4cc', '#f4f3fa', '#ffffff'], { deep: 2 }); part(blob([[-24, -2], [-14, -14], [4, -18], [20, -10], [25, -2], [0, 3]]), ['#c89a3a', '#ffd97a', '#fff2b8'], { deep: 4 }); for (let i = 0; i < 5; i++) patch(tube([[-18 + i * 7, -3, 0.8], [-12 + i * 6, -11, 0.8], [-4 + i * 5, -4, 0.8]]), '#c89a3a');
  part(oval(2, -17, 8, 5), ['#7d1424', '#c42a3b', '#ff7a6a'], { deep: 2, shine: 1 });
}));
const forkArt = () => keep('mi-fork', () => sculpt(30, 74, { origin: [15, 26] }, ({ part }) => { const c = ['#7f8aa3', '#c8d0e0', '#ffffff']; for (const x of [-5, 0, 5]) part(tube([[x, -20, 1.2], [x, -6, 1.4]]), c, { deep: 0.6 }); part(blob([[-7, -8], [7, -8], [3, 4], [-3, 4]]), c, { deep: 1.6, shine: 1 }); part(tube([[0, 2, 1.8], [0, 40, 2.4]]), c, { deep: 1, shine: 0.6 }); }));
function land(ctx, t, S, line) {
  const since = t - S.land;
  ctx.drawImage(street(), 0, 0);
  if (since < 0.95) { // a soft place
    const hit = since - 0.24;
    const lift = (1 - easeIn(during(since, 0, 0.24))) * 150;
    drawBigKnight(ctx, 240, 176 + (hit > 0 && hit < 0.12 ? 5 : 0), { s: 0.8, rim: LAMP, look: [0.2, hit > 0 ? -1 : 0], squint: hit > 0.3 ? 0.5 : 0 });
    wigPigeon(ctx, 232, 124 + (hit > 0 && hit < 0.12 ? 5 : 0), 1, { lift, blink: hit > 0.42 && hit < 0.52, look: { rim: LAMP } });
    burst(ctx, 244, 84, hit, { colors: ['#b9c0d6', '#8a92ac', '#ffffff'], count: 16, speed: 130, size: 4, gravity: 90 });
    if (hit > 0.2) caption(ctx, 'Coo?', 330, 72, { back: '#ffffff', color: '#4a2456' });
    vignette(ctx, 0.7);
    return { shift: shake(hit, 5, 0.25), zoom: 1.04 + since * 0.05, at: [240, 120] };
  }
  const local = since - 0.95;
  const drop = local - 0.3;
  lampPost(ctx, 40, 236, t);
  drawBigHer(ctx, 250, 108, { s: 1.06, legs: false, rim: LAMP, pose: { left: [[-78, 140], [-52, 118]], right: [[78, 140], [86, 78]], fist: ['spread', drop > 0 ? 'spread' : 'fist'] }, face: { open: talk(line, 'girlfriend', t), mood: 'calm', lids: 1.3, look: [-0.6, 0.2], brow: { up: 7 }, swing: Math.sin(t * 3) * 0.04 } });
  ctx.drawImage(table(), 135, 186);
  // Ting. Ting, ting.
  const y = drop < 0 ? 168 : drop < 0.24 ? 168 + drop * drop * 640 : 205 - Math.abs(Math.sin((drop - 0.24) * 12)) * Math.max(0, 26 - (drop - 0.24) * 50);
  ctx.save(); ctx.translate(342, Math.round(y)); ctx.rotate(drop < 0 ? 0.1 : Math.min(1.5, drop * 6)); ctx.drawImage(forkArt(), -15, -26); ctx.restore();
  if (drop > 0.24) caption(ctx, 'Ting', 400, 178, { back: '#ffffff', color: '#4a2456' });
  // The light in her eyes is not love, it is a reflection
  const sweep = 60 + during(local, 0.2, 1.4) * 330;
  ctx.globalAlpha = 0.4; fillShape(ctx, poly([[sweep - 40, 20], [sweep, 20], [sweep + 50, 244], [sweep - 30, 244]]), '#fff6d8'); ctx.globalAlpha = 1;
  vignette(ctx, 0.7);
  return { zoom: 1.03 + smooth(local / 1.5) * 0.12, at: [250, 110] };
}

// --- The spoon ---

const spoon = () => keep('mi-spoon', () => sculpt(230, 330, { origin: [115, 120] }, ({ part, patch }) => {
  part(tube([[0, 80, 9], [2, 130, 7], [4, 220, 12]]), ['#6a7490', '#b8c2d8', '#ffffff'], { deep: 4, shine: 3 }); part(oval(0, 0, 88, 100), ['#6a7490', '#b8c2d8', '#ffffff'], { deep: 8, shine: 5 }); patch(oval(0, 0, 78, 90), '#3a3358');
}));
// What the spoon sees, a little wider than life
function reflection(ctx, x, y, face) {
  const { canvas, ctx: inside } = keep('mi-spoon-inside', () => makeCanvas(160, 184));
  gradient(inside, ['#2a2450', '#5a4a82', '#c88a8a'], 0, 184, 160);
  inside.save(); inside.translate(80, 108); inside.scale(1.24, 0.96);
  drawMiFace(inside, 0, 0, { s: 1.2, bald: true, ...face });
  inside.restore();
  inside.globalAlpha = 0.5; fillShape(inside, tube([[22, 60, 3], [34, 34, 4], [58, 16, 3]]), '#ffffff'); inside.globalAlpha = 1;
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 78, 90, 0, 0, 7); ctx.clip(); ctx.drawImage(canvas, x - 80, y - 92); ctx.restore();
}
function mirror(ctx, t, S, line, cues) {
  const since = t - S.mirror;
  ctx.drawImage(street(), 0, 0); shade(ctx, '#1a1238', 0.35);
  const open = mouthAt(cues, line, t);
  const pat = since > 1.4;
  const face = { open, mood: open ? 'gasp' : 'sad', lids: 1.35, look: [Math.sin(t * 3) * 0.4, -0.9], brow: { up: 6, angry: -0.8 }, big: 1.12 };
  // It walks past. Nobody says anything.
  if (since > 1.1) { const x = 474 - (since - 1.1) * 84; wigPigeon(ctx, x, 203 - Math.abs(Math.sin(t * 12)) * 3, 0.62, { look: { tint: ['#1a1238', 0.15] } }); }
  drawBigMi(ctx, 118, 132, { form: 'couple', s: 0.92, legs: false, rim: LAMP, pose: pat ? { left: [[-94, 60], [-34, -52 + Math.round(Math.sin(t * 16)) * 4]], right: [[84, 132], [118, 112]], fist: ['spread', 'fist'], front: true } : { right: [[84, 132], [118, 112]] }, face: { ...face, bald: true, look: [0.9, 0.1] } });
  const bob = Math.round(Math.sin(t * 2) * 2);
  stamp(ctx, spoon(), 318, 172 + bob);
  reflection(ctx, 318, 127 + bob, face);
  glint(ctx, 300, 70 + bob, Math.max(0, Math.sin(t * 2.4)) * 16, t);
  vignette(ctx, 0.7);
  return { zoom: 1 + smooth(since / 2.8) * 0.08, at: [240, 120], shift: open > 2 ? tremor(t, 1) : [0, 0] };
}

// --- The lighthouse ---

const coast = () => backdrop('mi-coast', (ctx, r) => {
  gradient(ctx, ['#0c0a24', '#1a1746', '#3a2a6a', '#74457c'], 0, 168);
  for (let i = 0; i < 90; i++) r(chance(i) * W, chance(i, 1) * 130, 1, 1, i % 4 ? '#8f8ac0' : '#ffffff');
  for (let y = 166; y < 270; y++) r(0, y, W, 1, mix('#3a3a78', '#141232', (y - 166) / 104)); for (let i = 0; i < 120; i++) r(chance(i) * W, 168 + chance(i, 1) * 90, 4 + chance(i, 2) * 12, 1, i % 2 ? '#5a5aa4' : '#24224e');
});
function resolve(ctx, t, S, line, cues) {
  const since = t - S.resolve;
  ctx.drawImage(coast(), 0, 0);
  const [x, y] = [240, 142];
  const source = [x - 16, y - 58];
  const on = ease(during(since, 0.5, 0.8));
  const a = since * 2.1 - 0.6;
  // Round and round. Ships have started to rely on it.
  if (on) for (const k of [0, Math.PI]) { const [c, s] = [Math.cos(a + k), Math.sin(a + k) * 0.34]; const wide = 0.06 + Math.abs(Math.sin(a)) * 0.08; ctx.globalAlpha = 0.4 * on; fillShape(ctx, poly([source, [source[0] + (c - wide) * 520, source[1] + (s - wide) * 520], [source[0] + (c + wide) * 520, source[1] + (s + wide) * 520]]), '#fff6c8'); ctx.globalAlpha = 1; }
  const boat = 372 + since * 8; const sea = 170 + Math.sin(t * 2) * 1.5;
  fillShape(ctx, poly([[boat - 20, sea - 8], [boat + 22, sea - 8], [boat + 15, sea + 2], [boat - 15, sea + 2]]), '#e5506a'); rect(ctx, boat - 10, sea - 16, 15, 8, '#f4f0ff'); rect(ctx, boat - 6, sea - 13, 3, 3, '#ffd36b'); rect(ctx, boat + 7, sea - 20, 4, 12, '#c0344a');
  drawBigMi(ctx, x, y, { form: 'couple', s: 1.12, legs: false, rim: { color: '#c8d8ff', width: 3, side: [1, -0.5] }, face: { bald: true, open: mouthAt(cues, line, t), mood: 'stern', lids: 0.8, look: [since < 0.7 ? 0.6 : 0, 0], brow: { angry: 1.1 + during(since, 1, 2) * 0.5 } }, head: [0, -during(since, 0.4, 1.6) * 3] });
  glint(ctx, ...source, on * (24 + Math.max(0, Math.sin(a * 2)) * 16), t);
  if (since > 1.7) caption(ctx, 'Thank you', boat + 4, 134, { back: '#ffffff', color: '#1a1746' });
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 3.2) * 0.12, at: [250, 110] };
}

// --- The change of clothes ---

const TWIRL = { left: [[-84, 60], [-104, -16]], right: [[84, 60], [104, -16]], fist: 'spread', legs: PASSE.legs };
const figure = (form) => keep(`mi-figure/${form}`, () => { const { canvas, ctx } = makeCanvas(270, 260); drawBigMi(ctx, 135, 68, { form, s: 0.42, rim: STAR, pose: TWIRL, face: { bald: true, mood: 'smile', lids: 0.05 } }); return canvas; });
function ribbon(ctx, x, y, t, k, color) {
  for (let i = 0; i < 190; i++) { const a = i * 0.052 + t * 4 + k * 2.1; const r = 54 + Math.sin(i * 0.024) * 34; fillShape(ctx, oval(0, 0, 3.4, 5 + Math.sin(a) * 2), Math.sin(a) > 0 ? color : mix(color, '#6a2a86', 0.45), x + Math.cos(a) * r, y + 96 - i * 1.04 + Math.sin(a) * 12); }
}
function tutu(ctx, t, S) {
  const since = t - S.tutu;
  gradient(ctx, ['#5a2a9a', '#a84ad0', '#ff8ad0', '#ffd0e8'], 24, 216);
  rays(ctx, 240, 132, t * 0.7, { color: '#ffffff', count: 16, alpha: 0.3 });
  for (let i = 0; i < 26; i++) { const y = 250 - ((chance(i) * 240 + t * 46) % 240); const s = 0.4 + chance(i, 1) * 0.7; fillShape(ctx, blob([[0, 15], [-15, 0], [-15, -10], [-7, -14], [0, -7], [7, -14], [15, -10], [15, 0]]), i % 2 ? '#ffb0e0' : '#ffffff', chance(i, 2) * W, y, s); }
  const dressed = [0.8, 1.6].filter((at) => since >= at).length; // slippers, then all of it
  const local = since - [0, 0.8, 1.6][dressed];
  const [x, y] = [240, 136];
  const turn = dressed === 2 ? 1 : Math.cos(since * 9);
  const wide = Math.sign(turn || 1) * Math.max(0.4, Math.abs(turn));
  if (dressed < 2) ribbon(ctx, x, y, t, 0, '#ff5ab0');
  glow(ctx, x, y - 10, 150, '#ffffff', 0.8);
  const light = silhouette(`mi-figure/${since < 0.3 ? 'couple' : 'recital'}`, figure(since < 0.3 ? 'couple' : 'recital'), '#fff4fc');
  const [cx, cy] = [-135, -130];
  ctx.save(); ctx.translate(x, y); ctx.scale(wide, 1);
  if (dressed < 2) ctx.drawImage(light, cx, cy);
  if (dressed === 1) { ctx.beginPath(); ctx.rect(-135, 34, 270, 110); ctx.clip(); ctx.drawImage(figure('recital'), cx, cy); }
  if (dressed === 2) ctx.drawImage(figure('recital'), cx, cy - Math.round(Math.sin(during(local, 0, 0.3) * Math.PI) * 9));
  ctx.restore();
  if (dressed < 2) ribbon(ctx, x, y + 6, t, 1.5, '#ffe08a');
  if (dressed) { shockwave(ctx, x, dressed === 1 ? 226 : 160, local, { color: '#ffffff', speed: 460, flat: 0.5 }); burst(ctx, x, dressed === 1 ? 222 : 150, local, { colors: ['#ffffff', '#ff9ad0', '#ffe08a'], count: 40, speed: 260, size: 5 }); flash(ctx, local, 0.25, '#ffffff', 0.28); }
  if (dressed === 1) bigText(ctx, 'Slippers!', 104, 60, { scale: 4, zoom: slam(local), colors: ['#ffffff', '#ffd0e8'], drop: '#6a2a86' });
  if (dressed === 2) { bigText(ctx, 'Tutu!', 380, 56, { scale: 6, zoom: slam(local), colors: ['#ffffff', '#ffd0e8'], drop: '#6a2a86' }); glint(ctx, x - 6, 48, during(local, 0.15, 0.3) * 22, t); }
  flash(ctx, since, 0.35);
  const last = during(t, S.stage - 0.14, S.stage); shade(ctx, '#000000', last);
  return { zoom: 1 + local * 0.04, at: [240, 140], shift: dressed ? shake(local, 5, 0.3) : [0, 0] };
}

// --- The Recital ---

function stage(ctx, t, S, line, cues) {
  const since = t - S.stage;
  const near = since > 2.1;
  const breath = Math.sin(t * 2) * 1.5;
  theater(ctx, t, 0.26);
  if (!near) {
    herBox(ctx, 424, 116, { lids: 0.7, look: [-0.9, 0.4], brow: { angry: 0.6 } }, 0.35);
    spotlight(ctx, 232, 232, 74, 1);
    drawBigMi(ctx, 232, 70 + breath, { form: 'recital', s: 0.39, rim: STAR, pose: PASSE, face: { mood: 'pout', open: mouthAt(cues, line, t), lids: 0.55, look: [0, -0.3], brow: { up: 3 } } });
    glint(ctx, 226, 48 + breath, during(since, 0.2, 0.5) * 20, t);
    drawBigKnight(ctx, 66, 214, { s: 0.5, back: true, tint: ['#0c0618', 0.5] }); wigPigeon(ctx, 122, 244, 0.62, { look: { tint: ['#0c0618', 0.45] } });
    motes(ctx, t, { color: '#fff3c8', count: 34, alpha: 0.7, from: 150, to: 330, speed: 8 });
    vignette(ctx, 0.8);
    return { zoom: 1 + smooth(since / 2.1) * 0.2, at: [232, 70], shift: shake(since, 3, 0.2) };
  }
  const local = since - 2.1;
  const proud = local > 1.2;
  spotlight(ctx, 226, 262, 130, 1);
  drawBigMi(ctx, 226, 116 + breath, { form: 'recital', s: 0.96, legs: false, rim: { ...STAR, width: 3 }, pose: proud ? { left: [[-78, 146], [-44, 190]], right: [[78, 146], [44, 190]] } : { left: [[-84, 130], [-30, 124]], right: [[90, 96], [124, 44]], fist: ['spread', 'spread'], front: true }, face: { mood: proud ? 'smirk' : 'stern', open: mouthAt(cues, line, t), lids: 0.8, look: [0, proud ? 0 : -0.2], brow: { up: 2, angry: 0.8 }, wink: local > 2.1 && local < 2.7 } });
  glint(ctx, 212, 62 + breath, 18 + Math.sin(t * 4) * 5, t);
  if (local > 1.5) caption(ctx, 'Rehearsed twice', 370, 92, { back: '#5f2499' });
  motes(ctx, t, { color: '#fff3c8', count: 34, alpha: 0.7, speed: 8 });
  vignette(ctx, 0.8);
  const last = during(t, S.card - 0.14, S.card); flash(ctx, 1 - last, 1, '#fff0ff', last);
  return { zoom: 1 + smooth(local / 3) * 0.12, at: [226, 110] };
}

function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 4, over: 'Mi-Cuh', overScale: 5, name: 'Ballerina', scale: 6, colors: ['#ffffff', '#ffe0f4', '#ff9ad0', '#b060e8'], drop: '#3a1060', tint: '#ffb0e0',
    rows: [['Hair', 'Somewhere else'], ['Training', 'Eleven years'], ['Mood', 'Tchaikovsky']],
    back() {
      theater(ctx, t, 0.62);
      for (const [x, k] of [[20, 1], [250, -1]]) { const sway = Math.sin(t * 1.9 + k) * 26; ctx.globalAlpha = 0.2 + kick * 0.12; fillShape(ctx, poly([[x - 8, 20], [x + 8, 20], [132 + sway + 56, 262], [132 + sway - 56, 262]]), k > 0 ? '#ff9ad8' : '#a8d0ff'); ctx.globalAlpha = 1; }
      spotlight(ctx, 132, 246, 92, 1, [132, -40]);
      ctx.globalAlpha = 0.66; fillShape(ctx, poly([[266, 0], [W, 0], [W, 270], [238, 270]]), '#1c0836'); ctx.globalAlpha = 1;
      roseRain(ctx, t, { count: 5, speed: 60, to: 250 });
    },
    who() {
      const p = overshoot(t / 0.3);
      const up = Math.floor(t / 0.8) % 2 === 0;
      // A new position on every second beat, all of them perfect
      const pose = up ? PASSE : { ...TWIRL, left: [[-92, 78], [-142, 56]], right: [[80, 32], [28, -74]] };
      drawBigMi(ctx, 132, 84 + (1 - p) * 200 - kick * 5, { form: 'recital', s: 0.4, rim: { color: '#ffb0e8', width: 2, side: [1, -0.5] }, pose, head: [0, 0], face: { mood: up ? 'pout' : 'smirk', lids: up ? 0.5 : 0.85, look: [0, up ? -0.3 : 0], brow: { up: 2, angry: 0.6 } } });
      glint(ctx, 126, 60 + (1 - p) * 200 - kick * 5, 14 + kick * 16, t);
    },
  });
}

export function toRecital(ctx, t, { shots: S, cues }, line) {
  if (t < S.fly) return spin(ctx, t);
  if (t < S.land) return fly(ctx, t, S);
  if (t < S.mirror) return land(ctx, t, S, line);
  if (t < S.resolve) return mirror(ctx, t, S, line, cues);
  if (t < S.tutu) return resolve(ctx, t, S, line, cues);
  if (t < S.stage) return tutu(ctx, t, S);
  if (t < S.card) return stage(ctx, t, S, line, cues);
  return card(ctx, t - S.card, kickAt('recital', t, S.card));
}
