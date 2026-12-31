// Stage one. He is a donkey, and very proud of it. His own attacks are the best weapon against him.

import { CONFIG, TICK } from '../../config.js';
import { spawnRing } from '../attacks.js';
import { hitPlayers, inTurn } from '../combat.js';
import { angleDiff, angleTo, clamp, distance, keepInArena } from '../geometry.js';
import { byDistance, clearGuest, interrupt, rest, setState, walk } from '../guest.js';
import { random } from '../random.js';
import { aimDash, nextDash, runDash, startDash } from './dash.js';
import { throwShot } from './hazards.js';
import { kickArc } from './shapes.js';

const M = CONFIG.mi;
const A = M.attacks;
const { arena } = CONFIG;

export const enrage = (world, boss, below = M.enragedBelow) => {
  if (boss.enraged || boss.hp >= boss.maxHp * below) return false;
  boss.enraged = true;
  world.events.push({ type: 'enraged' });
  return true;
};

export const donkey = {
  enter(world, boss) { boss.wait = 1.6; },
  phase(world, boss) { enrage(world, boss); return false; },

  weights(world, boss, target) {
    const weights = byDistance(world, boss, target);
    if (boss.hp > boss.maxHp * 0.92) delete weights.sit;
    return weights;
  },

  states: {
    downed(world, boss) { if (boss.time >= boss.wait) rest(world, boss); },
    eat(world, boss) { if (boss.time >= M.carrot.eat) rest(world, boss); },

    // A parry turned his own kick against him.
    slide(world, boss) {
      const { drag, wallStun, stun } = M.slide;
      boss.x += boss.vx * TICK;
      boss.y += boss.vy * TICK;
      boss.vx *= drag;
      boss.vy *= drag;
      const [x, y] = [boss.x, boss.y];
      keepInArena(boss, CONFIG.boss.bodyRadius);
      const hitWall = x !== boss.x || y !== boss.y;
      if (!hitWall && boss.time < 0.55) return;
      if (hitWall) world.events.push({ type: 'wallSlam', x: boss.x, y: boss.y });
      setState(boss, 'recover', { wait: hitWall ? wallStun : stun, stunned: true, chained: false });
    },
  },

  attacks: {
    // He turns his back on you. That is not a good sign.
    backkick: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.backkick.windup, angle: angleTo(boss, target), index: 0, hits: boss.enraged ? A.backkick.enragedKicks : A.backkick.kicks, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const K = A.backkick;
        if (a.phase === 'windup') {
          if (a.time < a.windup - K.lock) {
            const turn = K.turnSpeed * dt;
            a.angle += clamp(angleDiff(angleTo(boss, target), a.angle), -turn, turn);
            if (distance(boss, target) > 36) walk(boss, a.angle, K.stepSpeed * dt);
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y });
        }
        const [parrier] = hitPlayers(world, a, kickArc(boss), { damage: K.damage, parryable: true, staggerOnParry: K.stagger });
        if (parrier) return pushOff(world, boss, parrier);
        if (a.time < K.active) return;
        if (++a.index >= a.hits) return { recover: K.punish };
        const held = a.index === a.hits - 1 && random(world) < K.heldChance;
        Object.assign(a, { phase: 'windup', time: 0, windup: held ? K.heldWindup : K.nextWindup });
      },
    },

    // Only the back wall is his barn. He knows it. He always forgets it.
    stampede: {
      start: (world, boss) => startDash('stampede', { runs: boss.enraged ? A.stampede.enragedRuns : A.stampede.runs }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          aimDash(boss, inTurn(world, target, a.index));
          if (a.time < a.windup) return;
          a.phase = 'active';
          world.events.push({ type: 'gallop', x: boss.x, y: boss.y, angle: a.angle });
        }
        if (!runDash(world, boss, dt).arrived) return;
        world.events.push({ type: 'wallSlam', x: boss.x, y: boss.y });
        if (boss.y < arena.top + A.stampede.halfWidth + 6) {
          clearGuest(world);
          setState(boss, 'downed', { wait: M.stuck, stunned: true, criticalReady: true, chained: false });
          world.events.push({ type: 'barnStuck', x: boss.x, y: boss.y });
          return { recover: 0 };
        }
        if (++a.index >= a.runs) return { recover: A.stampede.bump, stunned: true };
        nextDash(a, 'stampede');
      },
    },

    heehaw: { start: (world, boss) => startCall(world, boss, 'heehaw'), step: (world, boss) => stepCall(world, boss, 'heehaw') },

    // Kicked your way. A parry sends one home.
    bales: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.bales.windup, angle: angleTo(boss, target), thrown: 0, count: boss.enraged ? A.bales.enragedCount : A.bales.count }),
      step: (world, boss, target) => volley(world, boss, target, 'bales', 'bale'),
    },

    // Nope. Not moving. Everything from the front bounces off.
    sit: {
      start: (world, boss, target) => {
        const side = target.x < 240 ? 1 : -1;
        const spot = { x: clamp(boss.x + side * 90, arena.left + 24, arena.right - 24), y: clamp(boss.y + (boss.y < 150 ? 60 : -60), arena.top + 24, arena.bottom - 24) };
        world.mi.carrot = { ...spot, state: 'lying', time: 0 };
        return { phase: 'windup', windup: A.sit.windup, angle: angleTo(boss, target), offence: 0 };
      },
      step(world, boss, target, dt) {
        const a = boss.attack;
        const turn = A.sit.turnSpeed * dt;
        a.angle += clamp(angleDiff(angleTo(boss, target), a.angle), -turn, turn);
        if (a.offence >= A.sit.offence * world.toughness) {
          world.mi.carrot = null;
          world.events.push({ type: 'stoodUp', x: boss.x, y: boss.y });
          return { recover: A.sit.stun, stunned: true };
        }
        if (a.time < a.windup) return;
        boss.hp = Math.min(boss.maxHp, boss.hp + A.sit.heal * world.toughness);
        world.mi.carrot = null;
        world.events.push({ type: 'napped', x: boss.x, y: boss.y });
        return { recover: 0.3 };
      },
    },
  },
};

function pushOff(world, boss, parrier) {
  const angle = angleTo(parrier, boss);
  const { speed, damage } = M.slide;
  boss.hp = Math.max(1, boss.hp - damage);
  interrupt(world);
  setState(boss, 'slide', { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, chained: false });
  world.events.push({ type: 'kickedAway', x: boss.x, y: boss.y, angle });
  return { recover: 0 };
}

export const offendDonkey = (world, amount) => { world.boss.attack.offence += amount * A.sit.behind; };

// One after the other, each aimed anew
export function volley(world, boss, target, name, kind, from = boss) {
  const a = boss.attack;
  const { every, lock, punish } = A[name];
  const due = a.phase === 'windup' ? a.windup : every;
  if (a.time < due - lock) a.angle = angleTo(from, inTurn(world, target, a.thrown));
  if (a.time < due) return;
  Object.assign(a, { phase: 'active', time: 0 });
  throwShot(world, kind, from, a.angle);
  world.events.push({ type: 'miThrow', kind, x: from.x, y: from.y, angle: a.angle });
  if (++a.thrown >= a.count) return { recover: punish };
}

// HEE does nothing. HAW does. Nobody knows how many there will be, him included.
export function startCall(world, boss, name) {
  const { windup, most, haws, enragedHaws } = A[name];
  return { phase: 'windup', windup, call: 'breath', hees: 1 + Math.floor(random(world) * most), said: 0, index: 0, count: boss.enraged || boss.encore ? enragedHaws : haws };
}

export function stepCall(world, boss, name) {
  const a = boss.attack;
  const C = A[name];
  if (a.time < a.windup) return;
  a.time = 0;
  if (a.call === 'haw') {
    spawnRing(world, boss);
    world.events.push({ type: 'haw', x: boss.x, y: boss.y });
    if (++a.index >= a.count) return { recover: C.punish };
    Object.assign(a, { hees: Math.floor(random(world) * (C.most + 1)), said: 0 });
  }
  if (a.said < a.hees) {
    a.said++;
    Object.assign(a, { call: 'hee', windup: C.beat });
    world.events.push({ type: 'hee', x: boss.x, y: boss.y });
  } else Object.assign(a, { call: 'haw', windup: C.haw });
}

// It lies there while he sits. Walk over it to throw it to him.
export function stepCarrot(world) {
  const { mi, boss } = world;
  const { carrot } = mi;
  if (!carrot) return;
  carrot.time += TICK;
  if (carrot.state === 'lying') {
    if (boss.attack?.name !== 'sit') { mi.carrot = null; return; }
    const p = world.players.find((q) => q.state !== 'dead' && distance(q, carrot) < M.carrot.pickup);
    if (!p || carrot.time < M.carrot.after) return;
    Object.assign(carrot, { state: 'flying', time: 0, from: { x: carrot.x, y: carrot.y }, by: p.id });
    world.events.push({ type: 'carrotThrown', player: p.id, x: carrot.x, y: carrot.y });
    return;
  }
  const t = Math.min(1, carrot.time / M.carrot.air);
  Object.assign(carrot, { x: carrot.from.x + (boss.x - carrot.from.x) * t, y: carrot.from.y + (boss.y - carrot.from.y) * t });
  if (t < 1) return;
  mi.carrot = null;
  if (boss.hp <= 0 || boss.stunned) return;
  setState(boss, 'eat', { stunned: true, chained: false });
  world.events.push({ type: 'carrotEaten', x: boss.x, y: boss.y });
}
