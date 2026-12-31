// Bodies: a donkey, a person on two legs, and his girlfriend. Origin (0, 0) is the floor under them.

import { FUR, HAIR, SKIN, curls, drawHead } from './micah-head.js';
import { tube, tubes } from './micah-props.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';

const FEET = [[-17, 0], [-10, 0], [11, 0], [18, 0]]; // hind far, hind near, front far, front near

/**
 * Facing right, or left when dir is -1.
 * pose: dir, head [x, y], feet, ears 0 up to 1 back, mouth 'shut' | 'grin' | 'open' | 'chew', eyes 'open' | 'shut' | 'dizzy', lift, tail, sit
 */
export function drawDonkey(ctx, { dir = 1, head = [0, 0], feet = FEET, ears = 0, mouth = 'shut', eyes = 'open', lift = 0, tail = 0, sit = 0, air = 0, tilt = 0 } = {}) {
  ctx.save();
  ctx.scale(dir, 1);
  ctx.translate(0, -Math.round(air));
  if (tilt) { ctx.translate(0, -22); ctx.rotate(tilt); ctx.translate(0, 22); }
  const rump = [-14 + sit * 3, -27 + lift + sit * 14];
  const chest = [12 + sit * 0, -27 + lift - sit * 2];
  const [hx, hy] = [27 + head[0], -49 + lift + head[1]];
  const back = sit ? [[-2, 0], [4, 0]] : feet.slice(0, 2);
  const leg = ([x, y], hip, near) => {
    const knee = [(x + hip[0]) / 2 + (sit ? 5 : 1.5), (y + hip[1]) / 2 - (sit ? 6 : 0)];
    tubes(ctx, [[hip, knee, 4, 3, near ? FUR[1] : FUR[0]], [knee, [x, y - 3], 3, 2, near ? FUR[1] : FUR[0]]]);
    rect(ctx, Math.round(x) - 4, Math.round(y) - 4, 8, 6, OUTLINE); rect(ctx, Math.round(x) - 3, Math.round(y) - 3, 6, 4, '#3a343e'); rect(ctx, Math.round(x) - 3, Math.round(y) - 3, 6, 1, '#6d6673');
  };
  // Tail first, then the legs behind him
  tubes(ctx, [[[rump[0] - 9, rump[1] - 4], [rump[0] - 17, rump[1] + 6 - tail * 12], 1, 1, FUR[0]]]);
  disc(ctx, Math.round(rump[0] - 18), Math.round(rump[1] + 9 - tail * 13), 4, OUTLINE); disc(ctx, Math.round(rump[0] - 18), Math.round(rump[1] + 9 - tail * 13), 3, HAIR[1]); rect(ctx, Math.round(rump[0] - 19), Math.round(rump[1] + 7 - tail * 13), 2, 1, HAIR[3]);
  leg(back[0], [rump[0] - 2, rump[1] + 5], false);
  leg(feet[2], [chest[0] - 1, chest[1] + 5], false);
  const neck = [[chest[0] + 6, chest[1] - 3], [hx - 3, hy + 3]];
  tubes(ctx, [[rump, chest, 11, 10, FUR[1]], [...neck, 7, 5, FUR[1]]]);
  tube(ctx, [rump[0] + 4, rump[1] + 6], [chest[0] - 2, chest[1] + 6], 4, 4, FUR[2]); // belly
  tube(ctx, [rump[0] - 2, rump[1] - 8], [chest[0], chest[1] - 7], 1, 1, FUR[2]); // light on his back
  leg(back[1], [rump[0] + 2, rump[1] + 6], true);
  leg(feet[3], [chest[0] + 3, chest[1] + 6], true);
  // Mane
  for (let i = 0; i < 5; i++) { const t = i / 4; const [mx, my] = [Math.round(neck[0][0] - 5 + (neck[1][0] - neck[0][0]) * t), Math.round(neck[0][1] - 5 + (neck[1][1] - neck[0][1]) * t)]; disc(ctx, mx, my, 3, OUTLINE); disc(ctx, mx, my, 2, HAIR[1]); rect(ctx, mx - 1, my - 2, 2, 1, HAIR[3]); }
  // Ears say what he is about to do.
  const ear = (dx, near) => {
    const tip = [hx - 4 + dx - ears * 13, hy - 23 + ears * 13];
    const mid = [hx - 4 + dx - ears * 5, hy - 13 + ears * 4];
    tubes(ctx, [[[hx - 3 + dx, hy - 5], mid, 2, 3, near ? FUR[1] : FUR[0]], [mid, tip, 3, 1, near ? FUR[1] : FUR[0]]]);
    if (near) tube(ctx, [hx - 3 + dx, hy - 8], [(mid[0] + tip[0]) / 2, (mid[1] + tip[1]) / 2], 1, 1, '#d79aa0');
  };
  ear(-3, false);
  const open = mouth === 'open' ? 6 : mouth === 'grin' ? 2 : 0;
  if (open > 2) { tubes(ctx, [[[hx + 2, hy + 6], [hx + 11, hy + 8 + open], 3, 3, FUR[2]]]); rect(ctx, Math.round(hx + 7), Math.round(hy + 6), 7, open, '#54202a'); rect(ctx, Math.round(hx + 8), Math.round(hy + 4 + open), 6, 2, '#fffaf0'); }
  tubes(ctx, [[[hx, hy], [hx + 12, hy + 5], 6, 5, FUR[1]]]);
  disc(ctx, Math.round(hx + 13), Math.round(hy + 5), 5, FUR[3]); rect(ctx, Math.round(hx + 15), Math.round(hy + 3), 2, 2, FUR[0]);
  if (mouth === 'grin' || open > 2) { rect(ctx, Math.round(hx + 8), Math.round(hy + 8), 9, 2, '#fffaf0'); for (const k of [10, 13]) rect(ctx, Math.round(hx + k), Math.round(hy + 8), 1, 2, '#d8cfc2'); } else rect(ctx, Math.round(hx + 9), Math.round(hy + 8 + (mouth === 'chew' ? 1 : 0)), 7, 1, '#7b6a70');
  const [ex, ey] = [Math.round(hx + 3), Math.round(hy - 1)];
  if (eyes === 'dizzy') { for (const i of [0, 2]) { rect(ctx, ex + i, ey - 1, 1, 1, OUTLINE); rect(ctx, ex + i, ey + 1, 1, 1, OUTLINE); } rect(ctx, ex + 1, ey, 1, 1, OUTLINE); } else if (eyes === 'shut') rect(ctx, ex, ey + 1, 4, 1, OUTLINE); else { rect(ctx, ex, ey, 4, 3, '#ffffff'); rect(ctx, ex + 2, ey, 1, 2, '#3f6b68'); }
  rect(ctx, ex - 1, ey - 3, 6, 2, HAIR[0]); // that eyebrow
  ear(2, true);
  curls(ctx, Math.round(hx + 1), Math.round(hy - 8), 0.9);
  for (let i = 0; i < 6; i++) rect(ctx, Math.round(chest[0] + 1 + i * 2.4), Math.round(chest[1] - 5 + Math.sin((i / 5) * Math.PI) * 7), 1, 1, '#eef2fa'); // the chain stays on
  ctx.restore();
}

// Head first in his own barn
export function drawStuck(ctx, clock) {
  const kick = Math.sin(clock * 17);
  for (const [x, w, y] of [[-19, 8, -44], [-10, 9, -49], [0, 10, -47], [11, 8, -43]]) { rect(ctx, x - 1, y - 1, w + 2, 42, OUTLINE); rect(ctx, x, y, w, 40, '#1d1216'); }
  tubes(ctx, [[[-6, -14], [-11 - Math.max(0, kick) * 12, -2 - Math.max(0, kick) * 14], 4, 2, FUR[0]], [[6, -14], [11 + Math.max(0, -kick) * 12, -2 - Math.max(0, -kick) * 14], 4, 2, FUR[0]]]);
  for (const s of [-1, 1]) { const k = Math.max(0, -s * kick); disc(ctx, Math.round(s * (11 + k * 12)), Math.round(-1 - k * 14), 4, OUTLINE); disc(ctx, Math.round(s * (11 + k * 12)), Math.round(-1 - k * 14), 3, '#3a343e'); }
  tubes(ctx, [[[-5, -22], [5, -22], 11, 11, FUR[1]]]);
  tube(ctx, [-6, -29], [4, -30], 2, 2, FUR[2]); rect(ctx, 0, -20, 1, 8, FUR[0]);
  const sway = Math.round(Math.sin(clock * 9) * 8);
  tubes(ctx, [[[0, -28], [sway, -14], 1, 1, FUR[0]]]); disc(ctx, sway, -11, 4, OUTLINE); disc(ctx, sway, -11, 3, HAIR[1]); rect(ctx, sway - 1, -13, 2, 1, HAIR[3]);
  for (const [x, h] of [[-21, 9], [-13, 6], [9, 7], [17, 10]]) { rect(ctx, x - 1, -34 - 1, 6, h + 2, OUTLINE); rect(ctx, x, -34, 4, h, '#a83a34'); rect(ctx, x, -34, 1, h, '#d8625a'); } // splinters
}

const FORMS = {
  wheel: { sleeve: '#2b3866', light: '#4a5a94', cuff: SKIN, pants: '#c6c8d2', shade: '#9a9dac', shoe: '#ffffff', leg: 4, arm: 3 },
  couple: { sleeve: '#1f1e2c', light: '#454362', cuff: SKIN, pants: '#1f1e2c', shade: '#15141f', shoe: '#34303f', leg: 3, arm: 3 },
  recital: { sleeve: '#8d3fd0', light: '#c98aff', cuff: SKIN, pants: '#f6e8f2', shade: '#d3b8cc', shoe: '#ff9fc4', leg: 3, arm: 2 },
  gf: { sleeve: SKIN, light: '#ffe2cc', cuff: SKIN, pants: SKIN, shade: '#cf9878', shoe: '#e5486a', leg: 2, arm: 2 },
};
const sparkle = (ctx, spots, clock) => spots.forEach(([x, y], i) => { const on = Math.sin(clock * 6 + i * 2.1); if (on > -0.2) rect(ctx, x, y, on > 0.8 ? 2 : 1, 1, ['#ffffff', '#ffd0f4', '#8ff0ff'][i % 3]); });

const TORSO = {
  // Camouflage. You can still see him.
  wheel(ctx, back) {
    rect(ctx, -11, -36, 23, 21, OUTLINE); rect(ctx, -10, -35, 21, 19, '#7a8562'); rect(ctx, -10, -35, 21, 1, '#a0ab84');
    for (const [x, y, w, h, c] of [[-9, -32, 6, 3, '#4c5a3e'], [2, -33, 5, 4, '#3a4632'], [-4, -27, 7, 3, '#4c5a3e'], [6, -26, 4, 4, '#56432f'], [-10, -23, 5, 3, '#3a4632'], [1, -21, 6, 3, '#4c5a3e'], [-6, -19, 4, 2, '#56432f']]) rect(ctx, x, y, w, h, c);
    rect(ctx, -10, -17, 21, 1, '#3a4632');
    if (back) { rect(ctx, -3, -30, 3, 8, '#fffaf0'); rect(ctx, 2, -30, 3, 8, '#fffaf0'); return; }
    rect(ctx, -4, -36, 9, 2, '#2b3866'); for (let i = 0; i < 5; i++) rect(ctx, -4 + i * 2, -33 + (i === 2 ? 1 : 0), 1, 1, '#eef2fa');
  },
  // Black tie, plaid bow, and a backpack for toddlers
  couple(ctx, back) {
    rect(ctx, -11, -36, 23, 21, OUTLINE); rect(ctx, -10, -35, 21, 19, '#1f1e2c'); rect(ctx, -10, -35, 2, 18, '#454362');
    if (back) { rect(ctx, -8, -34, 17, 17, OUTLINE); rect(ctx, -7, -33, 15, 15, '#ff5a4a'); rect(ctx, -7, -33, 15, 2, '#ff9a86'); rect(ctx, -4, -27, 9, 7, '#ffd36b'); rect(ctx, -2, -25, 1, 2, OUTLINE); rect(ctx, 2, -25, 1, 2, OUTLINE); return; }
    for (let i = 0; i < 12; i++) rect(ctx, -Math.round(5 - i / 2.6), -35 + i, Math.round(5 - i / 2.6) * 2 + 1, 1, '#ffffff');
    for (const s of [-1, 1]) { rect(ctx, s < 0 ? -10 : 7, -36, 4, 19, OUTLINE); rect(ctx, s < 0 ? -9 : 8, -36, 2, 18, '#ff5a4a'); } rect(ctx, -7, -26, 15, 3, OUTLINE); rect(ctx, -6, -25, 13, 1, '#ff5a4a');
    rect(ctx, -6, -37, 13, 6, OUTLINE); for (const [x, c] of [[-5, '#c42a3b'], [-3, '#2f7a4a'], [2, '#2f7a4a'], [4, '#c42a3b']]) rect(ctx, x, -36, 2, 4, c); rect(ctx, 0, -35, 1, 2, '#ffffff');
  },
  // Sparkles from neck to tutu
  recital(ctx, back, clock) {
    rect(ctx, -9, -36, 19, 18, OUTLINE); rect(ctx, -8, -35, 17, 16, '#8d3fd0'); rect(ctx, -8, -35, 2, 15, '#c98aff'); rect(ctx, 7, -34, 2, 15, '#6a2aa6');
    if (!back) { rect(ctx, -3, -36, 7, 2, SKIN); rect(ctx, -8, -29, 17, 1, '#d9a6ff'); }
    sparkle(ctx, [[-6, -32], [-2, -30], [3, -33], [5, -28], [-5, -25], [1, -26], [6, -23], [-3, -22], [-7, -28], [2, -21]], clock);
  },
  // The good dress. For THIS.
  gf(ctx, back) {
    rect(ctx, -8, -31, 17, 13, OUTLINE); rect(ctx, -7, -30, 15, 12, '#d8344f'); rect(ctx, -7, -30, 2, 11, '#ff7a8c');
    if (!back) { rect(ctx, -3, -31, 7, 2, SKIN); rect(ctx, -2, -28, 1, 1, '#ffd36b'); rect(ctx, 3, -28, 1, 1, '#ffd36b'); rect(ctx, 0, -27, 1, 1, '#ffd36b'); }
    rect(ctx, -7, -20, 15, 2, '#8f1a33');
  },
};

function skirt(ctx, form, sway, clock, spin) {
  if (form === 'gf') {
    for (let i = 0; i < 11; i++) { const half = 7 + Math.round(i * 0.6); const s = Math.round((sway * i) / 9); rect(ctx, -half - 1 + s, -18 + i, half * 2 + 3, i === 10 ? 2 : 1, OUTLINE); rect(ctx, -half + s, -18 + i, half * 2 + 1, 1, i > 8 ? '#8f1a33' : '#d8344f'); if (i < 9) { rect(ctx, -half + 2 + s, -18 + i, 1, 1, '#ff7a8c'); rect(ctx, 3 + s, -18 + i, 1, 1, '#a82440'); } }
    return;
  }
  // The tutu. Do not touch it.
  const tip = Math.round(sway);
  [[17, -19, 3, '#d977ab'], [20, -21, 3, '#ff9fd0'], [17, -23, 3, '#ffc4e4']].forEach(([half, y, h, color], n) => {
    const w = half + (spin ? Math.round(Math.sin(clock * 30 + n) * 2) + 2 : 0);
    for (let x = -w; x <= w; x++) {
      const drop = Math.round((Math.abs(x) / w) ** 2 * 3 + Math.sin(x * 1.3 + n + clock * (spin ? 25 : 2)) * 0.8 + (tip * x) / w);
      rect(ctx, x, y + drop - 1, 1, h + 2, OUTLINE);
    }
    for (let x = -w + 1; x < w; x++) { const drop = Math.round((Math.abs(x) / w) ** 2 * 3 + Math.sin(x * 1.3 + n + clock * (spin ? 25 : 2)) * 0.8 + (tip * x) / w); rect(ctx, x, y + drop, 1, h, x % 4 === 0 ? '#ffffff' : color); }
  });
}

/**
 * form: 'wheel' | 'couple' | 'recital' | 'gf'
 * pose: face, look, back, left, right (hands), feet [left, right], lift, lean, sway, air, shake, tilt (radians), sit, spin, behind(ctx), front(ctx)
 */
export function drawPerson(ctx, form, pose = {}) {
  const F = FORMS[form];
  const her = form === 'gf';
  const { left = her ? [-10, -14] : [-13, -17], right = her ? [10, -14] : [13, -17], feet = [[-5, 0], [5, 0]], lift = 0, lean = 0, sway = 0, back = false, sit = false, head = [0, 0], clock = 0 } = pose;
  ctx.save();
  ctx.translate(Math.round(pose.shake ?? 0), -Math.round(pose.air ?? 0));
  if (pose.tilt) { ctx.translate(0, -26); ctx.rotate(pose.tilt); ctx.translate(0, 26); }
  pose.behind?.(ctx);
  const hip = sit ? -7 : -18 + lift;
  (sit ? [[-9, 2], [9, 2]] : feet).forEach(([x, y], i) => {
    const s = i ? 1 : -1;
    const from = [s * 4 + lean * 0.5, hip];
    const knee = [(from[0] + x) / 2 + s * (sit ? 3 : 1 + Math.max(0, lift) * 0.5), (from[1] + y) / 2 - (sit ? 3 : 0)];
    tubes(ctx, [[from, knee, F.leg, F.leg, F.pants], [knee, [x, y - 3], F.leg, Math.max(1, F.leg - 1), F.pants]]);
    tube(ctx, [knee[0] + F.leg - 1, knee[1]], [x + F.leg - 2, y - 4], 0, 0, F.shade);
    rect(ctx, Math.round(x) - 5, Math.round(y) - 4, 10, 6, OUTLINE); rect(ctx, Math.round(x) - 4, Math.round(y) - 3, 8, 4, F.shoe); if (form === 'wheel') rect(ctx, Math.round(x) - 4, Math.round(y), 8, 1, '#b9bccb');
    if (form === 'recital') { rect(ctx, Math.round(x) - 2, Math.round(y) - 6, 4, 1, F.shoe); rect(ctx, Math.round(x) - 2, Math.round(y) - 9, 4, 1, F.shoe); } // ribbons
  });
  ctx.translate(Math.round(lean), Math.round(lift + (sit ? 11 : 0)));
  const shoulder = her ? [7, -28] : form === 'recital' ? [8, -33] : [10, -32];
  const arm = ([hx, hy], s) => {
    const from = [s * shoulder[0], shoulder[1]];
    const elbow = [(from[0] + hx) / 2 + s * 2, (from[1] + hy) / 2 + 1];
    tubes(ctx, [[from, elbow, F.arm, F.arm, F.sleeve], [elbow, [hx, hy], F.arm, Math.max(1, F.arm - 1), F.sleeve]]);
    limb(ctx, from[0] - 1, from[1] - 1, elbow[0] - 1, elbow[1] - 2, 1, F.light);
    disc(ctx, Math.round(hx), Math.round(hy), 3, OUTLINE); disc(ctx, Math.round(hx), Math.round(hy), 2, F.cuff);
  };
  const behind = (h) => h[1] < -44 || pose.reach || back;
  if (behind(left)) arm(left, -1);
  if (behind(right)) arm(right, 1);
  if (!back) TORSO[form](ctx, false, clock);
  else TORSO[form](ctx, true, clock);
  if (her || form === 'recital') skirt(ctx, form, sway, clock, pose.spin);
  if (!behind(left)) arm(left, -1);
  if (!behind(right)) arm(right, 1);
  drawHead(ctx, Math.round(head[0]), (her ? -48 : -53) + Math.round(head[1]), { ...pose, form, back, clock, swing: sway });
  pose.front?.(ctx);
  ctx.restore();
}
