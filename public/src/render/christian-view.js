// Christian's body and how he holds himself, in all four forms. Origin (0, 0) is the floor
// between his feet. Poses use the same words as boss-poses.js.

import { CONFIG } from '../config.js';
import { FUR, FUR_LIGHT, SKIN, drawHead } from './christian-head.js';
import { MOVES } from './christian-moves.js';
import * as P from './christian-props.js';
import { BONK_TIME, dizzyStars, micSpot, tremble } from './pose-kit.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';

const HOODIE = '#30303f';
const NAVY = '#1c2350';
const NAVY_LIGHT = '#2f3a78';
const A = CONFIG.boss.attacks;

function hoodie(ctx, top, back) {
  rect(ctx, -11, top, 23, 21, OUTLINE);
  rect(ctx, -12, top + 3, 25, 12, OUTLINE);
  rect(ctx, -10, top + 1, 21, 19, HOODIE);
  rect(ctx, -11, top + 4, 23, 10, HOODIE);
  rect(ctx, -11, top + 4, 2, 10, '#4a4a60');
  if (back) {
    rect(ctx, -6, top, 13, 6, OUTLINE);
    rect(ctx, -5, top, 11, 5, '#4a4a60');
    return;
  }
  rect(ctx, -7, top + 1, 15, 2, '#4a4a60');
  for (const x of [-3, 3]) { rect(ctx, x, top + 2, 1, 5, '#e8e6f0'); rect(ctx, x, top + 7, 1, 1, '#8b96a3'); }
  rect(ctx, -7, top + 14, 15, 5, '#252532'); // the pocket: a second pantry
  // The pizza on his shirt
  for (let i = 0; i < 5; i++) rect(ctx, 2 + i, top + 8 + Math.floor(i / 2), 5 - i, 1, '#ffb83d');
  rect(ctx, 2, top + 7, 6, 1, '#b5703c');
  rect(ctx, 3, top + 9, 1, 1, '#d8432f');
  rect(ctx, 5, top + 8, 1, 1, '#d8432f');
}

function anchor(ctx, x, y) {
  rect(ctx, x, y, 1, 8, '#ffffff');
  rect(ctx, x - 1, y - 1, 3, 2, '#ffffff');
  rect(ctx, x - 2, y + 2, 5, 1, '#ffffff');
  rect(ctx, x - 3, y + 5, 1, 2, '#ffffff'); rect(ctx, x + 3, y + 5, 1, 2, '#ffffff');
  rect(ctx, x - 2, y + 7, 5, 1, '#ffffff');
}

// Mostly shoulders
function tank(ctx, top, back, wolf) {
  const body = wolf ? FUR : SKIN;
  for (let i = 0; i < 28; i++) { const half = 17 - Math.round(i * 0.32); rect(ctx, -half - 1, top + i, half * 2 + 3, 1, OUTLINE); }
  for (let i = 1; i < 27; i++) { const half = 17 - Math.round(i * 0.32); rect(ctx, -half, top + i, half * 2 + 1, 1, body); }
  rect(ctx, -15, top + 1, 31, 1, wolf ? FUR_LIGHT : '#ffdcc6');
  for (let i = 2; i < 27; i++) {
    const half = 11 - Math.round(i * 0.12);
    if (wolf && i > 19 && (i * 7) % 5 < 2) continue; // torn. It was on sale, too.
    rect(ctx, -half, top + i, half * 2 + 1, 1, NAVY);
    rect(ctx, -half, top + i, 1, 1, NAVY_LIGHT);
  }
  if (back) return;
  rect(ctx, -5, top + 1, 11, 4, body);
  rect(ctx, -3, top + 5, 7, 1, body);
  if (wolf) for (const [x, y] of [[-3, 6], [0, 7], [2, 6]]) rect(ctx, x, top + y, 1, 2, FUR_LIGHT);
  anchor(ctx, 0, top + 10);
}

// Black dress, white apron, a bow at the front and a bigger one at the back
const DRESS = '#2b2640';
const DRESS_LIGHT = '#4b4468';
function maidDress(ctx, top, back) {
  rect(ctx, -9, top, 19, 14, OUTLINE);
  rect(ctx, -8, top + 1, 17, 13, DRESS);
  for (const side of [-10, 10]) { disc(ctx, side, top + 5, 5, OUTLINE); disc(ctx, side, top + 5, 4, DRESS); rect(ctx, side - 2, top + 2, 3, 1, DRESS_LIGHT); } // puffy sleeves
  for (let i = 0; i < 14; i++) { const half = 8 + Math.round(i * 0.55); rect(ctx, -half - 1, top + 13 + i, half * 2 + 3, 1, OUTLINE); rect(ctx, -half, top + 13 + i, half * 2 + 1, 1, i % 14 > 11 ? DRESS_LIGHT : DRESS); }
  for (let x = -15; x <= 15; x += 3) { rect(ctx, x - 1, top + 26, 4, 4, OUTLINE); rect(ctx, x, top + 26, 2, 3, '#ffffff'); } // lace
  if (back) {
    for (const s of [-1, 1]) { rect(ctx, s < 0 ? -10 : 2, top + 11, 9, 8, OUTLINE); rect(ctx, s < 0 ? -9 : 3, top + 12, 7, 6, '#ffffff'); rect(ctx, s < 0 ? -5 : 2, top + 18, 4, 9, '#f1e4f0'); }
    rect(ctx, -2, top + 12, 5, 6, '#d8c5dd');
    return;
  }
  // The apron
  rect(ctx, -5, top + 4, 11, 10, '#ffffff');
  for (const x of [-7, 6]) { rect(ctx, x, top + 1, 2, 13, '#ffffff'); rect(ctx, x + (x < 0 ? -1 : 1), top + 3, 2, 3, '#f1e4f0'); }
  rect(ctx, -8, top + 13, 17, 2, '#ff7ab8');
  for (let i = 0; i < 10; i++) { const half = 7 + Math.round(i * 0.35); rect(ctx, -half, top + 15 + i, half * 2 + 1, 1, i === 9 ? '#e3d0e2' : '#ffffff'); }
  for (const [dx, dy, w] of [[-2, 0, 2], [1, 0, 2], [-2, 1, 5], [-1, 2, 3], [0, 3, 1]]) rect(ctx, dx, top + 18 + dy, w, 1, '#ff7ab8'); // a heart on the pocket
  // The bow
  rect(ctx, -6, top, 13, 6, OUTLINE);
  rect(ctx, -5, top + 1, 4, 4, '#ff7ab8'); rect(ctx, 2, top + 1, 4, 4, '#ff7ab8'); rect(ctx, -1, top + 1, 3, 4, '#ffb3d4');
}

const FORMS = {
  chud: {
    shoulder: [9, -25], arm: 6, sleeve: HOODIE, light: '#4a4a60', hand: SKIN, top: -30, head: -46, torso: hoodie,
    legs: ['#7d7f8c', '#5f616d', 5, 8], shoe: '#ffffff', hands: [[-13, -11], [13, -11]],
  },
  alpha: {
    shoulder: [16, -36], arm: 9, sleeve: SKIN, light: '#ffdcc6', hand: SKIN, top: -41, head: -57, torso: tank,
    legs: ['#22222c', '#ffb52e', 6, 9], shoe: '#ffb52e', hands: [[-23, -17], [23, -17]], shin: SKIN,
  },
  wolf: {
    shoulder: [16, -33], arm: 9, sleeve: FUR, light: FUR_LIGHT, hand: FUR, top: -38, head: -52, claws: true, tail: true,
    torso: (ctx, top, back) => tank(ctx, top, back, true),
    legs: ['#22222c', '#33333f', 7, 10], shoe: FUR, hands: [[-24, -12], [24, -12]], shin: FUR,
  },
  bestie: {
    shoulder: [10, -28], arm: 4, sleeve: SKIN, light: '#ffdcc6', hand: SKIN, top: -34, head: -51, torso: maidDress,
    legs: ['#ffffff', '#dccfe6', 4, 6], shoe: '#2b2640', hands: [[-14, -16], [14, -16]],
  },
};

function drawTorso(ctx, drop, pose) {
  const F = FORMS[pose.form];
  const { left = F.hands[0], right = F.hands[1], lean = 0, head = [0, 0], elbow, bulk = 0 } = pose;
  const arm = (side, [hx, hy]) => {
    const [sx, sy] = F.shoulder;
    const joints = [[side * sx, sy + drop], ...(elbow ? [[side * elbow[0], elbow[1] + drop]] : []), [hx, hy + drop]];
    const along = (dx, dy, size, color) => {
      for (let i = 1; i < joints.length; i++) limb(ctx, joints[i - 1][0] + dx, joints[i - 1][1] + dy, joints[i][0] + dx, joints[i][1] + dy, size, color);
    };
    along(0, 0, F.arm + 2, OUTLINE);
    if (bulk) disc(ctx, side * (sx + 6), sy + drop - 5, 4 + bulk, OUTLINE); // the biceps has its own biceps
    along(0, 0, F.arm, F.sleeve);
    if (bulk) { disc(ctx, side * (sx + 6), sy + drop - 5, 3 + bulk, F.sleeve); rect(ctx, side * (sx + 6) - 2, sy + drop - 7 - bulk, 4, 1, F.light); }
    along(-1, -1, 1, F.light);
    disc(ctx, hx, hy + drop, F.claws ? 5 : 3, OUTLINE);
    disc(ctx, hx, hy + drop, F.claws ? 4 : 2, F.hand);
    if (F.claws) for (const dx of [-3, 0, 3]) { rect(ctx, hx + dx - 1, hy + drop + 3, 3, 5, OUTLINE); rect(ctx, hx + dx, hy + drop + 3, 1, 4, '#f7f0dc'); }
  };
  const inFront = ([x, y]) => y < F.top - 1 || Math.abs(x) < F.shoulder[0];
  ctx.save();
  ctx.translate(lean, 0);
  if (!inFront(left)) arm(-1, left);
  if (!inFront(right)) arm(1, right);
  F.torso(ctx, F.top + drop, pose.back);
  drawHead(ctx, head[0], F.head + drop + head[1], pose);
  if (inFront(left)) arm(-1, left);
  if (inFront(right)) arm(1, right);
  ctx.restore();
}

function drawBody(ctx, pose) {
  const F = FORMS[pose.form];
  const [cloth, dark, apart, thick] = F.legs;
  if (F.tail) {
    const wag = Math.round(Math.sin((pose.clock ?? 0) * (pose.face === 'happy' ? 22 : 4)) * (pose.face === 'happy' ? 7 : 3));
    limb(ctx, 8, -10, 25, -22 + wag, 7, OUTLINE);
    limb(ctx, 8, -10, 25, -22 + wag, 5, FUR);
    limb(ctx, 22, -21 + wag, 26, -24 + wag, 3, FUR_LIGHT);
  }
  if (pose.kneel) {
    rect(ctx, -12, -8, 25, 11, OUTLINE);
    rect(ctx, -11, -7, 23, 8, cloth);
    rect(ctx, -11, -1, 23, 2, dark);
    drawTorso(ctx, 6 + (pose.lift ?? 0), pose);
    return;
  }
  for (const side of [-1, 1]) {
    const step = Math.max(0, side * (pose.stride ?? 0));
    const x = side * apart;
    rect(ctx, x - 4, -1 - step, 9, 5, OUTLINE);
    rect(ctx, x - 3, -step, 7, 3, F.shoe);
    rect(ctx, x - thick / 2 - 1, -14, thick + 2, 14 - step, OUTLINE);
    rect(ctx, x - thick / 2, -14, thick, 13 - step, cloth);
    rect(ctx, x + (side > 0 ? thick / 2 - 2 : -thick / 2), -14, 2, 13 - step, dark);
    if (F.shin) rect(ctx, x - thick / 2 + 1, -6, thick - 2, 5 - step, F.shin);
  }
  if (pose.lift < 0) { rect(ctx, -10, -16 + pose.lift, 21, 5 - pose.lift, OUTLINE); rect(ctx, -9, -16 + pose.lift, 19, 4 - pose.lift, cloth); }
  drawTorso(ctx, pose.lift ?? 0, pose);
}

export function drawChudSitting(ctx, pose = {}) {
  P.drawGamerChairBack(ctx, 0, 0, false);
  drawTorso(ctx, -3, { form: 'chud', ...pose });
  P.drawGamerChairSeat(ctx, 0, 0);
  for (const side of [-1, 1]) {
    rect(ctx, side * 6 - 4, -13, 8, 10, OUTLINE);
    rect(ctx, side * 6 - 3, -12, 6, 8, '#7d7f8c');
    rect(ctx, side * 6 - 4, -4, 8, 5, OUTLINE);
    rect(ctx, side * 6 - 3, -3, 6, 3, '#ffffff');
  }
}

// Something heavy on the end of something stretchy
const swing = (prop, cord, high) => ({ attack }, clock) => {
  const [cx, cy] = micSpot(attack, clock).map(Math.round);
  const up = cy < -30;
  const hand = [Math.round(Math.max(up ? 13 : -14, Math.min(16, cx * 0.35))), Math.round(up ? high : -22 + cy * 0.2)];
  return {
    right: hand, face: attack.phase === 'active' ? 'shout' : 'smirk',
    front(ctx) { limb(ctx, hand[0], hand[1], cx, cy, cord === '#ffd36b' ? 2 : 1, cord); prop(ctx, cx, cy); },
  };
};
const winding = (attack) => (attack.phase === 'windup' ? Math.min(1, attack.time / attack.windup) : 1);
const BURP = (clock) => ({ left: [-16, -14], right: [16, -14], back: false, face: 'belt', head: [0, -2], shake: tremble(clock) });

const ATTACKS = {
  chud: {
    mic: swing(P.drawController, '#0d0b14', -42),
    bingus: (boss, clock) => ({
      left: [-3, -20 + (Math.sin(clock * 40) > 0 ? 1 : 0)], right: [5, -20], back: false, head: [0, 1],
      front: (ctx) => P.drawPhone(ctx, 1, -23, clock),
    }),
    // Cracks it, chugs it, lets it out
    note({ attack }, clock) {
      const progress = winding(attack);
      if (progress > 0.75) return BURP(clock);
      const chug = progress > 0.2;
      const hand = chug ? [5, -33] : [6, -21];
      return {
        right: hand, left: chug ? [-13, -14] : [1, -20], back: false, face: chug ? 'inhale' : 'smirk', head: [0, chug ? -1 : 0],
        front: (ctx) => P.drawCan(ctx, hand[0], hand[1] - 1),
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
  },
  alpha: {
    mic: swing(P.drawDumbbell, '#ffd36b', -52),
    // Leg day: up on the toes, then the whole floor finds out
    note({ attack }, clock) {
      const progress = winding(attack);
      const landed = progress > 0.9;
      return {
        stride: landed ? 0 : Math.round(progress * 9), lift: landed ? 3 : -Math.round(progress * 5), back: false,
        face: landed ? 'belt' : 'inhale', left: [-24, landed ? -14 : -40], right: [24, landed ? -14 : -40], shake: progress > 0.5 ? tremble(clock) : 0,
      };
    },
    entrance: ({ attack }, clock) => ({
      face: 'shout', left: [-14, -28], right: [14, -28], stride: attack.phase === 'active' ? Math.round(Math.sin(clock * 30) * 5) : 0,
      shake: attack.phase === 'active' ? 0 : tremble(clock, 70), front: (ctx) => P.drawBarbell(ctx, 0, -28),
    }),
    sandbags: ({ attack }, clock) => ({
      back: false, face: 'belt', left: [-22, -56], right: [22, -56], lift: -Math.round(Math.abs(Math.sin(clock * 9)) * 2),
      shake: attack.phase === 'windup' ? tremble(clock) : 0, front: (ctx) => { if (attack.phase === 'windup') P.drawBarbell(ctx, 0, -58); },
    }),
    protein({ attack }, clock) {
      const shaking = winding(attack) < 0.55;
      const hand = shaking ? [18, -40 + Math.round(Math.sin(clock * 45) * 4)] : [6, -45];
      return { back: false, face: shaking ? 'smirk' : 'inhale', head: [0, shaking ? 0 : -1], right: hand, front: (ctx) => P.drawShaker(ctx, hand[0], hand[1] - 3) };
    },
  },
  wolf: {
    mic({ attack }, clock) {
      const [cx, cy] = micSpot(attack, clock).map(Math.round);
      const hit = attack.phase === 'active';
      return {
        right: [Math.round(cx * (hit ? 0.75 : 0.9)), Math.round(hit ? -18 + cy * 0.6 : cy * 0.8)], face: hit ? 'shout' : 'smirk', lean: hit ? Math.sign(cx) * 4 : 0,
        front(ctx) { if (hit) for (let i = -1; i < 2; i++) limb(ctx, cx * 0.5, cy * 0.5 - 6 + i * 5, cx, cy + i * 6, 1, '#ffffff'); },
      };
    },
    note: ({ attack }, clock) => ({
      back: false, face: winding(attack) > 0.45 ? 'belt' : 'inhale', head: [0, -3], left: [-20, -8], right: [20, -8], shake: tremble(clock),
    }),
    entrance: ({ attack }, clock) => ({
      face: 'shout', lift: 9, head: [Math.round(Math.cos(attack.angle ?? 0) * 6), 2], stride: Math.round(Math.sin(clock * 34) * 6),
      left: [-17, -3 - Math.round(Math.sin(clock * 34) * 4)], right: [17, -3 + Math.round(Math.sin(clock * 34) * 4)], shake: attack.phase === 'active' ? 0 : tremble(clock, 70),
    }),
    pounce({ attack }, clock) {
      if (attack.phase !== 'active') return { face: 'smirk', lift: 8, left: [-20, -4], right: [20, -4], shake: tremble(clock) };
      return { face: 'shout', air: Math.round(Math.sin(Math.min(1, attack.time / A.pounce.air) * Math.PI) * 34), left: [-24, -44], right: [24, -44], stride: 6 };
    },
  },
  bestie: {
    mic: swing(P.drawTray, '#ff9fcb', -46),
    note({ attack }) {
      const thrown = winding(attack) > 0.85;
      const hand = thrown ? [20, -26] : [10, -40];
      return { back: false, face: thrown ? 'shout' : 'smirk', right: hand, left: [-11, -18], front: (ctx) => P.drawLatte(ctx, hand[0], hand[1] - 2) };
    },
    entrance: ({ attack }, clock) => ({
      back: false, face: attack.phase === 'active' ? 'happy' : 'smirk', left: [-10, -18], right: [13, attack.phase === 'active' ? -44 : -18],
      stride: Math.round(Math.sin(clock * 22) * 5), lean: Math.round(Math.sin(clock * 11) * 2),
      front: (ctx) => P.drawDuster(ctx, 13, attack.phase === 'active' ? -44 : -18, clock),
    }),
    photo: (boss, clock) => ({
      back: false, face: 'happy', right: [12, -48], left: [-13, -30], lean: Math.sin(clock * 5) > 0 ? 1 : 0, front: (ctx) => P.drawCamera(ctx, 13, -53),
    }),
  },
};

for (const form of Object.keys(ATTACKS)) Object.assign(ATTACKS[form], MOVES[form]);

const HELD = {
  chud: [P.drawController, [12, -15], 0], alpha: [P.drawDumbbell, [23, -20], 3], wolf: null, bestie: [P.drawLatte, [12, -24], -3],
};
const starsAt = { chud: -52, alpha: -62, wolf: -58, bestie: -57 };

const STATES = {
  stalk(boss, clock, form) {
    if (!HELD[form]) return { left: [-22, -9], right: [22, -9], lift: 2 };
    const [prop, hand, drop] = HELD[form];
    return { right: hand, front: (ctx) => prop(ctx, hand[0] + 1, hand[1] + drop) };
  },
  recover(boss, clock, form) {
    if (boss.stunned) return { kneel: true, face: 'dizzy', back: false, left: [-13, -4], right: [14, -4], front: (ctx) => dizzyStars(ctx, clock, starsAt[form] + 4) };
    if (form === 'chud' && boss.lastAttack === 'note' && boss.time < 0.6) return BURP(clock);
    const [l, r] = FORMS[form].hands;
    return { left: [l[0] + 3, l[1] + 3], right: [r[0] - 3, r[1] + 3], lift: Math.sin(clock * 12) > 0 ? 2 : 1, face: 'inhale', back: false };
  },
  kneel: (boss, clock, form) => ({
    kneel: true, face: 'cry', back: false, lift: Math.round(Math.abs(Math.sin(clock * 9)) * 2), left: [-9, -4], right: [10, -4],
    front: (ctx) => dizzyStars(ctx, clock, starsAt[form] + 4),
  }),
  fetch: (boss, clock) => (boss.sitting
    ? { kneel: true, face: 'happy', back: false, left: [-8, -8], right: [9, -8], front: (ctx) => P.drawBall(ctx, 0, -9) }
    : { face: 'happy', lift: 9, stride: Math.round(Math.sin(clock * 34) * 6), left: [-17, -3 - Math.round(Math.sin(clock * 34) * 4)], right: [17, -3 + Math.round(Math.sin(clock * 34) * 4)] }),
  // Being yelled at, then yelling back
  mom(boss, clock) {
    const jolt = CONFIG.mom.yells.some((at) => boss.time > at && boss.time < at + 0.22);
    const after = boss.time - CONFIG.mom.leaves;
    if (after > 6.3) return { back: false, face: 'smirk', right: [13, -26], left: [-14, -20], front: (ctx) => P.drawController(ctx, 14, -26) };
    if (after > 4.6) return { back: false, look: Math.sin(clock * 2) > 0 ? 1 : -1, face: 'smirk', left: [-12, -12], right: [12, -12], lift: 1 }; // nobody laughed
    if (after > 1.9) return { back: false, face: 'happy', left: [-12, -12], right: [10, -46], lean: Math.round(Math.sin(clock * 6)) }; // a hand behind his head
    if (boss.time > CONFIG.mom.talks) return { back: false, look: -1, face: 'shout', left: [-15, -40], right: [13, -40], shake: tremble(clock, 40) };
    return {
      back: false, look: -1, face: jolt ? 'gasp' : 'cry', left: [-9, -13], right: [9, -13], lift: jolt ? 0 : 4,
      air: jolt ? 4 : 0, shake: jolt ? tremble(clock, 70) : 0,
    };
  },
  taunt(boss, clock, form) {
    const side = Math.floor(clock * 3) % 2 ? 1 : -1;
    const [sx, sy] = FORMS[form].shoulder;
    if (form === 'alpha') return { back: false, left: [-26, -52 + side], right: [26, -52 - side], lift: side > 0 ? 1 : 0 }; // the double biceps
    if (form === 'wolf') return { back: false, face: 'belt', head: [0, -3], left: [-22, -8], right: [22, -8] };
    if (form === 'bestie') return { back: false, face: 'happy', lean: side * 2, left: [-5, -33], right: [6, -33], lift: side > 0 ? 0 : -1, front: (ctx) => P.drawHeart(ctx, 1, -38 - (Math.floor(clock * 6) % 2)) }; // hands in a heart
    return { back: false, stride: side * 4, lean: side * 2, face: 'smirk', left: [-sx - 6, side < 0 ? sy - 13 : -14], right: [sx + 6, side > 0 ? sy - 13 : -14] };
  },
  dead: (boss, clock) => ({ lying: true, face: 'dizzy', left: [-14, -20], right: [14, -22], stride: clock % 2 > 1.8 ? 3 : 0 }),
};
STATES.approach = STATES.stalk;

// His last fight, slowed down to be enjoyed: hit, knees, floor
function falling(time, clock) {
  if (time < 0.3) return { face: 'gasp', back: false, look: 0, lean: -Math.round(time * 14), left: [-20, -34], right: [20, -34], air: Math.round(Math.sin((time / 0.3) * Math.PI) * 5), lift: 0 };
  if (time < 0.75) return { kneel: true, face: 'dizzy', back: false, look: 0, left: [-12, -4], right: [13, -4], shake: tremble(clock, 40) };
  const tip = Math.min(1, (time - 0.75) / 0.22);
  return { face: 'dizzy', back: false, look: 0, left: [-14, -20], right: [14, -22], stride: 0, tip: tip * tip, air: time > 0.97 && time < 1.07 ? 3 : 0 };
}

// An air horn, right behind him
const startled = (time, clock) => ({
  face: 'gasp', back: false, look: 0, kneel: false, stride: 5, air: Math.round(Math.abs(Math.sin((time / 0.5) * Math.PI)) * 20),
  left: [-24, -48], right: [24, -48], shake: tremble(clock, 70),
});

// `extra` is what only the drawing knows: { since, horn, fall }, seconds since he last threw
// something, was honked at, and lost.
export function drawChristian(ctx, form, boss, walkCycle, clock, bonk = 0, { since = Infinity, horn = Infinity, fall = Infinity } = {}) {
  const chosen = ATTACKS[form][boss.attack?.name] ?? STATES[boss.state] ?? STATES.stalk;
  const pose = {
    form,
    clock,
    rage: boss.enraged,
    lift: Math.sin(clock * 3) > 0.3 ? 1 : 0,
    stride: Math.round(Math.sin(walkCycle) * 3),
    back: Math.sin(boss.facing) < -0.55,
    look: Math.round(Math.cos(boss.facing)),
    face: 'smirk',
    ...chosen(boss, clock, form, since),
    ...(boss.state === 'dead' && fall < 1.1 && { lying: false, ...falling(fall, clock) }),
    ...(horn < 0.5 && boss.state !== 'dead' && startled(horn, clock)),
    ...boss.pose, // cutscenes direct him themselves
  };
  if (bonk > 0) Object.assign(pose, { face: 'dizzy', back: false });
  ctx.save();
  if (pose.sink > 0) {
    if (pose.sink >= 70) {
      P.drawMound(ctx, clock, pose.buried);
      return ctx.restore();
    }
    ctx.beginPath();
    ctx.rect(-96, -120, 192, 123);
    ctx.clip();
    ctx.translate(0, pose.sink);
  }
  ctx.translate(pose.shake ?? 0, -(pose.air ?? 0));
  const tip = pose.lying ? 1 : pose.tip ?? 0;
  if (tip) {
    ctx.translate(18 * tip, -4 * tip);
    ctx.rotate((-Math.PI / 2) * tip);
  }
  if (pose.chair) drawChudSitting(ctx, pose);
  else drawBody(ctx, pose);
  pose.front?.(ctx);
  if (bonk > 0) {
    const slide = (BONK_TIME - bonk) / BONK_TIME;
    P.FALLING[form]?.(ctx, Math.round(slide * slide * 26), Math.round(-42 + slide * slide * 40));
  }
  ctx.restore();
}
