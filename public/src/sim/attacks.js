// Cameron's five attacks. Each has `start`, which returns its state, and `step`, which
// runs once per tick and returns { recover, stunned } when the attack is over.
// `dt` is already sped up when he is enraged or aura farming.

import { CONFIG, TICK } from '../config.js';
import { hitPlayers } from './combat.js';
import { spawnCats } from './cats.js';
import { angleDiff, angleTo, clamp, distance, keepInArena, wallDistance } from './geometry.js';
import { between, random } from './random.js';

const B = CONFIG.boss;
const A = B.attacks;

export const swingArc = (boss) =>
  ({ kind: 'arc', x: boss.x, y: boss.y, range: A.swing.range, angle: boss.attack.angle, halfAngle: A.swing.halfAngle });

export const chargeLane = (boss) =>
  ({ kind: 'lane', x: boss.x, y: boss.y, angle: boss.attack.angle, length: boss.attack.left, halfWidth: A.charge.halfWidth });

export const ATTACKS = {
  swing: {
    start: (world, boss, target) => ({
      phase: 'windup',
      windup: A.swing.windup,
      angle: angleTo(boss, target),
      hits: random(world) < A.swing.threeHitChance ? 3 : 2,
      index: 0,
      done: [],
    }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup - A.swing.lock) {
          const turn = A.swing.turnSpeed * dt;
          a.angle += clamp(angleDiff(angleTo(boss, target), a.angle), -turn, turn);
          if (distance(boss, target) > 34) {
            boss.x += Math.cos(a.angle) * A.swing.stepSpeed * dt;
            boss.y += Math.sin(a.angle) * A.swing.stepSpeed * dt;
          }
        }
        if (a.time >= a.windup) {
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing' });
        }
      }
      if (a.phase === 'active') {
        hitPlayers(world, a, swingArc(boss), {
          damage: A.swing.damage, parryable: true, staggerOnParry: B.stagger.parry,
        });
        if (a.time >= A.swing.active) {
          a.index++;
          if (a.index >= a.hits) return { recover: A.swing.punish };
          const delayed = a.index === 2 && random(world) < A.swing.delayChance;
          Object.assign(a, { phase: 'windup', time: 0, windup: delayed ? A.swing.delayedWindup : A.swing.nextWindup });
        }
      }
    },
  },

  bingus: {
    start: () => ({ phase: 'windup', windup: A.bingus.windup }),
    step(world, boss) {
      if (boss.attack.time < A.bingus.windup) return;
      spawnCats(world, A.bingus.cats);
      return { recover: A.bingus.punish };
    },
  },

  drink: {
    start: () => ({ phase: 'windup', windup: A.drink.windup }),
    step(world, boss) {
      const a = boss.attack;
      if (a.phase === 'windup' && a.time >= A.drink.windup) {
        spawnRing(world, boss);
        if (!boss.enraged) return { recover: A.drink.punish };
        Object.assign(a, { phase: 'second', time: 0, gap: between(world, A.drink.secondRingGap) });
      } else if (a.phase === 'second' && a.time >= a.gap) {
        spawnRing(world, boss);
        return { recover: A.drink.punish };
      }
    },
  },

  charge: {
    start: () => ({ phase: 'windup', windup: A.charge.windup, angle: 0, left: 0, done: [] }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (!a.locked) {
          a.angle = angleTo(boss, target);
          const wanted = Math.max(A.charge.minLength, distance(boss, target) + A.charge.overshoot);
          const wall = wallDistance(boss, a.angle, A.charge.halfWidth);
          a.left = Math.min(wanted, wall);
          a.hitsWall = wall <= wanted;
          a.locked = a.time >= A.charge.windup - A.charge.lock;
        }
        if (a.time < A.charge.windup) return;
        a.phase = 'active';
        world.events.push({ type: 'chargeLaunch' });
      }
      const step = Math.min(a.left, A.charge.speed * dt);
      a.left -= step;
      boss.x += Math.cos(a.angle) * step;
      boss.y += Math.sin(a.angle) * step;
      hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: A.charge.halfWidth }, {
        damage: A.charge.damage, parryable: false,
      });
      if (a.left > 0) return;
      if (!a.hitsWall) return { recover: A.charge.punish };
      world.events.push({ type: 'wallSlam', x: boss.x, y: boss.y });
      return { recover: A.charge.wallStun, stunned: true };
    },
  },

  rage: {
    start: () => ({ phase: 'windup', windup: A.rage.windup, wave: 0 }),
    step(world, boss) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < A.rage.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
      }
      if (a.time >= A.rage.duration) return { recover: A.rage.punish };
      if (a.time >= a.wave * A.rage.waveEvery) {
        a.wave++;
        dropKeys(world);
        world.events.push({ type: 'keyboardSmash', x: boss.x, y: boss.y });
      }
    },
  },
};

function spawnRing(world, boss) {
  world.rings.push({ kind: 'ring', x: boss.x, y: boss.y, radius: A.drink.startRadius, thickness: A.drink.thickness, done: [] });
  world.events.push({ type: 'ring', x: boss.x, y: boss.y });
}

// One key aims at each player, so standing still is never safe. The others land at
// random, always far enough from every other circle to leave room to stand.
function dropKeys(world) {
  const { left, top, right, bottom } = CONFIG.arena;
  const r = A.rage.radius;
  const spacing = r * 2 + A.rage.gap;
  const wave = [];
  const add = (x, y) => {
    const key = { kind: 'circle', x: clamp(x, left + r, right - r), y: clamp(y, top + r, bottom - r), radius: r, time: 0, done: [] };
    if ([...world.keys, ...wave].some((k) => distance(k, key) < spacing)) return;
    wave.push(key);
  };
  for (const p of world.players) if (p.state !== 'dead') add(p.x, p.y);
  for (let tries = 0; tries < 60 && wave.length < A.rage.keysPerWave; tries++) {
    add(left + random(world) * (right - left), top + random(world) * (bottom - top));
  }
  world.keys.push(...wave);
}

// Rings and keys keep going on their own once Cameron has launched them.
export function stepHazards(world) {
  for (const ring of world.rings) {
    ring.radius += A.drink.ringSpeed * TICK;
    hitPlayers(world, ring, ring, { damage: A.drink.damage, parryable: false });
  }
  world.rings = world.rings.filter((ring) => ring.radius < 520);

  for (const key of world.keys) {
    key.time += TICK;
    if (key.time < A.rage.warning) continue;
    hitPlayers(world, key, key, { damage: A.rage.damage, parryable: false });
    world.events.push({ type: 'keyLand', x: key.x, y: key.y });
  }
  world.keys = world.keys.filter((key) => key.time < A.rage.warning);
}
