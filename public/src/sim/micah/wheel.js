// Stage two. It's not a skateboard. He never stands still, and every trick costs battery.

import { CONFIG, TICK } from '../../config.js';
import { spawnRing } from '../attacks.js';
import { hitPlayers, inTurn } from '../combat.js';
import { angleDiff, angleTo, clamp, distance } from '../geometry.js';
import { byDistance, chooseAttack, interrupt, rest, setState, walk } from '../guest.js';
import { aimDash, nextDash, runDash, startDash } from './dash.js';
import { inRoom, lightSpark } from './hazards.js';
import { landing } from './shapes.js';

const M = CONFIG.mi;
const A = M.attacks;

// Rolls round the target in long curves
function roll(world, boss, target, dt, pace = 1) {
  const { speed, turn, near } = M.cruise;
  const toward = angleTo(boss, target);
  const gap = distance(boss, target);
  // Past him, never at him; and back towards the middle near a wall
  const middle = { x: 240, y: 154 };
  const edge = Math.max(Math.abs(boss.x - 240) / 224, Math.abs(boss.y - 154) / 90);
  const wish = edge > 0.8 ? angleTo(boss, middle) : toward + boss.strafe * (gap > near * 1.6 ? 0.55 : gap > near ? 1.25 : 1.9);
  boss.heading += clamp(angleDiff(wish, boss.heading), -turn * dt * (edge > 0.8 ? 2 : 1), turn * dt * (edge > 0.8 ? 2 : 1));
  walk(boss, boss.heading, speed * pace * dt);
  boss.facing = boss.heading;
}

export function use(world, amount) {
  const { boss } = world;
  const before = boss.battery;
  boss.battery = Math.max(0, before - amount);
  if (before > M.battery.low && boss.battery <= M.battery.low) world.events.push({ type: 'lowBattery', x: boss.x, y: boss.y });
}

// Nobody ever sees it, except this time.
function nosedive(world, boss) {
  interrupt(world);
  setState(boss, 'crashed', { stunned: true, criticalReady: true, chained: false, battery: 0, wait: M.battery.crash });
  world.events.push({ type: 'nosedive', x: boss.x, y: boss.y, angle: boss.heading });
}

export const wheel = {
  enter(world, boss) { Object.assign(boss, { battery: M.battery.max, heading: Math.PI / 2, wait: 1.6, flipped: false }); },

  phase(world, boss) {
    if (boss.flipped || boss.hp >= boss.maxHp * M.backflip.below) return false;
    boss.hp = Math.max(1, boss.hp);
    interrupt(world);
    setState(boss, 'backflip', { flipped: true, enraged: true, stagger: 0, chained: false, air: 0, landed: 0 });
    world.events.push({ type: 'enraged' }, { type: 'backflip', x: boss.x, y: boss.y });
    return true;
  },

  weights: byDistance,

  after(world, boss, end) {
    use(world, A[boss.attack.name].battery);
    if (boss.battery > 0) return end;
    nosedive(world, boss);
    return end;
  },

  states: {
    stalk(world, boss, target, dt) {
      use(world, M.battery.idle * TICK);
      if (boss.battery <= 0) return nosedive(world, boss);
      roll(world, boss, target, dt);
      if (boss.time >= boss.wait) chooseAttack(world, boss, target);
    },
    recover(world, boss, target, dt) {
      if (!boss.stunned) roll(world, boss, target, dt, 0.75);
      if (boss.time < boss.wait) return;
      if (boss.chained) chooseAttack(world, boss, target);
      else rest(world, boss);
    },
    crashed(world, boss) {
      if (boss.time < boss.wait) return;
      boss.battery = M.battery.max;
      world.events.push({ type: 'charged', x: boss.x, y: boss.y });
      rest(world, boss);
    },
    kneel(world, boss) {
      if (boss.time >= CONFIG.boss.stagger.duration) rest(world, boss);
    },
    // Everybody back up.
    backflip(world, boss) {
      const F = M.backflip;
      const t = (boss.time - F.up) / F.air;
      if (t <= 0) return;
      if (t < 1) { boss.air = Math.max(1, Math.sin(t * Math.PI) * F.height); return; }
      boss.air = 0;
      if (boss.landed < F.rings && boss.time >= F.up + F.air + boss.landed * F.gap) {
        boss.landed++;
        spawnRing(world, boss);
        if (boss.landed === 1) world.events.push({ type: 'flipLanding', x: boss.x, y: boss.y });
      }
      if (boss.landed < F.rings) return;
      const rings = world.rings;
      nosedive(world, boss);
      world.rings = rings; // the last one is still on its way
      boss.wait = F.down;
    },
  },

  attacks: {
    // Straight at you. A parry takes his battery along.
    kickflip: {
      start: (world, boss) => startDash('kickflip', { passes: boss.enraged ? A.kickflip.enragedPasses : A.kickflip.passes }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const K = A.kickflip;
        if (a.phase === 'windup') {
          aimDash(boss, inTurn(world, target, a.index));
          boss.heading = a.angle;
          if (a.time < a.windup) return;
          a.phase = 'active';
          world.events.push({ type: 'trick', name: 'kickflip', x: boss.x, y: boss.y, angle: a.angle });
        }
        const { arrived, parried } = runDash(world, boss, dt, { parryable: true, stagger: K.stagger });
        if (parried.length) {
          use(world, K.drain);
          return { recover: K.stun, stunned: true };
        }
        if (!arrived) return;
        if (++a.index >= a.passes) return { recover: K.punish };
        nextDash(a, 'kickflip');
      },
    },

    // From wall to wall, and the floor stays hot.
    grind: {
      start: (world, boss) => startDash('grind', { runs: boss.enraged ? A.grind.enragedRuns : A.grind.runs }),
      step: (world, boss, target, dt) => stepGrind(world, boss, target, dt, 'grind'),
    },

    ollie: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.ollie.windup, x: target.x, y: target.y, index: 0, hops: boss.enraged ? A.ollie.enragedHops : A.ollie.hops, done: [] }),
      step(world, boss, target) {
        const a = boss.attack;
        const O = A.ollie;
        if (a.phase === 'windup') {
          if (a.time < a.windup - O.lock) Object.assign(a, inRoom(inTurn(world, target, a.index), 14));
          boss.heading = angleTo(boss, a);
          const jump = a.windup - O.air;
          if (a.time >= jump) {
            a.from ??= { x: boss.x, y: boss.y };
            const t = clamp((a.time - jump) / O.air, 0, 1);
            Object.assign(boss, { x: a.from.x + (a.x - a.from.x) * t, y: a.from.y + (a.y - a.from.y) * t, air: Math.max(1, Math.sin(t * Math.PI) * 40) });
          }
          if (a.time < a.windup) return;
          Object.assign(boss, { x: a.x, y: a.y, air: 0 });
          Object.assign(a, { phase: 'active', time: 0, done: [], from: null });
          world.events.push({ type: 'ollieLand', x: a.x, y: a.y });
          hitPlayers(world, a, landing(boss), { damage: O.damage, parryable: false });
        }
        if (a.time < 0.12) return;
        if (++a.index >= a.hops) return { recover: O.punish };
        Object.assign(a, { phase: 'windup', time: 0, windup: O.nextWindup });
      },
    },
  },
};

// The ballerina does it too, in better shoes.
export function stepGrind(world, boss, target, dt, name) {
  const a = boss.attack;
  if (a.phase === 'windup') {
    aimDash(boss, inTurn(world, target, a.index));
    boss.heading = a.angle;
    if (a.time < a.windup) return;
    a.phase = 'active';
    a.spark = lightSpark(world, boss, a.angle).id;
    world.events.push({ type: 'trick', name, x: boss.x, y: boss.y, angle: a.angle });
  }
  const { arrived } = runDash(world, boss, dt);
  const spark = world.mi.sparks.find((s) => s.id === a.spark);
  if (spark) spark.length = Math.max(0, distance(spark, boss) - A[name].halfWidth);
  if (!arrived) return;
  if (++a.index >= a.runs) return { recover: A[name].punish };
  nextDash(a, name);
}
