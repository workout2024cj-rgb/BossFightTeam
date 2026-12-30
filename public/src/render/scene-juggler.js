// Lord Lark to the Amazing Lark: the castle was a backdrop all along.

import { BALLS } from './kj-props.js';
import { masonry } from './kj-stages.js';
import { backdrop, bigText, burst, caption, confetti, flash, glow, gradient, motes, rays, rect, shade, shake, tremor, twinkle, vignette } from './scene-fx.js';
import { W, blob, chance, during, ease, easeIn, fillShape, keep, mixNumber, oval, overshoot, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { cascade, crowd, nameCard } from './scene-kj-card.js';
import { drawBigKj } from './scene-kj-body.js';
import { talk } from './scene-kj-face.js';
import { drawBigKnight } from './scene-knight.js';
import { kickAt } from './scene-lips.js';
import { squirrel } from './scene-props.js';

const GOLD = '#ffcf5a';
const STONE = ['#33375c', '#4c5380', '#6a73a4'];
const LAMP = { rim: { color: '#fff0b8', width: 2, side: [-1, -0.6] } };

export const bigBall = (i, r = 11) => keep(`big-ball/${i}/${r}`, () => sculpt(r * 2 + 6, r * 2 + 6, {}, ({ part, patch }) => {
  const color = BALLS[i % BALLS.length];
  part(oval(0, 0, r, r), [color, color, '#ffffff'], { deep: 1, shine: 1.2 });
  patch(blob([[-r, -r * 0.5], [0, -r * 0.15], [r, -r * 0.5], [r, r * 0.2], [0, r * 0.5], [-r, r * 0.2]]), '#fff6e8');
  patch(oval(r * 0.3, r * 0.6, r * 0.9, r * 0.5), '#1a102855', { dither: true }); patch(oval(-r * 0.35, -r * 0.5, r * 0.26, r * 0.2), '#ffffff');
}));

const yard = () => backdrop('lark-yard', (ctx, r) => {
  masonry(ctx, 0, 0, W, 176, STONE, { w: 30, h: 15 });
  r(196, 60, 88, 116, '#14101c'); r(200, 64, 80, 112, '#0c0a18');
  for (const [x, y, w, h] of [[186, 70, 22, 12], [274, 92, 20, 14], [190, 118, 18, 12], [272, 134, 22, 12]]) { r(x - 1, y - 1, w + 2, h + 2, '#14142e'); r(x, y, w, h, STONE[1]); r(x, y, w, 2, STONE[2]); }
  for (let y = 176; y < 270; y += 1) r(0, y, W, 1, (y - 176) % 18 < 1 ? '#2a2a44' : '#474a68'); for (let row = 0; row < 6; row++) for (let x = (row % 2) * 30; x < W; x += 60) r(x, 176 + row * 18, 1, 18, '#2a2a44');
  r(0, 176, W, 3, '#1c1a34');
  for (const x of [96, 336]) { r(x, 30, 48, 100, '#14101c'); r(x + 1, 30, 46, 98, x < 200 ? '#b81f33' : '#2444b8'); r(x + 1, 30, 2, 98, GOLD); r(x + 45, 30, 2, 98, GOLD); }
});
const plank = (n) => keep(`stilt/${n}`, () => sculpt(150, 40, {}, ({ part, patch }) => {
  part(poly([[-62, -7], [52, -7], [66, -2], [56, 1], [64, 6], [-62, 7]]), n ? ['#182f86', '#2444b8', '#5676f0'] : ['#7d1424', '#b81f33', '#e2505c'], { deep: 4, shine: 2 });
  for (let x = -50; x < 50; x += 22) patch(poly([[x, -8], [x + 8, -8], [x + 14, 8], [x + 6, 8]]), GOLD);
  part(blob([[-74, -12], [-58, -12], [-56, 12], [-78, 12]]), ['#0f0e15', '#23222f', '#4a4860'], { deep: 3, shine: 2 });
}));
const turned = (ctx, picture, x, y, angle) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(angle); ctx.drawImage(picture, -picture.width >> 1, -picture.height >> 1); ctx.restore(); };

function rubble(ctx, t) {
  ctx.drawImage(yard(), 0, 0);
  glow(ctx, 60, 60, 130, '#ff9a3a', 0.6); glow(ctx, 420, 60, 130, '#ff9a3a', 0.6);
  const drop = easeIn(during(t, 0, 0.2));
  const hit = t - 0.2;
  fillShape(ctx, oval(240, 226, 74, 9), '#1c1a34');
  turned(ctx, plank(0), 126, 214 - Math.max(0, Math.sin(hit * 11)) * Math.max(0, 30 - hit * 60), -0.12); turned(ctx, plank(1), 362, 218, Math.PI + 0.2);
  stamp(ctx, plank(1), 400, 196 , { flipped: true });
  // He sits where he landed, somewhere under the hat
  const sway = Math.sin(t * 5) * 4;
  drawBigKj(ctx, 240, mixNumber(-90, 152, drop), { form: 'lord', s: 0.72, rim: { color: '#ffb85a', width: 1, side: [-1, -0.5] }, pose: { left: [[-88, 150], [-78, 196]], right: [[88, 150], [78, 196]], fist: 'spread' }, legs: false, head: [sway * 0.5, hit > 0 ? Math.max(0, 6 - hit * 20) : 0], face: { hat: [sway, 26], dizzy: true, clock: t, mood: 'sad' } });
  if (hit > 0) for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.257; twinkle(ctx, 240 + sway + Math.cos(a) * 66, 62 + Math.sin(a) * 13, 3 + (i % 2) * 2, i % 2 ? '#ffffff' : GOLD); }
  for (let i = 0; i < 12; i++) { const p = during(hit, 0, 1.8); glow(ctx, 240 + (chance(i) - 0.5) * (120 + p * 360), 214 - chance(i, 1) * 50 * p, 26 + (i % 3) * 12, '#b8b0cc', hit > 0 ? (1 - p) * 0.9 : 0); }
  burst(ctx, 240, 200, hit, { colors: [...STONE, '#a8703f'], count: 50, speed: 280, size: 7 });
  if (hit > 0.7) caption(ctx, 'Stilts: retired', 240, 44, { back: '#7d1424' });
  vignette(ctx, 0.8);
  return { shift: shake(hit, 12, 0.7) };
}

function sulk(ctx, t, from, line) {
  const since = t - from;
  const bright = since > 2;
  gradient(ctx, ['#14142e', '#22264a', '#3a3560', '#5a3a5a'], 24, 216);
  for (let i = 0; i < 40; i++) rect(ctx, (i * 97) % W, 30 + (i * 53) % 190, 24, 12, i % 2 ? '#2a2e5444' : '#3c406a44');
  if (bright) rays(ctx, 240, 130, t * 0.4, { count: 14, alpha: during(since, 2, 2.3) * 0.26 });
  glow(ctx, 60, 110, 170, '#ff9a3a', 0.8);
  const lift = overshoot((since - 0.12) / 0.3);
  const [dx, dy] = [0, mixNumber(58, -4, lift)];
  drawBigKj(ctx, 240, 148, { form: 'lord', s: 1.42, legs: false, rim: { color: '#ffb85a', width: 3, side: [-1, -0.4] }, pose: since < 0.7 ? { left: [[-96, 90], [-58, -20]], right: [[96, 90], [58, -20]], front: true } : {}, face: { hat: [dx, dy], open: since < 0.3 ? 0 : talk(line, 'kj', t), mood: bright ? 'grin' : 'stern', lids: bright ? 1.1 : 0.62, look: [bright ? 0 : -0.7, 0], brow: { angry: bright ? 1 : 1.5, up: bright ? 4 : 0 } } });
  for (const [x, y] of [[-60, 60], [66, 48]]) fillShape(ctx, tube([[x, y, 2], [x + 12, y + 5, 2]]), '#8a7a90', 240, 140); // dust
  if (since < 0.8) burst(ctx, 240, 60, since - 0.12, { colors: ['#b8b0cc', '#8a7a90'], count: 24, speed: 160, size: 4 });
  vignette(ctx, 0.8);
  return { zoom: 1 + smooth(since / 2.6) * 0.14, at: [240, 150], shift: bright ? shake(since - 2, 3, 0.25) : [0, 0] };
}

// The hat leaves, and takes the wig with it
function hatToss(ctx, t, from) {
  const since = t - from;
  const go = since - 0.35;
  const changed = since > 0.95;
  gradient(ctx, ['#3a0c2c', '#6a143c', '#a8264a', '#d9503e', '#ffb050'], 24, 216);
  rays(ctx, 240, 140, t * 0.7, { color: '#ffe08a', count: 18, alpha: 0.3 });
  const p = Math.max(0, go);
  const hat = [Math.sin(p * 4) * 46, -(p * 250 - p * p * 60) + (go < 0 ? Math.sin(during(since, 0, 0.35) * Math.PI) * 14 : 0)];
  const throwing = since < 1.1;
  const shut = since > 0.3 && since < 1.05;
  drawBigKj(ctx, 240, 152 + (go > 0 && go < 0.3 ? -6 : 0), { form: changed ? 'juggler' : 'lord', s: 1.15, legs: false, ...LAMP, pose: throwing ? { left: [[-100, 80], [-70, 0]], right: [[100, 80], [70, 0]], fist: 'spread' } : { left: [[-88, 138], [-56, 174]], right: [[100, 90], [78, 22]], fist: ['fist', 'point'] }, head: [0, shut ? -4 : 0], face: { hat: hat[1] > -330 ? hat : undefined, mood: 'grin', open: since > 0.35 && since < 0.9 ? 2 : 0, lids: shut ? 0.05 : 1.05, wink: since > 1.35 && since < 1.8, brow: { up: 4, angry: 0.4 } } });
  burst(ctx, 240, 150, since - 0.95, { colors: ['#ff5a5f', '#ffd24a', '#4fc3ff', '#ffffff', '#c77dff'], count: 60, speed: 340, size: 6 });
  flash(ctx, since - 0.95, 0.25, '#fff0b8', 0.85);
  const star = during(since, 1.35, 1.75);
  if (star > 0 && star < 1) { const size = Math.sin(star * Math.PI) * 15; twinkle(ctx, 266, 176, size); }
  confetti(ctx, t, changed ? 60 : 0);
  vignette(ctx, 0.5);
  return { zoom: 1.02 + smooth(since / 2) * 0.08, at: [240, 140], shift: shake(since - 0.95, 5, 0.35) };
}

const tentSet = () => backdrop('lark-tent', (ctx, r) => {
  r(0, 0, 560, 270, '#1a0a24');
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI; const at = (k) => [280 + Math.cos(Math.PI + a + k) * 520, 6 - Math.sin(Math.PI + a + k) * 330]; fillShape(ctx, poly([[280, 6], at(0), at(Math.PI / 24)]), i % 2 ? '#5a1238' : '#8a6a78'); fillShape(ctx, poly([[280, 6], at(Math.PI / 24 * 0.7), at(Math.PI / 24)]), i % 2 ? '#450c2c' : '#6e5264'); }
  for (let y = 0; y < 170; y++) r(0, y, 560, 1, `rgba(16,6,28,${0.25 + (y / 170) * 0.4})`);
  for (const x of [66, 486]) { r(x - 1, 0, 10, 200, '#14101c'); r(x, 0, 8, 200, '#c2304a'); for (let y = 0; y < 200; y += 14) r(x, y, 8, 7, '#ffe9c8'); r(x + 5, 0, 3, 200, '#00000055'); }
  r(0, 200, 560, 70, '#8a5a3c'); for (let i = 0; i < 260; i++) r(chance(i) * 560, 202 + chance(i, 1) * 66, 3, 1, i % 2 ? '#a87048' : '#744830');
}, 560);
export const bulbs = (ctx, y, t, sag = 16) => { for (let i = 0; i <= 30; i++) { const x = i * 16; const by = y + Math.sin(((i % 10) / 10) * Math.PI) * sag; const on = (i + Math.floor(t * 7)) % 3 === 0; rect(ctx, x - 1, by - 1, 4, 5, '#14101c'); rect(ctx, x, by, 2, 3, on ? '#fff6d0' : ['#ff5a5f', '#ffd24a', '#4fc3ff'][i % 3]); if (on) glow(ctx, x + 1, by + 1, 10, '#ffe08a', 0.9); } };
// The ring he performs in, and everybody who came
export function tent(ctx, t, kick, { dark = 0, x = -40, arms = true } = {}) {
  ctx.drawImage(tentSet(), x, 0);
  bulbs(ctx, 48, t);
  crowd(ctx, 142, t, kick, { arms });
  fillShape(ctx, oval(240, 246, 250, 52), '#14101c'); fillShape(ctx, oval(240, 246, 248, 50), '#c2304a'); fillShape(ctx, oval(240, 248, 236, 45), '#ffe9c8'); fillShape(ctx, oval(240, 249, 230, 43), '#a8704a');
  fillShape(ctx, oval(240, 252, 210, 36), '#b87c52');
  shade(ctx, '#0a0414', dark);
}

const curtainHalf = () => backdrop('lark-curtain', (ctx, r) => { for (let x = 0; x < 250; x++) { const f = Math.sin(x * 0.27) + Math.sin(x * 0.11) * 0.4; r(x, 0, 1, 270, f > 0.8 ? '#e2505c' : f > 0.1 ? '#b81f33' : f > -0.7 ? '#8f1428' : '#5a0c1c'); } for (let x = 0; x < 250; x += 10) { r(x, 214, 8, 10, GOLD); r(x + 1, 224, 6, 6, '#a8741c'); } r(0, 208, 250, 6, GOLD); }, 250);
function curtain(ctx, t, from, kick) {
  const since = t - from;
  const fall = easeIn(during(since, 0.15, 0.62));
  const open = smooth(during(since, 0.95, 1.8));
  tent(ctx, t, kick, { dark: 0.15 });
  rays(ctx, 240, 60, t * 0.3, { count: 14, alpha: 0.2 * open });
  if (since > 0.95) confetti(ctx, t, 70);
  const w = Math.round(250 * (1 - open * 0.8));
  ctx.drawImage(curtainHalf(), 0, 0, 250, 270, 0, 0, w, 270);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(curtainHalf(), 0, 0, 250, 270, 0, 0, w, 270); ctx.restore();
  for (let i = 0; i < 9; i++) { fillShape(ctx, oval(i * 60, 24, 34, 22), '#5a0c1c'); fillShape(ctx, oval(i * 60, 21, 33, 21), '#b81f33'); fillShape(ctx, oval(i * 60 - 6, 16, 18, 13), '#e2505c'); }
  if (fall < 1) { // the castle, seen edge on
    const h = Math.max(4, Math.round(270 * (1 - fall)));
    ctx.drawImage(yard(), 0, 0, W, 270, 0, 246 - h + Math.round((1 - fall) * 24), W, h);
    rect(ctx, 0, 244 - h + Math.round((1 - fall) * 24), W, 4, '#a8703f');
  }
  const hit = since - 0.62;
  for (let i = 0; i < 16; i++) { const p = during(hit, 0, 0.9); if (hit > 0) glow(ctx, i * 32 + (chance(i) - 0.5) * 40, 226 - p * 40 * chance(i, 1), 30, '#d8c4b8', (1 - p) * 0.9); }
  const down = 206 + (1 - open) * 4;
  drawBigKnight(ctx, 240, down, { s: 0.5, back: true, tint: ['#1a0a24', 0.3], rim: { color: '#ffe08a', width: 1, side: [0, -1] } });
  if (since > 1.2) bigText(ctx, '!', 240, 122 + (1 - overshoot((since - 1.2) / 0.2)) * 16, { scale: 6, colors: ['#ffffff'], drop: '#8f1428' });
  vignette(ctx, 0.7);
  return { shift: shake(hit, 8, 0.5) };
}

function beam(ctx, x, y, r, alpha = 1) {
  ctx.globalAlpha = 0.16 * alpha; fillShape(ctx, poly([[236, 0], [244, 0], [x + r, y], [x - r, y]]), '#fff6d0'); fillShape(ctx, poly([[238, 0], [242, 0], [x + r * 0.7, y], [x - r * 0.7, y]]), '#fff6d0');
  ctx.globalAlpha = 0.5 * alpha; fillShape(ctx, oval(x, y, r, r * 0.26), '#fff0b8'); ctx.globalAlpha = 1;
}
// The spotlight expects somebody taller
function spotlight(ctx, t, from) {
  const since = t - from;
  tent(ctx, t, 0, { dark: 0.72, arms: false });
  const stops = [[0, 110, 150], [0.45, 380, 208], [0.95, 240, 96], [1.4, 240, 224]];
  const n = stops.findLastIndex(([at]) => since >= at);
  const [at, x1, y1] = stops[Math.max(0, n)];
  const [, x0, y0] = stops[Math.max(0, n - 1)];
  const p = smooth((since - at) / 0.22);
  const [x, y] = [mixNumber(x0, x1, p), mixNumber(y0, y1, p)];
  const found = n === 3 && p > 0.6;
  beam(ctx, x, y, 58);
  if (n === 1) stamp(ctx, squirrel({ s: 0.7 }), 384, 176);
  if (n === 2 && since > 1.1) { bigText(ctx, '...', 240, 92, { scale: 4, colors: ['#ffffff'], drop: '#5a1238' }); }
  const pop = found ? overshoot((since - 1.55) / 0.25) : 0;
  if (found) glow(ctx, 240, 180, 90, '#fff0b8', pop * 0.7);
  drawBigKj(ctx, 240, 146, { form: 'juggler', s: 0.28, ...(found ? { rim: { color: '#fff6d0', width: 1, side: [0, -1] } } : { tint: ['#0a0414', 0.82] }), pose: found ? { left: [[-100, 84], [-96, 22]], right: [[100, 84], [96, 22]], fist: 'spread' } : {}, face: { mood: 'grin', brow: { up: 3 } } });
  if (found) { burst(ctx, 240, 176, since - 1.55, { colors: ['#ff5a5f', '#ffd24a', '#4fc3ff', '#ffffff'], count: 40, speed: 260, size: 4 }); }
  motes(ctx, t, { color: '#fff6d0', count: 30, alpha: 0.4, speed: 8, from: 180, to: 300 });
  vignette(ctx);
  return { zoom: 1 + smooth(during(since, 1.55, 2)) * 0.35, at: [240, 200] };
}

function juggling(ctx, t, S, line, kick) {
  const more = t >= S.more;
  const since = t - (more ? S.more : S.juggle);
  tent(ctx, t, kick, { dark: more ? 0.35 : 0.2, x: -40 + Math.round(Math.sin(t * 0.7) * 12) });
  for (const [k, c] of [[-1, '#ff7ab8'], [1, '#5cc8ff']]) { const a = Math.sin(t * 0.9 + k) * 90; ctx.globalAlpha = 0.13; fillShape(ctx, poly([[240 + k * 230, 0], [240 + k * 220, 0], [240 + a - 44, 250], [240 + a + 44, 250]]), c); ctx.globalAlpha = 1; }
  if (!more) {
    const bow = during(since, 0, 0.25);
    beam(ctx, 240, 226, 84);
    const talking = Boolean(line);
    const swap = Math.floor(t * 2.6) % 2;
    drawBigKj(ctx, 240, 118 - kick * 3 + (1 - overshoot(bow)) * 20, { form: 'juggler', s: 0.44, ...LAMP, pose: talking ? { left: [[-104, 100], [-120, 44]], right: [[104, 100], [120, 44]], fist: 'spread' } : { left: [[-80, 142], [-62, swap ? 108 : 122]], right: [[80, 142], [62, swap ? 122 : 108]], fist: 'spread' }, face: { open: talk(line, 'kj', t), mood: 'grin', lids: 1.1, look: [0, talking ? 0 : -0.8], brow: { up: 4 } } });
    if (!talking) cascade(t, 3, [212, 160], [268, 160], 70).forEach(([x, y], i) => stamp(ctx, bigBall(i, 6), x, y));
    confetti(ctx, t, 40);
    vignette(ctx, 0.6);
    return { zoom: 1 + smooth(since / 2.8) * 0.12, at: [240, 150] };
  }
  // One more. One more. One more.
  const throws = [0.1, 0.7, 1.3, 1.9, 2.4].filter((at) => since >= at).length;
  const things = [...Array(3 + Math.min(3, throws)).keys()].map((i) => bigBall(i, 12));
  if (throws > 3) things.push(plank(0));
  const caught = since > 2.75;
  const panic = throws > 3;
  const swap = Math.floor(t * 5) % 2;
  const w = tremor(t, panic ? 2 : 0);
  glow(ctx, 240, 120, 190, '#ffd36b', 0.5);
  drawBigKj(ctx, 240 + w[0], 146 + w[1], { form: 'juggler', s: 1, legs: false, ...LAMP, pose: { left: [[-92, 124], [-94, swap ? 78 : 92]], right: [[92, 124], [94, swap ? 92 : 78]], fist: 'spread' }, face: { mood: caught ? 'gasp' : panic ? 'grit' : 'grin', open: panic ? 0 : throws > 1 ? 1 : 0, lids: caught ? 1.4 : 1.1 + throws * 0.05, big: 1 + throws * 0.05, look: [Math.sin(t * 9) * 0.8, caught ? -1 : -0.7], brow: { up: 3 + throws, angry: panic ? -1.2 : 0 } } });
  cascade(t, things.length, [142, 214], [338, 214], 168, 1.25 - throws * 0.05).forEach(([x, y, f], i) => (things[i].width > 60 ? turned(ctx, things[i], x, y, f * 6 + t * 3) : stamp(ctx, things[i], x, y)));
  const throwAt = [0.1, 0.7, 1.3, 1.9, 2.4][throws - 1] ?? 0;
  if (throws) bigText(ctx, ['Four!', 'Five!', 'Six!', 'A stilt!', 'What'][throws - 1], throws % 2 ? 92 : throws === 4 ? 372 : 388, 58, { scale: throws === 5 ? 6 : throws === 4 ? 4 : 5, zoom: 1 + (1 - ease((since - throwAt) / 0.14)) * 1.6, colors: ['#ffffff', '#ffe9a8', GOLD], drop: '#7d1424' });
  if (throws === 5) stamp(ctx, squirrel({ s: 0.85, nut: false }), 246, mixNumber(-50, 62, easeIn(during(since, 2.4, 2.75)))); // it saw nuts
  vignette(ctx, 0.6);
  return { shift: shake(since - (caught ? 2.75 : throwAt), caught ? 7 : 3, 0.3), zoom: 1 + throws * 0.02, at: [240, 140] };
}

function card(ctx, t, kick) {
  return nameCard(ctx, t, kick, {
    stage: 2, over: 'The Amazing', overScale: 4, name: 'Lark', scale: 12, colors: ['#ffffff', '#ffe9a8', '#ffb050', '#ff5a5f'], drop: '#4a0c34', tint: '#ffd24a',
    rows: [['Dropped', 'Never, on purpose'], ['Assistant', 'Quit'], ['Height', 'Still no comment']],
    back() {
      rect(ctx, 0, 0, W, 270, '#7d1430');
      rays(ctx, 132, 130, t * 0.25, { color: '#ffe9c8', count: 14, width: 0.16, alpha: 0.85, to: 560 });
      rays(ctx, 132, 130, t * 0.25 + 0.06, { color: '#c2304a', count: 14, width: 0.04, alpha: 0.7, to: 560 });
      ctx.globalAlpha = 0.62; fillShape(ctx, poly([[232, 0], [W, 0], [W, 270], [262, 270]]), '#3a0a30'); ctx.globalAlpha = 1;
      for (const y of [0, 246]) { rect(ctx, 0, y, W, 24, '#14101c'); rect(ctx, 0, y ? y : 22, W, 2, GOLD); for (let i = 0; i < 25; i++) { const on = (i + Math.floor(t * 8)) % 3 === 0; rect(ctx, i * 20 + 5, y + 8, 7, 7, on ? '#fff6d0' : '#a8741c'); if (on) glow(ctx, i * 20 + 8, y + 11, 14, '#ffe08a', 0.8); } }
    },
    who() {
      const p = overshoot(t / 0.28);
      const swap = Math.floor(t * 5) % 2;
      glow(ctx, 132, 130, 110, '#fff6d0', 0.6);
      drawBigKj(ctx, 132, 124 + (1 - p) * 190 - kick * 5, { form: 'juggler', s: 0.78, legs: false, rim: { color: '#ffffff', width: 2, side: [1, -0.5] }, pose: { left: [[-88, 128], [-88, swap ? 84 : 98]], right: [[88, 128], [88, swap ? 98 : 84]], fist: 'spread' }, face: { mood: 'grin', lids: 1.05, look: [0, -0.7], brow: { up: 4 } } });
      if (t > 0.25) cascade(t, 5, [64, 186], [200, 186], 136, 1.3).forEach(([x, y], i) => stamp(ctx, bigBall(i, 10), x, y));
    },
  });
}

export function toJuggler(ctx, t, { shots: S }, line) {
  const kick = kickAt('juggler', t, S.card);
  if (t < S.face) return rubble(ctx, t);
  if (t < S.hat) return sulk(ctx, t, S.face, line);
  if (t < S.curtain) return hatToss(ctx, t, S.hat);
  if (t < S.spot) return curtain(ctx, t, S.curtain, kick);
  if (t < S.juggle) return spotlight(ctx, t, S.spot);
  if (t < S.card) return juggling(ctx, t, S, line, kick);
  return card(ctx, t - S.card, kick);
}
