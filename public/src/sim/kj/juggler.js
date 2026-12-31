// The Amazing Lark. Everything he throws bounces, and all of it can be sent back. Near the end Santa brings
// him a keyboard, and he plays the rest of the show from the back wall.

import { CONFIG, TICK } from '../../config.js';
import { hitPlayers, inTurn, living } from '../combat.js';
import { angleTo, clamp, distance, wallDistance } from '../geometry.js';
import { between, random } from '../random.js';
import { throwAt } from './grenades.js';
import { byDistance, interrupt, rest, setState } from '../guest.js';
import { keyStrip } from './shapes.js';
import { fireShot } from './shots.js';

const K = CONFIG.kj;
const A = K.attacks;
const { arena } = CONFIG;

const ballsOut = (world) => world.kj.shots.filter((shot) => shot.state === 'out').length;

export const juggler = {
  phase(world, boss) {
    if (boss.state === 'santa') return true;
    if (!boss.enraged && boss.hp < boss.maxHp * K.enragedBelow) {
      boss.enraged = true;
      world.events.push({ type: 'enraged' });
    }
    // Santa waits for a rush to end, unless that would be too late.
    if (boss.piano || boss.hp >= boss.maxHp * K.santa.below || (world.slowTicks > 0 && boss.hp > 0)) return false;
    boss.hp = Math.max(boss.hp, boss.maxHp * K.santa.least);
    interrupt(world);
    setState(boss, 'santa', { stagger: 0, chained: false, skips: [] });
    world.events.push({ type: 'santa', x: boss.x, y: boss.y });
    return true;
  },

  weights(world, boss, target) {
    const out = ballsOut(world);
    if (boss.piano) return { ...(out < 3 && { piano: 3 }), ...(out < 2 && { scale: 2 }) };
    const weights = byDistance(world, boss, target);
    if (out > 2) for (const name of ['ride', 'pins', 'five']) delete weights[name];
    if (out > 4) delete weights.throw;
    return weights;
  },

  states: {
    santa(world, boss) {
      boss.sinceHit = 0;
      const skipped = living(world).every((p) => boss.skips.includes(p.id));
      if (boss.time < K.santa.time && !skipped) return;
      Object.assign(boss, { x: K.piano.x, y: K.piano.y, facing: Math.PI / 2, perched: true, piano: true });
      world.events.push({ type: 'santaOver', skipped, x: boss.x, y: boss.y });
      rest(world, boss, K.piano.pause);
    },
  },

  attacks: {
    // The last one comes off a wall once he is in the mood.
    throw: {
      start: (world, boss, target) => ({
        phase: 'windup', windup: A.throw.windup, thrown: 0, angle: angleTo(boss, target),
        count: boss.enraged ? A.throw.enragedCount : A.throw.count,
      }),
      step(world, boss, target) {
        const a = boss.attack;
        const prey = inTurn(world, target, a.thrown);
        const trick = boss.enraged && a.thrown === a.count - 1;
        if (!windUp(a, A.throw, () => { a.angle = angleTo(boss, trick ? offTheWall(boss, prey) : prey); })) return;
        throwBall(world, boss, a.angle, { color: a.thrown });
        if (++a.thrown >= a.count) return { recover: A.throw.punish };
      },
    },

    // One after the other, in a steady rhythm. Send all of them back for an encore.
    five: {
      start(world, boss, target) {
        world.kj.volley = { id: world.nextId++, returned: 0 };
        return { phase: 'windup', windup: A.five.windup, thrown: 0, count: A.five.count, angle: angleTo(boss, target) };
      },
      step(world, boss, target) {
        const a = boss.attack;
        if (!windUp(a, A.five, () => { a.angle = angleTo(boss, inTurn(world, target, a.thrown)); })) return;
        throwBall(world, boss, a.angle, { color: a.thrown, volley: world.kj.volley?.id ?? 0, bounces: 0 });
        if (++a.thrown >= a.count) return { recover: A.five.punish };
      },
    },

    // From wall to wall, and in the end he falls off.
    ride: {
      start: (world, boss) => ({
        phase: 'windup', windup: A.ride.windup, angle: 0, left: 0, index: 0, done: [], legs: boss.enraged ? A.ride.enragedLegs : A.ride.legs,
      }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          if (!a.locked) {
            a.angle = angleTo(boss, inTurn(world, target, a.index));
            a.left = wallDistance(boss, a.angle, A.ride.halfWidth);
            a.locked = a.time >= a.windup - A.ride.lock;
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'rideLaunch', x: boss.x, y: boss.y, index: a.index });
        }
        const step = Math.min(a.left, A.ride.speed * dt);
        a.left -= step;
        boss.x += Math.cos(a.angle) * step;
        boss.y += Math.sin(a.angle) * step;
        hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: A.ride.halfWidth }, { damage: A.ride.damage, parryable: false });
        if (a.left > 0) return;
        world.events.push({ type: 'wallSlam', x: boss.x, y: boss.y });
        if (++a.index >= a.legs) return { recover: A.ride.bow, stunned: true };
        Object.assign(a, { phase: 'windup', time: 0, windup: A.ride.nextWindup, locked: false });
      },
    },

    pins: {
      start: (world, boss) => ({ phase: 'windup', windup: A.pins.windup, wave: 0, waves: boss.enraged ? A.pins.enragedWaves : A.pins.waves }),
      step(world, boss) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
        }
        if (a.wave >= a.waves) return world.kj.grenades.length ? undefined : { recover: A.pins.punish };
        if (a.time < a.wave * A.pins.every) return;
        a.wave++;
        throwPins(world, boss);
      },
    },

    // A ball or a note for every key he hits
    piano: {
      start: () => ({ phase: 'windup', windup: A.piano.windup, played: 0 }),
      step(world, boss, target) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
        }
        if (a.time < a.played * A.piano.every) return;
        if (a.played >= A.piano.notes) return { recover: A.piano.punish };
        const n = a.played++;
        const index = Math.floor(random(world) * K.keys);
        const from = { x: K.piano.x + ((index + 0.5) / K.keys - 0.5) * K.piano.width, y: arena.top + 8 };
        world.events.push({ type: 'pianoNote', index, ...from });
        if (ballsOut(world) >= A.piano.most) return;
        // Every third one is meant for the walls first
        const angle = angleTo(from, inTurn(world, target, n)) + (n % 3 === 2 ? (random(world) < 0.5 ? -1 : 1) * A.piano.spread : 0);
        fireShot(world, n % 2 ? 'note' : 'ball', from, clamp(angle, 0.25, Math.PI - 0.25), { color: n % 5, height: 16 });
      },
    },

    // The floor is his keyboard.
    scale: {
      start: (world) => ({ phase: 'windup', windup: A.scale.windup, chord: random(world) < A.scale.chordChance, up: random(world) < 0.5 }),
      step(world, boss) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
          for (let i = 0; i < K.keys; i++) {
            if (!a.chord) press(world, a.up ? i : K.keys - 1 - i, i * A.scale.step);
            else for (let n = 0; n < A.scale.chords; n++) if ((i + n + (a.up ? 1 : 0)) % 2) press(world, i, n * A.scale.chordGap);
          }
        }
        if (!world.kj.keys.length) return { recover: A.scale.punish };
      },
    },
  },
};

// Counts down to the next throw, in `windup` or between two of them. He stops aiming just before it.
function windUp(a, { every, lock }, aim) {
  const due = a.phase === 'windup' ? a.windup : every;
  if (a.time < due - lock) aim();
  if (a.time < due) return false;
  Object.assign(a, { phase: 'active', time: 0 });
  return true;
}

function throwBall(world, boss, angle, extra) {
  fireShot(world, 'ball', boss, angle, extra);
  world.events.push({ type: 'ballThrow', x: boss.x, y: boss.y, color: extra.color });
}

// Where to aim to reach him with one bounce: at his mirror image behind the nearest side wall
function offTheWall(boss, prey) {
  const wall = prey.x > CONFIG.screen.width / 2 ? arena.right - K.shots.ball.radius : arena.left + K.shots.ball.radius;
  return { x: 2 * wall - prey.x, y: prey.y };
}

// One for every player, the others anywhere with room to stand in between
function throwPins(world, boss) {
  const { radius: r, gap, perWave, air } = A.pins;
  const goals = [];
  const add = (x, y) => {
    const goal = { x: clamp(x, arena.left + r, arena.right - r), y: clamp(y, arena.top + r, arena.bottom - r) };
    if ([...world.kj.grenades.map((g) => g.to), ...goals].every((g) => distance(g, goal) >= r * 2 + gap)) goals.push(goal);
  };
  for (const p of living(world)) add(p.x, p.y);
  for (let tries = 0; tries < 30 && goals.length < perWave + living(world).length - 1; tries++) {
    add(between(world, [arena.left, arena.right]), between(world, [arena.top, arena.bottom]));
  }
  for (const goal of goals) throwAt(world, 'pin', boss, goal, { air, fuse: 0, radius: r });
  world.events.push({ type: 'ballThrow', x: boss.x, y: boss.y, color: 0 });
}

const press = (world, index, delay) => world.kj.keys.push({ index, time: -delay, warning: A.scale.warning, done: [] });

export function stepKeys(world) {
  const { kj } = world;
  for (const key of kj.keys) {
    key.time += TICK;
    if (key.time < key.warning) continue;
    const strip = keyStrip(key);
    hitPlayers(world, key, strip, { damage: A.scale.damage, parryable: false });
    world.events.push({ type: 'keyStrike', index: key.index, x: strip.x, y: (arena.top + arena.bottom) / 2 });
  }
  kj.keys = kj.keys.filter((key) => key.time < key.warning);
}
