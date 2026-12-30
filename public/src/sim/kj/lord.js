// Lord Lark. First up on his balcony, behind cannons and minions, then on stilts.

import { CONFIG, TICK } from '../../config.js';
import { spawnRing } from '../attacks.js';
import { hitPlayers, inTurn, living } from '../combat.js';
import { angleDiff, angleTo, clamp, distance } from '../geometry.js';
import { between, random } from '../random.js';
import { byDistance, chooseAttack, interrupt, rest, setState, walk } from './lark.js';
import { spawnMinion } from './minions.js';
import { kickArc, stompSpot, sweepArc } from './shapes.js';
import { fireShot } from './shots.js';
import { createWall } from './wall.js';

const K = CONFIG.kj;
const A = K.attacks;
const { arena } = CONFIG;

const isLow = (boss) => boss.hp < boss.maxHp * K.lowBelow;

export function knockDown(world, boss, stay = K.downed.time) {
  interrupt(world);
  setState(boss, 'fall', { perched: false, chained: false, falls: boss.falls + 1, stay });
  world.events.push({ type: 'lordFalls', x: boss.x, y: boss.y });
}

const glide = (from, to, t) => from + (to - from) * clamp(t, 0, 1);
const hop = (t, height) => Math.sin(clamp(t, 0, 1) * Math.PI) * height;

// The balcony is as high above the floor as it is behind it.
const HIGH = arena.top - K.balcony.y;

export const lord = {
  enter(world, boss) {
    world.kj.wall = createWall(world);
    world.kj.minionWait = 0;
    Object.assign(boss, { ...K.balcony, state: 'perch', perched: true, falls: 0 });
  },

  // At 40% he comes down for good.
  phase(world, boss) {
    if (boss.enraged || boss.hp >= boss.maxHp * K.stiltsBelow) return false;
    boss.hp = Math.max(1, boss.hp);
    interrupt(world);
    setState(boss, 'mount', { enraged: true, perched: false, air: 0, stagger: 0, chained: false, from: { x: boss.x, y: boss.y }, wait: K.mount.time });
    Object.assign(world.kj.wall, { hp: 0, broken: true });
    world.events.push({ type: 'enraged' });
    return true;
  },

  weights(world, boss, target) {
    const { minions } = world.kj;
    if (boss.perched) return { cannons: 3, ...(minions.length < 2 && { minions: 3 }) };
    return { ...byDistance(world, boss, target), ...(isLow(boss) && !minions.length && { minions: 2 }) };
  },

  startle(world, boss) {
    if (!boss.perched) return false;
    knockDown(world, boss, K.downed.startle);
    return true;
  },

  states: {
    perch(world, boss, target) {
      boss.facing = angleTo(boss, target);
      if (boss.time >= boss.wait) chooseAttack(world, boss, target);
    },

    fall(world, boss) {
      const t = boss.time / K.fall.time;
      boss.y = glide(K.balcony.y, K.fall.y, t);
      boss.air = Math.max(0, HIGH * (1 - t) + hop(t, K.fall.hop));
      if (t < 1) return;
      setState(boss, 'downed', { stunned: true, criticalReady: true, air: 0, wait: boss.stay });
      world.events.push({ type: 'lordLands', x: boss.x, y: boss.y });
    },

    downed(world, boss) {
      if (boss.time < boss.wait) return;
      setState(boss, 'climb', { from: { x: boss.x, y: boss.y } });
      world.events.push({ type: 'lordClimbs', x: boss.x, y: boss.y });
    },

    // Gathers himself, then one enormous jump for such a small man
    climb(world, boss) {
      const { crouch, time, hop: height } = K.climb;
      const t = (boss.time - crouch) / (time - crouch);
      if (t <= 0) return;
      boss.x = glide(boss.from.x, K.balcony.x, t);
      boss.y = glide(boss.from.y, K.balcony.y, t);
      boss.air = Math.max(0.1, HIGH * t + hop(t, height));
      if (t < 1) return;
      Object.assign(boss, { perched: true, air: 0 });
      world.kj.wall = createWall(world, boss.falls);
      rest(world, boss);
    },

    mount(world, boss) {
      const t = boss.time / Math.min(0.6, boss.wait);
      boss.y = glide(boss.from.y, Math.max(boss.from.y, K.mount.y), t);
      if (boss.time < boss.wait) return;
      boss.stilts = true;
      world.events.push({ type: 'stiltsOn', x: boss.x, y: boss.y });
      rest(world, boss);
    },

    kneel(world, boss) {
      if (boss.time < CONFIG.boss.stagger.duration) return;
      setState(boss, 'mount', { from: { x: boss.x, y: boss.y }, wait: K.mount.again });
    },
  },

  attacks: {
    // One after the other, each with a marker of its own
    cannons: {
      start: (world, boss) => ({ phase: 'windup', windup: A.cannons.windup, fired: 0, shots: Math.min(A.cannons.most, A.cannons.count + boss.falls * A.cannons.perFall), last: -1 }),
      step(world, boss, target) {
        const a = boss.attack;
        if (a.phase === 'windup' && a.time >= a.windup) Object.assign(a, { phase: 'active', time: 0 });
        if (a.phase === 'windup') return;
        if (a.fired < a.shots) {
          if (a.time >= a.fired * A.cannons.every) loadCannon(world, a, inTurn(world, target, a.fired++));
        } else if (!world.kj.cannons.length) return { recover: A.cannons.punish };
      },
    },

    minions: {
      start: (world, boss) => ({ phase: 'windup', windup: A.minions.windup, sent: 0, count: A.minions.count + Math.min(2, boss.falls) * A.minions.perFall + living(world).length - 1 }),
      step(world, boss) {
        const a = boss.attack;
        if (a.time < a.windup + a.sent * A.minions.every) return;
        a.phase = 'active';
        if (a.sent++ < a.count) spawnMinion(world);
        else return { recover: A.minions.punish };
      },
    },

    // Up close he kicks you. From afar he kicks a cannonball at you.
    kick: {
      start(world, boss, target) {
        const punt = distance(boss, target) > A.kick.puntFrom;
        return {
          phase: 'windup', windup: punt ? A.kick.puntWindup : A.kick.windup, angle: angleTo(boss, target),
          punt, hits: punt ? A.kick.punts : isLow(boss) ? A.kick.lowKicks : A.kick.kicks, index: 0, done: [],
        };
      },
      step(world, boss, target, dt) {
        const a = boss.attack;
        const prey = a.punt ? inTurn(world, target, a.index) : target;
        if (a.phase === 'windup') {
          if (a.time < a.windup - (a.punt ? A.kick.puntLock : A.kick.lock)) {
            const turn = (a.punt ? Infinity : A.kick.turnSpeed * dt);
            a.angle += clamp(angleDiff(angleTo(boss, prey), a.angle), -turn, turn);
            if (!a.punt && distance(boss, target) > 34) walk(boss, a.angle, A.kick.stepSpeed * dt);
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y });
          if (a.punt) {
            fireShot(world, 'cannonball', boss, a.angle, { height: 10 });
            world.events.push({ type: 'cannonFire', punt: true, x: boss.x, y: boss.y, angle: a.angle });
          }
        }
        if (!a.punt) hitPlayers(world, a, kickArc(boss), { damage: A.kick.damage, parryable: true, staggerOnParry: A.kick.stagger });
        if (a.time < A.kick.active) return;
        if (++a.index >= a.hits) return { recover: A.kick.punish };
        const held = a.index === a.hits - 1 && !a.punt && random(world) < A.kick.heldChance;
        Object.assign(a, { phase: 'windup', time: 0, windup: a.punt ? A.kick.puntNext : held ? A.kick.heldWindup : A.kick.nextWindup });
      },
    },

    stomp: {
      start: (world, boss) => ({ phase: 'windup', windup: A.stomp.windup, index: 0, done: [], stomps: isLow(boss) ? A.stomp.lowStomps : A.stomp.stomps }),
      step(world, boss) {
        const a = boss.attack;
        if (a.time < a.windup) return;
        world.events.push({ type: 'stiltStomp', x: boss.x, y: boss.y });
        hitPlayers(world, a, stompSpot(boss), { damage: A.stomp.damage, parryable: false });
        // The ring starts at the edge of the circle, for whoever was not in it.
        Object.assign(spawnRing(world, boss), { radius: A.stomp.radius, done: [...a.done] });
        if (++a.index >= a.stomps) return { recover: A.stomp.punish };
        Object.assign(a, { time: 0, windup: between(world, A.stomp.gap), done: [] });
      },
    },

    // Half a circle in front of him, then the other half. Behind him is safe, for a moment.
    sweep: {
      start: (world, boss, target) => ({
        phase: 'windup', windup: A.sweep.windup, angle: angleTo(boss, target), index: 0, done: [],
        sweeps: isLow(boss) ? A.sweep.lowSweeps : A.sweep.sweeps,
      }),
      step(world, boss) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y });
        }
        hitPlayers(world, a, sweepArc(boss), { damage: A.sweep.damage, parryable: false });
        if (a.time < A.sweep.active) return;
        if (++a.index >= a.sweeps) return { recover: A.sweep.punish };
        Object.assign(a, { phase: 'windup', time: 0, windup: A.sweep.nextWindup, angle: a.angle + Math.PI });
      },
    },
  },
};

// Never the same cannon twice in a row
function loadCannon(world, a, prey) {
  let index = Math.floor(random(world) * (K.cannonsAt.length - (a.last < 0 ? 0 : 1)));
  if (a.last >= 0 && index >= a.last) index++;
  a.last = index;
  const cannon = { index, time: 0, windup: A.cannons.aim, angle: 0, x: 0, y: 0, prey: prey.id };
  aim(cannon, prey);
  world.kj.cannons.push(cannon);
}

const aim = (cannon, prey) =>
  Object.assign(cannon, { x: prey.x, y: prey.y, angle: angleTo({ x: K.cannonsAt[cannon.index], y: arena.top }, prey) });

export function stepCannons(world) {
  const { kj } = world;
  for (const cannon of kj.cannons) {
    cannon.time += TICK;
    const prey = world.players.find((p) => p.id === cannon.prey);
    if (prey && cannon.time < cannon.windup - A.cannons.lock) aim(cannon, prey);
    if (cannon.time < cannon.windup) continue;
    const from = { x: K.cannonsAt[cannon.index], y: arena.top };
    fireShot(world, 'cannonball', from, cannon.angle);
    world.events.push({ type: 'cannonFire', index: cannon.index, ...from, angle: cannon.angle });
  }
  kj.cannons = kj.cannons.filter((cannon) => cannon.time < cannon.windup);
}
