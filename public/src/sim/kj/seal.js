// Petty Officer Lark. A sword bounces off him until enough gel has brought him to his knees.

import { CONFIG } from '../../config.js';
import { spawnRing } from '../attacks.js';
import { hitPlayers, inTurn } from '../combat.js';
import { angleTo, clamp, distance, wallDistance } from '../geometry.js';
import { random } from '../random.js';
import { throwAt } from './grenades.js';
import { byDistance, rest } from '../guest.js';
import { aimShark, callShark, flop, launchShark } from './shark.js';
import { fireShot } from './shots.js';

const K = CONFIG.kj;
const A = K.attacks;
const { arena } = CONFIG;

export const seal = {
  drain: K.drainPerSecond,

  enter(world, boss) { boss.armored = true; },

  phase(world, boss) {
    if (boss.enraged || boss.hp >= boss.maxHp * K.enragedBelow) return false;
    boss.enraged = true;
    world.events.push({ type: 'enraged' });
    return false;
  },

  weights(world, boss, target) {
    const weights = byDistance(world, boss, target);
    if (world.kj.shark) delete weights.shark;
    if (world.kj.grenades.length) for (const name of ['rifle', 'tackle', 'pushups']) delete weights[name];
    return weights;
  },

  states: {
    kneel(world, boss) {
      if (boss.time < K.kneel) return;
      boss.armored = true;
      rest(world, boss);
    },
  },

  attacks: {
    rifle: {
      start: (world, boss, target) => ({
        phase: 'windup', windup: A.rifle.windup, fired: 0, angle: angleTo(boss, target),
        count: boss.enraged ? A.rifle.enragedCount : A.rifle.count,
      }),
      step(world, boss, target) {
        const a = boss.attack;
        const due = a.phase === 'windup' ? a.windup : A.rifle.every;
        if (a.time < due - A.rifle.lock) a.angle = angleTo(boss, inTurn(world, target, a.fired));
        if (a.time < due) return;
        Object.assign(a, { phase: 'active', time: 0 });
        fireShot(world, 'gel', boss, a.angle, { color: a.fired % 5 });
        world.events.push({ type: 'rifleFire', x: boss.x, y: boss.y, angle: a.angle });
        if (++a.fired >= a.count) return { recover: A.rifle.punish };
      },
    },

    // He doesn't wait for them to go off. Sometimes the shark is quicker.
    grenades: {
      start: (world, boss) => ({ phase: 'windup', windup: A.grenades.windup, thrown: 0, count: boss.enraged ? A.grenades.enragedThrows : A.grenades.throws }),
      step(world, boss, target) {
        const a = boss.attack;
        if (a.time < (a.phase === 'windup' ? a.windup : A.grenades.every)) return;
        Object.assign(a, { phase: 'active', time: 0 });
        // The first is for where his victim stands, the others for where they might go
        const prey = inTurn(world, target, a.thrown);
        const angle = random(world) * Math.PI * 2;
        const off = a.thrown ? A.grenades.radius * 0.9 : 0;
        throwGrenade(world, boss, { x: prey.x + Math.cos(angle) * off, y: prey.y + Math.sin(angle) * off }, A.grenades);
        if (++a.thrown >= a.count) return { recover: A.grenades.punish };
      },
    },

    tackle: {
      start: () => ({ phase: 'windup', windup: A.tackle.windup, angle: 0, left: 0, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        if (a.phase === 'windup') {
          if (!a.locked) {
            a.angle = angleTo(boss, target);
            a.left = Math.min(A.tackle.length, wallDistance(boss, a.angle, A.tackle.halfWidth));
            a.locked = a.time >= a.windup - A.tackle.lock;
          }
          if (a.time < a.windup) return;
          a.phase = 'active';
          world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y });
        }
        const step = Math.min(a.left, A.tackle.speed * dt);
        a.left -= step;
        boss.x += Math.cos(a.angle) * step;
        boss.y += Math.sin(a.angle) * step;
        const parried = hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: A.tackle.halfWidth },
          { damage: A.tackle.damage, parryable: true, staggerOnParry: A.tackle.stagger });
        if (parried.length) return { recover: A.tackle.punish, stunned: true };
        if (a.left <= 0) return { recover: A.tackle.punish };
      },
    },

    // Every one of them shakes the beach. Always in the same rhythm: right next to him there is no time to watch the ring.
    pushups: {
      start: (world, boss) => ({ phase: 'windup', windup: A.pushups.windup, index: 0, count: boss.enraged ? A.pushups.enragedCount : A.pushups.count }),
      step(world, boss) {
        const a = boss.attack;
        if (a.time < a.windup) return;
        spawnRing(world, boss);
        if (++a.index >= a.count) return { recover: A.pushups.punish };
        Object.assign(a, { phase: 'active', time: 0, windup: A.pushups.every });
      },
    },

    // Angry, it turns round at the end of the lane and has another go.
    shark: {
      start(world, boss, target) {
        callShark(world, boss, target);
        world.events.push({ type: 'sharkGo', x: boss.x, y: boss.y });
        return { phase: 'windup', windup: A.shark.windup, index: 0, launches: boss.enraged ? A.shark.enragedLaunches : A.shark.launches };
      },
      step(world, boss, target) {
        const a = boss.attack;
        const { shark } = world.kj;
        if (!shark) return { recover: A.shark.punish };
        if (a.phase === 'windup') {
          shark.time = a.time;
          if (a.time < a.windup - A.shark.lock) aimShark(shark, inTurn(world, target, a.index));
          else if (boss.enraged && !a.index && !a.snack) {
            a.snack = true;
            const far = Math.min(shark.length, distance(boss, target));
            throwGrenade(world, boss, { x: shark.x + Math.cos(shark.angle) * far, y: shark.y + Math.sin(shark.angle) * far }, A.shark.snack);
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
          launchShark(shark);
          world.events.push({ type: 'sharkLaunch', x: shark.x, y: shark.y, angle: shark.angle });
          return;
        }
        if (!shark.landed) return;
        shark.landed = false;
        if (++a.index >= a.launches) {
          flop(world, shark);
          return { recover: A.shark.punish };
        }
        Object.assign(a, { phase: 'windup', time: 0, windup: A.shark.nextWindup });
        Object.assign(shark, { state: 'warn', time: 0, from: { x: shark.x, y: shark.y } });
        aimShark(shark, inTurn(world, target, a.index));
      },
    },
  },
};

function throwGrenade(world, boss, { x, y }, { air, fuse }) {
  const { radius: r } = A.grenades;
  const to = { x: clamp(x, arena.left + r, arena.right - r), y: clamp(y, arena.top + r, arena.bottom - r) };
  throwAt(world, 'grenade', boss, to, { air, fuse, radius: r });
  world.events.push({ type: 'grenadeThrow', x: boss.x, y: boss.y });
}
