// What only the Alpha does: he lifts, he poses, he hydrates with protein.

import { CONFIG, TICK } from '../../config.js';
import { bossSpeed } from '../boss.js';
import { addDrama, hitPlayers } from '../combat.js';
import { angleTo, wallDistance } from '../geometry.js';
import { random } from '../random.js';

const A = CONFIG.boss.attacks;
const { slam: SLAM, flex: FLEX } = A;

export const flexSpot = (boss) => ({ kind: 'circle', x: boss.x, y: boss.y, radius: FLEX.radius });

export const alphaAttacks = {
  // The second fan runs through the gaps of the first.
  slam: {
    start(world, boss, target) {
      const angle = angleTo(boss, target);
      crackFan(world, boss, angle, SLAM.lanes, SLAM.windup);
      return { phase: 'windup', windup: SLAM.windup, angle, index: 0 };
    },
    step(world, boss) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup) return;
        world.events.push({ type: 'crackSlam', x: boss.x, y: boss.y });
        if (a.index === 0) {
          crackFan(world, boss, a.angle, SLAM.lanes - 1, SLAM.nextWindup);
          Object.assign(a, { index: 1, time: 0, windup: SLAM.nextWindup });
          return;
        }
        Object.assign(a, { phase: 'active', time: 0 });
      }
      if (!world.cracks.length) return { recover: SLAM.punish };
    },
  },

  flex: {
    start: (world, boss) => ({
      phase: 'windup', windup: FLEX.windup, index: 0, done: [], pulses: boss.enraged ? FLEX.enragedPulses : FLEX.pulses,
    }),
    step(world, boss) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0, done: [] });
        world.events.push({ type: 'flexPulse', x: boss.x, y: boss.y });
      }
      const parried = hitPlayers(world, a, flexSpot(boss), { damage: FLEX.damage, parryable: true, staggerOnParry: FLEX.stagger });
      if (parried.length) world.events.push({ type: 'flexHurt', x: boss.x, y: boss.y });
      if (a.time < FLEX.active) return;
      if (++a.index >= a.pulses) return { recover: FLEX.punish };
      const held = random(world) < FLEX.heldChance;
      Object.assign(a, { phase: 'windup', time: 0, windup: held ? FLEX.heldWindup : FLEX.nextWindup });
    },
  },

  protein: {
    start: () => ({ phase: 'windup', windup: A.protein.windup, offence: 0 }),
    step(world, boss) {
      const a = boss.attack;
      if (a.offence >= A.protein.spillDamage) {
        world.events.push({ type: 'proteinSpilled', x: boss.x, y: boss.y });
        return { recover: A.protein.spillStun, stunned: true };
      }
      if (a.time < a.windup) return;
      boss.hp = Math.min(boss.maxHp, boss.hp + A.protein.heal * world.toughness);
      addDrama(world, A.protein.drama);
      world.events.push({ type: 'proteinDrunk', x: boss.x, y: boss.y, heal: A.protein.heal });
      return { recover: A.protein.punish };
    },
  },
};

function crackFan(world, boss, middle, lanes, windup) {
  const warning = windup / bossSpeed(boss);
  for (let i = 0; i < lanes; i++) {
    const angle = middle + (i - (lanes - 1) / 2) * SLAM.spread;
    const length = wallDistance(boss, angle, 0);
    world.cracks.push({ x: boss.x, y: boss.y, angle, length, halfWidth: SLAM.halfWidth, time: 0, warning, travel: Math.max(TICK, length / SLAM.speed), done: [] });
  }
}

// Only the running tip hurts. It is as wide as its marker.
export function stepCracks(world) {
  let launched = null;
  for (const crack of world.cracks) {
    const waited = crack.time < crack.warning;
    crack.time += TICK;
    if (crack.time < crack.warning) continue;
    if (waited) launched = crack;
    const reached = (time) => Math.min(1, Math.max(0, time - crack.warning) / crack.travel) * crack.length;
    const tail = reached(crack.time - TICK);
    hitPlayers(world, crack, {
      kind: 'lane', angle: crack.angle, halfWidth: crack.halfWidth, length: reached(crack.time) - tail,
      x: crack.x + Math.cos(crack.angle) * tail, y: crack.y + Math.sin(crack.angle) * tail,
    }, { damage: SLAM.damage, parryable: false });
  }
  if (launched) world.events.push({ type: 'crackRun', x: launched.x, y: launched.y });
  world.cracks = world.cracks.filter((crack) => crack.time < crack.warning + crack.travel);
}
