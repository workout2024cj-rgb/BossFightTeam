// At zero health, in the middle of the fight. The lights go out, and that would have been a good moment to leave.

import { makeCanvas } from './pixels.js';
import { bigText, burst, caption, confetti, flash, motes, rays, rect, shade, shake, shockwave, slam, vignette } from './scene-fx.js';
import { during, ease, easeIn, fillShape, keep, oval, poly, sculpt, smooth, stamp, tube } from './scene-kit.js';
import { hand } from './scene-body.js';
import { crowd } from './scene-kj-card.js';
import { kickAt, mouthAt } from './scene-lips.js';
import { drawBigMi } from './scene-mi-body.js';
import { SKIN } from './scene-mi-face.js';
import { roseRain } from './scene-mi-props.js';
import { BOW, PASSE, glint, herBox, spotlight, theater } from './scene-mi-stage.js';

const STAR = { color: '#ffffff', width: 2, side: [1, -0.6] };
const swooner = () => keep('mi-swooner', () => { const { canvas, ctx } = makeCanvas(230, 210); drawBigMi(ctx, 115, 60, { form: 'recital', s: 0.34, rim: STAR, pose: { ...PASSE, left: [[-70, 20], [0, -34]] }, face: { mood: 'gasp', lids: 0.05, brow: { up: 5, angry: -1 } } }); return canvas; });
function dark(ctx, t) {
  // Clunk, clunk, clunk, and then he lands
  const off = [0.42, 0.62, 0.82].filter((at) => t >= at).length;
  theater(ctx, t, [0.9, 0.55, 0.25, 0][off]);
  if (off < 3) herBox(ctx, 424, 116, { lids: 0.7, look: [-0.9, 0.5] }, [0.9, 0.6, 0.35][off]);
  if (off < 3) spotlight(ctx, 232, 232, 70, 1 - off * 0.25);
  const fall = easeIn(during(t, 0.05, 0.5));
  ctx.save(); ctx.translate(226, 228); ctx.rotate(-fall * 1.5); ctx.globalAlpha = off === 3 ? 0.35 : 1; ctx.drawImage(swooner(), -115, -200); ctx.restore();
  burst(ctx, 160, 226, t - 0.5, { colors: ['#ffd0f4', '#ffffff', '#c98aff'], count: 24, speed: 200, size: 4 });
  shade(ctx, '#000000', during(t, 0.9, 1.15));
  return { shift: shake(t - 0.5, 8, 0.4), zoom: 1.04, at: [240, 160] };
}

function hush(ctx, t, since) {
  rect(ctx, 0, 0, 480, 270, '#06030e');
  crowd(ctx, 206, 0, 0, { rows: 3, colors: ['#2a1c48', '#1e1436', '#120a22'] });
  herBox(ctx, 372, 118, { lids: 0.75, look: [-0.8, 0.8], brow: { angry: since > 0.7 ? 0 : 0.6, up: since > 0.7 ? 3 : 0 } }, 0.4);
  if (since > 0.3) caption(ctx, 'Cough', 112, 188, { back: '#1c1430', color: '#a898c8' });
  if (since > 0.72) caption(ctx, 'Sorry', 146, 206, { back: '#1c1430', color: '#a898c8' });
  vignette(ctx, 0.8);
  return { zoom: 1 + since * 0.05, at: [330, 120] };
}

const handArt = (kind) => keep(`mi-encore-hand/${kind}`, () => sculpt(220, 120, { origin: [150, 60], scale: 2, rim: STAR }, (tools) => {
  tools.part(tube([[60, 14, 12], [26, 13, 9], [10, 12, 8]]), ['#5f2499', '#8d3fd0', '#c98aff'], { deep: 4, shine: 2 });
  if (kind === 'fist') { hand(tools, [0, 8], { skin: SKIN, kind: 'fist', side: 1, size: 1.3 }); return; }
  for (const [x, y] of [[-34, 6], [-38, 13], [-34, 20], [-14, -4]]) tools.part(tube([[-6, 12, 4], [(x - 6) / 2, y - (kind === 'twitch' ? 7 : 1), 4], [x, y, 3.4]]), SKIN, { deep: 1.4, shine: 1 });
  tools.part(oval(-2, 13, 12, 9), SKIN, { deep: 3, shine: 1.4 });
}));
function spot(ctx, t, since) {
  rect(ctx, 0, 0, 480, 270, '#06030e');
  for (let i = 0; i < 9; i++) rect(ctx, 0, 150 + i * 13, 480, 1, '#140c20');
  spotlight(ctx, 240, 196, 104, during(since, 0, 0.06), [330, -40]);
  for (let i = 0; i < 9; i++) rect(ctx, 150, 184 + i * 3, 180, 1, i % 4 ? '#fff3c822' : '#a8764a55');
  const kind = since > 0.72 ? 'fist' : since > 0.36 && since < 0.5 ? 'twitch' : 'flat';
  fillShape(ctx, oval(262, 206, 96, 7), '#8a6a5a');
  stamp(ctx, handArt(kind), 220, 178);
  if (since > 0.72) { shockwave(ctx, 236, 196, since - 0.72, { color: '#fff3c8', speed: 420, flat: 0.25 }); burst(ctx, 236, 200, since - 0.72, { colors: ['#fff3c8', '#c98aff'], count: 18, speed: 170, size: 3 }); }
  motes(ctx, t, { color: '#fff3c8', count: 22, alpha: 0.7, from: 170, to: 330, speed: 7 });
  return { shift: since > 0.72 ? shake(since - 0.72, 6, 0.3) : [0, 0], zoom: 1.06 + since * 0.06, at: [240, 190] };
}

function rise(ctx, t, S, line, cues) {
  const since = t - S.rise;
  rect(ctx, 0, 0, 480, 270, '#06030e');
  const up = ease(during(since, 0, 0.7));
  const cry = since > 1.25;
  if (cry) rays(ctx, 240, 120, t * 0.6, { color: '#c98aff', count: 14, alpha: 0.26 });
  spotlight(ctx, 240, 262, 120, 1, [240, -60]);
  const open = mouthAt(cues, line, t);
  // The forehead comes first, like a sunrise
  const y = 118 + (1 - up) * 150;
  drawBigMi(ctx, 240, y, { form: 'recital', s: 1.02, legs: false, rim: { ...STAR, width: 3 }, pose: cry ? { left: [[-94, 60], [-104, -26]], right: [[94, 60], [104, -26]], fist: 'spread' } : {}, head: [0, cry ? -3 : 4], face: { open, mood: cry ? 'grin' : 'stern', lids: cry ? 1.2 : 0.6 + up * 0.2, look: [0, cry ? 0 : -0.8], brow: { angry: 1.7 }, sweat: 2, clock: t } });
  glint(ctx, 226, y - 56, 16 + up * 14 + Math.sin(t * 9) * 4, t);
  vignette(ctx, 0.8);
  const last = during(t, S.blaze - 0.1, S.blaze); flash(ctx, 1 - last, 1, '#ffffff', last);
  return { zoom: 1 + smooth(since / 2.5) * 0.12, at: [240, 100], shift: open > 2 ? shake(since % 0.3, 3, 0.3) : [0, 0] };
}

function blaze(ctx, t, S) {
  const since = t - S.blaze;
  const kick = kickAt('recital', t, S.blaze);
  theater(ctx, t, 1);
  rays(ctx, 240, 110, t * 0.5, { color: '#fff0c0', count: 18, alpha: 0.3 });
  for (let i = 0; i < 5; i++) { const x = 60 + i * 90; const to = x + Math.sin(t * 5 + i * 2) * 70; ctx.globalAlpha = 0.24; fillShape(ctx, poly([[x - 5, 20], [x + 5, 20], [to + 28, 240], [to - 28, 240]]), ['#ff9ad8', '#8ff0ff', '#ffe08a'][i % 3]); ctx.globalAlpha = 1; }
  herBox(ctx, 424, 116, { mood: 'calm', lids: 1.3, brow: { up: 6 }, look: [-0.8, 0.3] }, 1);
  spotlight(ctx, 232, 226, 84, 1, [232, -60]);
  drawBigMi(ctx, 232, 82 - Math.sin(during(since, 0, 0.4) * Math.PI) * 30 - kick * 4, { form: 'recital', s: 0.35, rim: STAR, pose: since < 0.7 ? { ...PASSE, ...BOW } : PASSE, face: { mood: 'grin', lids: 1, brow: { angry: 0.9 } } });
  glint(ctx, 226, 58, 11 + kick * 8, t);
  crowd(ctx, 222, t, kick, { rows: 2, arms: true });
  roseRain(ctx, t, { count: 12, speed: 150 });
  confetti(ctx, t, 60);
  bigText(ctx, 'Encore!', 240, 168, { scale: 9, zoom: slam(since - 0.06) * (1 + kick * 0.05), colors: ['#ffffff', '#ffe0f4', '#ff9ad0', '#b060e8'], drop: '#3a1060' });
  burst(ctx, 232, 120, since, { colors: ['#e5263c', '#ffe08a', '#ffffff'], count: 60, speed: 420, size: 5 });
  flash(ctx, since, 0.35);
  return { shift: shake(since, 9, 0.5), zoom: 1 + kick * 0.015, at: [240, 130] };
}

export function miEncore(ctx, t, { shots: S, cues }, line) {
  if (t < S.hush) return dark(ctx, t);
  if (t < S.spot) return hush(ctx, t, t - S.hush);
  if (t < S.rise) return spot(ctx, t, t - S.spot);
  if (t < S.blaze) return rise(ctx, t, S, line, cues);
  return blaze(ctx, t, S);
}
