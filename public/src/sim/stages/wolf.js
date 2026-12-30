// What only the werewolf does.

import { CONFIG, TICK } from '../../config.js';
import { bossSpeed } from '../boss.js';
import { hitPlayers, hitWhileInside, inTurn, living, preyOf } from '../combat.js';
import { angleTo, distance } from '../geometry.js';
import { random } from '../random.js';

const A = CONFIG.boss.attacks;
const { dig: DIG, moon: MOON } = A;

export const pounceSpot = (boss) =>
  ({ kind: 'circle', x: boss.attack.x, y: boss.attack.y, radius: A.pounce.radius });

export const digSpot = (boss) => ({ kind: 'circle', x: boss.x, y: boss.y, radius: DIG.radius });

export const beamLane = ({ x, halfWidth }) => {
  const { top, bottom } = CONFIG.arena;
  return { kind: 'lane', x, y: top, angle: Math.PI / 2, length: bottom - top, halfWidth };
};

export const wolfAttacks = {
  pounce: {
    start: (world, boss, target) => ({
      phase: 'windup', windup: A.pounce.windup, prey: target.id, x: target.x, y: target.y, index: 0, done: [],
      leaps: boss.enraged ? A.pounce.enragedLeaps : A.pounce.leaps,
    }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        const prey = preyOf(world, boss, target);
        if (a.time < a.windup - A.pounce.lock) Object.assign(a, { x: prey.x, y: prey.y });
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0, done: [] });
        world.events.push({ type: 'pounceLeap', x: boss.x, y: boss.y });
      }
      const share = Math.min(1, dt / Math.max(dt, A.pounce.air - a.time + dt));
      boss.x += (a.x - boss.x) * share;
      boss.y += (a.y - boss.y) * share;
      if (a.time < A.pounce.air) return;
      hitPlayers(world, a, pounceSpot(boss), { damage: A.pounce.damage, parryable: false });
      world.events.push({ type: 'pounceLand', x: boss.x, y: boss.y });
      if (++a.index >= a.leaps) return { recover: A.pounce.punish };
      const next = inTurn(world, target, a.index);
      Object.assign(a, { phase: 'windup', time: 0, windup: A.pounce.nextWindup, prey: next.id, x: next.x, y: next.y });
    },
  },

  // The mound itself is harmless, and it always stops before he comes up.
  dig: {
    start: (world, boss, target) => ({
      phase: 'windup', windup: DIG.windup, prey: target.id, index: 0, left: 0, done: [], digs: boss.enraged ? DIG.enragedDigs : DIG.digs,
    }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      switch (a.phase) {
        case 'windup':
          if (a.time < a.windup) return;
          boss.under = true;
          Object.assign(a, { phase: 'under', time: 0 });
          world.events.push({ type: 'digDown', x: boss.x, y: boss.y });
          return;
        case 'under': {
          const prey = preyOf(world, boss, target);
          const gap = distance(boss, prey);
          const angle = angleTo(boss, prey);
          const step = Math.min(gap, DIG.chaseSpeed * dt);
          boss.x += Math.cos(angle) * step;
          boss.y += Math.sin(angle) * step;
          const [least, most] = DIG.under;
          if (a.time < most && (a.time < least || gap > 6)) return;
          Object.assign(a, { phase: 'rise', time: 0, windup: DIG.rise, left: DIG.rise });
          return;
        }
        case 'rise':
          a.left = Math.max(0, a.windup - a.time) / bossSpeed(boss);
          if (a.time < a.windup) return;
          boss.under = false;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'digErupt', x: boss.x, y: boss.y });
          hitPlayers(world, a, digSpot(boss), { damage: DIG.damage, parryable: false });
          return;
      }
      if (a.time < DIG.active) return;
      if (++a.index >= a.digs) return { recover: DIG.dizzy, stunned: true };
      Object.assign(a, { phase: 'windup', time: 0, windup: DIG.nextWindup, prey: inTurn(world, target, a.index).id });
    },
  },

  moon: {
    start(world, boss, target) {
      raiseBeams(world, boss, target);
      return { phase: 'windup', windup: MOON.windup };
    },
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        const stride = MOON.strideSpeed * dt;
        boss.y += Math.max(-stride, Math.min(stride, CONFIG.arena.top + MOON.howlAt - boss.y));
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
        world.events.push({ type: 'moonRise', x: boss.x, y: boss.y });
      }
      if (a.time < MOON.duration) return;
      world.beams = [];
      return { recover: MOON.punish };
    },
  },
};

// Evenly spaced, with his target in the middle of a gap. Those still to come wait outside the walls.
function raiseBeams(world, boss, target) {
  const { left, right } = CONFIG.arena;
  const vx = MOON.speed * (random(world) < 0.5 ? -1 : 1);
  const warning = MOON.windup / bossSpeed(boss);
  const travel = MOON.speed * (MOON.windup + MOON.duration);
  const from = left - (vx > 0 ? travel : 0) - MOON.halfWidth;
  const to = right + (vx < 0 ? travel : 0) + MOON.halfWidth;
  const middle = target.x + MOON.spacing / 2;
  for (let k = Math.ceil((from - middle) / MOON.spacing); middle + k * MOON.spacing <= to; k++) {
    world.beams.push({ x: middle + k * MOON.spacing, halfWidth: MOON.halfWidth, vx, time: 0, warning, done: [] });
  }
}

export function stepBeams(world) {
  for (const beam of world.beams) {
    const before = beam.x;
    beam.time += TICK;
    beam.x += beam.vx * TICK;
    if (beam.time < beam.warning) continue;
    hitWhileInside(world, beam, beamLane(beam), { damage: MOON.damage, parryable: false });
    const passed = living(world).find((p) => (p.x - before) * (p.x - beam.x) <= 0);
    if (passed) world.events.push({ type: 'beamPass', x: beam.x, y: passed.y });
  }
}
