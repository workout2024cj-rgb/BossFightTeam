// KJ Lark's body in all three forms. Origin (0, 0) is the floor between his feet.
// Lord Lark is very short. The castle is just very big.

import { BLUE, GOLD, RED, SKIN, drawKjHead } from './kj-head.js';
import { drawStilts } from './kj-props.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';

export const KJ_FORMS = {
  lord: { head: -32, top: -16, shoulder: [7, -13], hands: [[-10, -7], [10, -7]], sleeve: BLUE, hand: '#c42a3b' },
  juggler: { head: -51, top: -34, shoulder: [10, -31], hands: [[-13, -16], [13, -16]], sleeve: '#c42a3b', hand: '#ffffff' },
  seal: { head: -53, top: -36, shoulder: [12, -32], hands: [[-14, -16], [14, -16]], sleeve: '#4d5f3c', hand: '#23262c' },
};

function lordBody(ctx, top, back, sway) {
  // Cape first, then the diamonds it is hiding
  for (let i = 0; i < 15; i++) { const h = 8 + Math.floor(i / 2.5); const s = Math.round((sway * i) / 15); rect(ctx, -h - 1 + s, top + i, h * 2 + 3, 2, OUTLINE); rect(ctx, -h + s, top + i, h * 2 + 1, 1, i % 4 === 3 ? '#1b3390' : BLUE); }
  for (const [x, y] of [[-9, 6], [9, 8], [-11, 11], [10, 12], [-8, 3], [8, 4]]) rect(ctx, x, top + y, 1, 1, '#8fa8ff'); // sequins
  if (back) return;
  rect(ctx, -6, top, 13, 14, OUTLINE); rect(ctx, -5, top, 11, 9, RED); rect(ctx, -5, top + 9, 11, 4, '#1b3390'); rect(ctx, -5, top + 11, 11, 1, '#d9826a');
  for (let i = 0; i < 9; i++) for (let k = -5; k <= 5; k++) if (Math.abs((k + i + 20) % 5) === 0 || Math.abs((k - i + 20) % 5) === 0) rect(ctx, k, top + i, 1, 1, GOLD);
  rect(ctx, -4, top, 9, 3, OUTLINE); rect(ctx, -1, top + 1, 3, 2, '#3a3850'); rect(ctx, -2, top + 2, 2, 8, OUTLINE); rect(ctx, 1, top + 2, 2, 11, OUTLINE); // the bow has its own gravity
}

function jugglerBody(ctx, top, back) {
  rect(ctx, -10, top, 21, 21, OUTLINE); rect(ctx, -9, top + 1, 19, 19, '#c42a3b');
  for (const s of [-1, 1]) { rect(ctx, s < 0 ? -11 : 4, top + 18, 8, 9, OUTLINE); rect(ctx, s < 0 ? -10 : 5, top + 18, 6, 8, '#a11f30'); } // coat tails
  if (back) { rect(ctx, 0, top + 3, 1, 17, '#8f1a29'); return; }
  rect(ctx, -5, top + 1, 11, 19, '#1b2440'); // his own shirt, with the crab on it
  for (const s of [-6, 6]) rect(ctx, s, top + 1, 1, 19, GOLD);
  rect(ctx, -1, top + 9, 3, 2, '#e8dcc0'); for (const [x, y] of [[-3, 7], [3, 7], [-2, 8], [2, 8], [-2, 11], [2, 11]]) rect(ctx, x, top + y, 1, 1, '#e8dcc0');
  rect(ctx, -4, top, 3, 4, '#ffd24a'); rect(ctx, 2, top, 3, 4, '#ffd24a'); rect(ctx, -1, top + 1, 3, 2, '#ff8a2a');
}

function sealBody(ctx, top, back) {
  rect(ctx, -12, top, 25, 21, OUTLINE); rect(ctx, -11, top + 1, 23, 19, '#4d5f3c');
  for (const [x, y, w] of [[-10, 2, 4], [6, 3, 5], [-11, 9, 3], [8, 11, 4], [-9, 15, 3]]) rect(ctx, x, top + y, w, 2, '#33452c');
  rect(ctx, -9, top + 4, 19, 14, OUTLINE); rect(ctx, -8, top + 5, 17, 12, '#2c3130'); rect(ctx, -8, top + 5, 17, 1, '#535c58');
  if (back) { rect(ctx, -5, top + 8, 11, 3, '#8fae6a'); return; }
  for (const x of [-7, -1, 5]) { rect(ctx, x, top + 11, 4, 5, '#454d49'); rect(ctx, x, top + 11, 4, 1, '#6b7570'); }
  rect(ctx, -7, top + 7, 6, 2, '#8fae6a'); disc(ctx, 5, top + 8, 1, '#ff5a5f'); // one juggling ball. For morale.
}

const TORSO = { lord: lordBody, juggler: jugglerBody, seal: sealBody };
const LEGS = { juggler: ['#2b2a3a', '#ffffff', 5, 6, 14], seal: ['#4d5f3c', '#23262c', 6, 7, 15], lord: ['#c42a3b', '#23222e', 3, 4, 4] };

/** pose: face, look, back, left, right (hands), stride, lift, lean, hatOff, stilts (their height), front(ctx) */
export function drawKj(ctx, form, pose = {}) {
  const F = KJ_FORMS[form];
  const [cloth, shoe, apart, thick, tall] = LEGS[form];
  const { left = F.hands[0], right = F.hands[1], stride = 0, lift = 0, lean = 0, stilts = 0, back = false } = pose;
  ctx.save();
  if (pose.shake) ctx.translate(pose.shake, 0);
  if (pose.tip) { ctx.translate(Math.round(-F.head / 2 * pose.tip), -4); ctx.rotate((-Math.PI / 2) * pose.tip); }
  if (stilts) { drawStilts(ctx, -stilts, pose.kick ? { right: pose.kick } : {}); ctx.translate(0, -stilts); }
  if (pose.air) ctx.translate(0, -pose.air);
  for (const s of [-1, 1]) {
    const up = Math.max(0, s * stride);
    const x = s * apart;
    rect(ctx, x - 4, -2 - up, 8, 4, OUTLINE); rect(ctx, x - 3, -1 - up, 6, 2, shoe);
    rect(ctx, x - thick / 2 - 1, -tall, thick + 2, tall - 1 - up, OUTLINE); rect(ctx, x - thick / 2, -tall, thick, tall - 1 - up, cloth);
    if (form === 'seal') { rect(ctx, x - 2, -11, 3, 2, '#33452c'); rect(ctx, x, -6, 3, 2, '#33452c'); }
    if (form === 'juggler') for (let i = 3; i < tall - 2; i += 4) rect(ctx, x - thick / 2, -i - up, thick, 2, '#ffd24a');
  }
  ctx.translate(lean, lift);
  const arm = ([hx, hy], s) => {
    const [sx, sy] = [s * F.shoulder[0], F.shoulder[1]];
    const w = form === 'lord' ? 3 : 5;
    limb(ctx, sx, sy, hx, hy, w + 2, OUTLINE); limb(ctx, sx, sy, hx, hy, w, F.sleeve);
    if (form === 'juggler') limb(ctx, (sx + hx * 3) / 4, (sy + hy * 3) / 4, hx, hy, w, SKIN);
    disc(ctx, hx, hy, form === 'lord' ? 2 : 3, OUTLINE); disc(ctx, hx, hy, form === 'lord' ? 1 : 2, F.hand);
  };
  const high = (h) => h[1] < F.shoulder[1] - 6;
  if (high(left)) arm(left, -1);
  if (high(right)) arm(right, 1);
  TORSO[form](ctx, F.top, back, pose.sway ?? 0);
  if (!high(left)) arm(left, -1);
  if (!high(right)) arm(right, 1);
  drawKjHead(ctx, 0, F.head + (form === 'lord' ? 1 : 0), { form, ...pose, back });
  pose.front?.(ctx);
  ctx.restore();
}
