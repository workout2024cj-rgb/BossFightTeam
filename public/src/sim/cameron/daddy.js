// The final boss, in three acts. First he barely tries, then he calls the boys, then he means it.

import { CONFIG, TICK, toTicks } from '../../config.js';
import { spawnRing } from '../attacks.js';
import { hitPlayers, hitWhileInside, inTurn, isInvincible, living } from '../combat.js';
import { angleDiff, angleTo, clamp, distance, wallDistance } from '../geometry.js';
import { chooseAttack, interrupt, rest, setState, walk } from '../guest.js';
import { enrage } from '../micah/donkey.js';
import { between, random } from '../random.js';
import { callBoys, coin, getUp, go, knockOut, pickSpotter } from './boys.js';
import { photo, startPhoto } from './photo.js';
import { auraBeams, chargeLane, flexLanes, inShadow, isStanding, repArc, roomBox } from './shapes.js';
import { throwShot } from './shots.js';
import { clash, spanOf } from './timing.js';

const C = CONFIG.cam;
const A = C.attacks;
export const MIDDLE = { x: 240, y: 150 };

const healthOf = (world, act) => C.acts[act - 1].maxHp * world.toughness;

export const daddy = {
  // A retry starts at the act you reached, and then the boys are already there.
  enter(world, boss, act = 1) {
    world.cam.act = act;
    Object.assign(boss, { wait: 1.6, hp: healthOf(world, act), maxHp: healthOf(world, act), speed: C.acts[act - 1].speed });
    if (act > 1) callBoys(world, { arriving: false });
  },

  phase(world, boss) {
    const { cam } = world;
    if (boss.state === 'ascend') return true;
    if (boss.hp <= 0) {
      if (cam.act < 3) return ascend(world, boss);
      if (boss.state === 'bow') return false; // that was the last heavy
      return startPhoto(world, boss);
    }
    if (!boss.encore) enrage(world, boss, C.enragedBelow);
    return false;
  },

  weights(world, boss, target) {
    const { cam } = world;
    const { close, far } = C.acts[cam.act - 1].weights;
    const weights = { ...(distance(boss, target) < CONFIG.boss.closeRange ? close : far) };
    const forced = world.cheats.nextAttack;
    if (forced in daddy.attacks && forced !== 'photo') weights[forced] ??= 1;
    if (!pickSpotter(world)) delete weights.spotme;
    if (!cam.boys.length || cam.boys.some((boy) => ['act', 'thrown', 'launched'].includes(boy.state))) delete weights.fullflex;
    const fits = Object.fromEntries(Object.entries(weights).filter(([name]) => name === forced || !clash(world, target, ...spanOf(name, distance(boss, target)))));
    // When most of it would land together with something of the boys, he waits for them, and they for him.
    if (Object.keys(fits).length >= Object.keys(weights).length * 0.6 || forced in fits) return fits;
    cam.boyIn = Math.max(cam.boyIn, 0.5);
    return {};
  },

  states: {
    // He turns slowly, so there is a way round him.
    stalk(world, boss, target, dt) {
      const turn = C.acts[world.cam.act - 1].turn * dt;
      const toTarget = angleTo(boss, target);
      boss.facing += clamp(angleDiff(toTarget, boss.facing), -turn, turn);
      if (distance(boss, target) > 80) walk(boss, toTarget, CONFIG.boss.walkSpeed * dt);
      else walk(boss, toTarget + (Math.PI / 2) * boss.strafe, CONFIG.boss.walkSpeed * 0.3 * dt);
      if (boss.time >= boss.wait) chooseAttack(world, boss, target);
    },

    // Up into the clouds and back, with a bigger health bar. Nothing can hurt anyone meanwhile.
    ascend(world, boss) {
      const t = Math.min(1, boss.time / boss.wait);
      boss.facing = Math.PI / 2;
      const gap = distance(boss, MIDDLE);
      walk(boss, angleTo(boss, MIDDLE), Math.min(gap, 120 * TICK));
      boss.hp = Math.max(1, boss.maxHp * t);
      if (t < 1) return;
      boss.hp = boss.maxHp;
      world.events.push({ type: 'actStart', act: world.cam.act, x: boss.x, y: boss.y });
      rest(world, boss, [0.9, 1.2]);
    },

    // After the picture he has nothing left. One heavy, and if nobody dares they take another one.
    bow(world, boss) {
      if (boss.time >= C.photo.bow) startPhoto(world, boss);
    },
  },

  attacks: {
    photo,

    // Three, four... one more. There is always one more.
    reps: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.reps.windup, angle: angleTo(boss, target), index: 0, hits: 1 + (boss.enraged || random(world) < A.reps.moreChance ? A.reps.moreHits : A.reps.hits), late: false, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const R = A.reps;
        if (a.phase === 'windup') {
          if (a.time < a.windup - R.lock) {
            const turn = R.turnSpeed * dt;
            a.angle += clamp(angleDiff(angleTo(boss, target), a.angle), -turn, turn);
            if (distance(boss, target) > 34) walk(boss, a.angle, R.stepSpeed * dt);
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y });
        }
        hitPlayers(world, a, repArc(boss), { damage: R.damage, parryable: true, staggerOnParry: a.late ? R.lastStagger : R.stagger });
        if (a.time < R.active) return;
        if (++a.index >= a.hits) return { recover: R.punish };
        const late = a.index === a.hits - 1;
        if (late) world.events.push({ type: 'oneMoreRep', x: boss.x, y: boss.y });
        Object.assign(a, { phase: 'windup', time: 0, late, windup: late ? between(world, R.lateWindup) : R.nextWindup });
      },
    },

    plates: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.plates.windup, angle: angleTo(boss, target), thrown: 0, count: boss.enraged ? A.plates.enragedCount : A.plates.count }),
      step(world, boss, target) {
        const a = boss.attack;
        const P = A.plates;
        const due = a.phase === 'windup' ? a.windup : P.every;
        if (a.time < due - P.lock) a.angle = angleTo(boss, inTurn(world, target, a.thrown));
        if (a.time < due) return;
        Object.assign(a, { phase: 'active', time: 0 });
        throwShot(world, 'plate', boss, a.angle);
        if (++a.thrown >= a.count) return { recover: P.punish };
      },
    },

    // Louder than it has to be
    deadlift: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.deadlift.windup, angle: angleTo(boss, target), index: 0, slams: boss.enraged ? A.deadlift.enragedSlams : A.deadlift.slams }),
      step(world, boss) {
        const a = boss.attack;
        const D = A.deadlift;
        if (a.time < a.windup) return;
        spawnRing(world, boss);
        world.events.push({ type: 'deadliftSlam', x: boss.x, y: boss.y });
        if (++a.index >= a.slams) return { recover: D.punish };
        Object.assign(a, { time: 0, windup: boss.enraged ? between(world, D.gaps) : D.every });
      },
    },

    // Shoulder first, until there is a wall. The wall always wins.
    charge: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.charge.windup, angle: angleTo(boss, target), left: 0, locked: false, index: 0, runs: boss.enraged ? A.charge.enragedRuns : A.charge.runs, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const K = A.charge;
        if (a.phase === 'windup') {
          if (!a.locked) {
            a.angle = angleTo(boss, inTurn(world, target, a.index));
            a.left = wallDistance(boss, a.angle, K.halfWidth);
            a.locked = a.time >= a.windup - K.lock;
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
          world.events.push({ type: 'chargeStarts', x: boss.x, y: boss.y, angle: a.angle });
        }
        const step = Math.min(a.left, K.speed * dt);
        a.left -= step;
        walk(boss, a.angle, step);
        hitPlayers(world, a, { ...chargeLane(boss), kind: 'circle', radius: K.halfWidth }, { damage: K.damage, parryable: false });
        // His own friends should have moved too.
        for (const boy of world.cam.boys) if (['roam', 'cheer', 'recover'].includes(boy.state) && distance(boy, boss) < 22) knockOut(world, boy);
        if (a.left > 0) return;
        world.events.push({ type: 'wallSlam', x: boss.x, y: boss.y });
        if (++a.index >= a.runs) return { recover: K.stun, stunned: true };
        Object.assign(a, { phase: 'windup', time: 0, windup: K.nextWindup, locked: false, done: [] });
      },
    },

    // You may look.
    aura: {
      start(world, boss, target) {
        const arms = boss.enraged ? A.aura.enragedArms : A.aura.arms;
        const count = boss.enraged ? A.aura.enragedTurns : A.aura.turns;
        const turns = Array.from({ length: count }, (_, i) => A.aura.time * ((i + between(world, [0.45, 0.85])) / count)); // when he changes his mind
        return { phase: 'windup', windup: A.aura.windup, arms, beam: angleTo(boss, target) + Math.PI / arms, spin: coin(world), pace: 0, turns, turning: null, angle: angleTo(boss, target), rays: Array.from({ length: arms }, () => ({ done: [] })) };
      },
      step(world, boss, target, dt) {
        const a = boss.attack;
        const U = A.aura;
        if (a.phase === 'windup') {
          toMiddle(boss, dt);
          // You begin between two beams
          if (a.time < a.windup - 0.45) a.beam = angleTo(boss, target) + Math.PI / a.arms;
          a.angle = angleTo(boss, target);
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
          world.events.push({ type: 'auraOn', x: boss.x, y: boss.y });
        }
        if (a.time >= U.time) return { recover: U.punish };
        if (a.turning === null && a.turns.length && a.time >= a.turns[0] - U.warn) { a.turns.shift(); a.turning = U.warn; }
        if (a.turning !== null && (a.turning -= dt) <= 0) {
          Object.assign(a, { turning: null, spin: -a.spin, pace: 0 });
          world.events.push({ type: 'auraTurn', spin: a.spin, x: boss.x, y: boss.y });
        }
        // The beams slow down before they turn round, and take a moment to get going again
        const goal = a.turning !== null ? a.turning / U.warn : 1;
        a.pace = a.turning !== null ? Math.min(a.pace, goal) : Math.min(1, a.pace + dt / U.ramp);
        a.beam += a.spin * U.spin * a.pace * dt;
        a.angle += a.spin * U.spin * a.pace * dt; // he turns with them, so there is always a way behind him
        auraBeams(boss).forEach((beam, i) => hitWhileInside(world, a.rays[i], beam, { damage: U.damage, parryable: false }));
      },
    },

    // All eight of them, but not at once
    flexline: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.flexline.windup, angle: angleTo(boss, target), half: 0, halves: boss.enraged ? A.flexline.enragedHalves : A.flexline.halves, done: [] }),
      step(world, boss) {
        const a = boss.attack;
        const F = A.flexline;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'eightPack', half: a.half, x: boss.x, y: boss.y });
        }
        for (const shape of flexLanes(boss)) hitPlayers(world, a, shape, { damage: F.damage, parryable: false });
        if (a.time < F.active) return;
        if (++a.half >= a.halves) return { recover: F.punish };
        Object.assign(a, { phase: 'windup', time: 0, windup: F.nextWindup });
      },
    },

    // Spot me, bro. He did not say with what.
    spotme: {
      start(world, boss, target) {
        const boy = pickSpotter(world);
        if (boy) go(boy, 'thrown', { phase: 'held', done: [] });
        return { phase: 'windup', windup: A.spotme.windup, boy: boy?.id ?? null, angle: angleTo(boss, target), left: 0 };
      },
      step(world, boss, target) {
        const a = boss.attack;
        const T = A.spotme;
        const boy = world.cam.boys.find((b) => b.id === a.boy);
        if (boy?.state !== 'thrown') return { recover: T.punish };
        if (a.phase === 'active') return;
        if (a.time < a.windup - T.lock) a.angle = angleTo(boss, target);
        a.left = wallDistance(boss, a.angle, T.halfWidth);
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
        Object.assign(boy, { phase: 'fly', x: boss.x, y: boss.y, angle: a.angle, facing: a.angle, left: a.left, time: 0, done: [] });
        world.events.push({ type: 'boyThrown', boy: boy.id, x: boss.x, y: boss.y, angle: a.angle });
      },
    },

    // Three. Two. One. Get behind somebody.
    fullflex: {
      start(world, boss) {
        const { boys } = world.cam;
        if (!boys.some(isStanding)) getUp(world, [...boys].sort((a, b) => b.time - a.time)[0]);
        takeCover(world);
        return { phase: 'windup', windup: A.fullflex.gather + A.fullflex.count * A.fullflex.beat, left: A.fullflex.count + 1 };
      },
      step(world, boss, target, dt) {
        const a = boss.attack;
        const F = A.fullflex;
        a.time += TICK - dt; // he counts in real seconds
        a.angle = Math.PI / 2;
        if (a.phase === 'windup') {
          if (a.time < F.gather) toMiddle(boss, TICK * 3);
          const left = F.count - Math.floor((a.time - F.gather) / F.beat);
          if (left < a.left && left > 0) {
            a.left = left;
            world.events.push({ type: 'flexCount', left, x: boss.x, y: boss.y });
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, left: 0 });
          world.events.push({ type: 'fullFlex', x: boss.x, y: boss.y });
        }
        // A roll only puts it off: the light stays on longer than that.
        const safe = world.players.filter((p) => isInvincible(p) || inShadow(world, p)).map((p) => p.id);
        hitPlayers(world, { done: safe }, roomBox(), { damage: F.damage, parryable: false, from: boss });
        if (a.time < F.active) return;
        for (const boy of boys(world)) go(boy, 'recover');
        return { recover: F.punish };
      },
    },
  },
};

const boys = ({ cam }) => cam.boys.filter((boy) => boy.state === 'pose');

function toMiddle(boss, dt) {
  const gap = distance(boss, MIDDLE);
  walk(boss, angleTo(boss, MIDDLE), Math.min(gap, 170 * dt));
}

// The boys run to their places around him: the first one on the side where the players are.
function takeCover(world) {
  const { ring } = A.fullflex;
  const alive = living(world);
  const middle = { x: alive.reduce((sum, p) => sum + p.x, 0) / alive.length, y: alive.reduce((sum, p) => sum + p.y, 0) / alive.length };
  const from = angleTo(MIDDLE, middle) + between(world, [-0.6, 0.6]);
  const standing = world.cam.boys.filter(isStanding).sort((a, b) => distance(a, middle) - distance(b, middle));
  standing.forEach((boy, i) => {
    const angle = from + [0, 2.1, -2.1][i];
    const goal = { x: MIDDLE.x + Math.cos(angle) * ring, y: MIDDLE.y + Math.sin(angle) * ring * 0.9 };
    go(boy, 'pose', { goal, look: angle + Math.PI });
  });
}

function ascend(world, boss) {
  const { cam } = world;
  const { time, heal, revive } = C.ascend;
  world.events.push({ type: 'actOver', act: cam.act, x: boss.x, y: boss.y });
  cam.act++;
  interrupt(world);
  setState(boss, 'ascend', { wait: time, hp: 1, maxHp: healthOf(world, cam.act), speed: C.acts[cam.act - 1].speed, enraged: false, stagger: 0, drama: 0, divaTime: 0, chained: false });
  cam.guardBroken = 0;
  for (const p of world.players) {
    if (p.state === 'dead') {
      Object.assign(p, { state: 'move', stateTicks: 0, hp: revive, buffer: null });
      world.events.push({ type: 'revived', player: p.id, by: p.id, x: p.x, y: p.y });
    } else p.hp = Math.min(CONFIG.player.maxHp, p.hp + heal);
    Object.assign(p, { heals: CONFIG.player.heal.charges, stamina: CONFIG.player.stamina.max, safeTicks: Math.max(p.safeTicks, toTicks(0.5)) });
  }
  if (cam.act === 2) callBoys(world, { arriving: true });
  return true;
}
