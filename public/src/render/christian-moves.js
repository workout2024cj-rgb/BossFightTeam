// How Christian holds himself during the two attacks that only one of his forms has.
// Same words as christian-view.js. `since` tells how long ago he last let go of something.

import { CONFIG } from '../config.js';
import { tremble } from './boss-poses.js';
import * as P from './christian-props.js';
import { OUTLINE, limb, rect } from './pixels.js';

const winding = (attack) => (attack.phase === 'windup' ? Math.min(1, (attack.time ?? 0) / (attack.windup || 1)) : 1);
const point = (angle, reach, flat = 1) => [Math.round(Math.cos(angle) * reach), Math.round(Math.sin(angle) * reach * flat)];

// The wheel everybody hates
function loading(ctx, clock, y) {
  for (let i = 0; i < 8; i++) {
    const [dx, dy] = point((i / 8) * Math.PI * 2, 6);
    const age = (Math.floor(clock * 12) - i + 80) % 8;
    rect(ctx, dx - 1, y + dy - 1, 3, 3, OUTLINE);
    rect(ctx, dx, y + dy, age < 3 ? 2 : 1, age < 3 ? 2 : 1, ['#ffffff', '#c9d2ff', '#8fa0e8', '#5a66a8'][Math.min(3, age)]);
  }
}

export const MOVES = {
  chud: {
    // Frozen mid-pose, then a different one, like a slideshow. The swipe goes all the way round.
    lag({ attack }, clock) {
      if (attack.phase === 'active') {
        const spin = (attack.time ?? 0) * 40 + (attack.angle ?? 0);
        const [cx, cy] = point(spin, 36);
        return {
          face: 'shout', back: Math.sin(spin) < -0.3, right: [Math.round(cx * 0.55), -20 + Math.round(cy * 0.3)], left: [-13, -28],
          front(ctx) { limb(ctx, cx * 0.55, -20 + cy * 0.3, cx, cy - 10, 1, '#0d0b14'); P.drawController(ctx, cx, cy - 10); },
        };
      }
      const frame = Math.floor(clock * 7) % 3;
      const hands = [[[-25, -25], [25, -25]], [[-13, -11], [22, -36]], [[-22, -36], [13, -11]]][frame]; // the first is a T-pose
      return { back: false, look: 0, lift: 0, stride: frame - 1 ? 3 : 0, face: frame ? 'smirk' : 'gasp', left: hands[0], right: hands[1], front: (ctx) => loading(ctx, clock, -65) };
    },

    // Overarm, one after the other. The spare cans are in the pocket. All of them.
    cans(boss, clock, since) {
      const thrown = since < 0.16;
      const hand = thrown ? [20, -20] : [12, -44 + Math.round(Math.sin(clock * 20))];
      return {
        back: false, face: thrown ? 'shout' : 'smirk', right: hand, left: [-9, -13], lean: thrown ? 3 : -2, lift: thrown ? 2 : 0,
        front(ctx) {
          if (!thrown) P.drawCan(ctx, hand[0], hand[1] - 3);
          for (const x of [-7, -2]) { rect(ctx, x - 2, -17, 5, 5, OUTLINE); rect(ctx, x - 1, -16, 3, 4, '#2fd07a'); rect(ctx, x - 1, -16, 3, 1, '#dfe6ee'); }
        },
      };
    },
  },

  alpha: {
    // Floor, hips, overhead, floor. The last part is quicker.
    slam({ attack }, clock, since) {
      const progress = winding(attack);
      if (attack.phase === 'active' || since < 0.3) {
        return { back: false, face: 'belt', lift: 8, left: [-20, -16], right: [20, -16], shake: tremble(clock, 80), front: (ctx) => P.drawBarbell(ctx, 0, -8) };
      }
      const height = progress < 0.35 ? -8 - progress * 30 : progress < 0.6 ? -20 - (progress - 0.35) * 150 : -58;
      const y = Math.round(height);
      return {
        back: false, face: progress < 0.6 ? 'inhale' : 'shout', lift: progress < 0.35 ? 7 : progress > 0.85 ? -2 : 1,
        left: [-20, y + 1], right: [20, y + 1], shake: progress > 0.3 ? tremble(clock, 70) : 0, front: (ctx) => P.drawBarbell(ctx, 0, y),
      };
    },

    // Double biceps, side chest, most muscular. Every pulse is a new picture.
    flex({ attack }, clock) {
      const on = attack.phase === 'active';
      const progress = winding(attack);
      const pump = on ? 3 : Math.round(progress * 2);
      const poses = [
        { left: [-29, -56], right: [29, -56], elbow: [30, -38] },
        { left: [-6, -24], right: [27, -54], elbow: [29, -37] },
        { left: [-9, -21], right: [9, -21], elbow: [31, -26], lean: 2 },
      ];
      return {
        ...poses[(attack.index ?? 0) % poses.length], back: false, face: on ? 'shout' : progress > 0.6 ? 'inhale' : 'smirk',
        bulk: pump, lift: on ? -2 : Math.round(progress * 2), shake: progress > 0.55 || on ? tremble(clock, 80) : 0,
      };
    },
  },

  wolf: {
    // Dives in nose first and comes out the same way, faster
    dig({ attack }, clock) {
      const progress = winding(attack);
      if (attack.phase === 'windup') {
        const paw = Math.round(Math.sin(clock * 38) * 7);
        return { face: 'shout', back: false, lift: 9, left: [-14, -2 + paw], right: [14, -2 - paw], shake: tremble(clock, 70), sink: Math.round(Math.max(0, progress - 0.35) * 100) };
      }
      if (attack.phase === 'active') {
        const up = Math.min(1, (attack.time ?? 0) / 0.25);
        return { face: 'belt', back: false, left: [-24, -50], right: [24, -50], stride: 5, air: Math.round(Math.sin((0.25 + up * 0.75) * Math.PI) * 30) };
      }
      return { face: 'smirk', sink: 80, buried: attack.phase === 'rise' ? winding({ ...attack, phase: 'windup' }) : 0 };
    },

    moon: ({ attack }, clock) => ({
      back: false, face: winding(attack) > 0.25 ? 'belt' : 'inhale', head: [0, -4], lift: -2,
      left: [-27, -40 - Math.round(Math.sin(clock * 5) * 2)], right: [27, -40 + Math.round(Math.sin(clock * 5) * 2)], shake: tremble(clock),
    }),
  },

  bestie: {
    // One flick for each, wrist first
    fans({ attack }, clock, since) {
      if (attack.phase !== 'windup' || since < 0.3) {
        const catching = since > 0.5;
        const wave = Math.round(Math.sin(clock * 9) * 2);
        return { back: false, face: catching ? 'smirk' : 'shout', right: catching ? [15, -42 + wave] : [21, -31], left: [-13, -20], lean: catching ? 0 : 3 };
      }
      const progress = winding(attack);
      const across = progress > 0.55;
      const hand = across ? [-9, -34] : [13, -30];
      return {
        back: false, face: 'smirk', right: hand, left: [-14, -18], lean: across ? -3 : 0,
        front(ctx) { for (let i = -1; i < 2; i++) P.drawFan(ctx, hand[0], hand[1], (across ? -2.4 : -0.9) + i * 0.5, 0.35 + progress * 0.2, CONFIG.boss.attacks.fans.radius + 4); },
      };
    },

    // A pirouette with a pot in each hand
    tea({ attack }, clock) {
      const spinning = attack.phase !== 'windup';
      const turn = spinning ? (attack.angle ?? 0) * 2.5 + clock * 5 : 0;
      const side = Math.cos(turn) < 0 ? -1 : 1;
      const high = spinning ? -34 : -28 - Math.round(winding(attack) * 14);
      const reach = Math.round(13 + Math.abs(Math.cos(turn)) * 8);
      return {
        back: spinning && Math.sin(turn) < -0.5, look: side, face: spinning ? 'happy' : 'smirk', left: [-reach, high], right: [reach, high],
        lift: spinning ? -Math.round(Math.abs(Math.sin(clock * 10)) * 2) : 0, stride: spinning ? Math.round(Math.sin(clock * 20) * 4) : 0,
        front(ctx) { P.drawTeapot(ctx, -reach, high - 1, -1); P.drawTeapot(ctx, reach, high - 1, 1); },
      };
    },
  },
};

