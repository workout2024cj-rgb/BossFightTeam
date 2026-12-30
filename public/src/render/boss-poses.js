// Decides how Cameron holds himself. A pose is:
//   left, right   hands, from the floor point   lift, lean, hop   small body offsets
//   face, look, head, back                       see boss-head.js
//   kneel, lying, throne                         whole-body stances
//   jazz          spread fingers                 shake   sideways tremble
//   front(ctx), behind(ctx)                      props drawn over and under him

import { CONFIG } from '../config.js';
import { OUTLINE, limb, pixelLine, rect } from './pixels.js';
import { drawMic, drawRose, drawSandbag, drawSkull, drawTreats, drawTwinkle } from './props.js';
import { drawChairBack, drawChairSeat } from './throne.js';

export const BONK_TIME = 0.6; // seconds he stays squashed by his own sandbag
const TWO_PI = Math.PI * 2;
const MIC = CONFIG.boss.attacks.mic;

export const tremble = (clock, speed = 60) => Math.round(Math.sin(clock * speed));

// Where the microphone is at the end of its cable, relative to the floor point
export function micSpot(a, clock) {
  const reach = MIC.range - 6;
  const side = a.index % 2 ? -1 : 1;
  if (a.phase === 'active') {
    const progress = Math.min(1, a.time / MIC.active);
    const angle = a.angle + side * MIC.halfAngle * (progress * 2 - 1);
    return [Math.cos(angle) * reach, Math.sin(angle) * reach - 8 * (1 - progress)];
  }
  // Whirls overhead, then pulls back right before the hit.
  if (a.windup - a.time < 0.16) {
    const angle = a.angle - side * MIC.halfAngle * 1.3;
    return [Math.cos(angle) * 26, Math.sin(angle) * 22 - 26];
  }
  const spin = clock * TWO_PI * 2.6;
  return [Math.cos(spin) * 24, Math.sin(spin) * 7 - 56];
}

export function dizzyStars(ctx, clock, y) {
  for (let i = 0; i < 3; i++) {
    const angle = clock * 5 + (i / 3) * TWO_PI;
    drawTwinkle(ctx, Math.round(Math.cos(angle) * 13), Math.round(Math.sin(angle) * 3) + y, 1, '#ffd36b');
  }
}

function sweat(ctx, clock) {
  for (let i = 0; i < 4; i++) {
    const fly = (clock * 2.4 + i / 4) % 1;
    const side = i % 2 ? 1 : -1;
    rect(ctx, side * Math.round(11 + fly * 8), Math.round(-40 - i * 2 - Math.sin(fly * 3) * 6), 2, 3, '#8fd8ff');
  }
}

// The bag that got him slides off over one shoulder.
function bonked(pose, left, clock) {
  const slide = (BONK_TIME - left) / BONK_TIME;
  const { front } = pose;
  return {
    ...pose, face: 'dizzy', lift: Math.round(5 * (1 - slide)), back: false,
    front(ctx) {
      front?.(ctx);
      drawSandbag(ctx, Math.round(slide * slide * 26), Math.round(-45 + slide * slide * 42), 0);
      dizzyStars(ctx, clock, -50);
    },
  };
}

const ropePull = (attack, clock) =>
  (attack.phase === 'windup' ? 0.15 * Math.sin(clock * 9) : Math.max(0, Math.sin(clock * TWO_PI * 2)));

// The sandbag rope, up to the ceiling. Not part of the sprite, so it never flashes with him.
export function drawRope(ctx, { attack }, x, y, clock) {
  if (attack?.name !== 'sandbags') return;
  const slack = Math.round(ropePull(attack, clock) * 26);
  rect(ctx, x + 5, 0, 4, y - 4, OUTLINE);
  for (let ry = 0; ry < y - 5; ry++) rect(ctx, x + 6, ry, 2, 1, (ry - slack) & 2 ? '#d8b77a' : '#9c7a48');
  rect(ctx, x + 4, y - 6, 6, 5, OUTLINE);
  rect(ctx, x + 5, y - 5, 4, 3, '#d8b77a');
}

const BELTING = { left: [-17, -30], right: [3, -20], face: 'belt', back: false, head: [0, -2] };

// Each over-the-top attitude of the Monologue. `skull` is the hand that holds it.
const ATTITUDES = [
  { left: [-5, -20], right: [22, -32], skull: 'right', look: 1, face: 'shout', lean: 1 },
  { left: [-5, -40], right: [16, -18], skull: 'right', look: 0, face: 'swoon', lean: -3, head: [-2, 1] },
  { left: [-19, -40], right: [20, -41], skull: 'right', look: 0, face: 'shout', lift: -1 },
  { left: [-6, -24], right: [10, -33], skull: 'right', look: 1, face: 'swoon', lean: 2, head: [2, 1] },
  { left: [-22, -32], right: [5, -20], skull: 'left', look: -1, face: 'gasp', lean: -2 },
];

const ATTACK_POSES = {
  mic({ attack }, clock) {
    const [mx, my] = micSpot(attack, clock).map(Math.round);
    // The arm stays on his right while the mic is up, clear of his face.
    const hand = [Math.round(Math.max(my < -30 ? 13 : -14, Math.min(16, mx * 0.35))), Math.round(my < -30 ? -42 : -22 + my * 0.2)];
    return {
      right: hand,
      face: attack.phase === 'active' ? 'shout' : 'smirk',
      front(ctx) {
        limb(ctx, hand[0], hand[1], mx, my, 1, '#0d0b14');
        drawMic(ctx, mx, my, mx < 0 ? 1 : -1);
      },
    };
  },

  // Shakes a box of treats: pspsps.
  bingus(boss, clock) {
    const box = [15, -40 + Math.round(Math.sin(clock * 30) * 3)];
    return {
      left: [-7, -29], right: box, face: 'swoon', back: false, look: -1, lean: Math.round(Math.sin(clock * 8)),
      front(ctx) {
        drawTreats(ctx, box[0] + 1, box[1] - 2);
        for (let i = 0; i < 4; i++) rect(ctx, box[0] - 2 + i * 3, box[1] - 15 - ((Math.floor(clock * 40) + i * 5) % 9), 2, 2, '#c98a52');
      },
    };
  },

  // Breathes in for ages, then lets it out.
  note({ attack }, clock) {
    const progress = attack.phase === 'windup' ? attack.time / attack.windup : 1;
    if (progress > 0.72) return { ...BELTING, shake: tremble(clock) };
    return {
      left: [-12, -12 - Math.round(progress * 10)], right: [3, -20], back: false,
      face: progress < 0.12 ? 'smirk' : 'inhale', lift: -Math.round(progress * 3), head: [0, progress > 0.4 ? -1 : 0],
    };
  },

  entrance({ attack, facing }, clock) {
    const riding = attack.phase === 'active';
    const point = [Math.round(Math.cos(facing) * 20), Math.round(-24 + Math.sin(facing) * 14)];
    const wave = Math.round(Math.sin(clock * 14) * 3);
    const aimsRight = point[0] >= 0;
    const other = riding ? [aimsRight ? -14 : 14, -46] : [(aimsRight ? -14 : 14) + wave, -40];
    return {
      throne: true, back: false, face: riding ? 'shout' : 'smirk',
      left: aimsRight ? other : point, right: aimsRight ? point : other,
      shake: riding ? 0 : tremble(clock, 70),
    };
  },

  // Hangs his whole weight on the rope.
  sandbags({ attack }, clock) {
    const pull = ropePull(attack, clock);
    const grip = Math.round(-48 + pull * 26);
    return {
      left: [7, Math.max(-27, grip + 7)], right: [9, grip], back: false, look: 0, lean: -2,
      face: attack.phase === 'windup' ? 'gasp' : 'shout', head: [0, -1],
      hop: pull > 0.5 ? 0 : Math.round((0.5 - pull) * 8),
      shake: attack.phase === 'windup' ? tremble(clock) : 0,
    };
  },

  monologue({ attack }, clock) {
    const beat = attack.phase === 'windup' ? -1 : Math.floor(attack.time / 0.85);
    if (beat < 0 && attack.time < attack.windup * 0.4) {
      return { left: [-12, -11], right: [3, -28], face: 'swoon', back: false }; // clears his throat
    }
    const attitude = ATTITUDES[Math.max(0, beat) % ATTITUDES.length];
    const [hx, hy] = attitude[attitude.skull];
    const lean = attitude.lean ?? 0;
    const flustered = (attack.offence ?? 0) / CONFIG.boss.attacks.monologue.interruptDamage;
    return {
      ...attitude, back: false,
      ...(flustered > 0.3 && { face: flustered > 0.65 ? 'cry' : 'gasp', shake: tremble(clock, 40 + flustered * 50) }),
      front(ctx) {
        drawSkull(ctx, hx + lean, hy + (attitude.lift ?? 0) - 1, Math.sin(clock * 16) > 0.2);
        if (flustered > 0.3) sweat(ctx, clock);
      },
    };
  },
};

// He gets hurt, forgives nobody, and takes about five seconds over it.
const DEATH_SCENE = [
  { until: 0.7, face: 'gasp', left: [-4, -21], right: [4, -19], lean: 0 },
  { until: 1.3, face: 'cry', left: [-4, -21], right: [21, -34], lean: 5, head: [2, 0], x: 6 },
  { until: 1.9, face: 'swoon', left: [-5, -40], right: [4, -19], lean: -5, head: [-3, 1], x: -7 },
  { until: 2.4, face: 'cry', left: [-20, -36], right: [4, -19], lean: 3, x: 3 },
  { until: 2.9, face: 'gasp', kneel: true, left: [-4, -21], right: [16, -44] },
  { until: 3.4, face: 'dizzy', lying: true, thud: 2.9 },
  { until: 3.95, face: 'shout', kneel: true, left: [-4, -21], right: [12, -50] }, // one last thing...
  { until: 4.3, face: 'dizzy', lying: true, thud: 3.95 },
  { until: 5.0, face: 'cry', lying: true, right: [30, -19] },
  { until: Infinity, face: 'peek', lying: true, right: [13, -12] }, // did they like it?
];

const STATE_POSES = {
  stalk(boss, clock) {
    const flourish = clock % 4 > 3; // swishes his scarf now and then
    return {
      left: flourish ? [-16, -32] : [-12, -11],
      right: [12, -14],
      front: (ctx) => drawMic(ctx, 13, -18, -1),
    };
  },

  recover(boss, clock) {
    if (boss.stunned) return stunned(boss, clock);
    if (boss.lastAttack === 'note' && boss.time < 0.65) return { ...BELTING, shake: tremble(clock) };
    // Out of breath, dabbing his brow
    const pant = Math.sin(clock * 12) > 0 ? 1 : 0;
    return { left: [-10, -10], right: [4, -36 + pant], lift: pant, face: 'swoon', back: false };
  },

  kneel(boss, clock) {
    const sob = Math.round(Math.abs(Math.sin(clock * 9)) * 2);
    const thump = Math.sin(clock * 9) > 0 ? -18 : -5;
    return {
      kneel: true, face: 'cry', back: false, lift: sob, left: [-5, -20], right: [14, thump], head: [0, 1],
      behind(ctx) {
        rect(ctx, -17, 1, 35, 3, '#5fa9cf');
        rect(ctx, -13, 0, 27, 5, '#5fa9cf');
        rect(ctx, -11, 2, 8, 1, '#cdeeff');
      },
      front: (ctx) => dizzyStars(ctx, clock, -48),
    };
  },

  taunt(boss, clock) {
    const wave = Math.round(Math.sin(clock * 11) * 2);
    const side = Math.floor(clock * 1.6) % 2 ? 1 : -1;
    return {
      jazz: true, back: false, look: 0, lean: side * 2, stride: side * 3,
      left: [-17 + wave, side < 0 ? -42 : -28], right: [17 + wave, side > 0 ? -42 : -28],
    };
  },

  fakeDeath({ time }, clock) {
    const { x = 0, until, thud, ...pose } = DEATH_SCENE.find((beat) => time < beat.until);
    const reaching = pose.lying && pose.right;
    return {
      ...pose, back: false, look: 0,
      shake: x + (pose.lying && !reaching ? 0 : tremble(clock, 34)),
      hop: thud !== undefined && time - thud < 0.12 ? 3 : 0, // bounces when he lands
    };
  },

  // Springs up, then bows left, right and centre
  encore({ time }, clock) {
    if (time < 0.35) return { hop: Math.round(Math.sin((time / 0.35) * Math.PI) * 16), jazz: true, left: [-17, -44], right: [17, -44], back: false, face: 'shout' };
    const down = Math.sin((time - 0.35) * 5) > 0;
    if (!down) return { jazz: true, left: [-20, -38], right: [20, -38 + tremble(clock, 20)], back: false };
    const side = Math.floor((time - 0.35) / 1.26) % 2 ? -1 : 1;
    return { left: side > 0 ? [-20, -24] : [-3, -14], right: side > 0 ? [3, -14] : [20, -24], lift: 5, lean: side * 2, head: [side * 3, 8], face: 'swoon', back: false };
  },

  // Holding his own flower. A foot still twitches: he can't resist.
  dead: (boss, clock) => ({
    lying: true, face: clock % 3 > 2.6 ? 'peek' : 'dizzy', left: [-3, -21], right: [4, -18],
    stride: clock % 2 > 1.8 ? 3 : 0,
    front: (ctx) => drawRose(ctx, 1, -22),
  }),
};
STATE_POSES.approach = STATE_POSES.stalk;

function stunned(boss, clock) {
  const front = (ctx) => dizzyStars(ctx, clock, -50);
  if (boss.lastAttack === 'monologue') { // interrupted. The nerve!
    return { face: 'gasp', back: false, left: [-4, -21], right: [19, -29 + tremble(clock, 20)], look: 1, lean: -2, front };
  }
  return {
    kneel: true, face: 'dizzy', back: false, left: [-12, -4], right: [13, -4], lean: Math.round(Math.sin(clock * 5) * 2), front,
    behind(ctx) {
      if (boss.lastAttack !== 'entrance') return;
      ctx.save();
      ctx.translate(15, 0);
      drawChairBack(ctx, 0, 0, false);
      drawChairSeat(ctx, 0, 0);
      pixelLine(ctx, -6, -36, 0.9, 0, 18, 1, OUTLINE); // cracked right through
      ctx.restore();
    },
  };
}

export function bossPose(boss, walkCycle, clock, bonk = 0) {
  const chosen = ATTACK_POSES[boss.attack?.name] ?? STATE_POSES[boss.state] ?? STATE_POSES.stalk;
  const pose = {
    act: boss.encore ? 3 : boss.enraged ? 2 : 1,
    clock,
    lift: Math.sin(clock * 3) > 0.3 ? 1 : 0, // breathing
    stride: Math.round(Math.sin(walkCycle) * 3),
    back: Math.sin(boss.facing) < -0.55,
    look: Math.round(Math.cos(boss.facing)),
    face: 'smirk',
    ...chosen(boss, clock),
  };
  return bonk > 0 ? bonked(pose, bonk, clock) : pose;
}
