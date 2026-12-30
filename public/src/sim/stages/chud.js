// What only the Chud does: he lags, and he hydrates.

import { CONFIG, TICK } from '../../config.js';
import { hitPlayers, inTurn, living, preyOf } from '../combat.js';
import { angleTo, clamp, distance, keepInArena } from '../geometry.js';
import { random } from '../random.js';

const { lag: LAG, cans: CANS } = CONFIG.boss.attacks;

export const lagSpot = (boss) =>
  ({ kind: 'circle', x: boss.attack.x, y: boss.attack.y, radius: LAG.radius });

function besideTarget(target, side) {
  const spot = { x: target.x + Math.cos(side) * LAG.beside, y: target.y + Math.sin(side) * LAG.beside };
  keepInArena(spot, CONFIG.boss.bodyRadius);
  return spot;
}

function aimBlink(world, target, index) {
  const prey = inTurn(world, target, index);
  const side = random(world) * Math.PI * 2;
  return { prey: prey.id, side, ...besideTarget(prey, side) };
}

export const chudAttacks = {
  lag: {
    start: (world, boss, target) => ({
      phase: 'windup', windup: LAG.windup, index: 0, done: [],
      hits: boss.enraged ? LAG.enragedHits : LAG.hits,
      ...aimBlink(world, target, 0),
    }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup - LAG.lock) {
          const goal = besideTarget(preyOf(world, boss, target), a.side);
          const heading = angleTo(a, goal);
          const step = Math.min(distance(a, goal), LAG.follow * TICK);
          a.x += Math.cos(heading) * step;
          a.y += Math.sin(heading) * step;
        }
        if (a.time < a.windup) return;
        Object.assign(boss, { x: a.x, y: a.y });
        Object.assign(a, { phase: 'active', time: 0, done: [] });
        world.events.push({ type: 'lagBlink', x: a.x, y: a.y }, { type: 'lagSwipe', x: a.x, y: a.y });
      }
      hitPlayers(world, a, lagSpot(boss), { damage: LAG.damage, parryable: true, staggerOnParry: LAG.stagger });
      if (a.time < LAG.active) return;
      if (++a.index >= a.hits) return { recover: LAG.punish };
      const freezes = a.index === a.hits - 1 && random(world) < LAG.freezeChance;
      Object.assign(a, { phase: 'windup', time: 0, windup: freezes ? LAG.freezeWindup : LAG.nextWindup, ...aimBlink(world, target, a.index) });
    },
  },

  cans: {
    start: () => ({ phase: 'windup', windup: CANS.windup, thrown: 0 }),
    step(world, boss, target) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
      }
      if (a.thrown >= CANS.count) return world.cans.length ? undefined : { recover: CANS.punish };
      if (a.time < a.thrown * CANS.every) return;
      throwCans(world, boss, target, a.thrown++);
    },
  },
};

function throwCans(world, boss, target, index) {
  const goals = [];
  for (let i = 0; i < Math.min(CANS.perThrow, living(world).length); i++) {
    const p = inTurn(world, target, index * CANS.perThrow + i);
    if (goals.every((q) => distance(p, q) >= CANS.apart)) goals.push(p);
  }
  for (const goal of goals) throwCan(world, boss, goal);
  world.events.push({ type: 'canThrow', x: boss.x, y: boss.y });
}

function throwCan(world, boss, goal) {
  const { left, top, right, bottom } = CONFIG.arena;
  const from = { x: boss.x, y: boss.y };
  const to = {
    x: clamp(goal.x, left + CANS.radius, right - CANS.radius),
    y: clamp(goal.y, top + CANS.radius, bottom - CANS.radius),
  };
  world.cans.push({ id: world.nextId++, from, to, x: from.x, y: from.y, time: 0, air: CANS.air, radius: CANS.radius, done: [] });
}

export function stepCans(world) {
  for (const can of world.cans) {
    can.time += TICK;
    const t = Math.min(1, can.time / can.air);
    can.x = can.from.x + (can.to.x - can.from.x) * t;
    can.y = can.from.y + (can.to.y - can.from.y) * t;
    if (t < 1) continue;
    const { x, y, radius } = can;
    hitPlayers(world, can, { kind: 'circle', x, y, radius }, { damage: CANS.damage, parryable: false });
    world.puddles.push({ id: world.nextId++, x, y, radius, time: 0, life: CANS.puddle.life });
    world.events.push({ type: 'canBurst', x, y });
  }
  world.cans = world.cans.filter((can) => can.time < can.air);
  for (const puddle of world.puddles) puddle.time += TICK;
  world.puddles = world.puddles.filter((puddle) => puddle.time < puddle.life);
}

export const inPuddle = (world, p) => world.puddles.some((puddle) => distance(p, puddle) <= puddle.radius);
