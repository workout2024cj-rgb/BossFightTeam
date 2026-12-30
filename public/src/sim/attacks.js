// Every attack a boss can make. CONFIG.fights says who uses which. Each has `start`, which returns its state, and `step`, which
// runs once per tick and returns { recover, stunned } when the attack is over.
// `dt` is already sped up when he is enraged or in diva mode.

import { CONFIG, TICK } from '../config.js';
import { bossSpeed } from './boss.js';
import { addDrama, bonkBoss, hitPlayers } from './combat.js';
import { spawnCats } from './cats.js';
import { angleDiff, angleTo, clamp, distance, wallDistance } from './geometry.js';
import { between, random } from './random.js';
import { createSpotlight, driftSpotlight, hurtOutsideLight } from './spotlight.js';

const B = CONFIG.boss;
const A = B.attacks;

export const micArc = (boss) =>
  ({ kind: 'arc', x: boss.x, y: boss.y, range: A.mic.range, angle: boss.attack.angle, halfAngle: A.mic.halfAngle });

export const entranceLane = (boss) =>
  ({ kind: 'lane', x: boss.x, y: boss.y, angle: boss.attack.angle, length: boss.attack.left, halfWidth: A.entrance.halfWidth });

export const pounceSpot = (boss) =>
  ({ kind: 'circle', x: boss.attack.x, y: boss.attack.y, radius: A.pounce.radius });

export const outsideFrame = ({ x, y }) =>
  ({ kind: 'outside', x, y, halfWidth: A.photo.halfWidth, halfHeight: A.photo.halfHeight });

// Sometimes he holds the moment. The marker stays up, so watch it rather than count.
const dramaticWindup = (world, { windup, dramaticWindup: long, pauseChance }) =>
  (random(world) < pauseChance ? long : windup);

export const ATTACKS = {
  mic: {
    start: (world, boss, target) => ({
      phase: 'windup',
      windup: A.mic.windup,
      angle: angleTo(boss, target),
      hits: random(world) < A.mic.threeHitChance ? 3 : 2,
      index: 0,
      done: [],
    }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup - A.mic.lock) {
          const turn = A.mic.turnSpeed * dt;
          a.angle += clamp(angleDiff(angleTo(boss, target), a.angle), -turn, turn);
          if (distance(boss, target) > 34) {
            boss.x += Math.cos(a.angle) * A.mic.stepSpeed * dt;
            boss.y += Math.sin(a.angle) * A.mic.stepSpeed * dt;
          }
        }
        if (a.time >= a.windup) {
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing' });
        }
      }
      if (a.phase === 'active') {
        hitPlayers(world, a, micArc(boss), {
          damage: A.mic.damage, parryable: true, staggerOnParry: B.stagger.parry,
        });
        if (a.time >= A.mic.active) {
          a.index++;
          if (a.index >= a.hits) return { recover: A.mic.punish };
          const delayed = a.index === 2 && random(world) < A.mic.delayChance;
          Object.assign(a, { phase: 'windup', time: 0, windup: delayed ? A.mic.delayedWindup : A.mic.nextWindup });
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

  note: {
    start: (world) => ({ phase: 'windup', windup: dramaticWindup(world, A.note) }),
    step(world, boss) {
      const a = boss.attack;
      if (a.phase === 'windup' && a.time >= a.windup) {
        spawnRing(world, boss);
        if (!boss.enraged) return { recover: A.note.punish };
        Object.assign(a, { phase: 'second', time: 0, gap: between(world, A.note.secondRingGap) });
      } else if (a.phase === 'second' && a.time >= a.gap) {
        spawnRing(world, boss);
        return { recover: A.note.punish };
      }
    },
  },

  entrance: {
    start: (world) => ({ phase: 'windup', windup: dramaticWindup(world, A.entrance), angle: 0, left: 0, done: [] }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (!a.locked) {
          a.angle = angleTo(boss, target);
          const wanted = Math.max(A.entrance.minLength, distance(boss, target) + A.entrance.overshoot);
          const wall = wallDistance(boss, a.angle, A.entrance.halfWidth);
          a.left = Math.min(wanted, wall);
          a.hitsWall = wall <= wanted;
          a.locked = a.time >= a.windup - A.entrance.lock;
        }
        if (a.time < a.windup) return;
        a.phase = 'active';
        world.events.push({ type: 'entranceLaunch' });
      }
      const step = Math.min(a.left, A.entrance.speed * dt);
      a.left -= step;
      boss.x += Math.cos(a.angle) * step;
      boss.y += Math.sin(a.angle) * step;
      hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: A.entrance.halfWidth }, {
        damage: A.entrance.damage, parryable: false,
      });
      if (a.left > 0) return;
      if (!a.hitsWall) return { recover: A.entrance.punish };
      world.events.push({ type: 'wallSlam', x: boss.x, y: boss.y });
      return { recover: A.entrance.wallStun, stunned: true };
    },
  },

  sandbags: {
    start: () => ({ phase: 'windup', windup: A.sandbags.windup, wave: 0 }),
    step(world, boss) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < A.sandbags.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
      }
      if (a.time >= A.sandbags.duration) return { recover: A.sandbags.punish };
      if (a.time >= a.wave * A.sandbags.waveEvery) {
        a.wave++;
        dropSandbags(world);
        world.events.push({ type: 'sandbagDrop', x: boss.x, y: boss.y });
      }
    },
  },

  monologue: {
    start(world, boss, target, speed) {
      world.spotlight = createSpotlight(world, boss, speed);
      return { phase: 'windup', windup: world.spotlight.windup, offence: 0 };
    },
    step(world, boss, target, dt) {
      const a = boss.attack;
      const light = world.spotlight;
      light.time += dt;
      if (a.phase === 'windup') {
        if (distance(boss, light) > A.monologue.stageDistance) {
          const angle = angleTo(boss, light);
          boss.x += Math.cos(angle) * A.monologue.strideSpeed * dt;
          boss.y += Math.sin(angle) * A.monologue.strideSpeed * dt;
        }
        if (a.time >= a.windup) Object.assign(a, { phase: 'active', time: 0 });
        return;
      }
      if (a.offence >= A.monologue.interruptDamage) {
        world.spotlight = null;
        world.events.push({ type: 'monologueInterrupted', x: boss.x, y: boss.y });
        return { recover: A.monologue.interruptStun, stunned: true };
      }
      if (a.time >= A.monologue.duration) {
        world.spotlight = null;
        world.events.push({ type: 'monologueFinished', x: boss.x, y: boss.y });
        return { recover: A.monologue.punish };
      }
      driftSpotlight(world, boss);
      hurtOutsideLight(world);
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

  pounce: {
    start: (world, boss, target) => ({
      phase: 'windup', windup: A.pounce.windup, x: target.x, y: target.y, index: 0, done: [],
      leaps: boss.enraged ? A.pounce.enragedLeaps : A.pounce.leaps,
    }),
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup - A.pounce.lock) Object.assign(a, { x: target.x, y: target.y });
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
      Object.assign(a, { phase: 'windup', time: 0, windup: A.pounce.nextWindup, x: target.x, y: target.y });
    },
  },

  photo: {
    start(world, boss, target) {
      return { phase: 'windup', windup: placeFrame(world, boss, target, A.photo.windup), index: 0, done: [], shots: boss.enraged ? A.photo.enragedShots : A.photo.shots };
    },
    step(world, boss, target) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        world.frame.progress = Math.min(1, a.time / a.windup);
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0, done: [] });
        world.events.push({ type: 'photoFlash', x: world.frame.x, y: world.frame.y });
        hitPlayers(world, a, outsideFrame(world.frame), { damage: A.photo.damage, parryable: false, from: boss });
      }
      if (a.time < A.photo.active) return;
      world.frame = null;
      if (++a.index >= a.shots) return { recover: A.photo.punish };
      Object.assign(a, { phase: 'windup', time: 0, windup: placeFrame(world, boss, target, A.photo.nextWindup) });
    },
  },
};

// Never where the player already stands, always near enough to walk to. Players who are
// far apart get more time to reach it. Returns the wind-up.
function placeFrame(world, boss, target, windup) {
  const { halfWidth, halfHeight, reach } = A.photo;
  const { left, top, right, bottom } = CONFIG.arena;
  let best = null;
  for (let i = 0; i < 12; i++) {
    const angle = random(world) * Math.PI * 2;
    const far = between(world, reach);
    const spot = {
      x: clamp(target.x + Math.cos(angle) * far, left + halfWidth + 4, right - halfWidth - 4),
      y: clamp(target.y + Math.sin(angle) * far, top + halfHeight + 4, bottom - halfHeight - 4),
      progress: 0,
    };
    if (!best || distance(spot, target) > distance(best, target)) best = spot;
    if (distance(spot, target) >= reach[0]) break;
  }
  world.frame = best;
  const others = world.players.filter((p) => p.state !== 'dead' && p !== target);
  const furthest = Math.max(0, ...others.map((p) => distance(p, best) - halfHeight));
  return Math.max(windup, (furthest / CONFIG.player.walkSpeed + A.photo.reaction) * bossSpeed(boss));
}

function spawnRing(world, boss) {
  world.rings.push({ kind: 'ring', x: boss.x, y: boss.y, radius: A.note.startRadius, thickness: A.note.thickness, done: [] });
  world.events.push({ type: 'ring', x: boss.x, y: boss.y });
}

// One sandbag aims at each player, so standing still is never safe. The others land at
// random, always far enough from every other circle to leave room to stand.
function dropSandbags(world) {
  const { left, top, right, bottom } = CONFIG.arena;
  const r = A.sandbags.radius;
  const spacing = r * 2 + A.sandbags.gap;
  const wave = [];
  const add = (x, y) => {
    const bag = { kind: 'circle', x: clamp(x, left + r, right - r), y: clamp(y, top + r, bottom - r), radius: r, time: 0, done: [] };
    if ([...world.sandbags, ...wave].some((k) => distance(k, bag) < spacing)) return;
    wave.push(bag);
  };
  for (const p of world.players) if (p.state !== 'dead') add(p.x, p.y);
  for (let tries = 0; tries < 60 && wave.length < A.sandbags.perWave; tries++) {
    add(left + random(world) * (right - left), top + random(world) * (bottom - top));
  }
  world.sandbags.push(...wave);
}

// Rings and sandbags keep going on their own once Cameron has launched them.
export function stepHazards(world) {
  for (const ring of world.rings) {
    ring.radius += A.note.ringSpeed * TICK;
    hitPlayers(world, ring, ring, { damage: A.note.damage, parryable: false });
  }
  world.rings = world.rings.filter((ring) => ring.radius < 520);

  for (const bag of world.sandbags) {
    bag.time += TICK;
    if (bag.time < A.sandbags.warning) continue;
    hitPlayers(world, bag, bag, { damage: A.sandbags.damage, parryable: false });
    bonkBoss(world, bag);
    world.events.push({ type: 'sandbagLand', x: bag.x, y: bag.y });
  }
  world.sandbags = world.sandbags.filter((bag) => bag.time < A.sandbags.warning);
}
