// Christian's body and how he holds himself. Origin (0, 0) is the floor between his feet.
// Poses use the same words as boss-poses.js.

import { CONFIG } from '../config.js';
import { drawChudHead } from './chud-head.js';
import { drawCan, drawController, drawGamerChairBack, drawGamerChairSeat, drawLaundry, drawPhone } from './chud-props.js';
import { BONK_TIME, dizzyStars, micSpot, tremble } from './boss-poses.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';

const SKIN = '#ecb99c';
const HOODIE = '#30303f';
const LIGHT = '#4a4a60';
const SWEATS = '#7d7f8c';
const SWEATS_DARK = '#5f616d';

function drawSock(ctx, x, y) {
  rect(ctx, x - 4, y - 2, 8, 5, OUTLINE);
  rect(ctx, x - 3, y - 1, 6, 3, '#ffffff');
  rect(ctx, x - 3, y + 1, 6, 1, '#c6c3d6');
}

function drawHoodie(ctx, top, back) {
  rect(ctx, -11, top, 23, 21, OUTLINE);
  rect(ctx, -12, top + 3, 25, 12, OUTLINE);
  rect(ctx, -10, top + 1, 21, 19, HOODIE);
  rect(ctx, -11, top + 4, 23, 10, HOODIE);
  rect(ctx, -11, top + 4, 2, 10, LIGHT);
  if (back) {
    rect(ctx, -6, top, 13, 6, OUTLINE);
    rect(ctx, -5, top, 11, 5, LIGHT);
    return;
  }
  for (const x of [-3, 3]) { rect(ctx, x, top + 1, 1, 6, '#e8e6f0'); rect(ctx, x, top + 7, 1, 1, '#8b96a3'); }
  rect(ctx, -7, top + 14, 15, 5, '#252532'); // the pocket: a second pantry
  // The pizza on his shirt
  for (let i = 0; i < 5; i++) rect(ctx, 2 + i, top + 8 + Math.floor(i / 2), 5 - i, 1, '#ffb83d');
  rect(ctx, 2, top + 7, 6, 1, '#b5703c');
  rect(ctx, 3, top + 9, 1, 1, '#d8432f');
  rect(ctx, 5, top + 8, 1, 1, '#d8432f');
}

function drawTorso(ctx, drop, pose) {
  const { left = [-13, -11], right = [13, -11], lean = 0, head = [0, 0] } = pose;
  const arm = (side, [hx, hy]) => {
    limb(ctx, side * 9, -25 + drop, hx, hy + drop, 8, OUTLINE);
    limb(ctx, side * 9, -25 + drop, hx, hy + drop, 6, HOODIE);
    limb(ctx, side * 9 - 1, -26 + drop, hx - 1, hy + drop - 1, 1, LIGHT);
    disc(ctx, hx, hy + drop, 3, OUTLINE);
    disc(ctx, hx, hy + drop, 2, SKIN);
  };
  const inFront = ([x, y]) => y < -30 || Math.abs(x) < 9;
  ctx.save();
  ctx.translate(lean, 0);
  if (!inFront(left)) arm(-1, left);
  if (!inFront(right)) arm(1, right);
  drawHoodie(ctx, -30 + drop, pose.back);
  drawChudHead(ctx, head[0], -47 + drop + head[1], pose);
  if (inFront(left)) arm(-1, left);
  if (inFront(right)) arm(1, right);
  ctx.restore();
}

function drawBody(ctx, pose) {
  if (pose.kneel) {
    rect(ctx, -12, -8, 25, 11, OUTLINE);
    rect(ctx, -11, -7, 23, 8, SWEATS);
    rect(ctx, -11, -1, 23, 2, SWEATS_DARK);
    drawTorso(ctx, 6 + (pose.lift ?? 0), pose);
    return;
  }
  for (const side of [-1, 1]) {
    const step = Math.max(0, side * (pose.stride ?? 0));
    const x = side * 5;
    drawSock(ctx, x, 1 - step);
    rect(ctx, x - 5, -13, 10, 13 - step, OUTLINE);
    rect(ctx, x - 4, -13, 8, 12 - step, SWEATS);
    rect(ctx, x + (side > 0 ? 2 : -4), -13, 2, 12 - step, SWEATS_DARK);
    rect(ctx, x - 4, -3 - step, 8, 1, SWEATS_DARK);
  }
  drawTorso(ctx, pose.lift ?? 0, pose);
}

export function drawChudSitting(ctx, pose = {}) {
  drawGamerChairBack(ctx, 0, 0, false);
  drawTorso(ctx, -3, pose);
  drawGamerChairSeat(ctx, 0, 0);
  for (const side of [-1, 1]) {
    rect(ctx, side * 6 - 4, -13, 8, 10, OUTLINE);
    rect(ctx, side * 6 - 3, -12, 6, 8, SWEATS);
    drawSock(ctx, side * 6, -2);
  }
}

const ATTACKS = {
  mic({ attack }, clock) {
    const [cx, cy] = micSpot(attack, clock).map(Math.round);
    const hand = [Math.round(Math.max(cy < -30 ? 13 : -14, Math.min(16, cx * 0.35))), Math.round(cy < -30 ? -42 : -22 + cy * 0.2)];
    return {
      right: hand, face: attack.phase === 'active' ? 'shout' : 'smirk',
      front(ctx) { limb(ctx, hand[0], hand[1], cx, cy, 1, '#0d0b14'); drawController(ctx, cx, cy); },
    };
  },
  bingus: (boss, clock) => ({
    left: [-3, -20 + (Math.sin(clock * 40) > 0 ? 1 : 0)], right: [5, -20], back: false, face: 'smirk', head: [0, 1],
    front: (ctx) => drawPhone(ctx, 1, -23, clock),
  }),
  // Cracks it, chugs it, lets it out
  note({ attack }, clock) {
    const progress = attack.phase === 'windup' ? attack.time / attack.windup : 1;
    if (progress > 0.75) return BURP(clock);
    const chug = progress > 0.2;
    const hand = chug ? [5, -33] : [6, -21];
    return {
      right: hand, left: chug ? [-13, -14] : [1, -20], back: false, face: chug ? 'inhale' : 'smirk', head: [0, chug ? -1 : 0],
      front: (ctx) => drawCan(ctx, hand[0], hand[1] - 1),
    };
  },
  entrance: ({ attack }, clock) => ({
    chair: true, back: false, face: attack.phase === 'active' ? 'shout' : 'smirk', left: [-13, -14], right: [13, -14],
    shake: attack.phase === 'active' ? 0 : tremble(clock, 70),
  }),
  // Yells up the stairs with both hands around his mouth
  sandbags: ({ attack }, clock) => ({
    left: [-8, -33], right: [8, -33], back: false, face: 'belt', head: [0, -2], lift: -Math.round(Math.abs(Math.sin(clock * 7)) * 2),
    shake: attack.phase === 'windup' ? tremble(clock) : 0,
  }),
};
const BURP = (clock) => ({ left: [-16, -14], right: [16, -14], back: false, face: 'belt', head: [0, -2], shake: tremble(clock) });

const STATES = {
  stalk: () => ({ right: [12, -15], left: [-12, -12], front: (ctx) => drawController(ctx, 13, -15) }),
  recover(boss, clock) {
    if (boss.stunned) return { kneel: true, face: 'dizzy', back: false, left: [-13, -4], right: [14, -4], front: (ctx) => dizzyStars(ctx, clock, -48) };
    if (boss.lastAttack === 'note' && boss.time < 0.6) return BURP(clock);
    return { left: [-10, -8], right: [10, -8], lift: Math.sin(clock * 12) > 0 ? 2 : 1, face: 'inhale', back: false };
  },
  kneel: (boss, clock) => ({
    kneel: true, face: 'cry', back: false, lift: Math.round(Math.abs(Math.sin(clock * 9)) * 2), left: [-9, -4], right: [10, -4],
    front: (ctx) => dizzyStars(ctx, clock, -48),
  }),
  // Griddy, in socks
  taunt(boss, clock) {
    const side = Math.floor(clock * 3) % 2 ? 1 : -1;
    return { back: false, look: 0, stride: side * 4, lean: side * 2, face: 'smirk', left: [-15, side < 0 ? -38 : -14], right: [15, side > 0 ? -38 : -14] };
  },
  dead: (boss, clock) => ({ lying: true, face: 'dizzy', left: [-14, -20], right: [14, -22], stride: clock % 2 > 1.8 ? 3 : 0 }),
};
STATES.approach = STATES.stalk;

export function drawChud(ctx, boss, walkCycle, clock, bonk = 0) {
  const chosen = ATTACKS[boss.attack?.name] ?? STATES[boss.state] ?? STATES.stalk;
  const pose = {
    rage: boss.enraged,
    lift: Math.sin(clock * 3) > 0.3 ? 1 : 0,
    stride: Math.round(Math.sin(walkCycle) * 3),
    back: Math.sin(boss.facing) < -0.55,
    look: Math.round(Math.cos(boss.facing)),
    face: 'smirk',
    ...chosen(boss, clock),
  };
  if (bonk > 0) Object.assign(pose, { face: 'dizzy', back: false });
  ctx.translate(pose.shake ?? 0, 0);
  if (pose.lying) {
    ctx.translate(18, -4);
    ctx.rotate(-Math.PI / 2);
  }
  if (pose.chair) drawChudSitting(ctx, pose);
  else drawBody(ctx, pose);
  pose.front?.(ctx);
  if (bonk > 0) {
    const slide = (BONK_TIME - bonk) / BONK_TIME;
    drawLaundry(ctx, Math.round(slide * slide * 26), Math.round(-42 + slide * slide * 40));
  }
}
