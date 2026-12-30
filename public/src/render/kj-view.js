// KJ Lark's body in all three forms. Origin (0, 0) is the floor between his feet.
// Lord Lark is very short. The castle is just very big.

import { BLUE, GOLD, RED, SKIN, drawKjHead } from './kj-head.js';
import { drawStilts } from './kj-props.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';

export const KJ_FORMS = {
  lord: { head: -32, top: -16, shoulder: [7, -13], hands: [[-10, -7], [10, -7]], arm: 3, sleeve: BLUE, light: '#5577ee', hand: '#c42a3b' },
  juggler: { head: -51, top: -34, shoulder: [10, -31], hands: [[-13, -16], [13, -16]], arm: 5, sleeve: '#c42a3b', light: '#ec5a66', hand: '#ffffff' },
  seal: { head: -53, top: -36, shoulder: [12, -32], hands: [[-14, -16], [14, -16]], arm: 5, sleeve: '#4d5f3c', light: '#71875a', hand: '#23262c' },
};
const CAPE = { deep: '#162a7a', shade: '#1b3390', light: '#4a6ae8' };

function lordBody(ctx, top, back, sway) {
  // Cape first, then the diamonds it is hiding
  for (let i = 0; i < 15; i++) {
    const h = 8 + Math.floor(i / 2.5);
    const s = Math.round((sway * i) / 15);
    rect(ctx, -h - 1 + s, top + i, h * 2 + 3, 2, OUTLINE);
    rect(ctx, -h + s, top + i, h * 2 + 1, 1, i > 12 ? CAPE.shade : BLUE);
    rect(ctx, -h + s, top + i, 2, 1, CAPE.light); rect(ctx, h - 2 + s, top + i, 3, 1, CAPE.deep);
    if (back) for (const k of [-4, 1, 6]) rect(ctx, k + s, top + i, 1, 1, i > 3 ? CAPE.shade : BLUE);
  }
  for (const [x, y] of [[-9, 6], [9, 8], [-11, 11], [10, 12], [-8, 3], [8, 4]]) rect(ctx, x + Math.round((sway * y) / 15), top + y, 1, 1, '#b9c8ff'); // sequins
  if (back) return;
  rect(ctx, -6, top, 13, 14, OUTLINE); rect(ctx, -5, top, 11, 9, RED); rect(ctx, -5, top + 9, 11, 4, CAPE.shade); rect(ctx, -5, top + 11, 11, 1, '#d9826a');
  for (let i = 0; i < 9; i++) for (let k = -5; k <= 5; k++) if (Math.abs((k + i + 20) % 5) === 0 || Math.abs((k - i + 20) % 5) === 0) rect(ctx, k, top + i, 1, 1, GOLD);
  rect(ctx, -4, top, 9, 3, OUTLINE); rect(ctx, -1, top + 1, 3, 2, '#3a3850'); rect(ctx, -2, top + 2, 2, 8, OUTLINE); rect(ctx, 1, top + 2, 2, 11, OUTLINE); // the bow has its own gravity
}

function jugglerBody(ctx, top, back, sway) {
  const tail = Math.round(sway);
  for (const s of [-1, 1]) { rect(ctx, (s < 0 ? -11 : 4) + tail, top + 18, 8, 10, OUTLINE); rect(ctx, (s < 0 ? -10 : 5) + tail, top + 18, 6, 9, '#8f1a29'); rect(ctx, (s < 0 ? -10 : 5) + tail, top + 26, 6, 1, GOLD); } // coat tails
  rect(ctx, -10, top, 21, 21, OUTLINE); rect(ctx, -9, top + 1, 19, 19, '#c42a3b'); rect(ctx, -9, top + 1, 2, 18, '#ec5a66'); rect(ctx, 8, top + 3, 2, 17, '#a11f30');
  if (back) { rect(ctx, 0, top + 3, 1, 17, '#8f1a29'); rect(ctx, -5, top + 15, 11, 1, GOLD); return; }
  rect(ctx, -5, top + 1, 11, 19, '#1b2440'); // his own shirt, with the crab on it
  for (const s of [-6, 6]) { rect(ctx, s, top + 1, 1, 19, GOLD); for (const y of [8, 12, 16]) rect(ctx, s + (s < 0 ? -2 : 1), top + y, 2, 1, GOLD); }
  rect(ctx, -1, top + 9, 3, 2, '#e8dcc0'); for (const [x, y] of [[-3, 7], [3, 7], [-2, 8], [2, 8], [-2, 11], [2, 11]]) rect(ctx, x, top + y, 1, 1, '#e8dcc0');
  for (const s of [-1, 1]) { rect(ctx, s < 0 ? -11 : 7, top - 1, 5, 4, OUTLINE); rect(ctx, s < 0 ? -10 : 8, top, 3, 2, GOLD); } // epaulettes
  rect(ctx, -5, top - 1, 11, 5, OUTLINE); rect(ctx, -4, top, 3, 3, '#ffd24a'); rect(ctx, 2, top, 3, 3, '#ffd24a'); rect(ctx, -1, top, 3, 3, '#ff8a2a');
}

function sealBody(ctx, top, back) {
  rect(ctx, -12, top, 25, 21, OUTLINE); rect(ctx, -11, top + 1, 23, 19, '#4d5f3c'); rect(ctx, -11, top + 1, 23, 1, '#71875a');
  for (const [x, y, w] of [[-10, 2, 4], [6, 3, 5], [-11, 9, 3], [8, 11, 4], [-9, 15, 3]]) rect(ctx, x, top + y, w, 2, '#33452c');
  rect(ctx, -9, top + 4, 19, 14, OUTLINE); rect(ctx, -8, top + 5, 17, 12, '#2c3130'); rect(ctx, -8, top + 5, 17, 1, '#535c58');
  for (const x of [-7, 5]) rect(ctx, x, top + 1, 3, 4, '#2c3130'); // straps
  if (back) { rect(ctx, -5, top + 8, 11, 3, '#8fae6a'); rect(ctx, -3, top + 12, 7, 5, '#454d49'); return; }
  for (const x of [-7, -1, 5]) { rect(ctx, x, top + 11, 4, 5, '#454d49'); rect(ctx, x, top + 11, 4, 1, '#6b7570'); }
  rect(ctx, -7, top + 7, 6, 2, '#8fae6a'); disc(ctx, 5, top + 8, 1, '#ff5a5f'); // one juggling ball. For morale.
}

const TORSO = { lord: lordBody, juggler: jugglerBody, seal: sealBody };
const LEGS = { juggler: ['#2b2a3a', '#ffffff', 5, 6, 14], seal: ['#4d5f3c', '#23262c', 6, 7, 15], lord: ['#c42a3b', '#23222e', 3, 4, 4] };

function drawLegs(ctx, form, { stride = 0, sit = false, dangle = 0 }) {
  const [cloth, shoe, apart, thick, tall] = LEGS[form];
  for (const s of [-1, 1]) {
    if (sit) { // legs out in front, soles showing
      const x = s * (apart + 3);
      rect(ctx, x - thick / 2 - 1, -7, thick + 2, 7, OUTLINE); rect(ctx, x - thick / 2, -6, thick, 5, cloth);
      if (form === 'juggler') rect(ctx, x - thick / 2, -4, thick, 2, GOLD);
      rect(ctx, x - 4, -4, 9, 8, OUTLINE); rect(ctx, x - 3, -3, 7, 6, shoe); rect(ctx, x - 1, -1, 3, 2, form === 'juggler' ? '#d8d3e4' : '#454350');
      continue;
    }
    const up = Math.max(0, s * stride);
    const x = s * apart + Math.round(dangle * s);
    rect(ctx, x - 4, -2 - up, 8, 4, OUTLINE); rect(ctx, x - 3, -1 - up, 6, 2, shoe);
    rect(ctx, x - thick / 2 - 1, -tall, thick + 2, tall - 1 - up, OUTLINE); rect(ctx, x - thick / 2, -tall, thick, tall - 1 - up, cloth);
    if (form === 'seal') { rect(ctx, x - 2, -11, 3, 2, '#33452c'); rect(ctx, x, -6, 3, 2, '#33452c'); rect(ctx, x - thick / 2, -tall, 1, tall - 2 - up, '#71875a'); }
    if (form === 'juggler') for (let i = 3; i < tall - 2; i += 4) rect(ctx, x - thick / 2, -i - up, thick, 2, '#ffd24a');
  }
}

/**
 * pose: face, look, back, left, right (hands), stride, lift, lean, sway, hatOff, head [x, y], air, shake,
 * sit (on the floor), lying (1: head to the right, -1: to the left), stilts { hip, left, right }, behind(ctx) and front(ctx)
 */
export function drawKj(ctx, form, pose = {}) {
  const F = KJ_FORMS[form];
  const { left = F.hands[0], right = F.hands[1], lift = 0, lean = 0, stilts, back = false, sit = false, head = [0, 0] } = pose;
  ctx.save();
  ctx.translate(pose.shake ?? 0, -(pose.air ?? 0));
  pose.behind?.(ctx);
  if (stilts) { drawStilts(ctx, stilts.hip, stilts.left, stilts.right); ctx.translate(Math.round(stilts.hip[0]), Math.round(stilts.hip[1])); }
  if (pose.lying) { ctx.scale(-pose.lying, 1); ctx.translate(Math.round(-F.head / 2), -5); ctx.rotate(-Math.PI / 2); }
  drawLegs(ctx, form, pose);
  ctx.translate(lean, lift + (sit ? LEGS[form][4] - 5 : 0));
  const arm = ([hx, hy], s) => {
    const [sx, sy] = [s * F.shoulder[0], F.shoulder[1]];
    const w = F.arm;
    limb(ctx, sx, sy, hx, hy, w + 2, OUTLINE); limb(ctx, sx, sy, hx, hy, w, F.sleeve); limb(ctx, sx - 1, sy - 1, (sx + hx) / 2 - 1, (sy + hy) / 2 - 1, 1, F.light);
    if (form === 'juggler') { limb(ctx, (sx + hx * 3) / 4, (sy + hy * 3) / 4, hx, hy, w, SKIN); disc(ctx, Math.round((sx + hx * 3) / 4), Math.round((sy + hy * 3) / 4), 2, GOLD); }
    disc(ctx, hx, hy, form === 'lord' ? 2 : 3, OUTLINE); disc(ctx, hx, hy, form === 'lord' ? 1 : 2, F.hand);
  };
  const behind = (h) => h[1] < F.shoulder[1] - 6 || pose.reach;
  if (behind(left)) arm(left, -1);
  if (behind(right)) arm(right, 1);
  TORSO[form](ctx, F.top, back, pose.sway ?? 0);
  if (!behind(left)) arm(left, -1);
  if (!behind(right)) arm(right, 1);
  drawKjHead(ctx, head[0], F.head + (form === 'lord' ? 1 : 0) + head[1], { form, ...pose, back });
  if (form === 'juggler' || form === 'seal') for (const [h, s] of [[left, -1], [right, 1]]) if (h[1] < F.head + 12 && Math.abs(h[0]) < 10) arm(h, s); // hands on or in front of his face
  pose.front?.(ctx);
  ctx.restore();
}

// Push-ups, seen from the side. `down` 0 to 1. His form is excellent.
export function drawProne(ctx, { dir, down, clock }) {
  const [cloth, boot] = LEGS.seal;
  const y = Math.round(-15 + down * 9);
  ctx.save();
  ctx.scale(dir, 1);
  const bend = Math.round(down * 6);
  const arm = (x, c) => { limb(ctx, x, y + 2, x - bend, y + 5 - Math.round(down * 6), 6, OUTLINE); limb(ctx, x - bend, y + 5 - Math.round(down * 6), x + 1, 0, 6, OUTLINE); limb(ctx, x, y + 2, x - bend, y + 5 - Math.round(down * 6), 4, c); limb(ctx, x - bend, y + 5 - Math.round(down * 6), x + 1, 0, 4, c); rect(ctx, x - 1, -2, 6, 4, OUTLINE); rect(ctx, x, -1, 4, 2, '#23262c'); };
  arm(14, '#33452c');
  limb(ctx, -8, y + 3, -31, -4, 9, OUTLINE); limb(ctx, -8, y + 3, -31, -4, 7, cloth); limb(ctx, -10, y + 1, -29, -6, 1, '#71875a');
  rect(ctx, -36, -8, 6, 10, OUTLINE); rect(ctx, -35, -7, 4, 8, boot);
  limb(ctx, -7, y + 1, 12, y - 1, 16, OUTLINE); limb(ctx, -7, y + 1, 12, y - 1, 14, cloth); limb(ctx, -3, y, 9, y - 1, 12, '#2c3130'); limb(ctx, -8, y - 5, 12, y - 7, 1, '#71875a');
  for (const [x, dy] of [[-10, 2], [-6, 5], [-14, 0]]) rect(ctx, x, y + dy, 3, 2, '#33452c');
  rect(ctx, -1, y - 5, 8, 3, '#8fae6a');
  arm(9, cloth);
  drawKjHead(ctx, 21, y - 14 + (down > 0.9 ? 1 : 0), { form: 'seal', face: down < 0.4 ? 'shout' : 'stern', look: 1 });
  if (Math.sin(clock * 5) > 0) { rect(ctx, 29, y - 12, 1, 2, '#8fd8ff'); rect(ctx, 11, y - 14, 1, 2, '#8fd8ff'); } // sweat
  ctx.restore();
}
