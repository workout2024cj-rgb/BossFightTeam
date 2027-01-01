// His first stage: open mic night. He takes your moves away one at a time, and the floor, and your personal space.

import { CONFIG, TICK } from '../../config.js';
import { hitPlayers, inTurn, living, preyOf } from '../combat.js';
import { angleDiff, angleTo, clamp, distance, keepInArena } from '../geometry.js';
import { byDistance, walk } from '../guest.js';
import { enrage } from '../micah/donkey.js';
import { between, random } from '../random.js';
import { cancel, dropComments, lobCup, raiseWall } from './hazards.js';
import { halfBox, shoutCone, stampSpot, twirlSpot } from './shapes.js';
import { throwShot } from './shots.js';
import { clash, spanOf } from './timing.js';

const C = CONFIG.cam;
const A = C.attacks;
const S = C.shots;
const { arena } = CONFIG;

export const liberal = {
  enter(world, boss) { boss.wait = 1.6; },
  drain: 7, // he shakes off a stagger quicker than most
  phase(world, boss) { enrage(world, boss, C.enragedBelow); return false; },

  weights(world, boss, target) {
    const weights = byDistance(world, boss, target);
    if (boss.hp > boss.maxHp * A.comments.below) delete weights.comments;
    if (world.cam.comments.length) return {};
    // Speech bubbles are still crossing the room: only something short, and only in between two of them
    if (world.cam.walls.length) for (const name of Object.keys(weights)) if (!['twirl', 'cancel'].includes(name)) delete weights[name];
    for (const name of Object.keys(weights)) if (clash(world, target, ...spanOf(name, distance(boss, target)))) delete weights[name];
    return weights;
  },

  // Somebody cancelled HIM. He finds out in the middle of his next attack.
  before(world, boss) {
    const { cam } = world;
    if (!cam.fizzle || boss.attack.time < C.fizzle.after) return;
    cam.fizzle = false;
    world.events.push({ type: 'fizzle', name: boss.attack.name, x: boss.x, y: boss.y });
    return { recover: C.fizzle.stun, stunned: true };
  },

  attacks: {
    // Two or three kicks, and the last one waits until you have parried too early.
    twirl: {
      start: (world, boss) => ({ phase: 'windup', windup: A.twirl.windup, index: 0, hits: boss.enraged ? A.twirl.enragedHits : A.twirl.hits, held: false, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const T = A.twirl;
        if (a.phase === 'windup') {
          const prey = inTurn(world, target, a.index);
          if (a.time < a.windup - T.lock && distance(boss, prey) > 30) walk(boss, angleTo(boss, prey), T.stepSpeed * dt);
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y });
        }
        hitPlayers(world, a, twirlSpot(boss), { damage: T.damage, parryable: true, staggerOnParry: T.stagger });
        if (a.time < T.active) return;
        if (++a.index >= a.hits) return { recover: T.punish };
        const held = a.index === a.hits - 1 && random(world) < T.heldChance;
        Object.assign(a, { phase: 'windup', time: 0, windup: held ? T.heldWindup : T.nextWindup, held });
      },
    },

    // They come back. Everything he says comes back.
    signs: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.signs.windup, thrown: 0, count: boss.enraged ? A.signs.enragedCount : A.signs.count, ...aimSign(boss, target) }),
      step(world, boss, target) {
        const a = boss.attack;
        const N = A.signs;
        if (a.thrown >= a.count) return a.time >= N.wait || !world.cam.shots.length ? { recover: N.punish } : undefined;
        const due = a.phase === 'windup' ? a.windup : N.every;
        if (a.time < due - N.lock) Object.assign(a, aimSign(boss, inTurn(world, target, a.thrown)));
        if (a.time < due) return;
        Object.assign(a, { phase: 'active', time: 0 });
        throwShot(world, 'sign', boss, a.angle, { reach: a.reach });
        a.thrown++;
      },
    },

    // CANCELLED. The stamp follows you until it does not.
    cancel: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.cancel.windup, x: target.x, y: target.y, prey: target.id, index: 0, stamps: boss.enraged ? A.cancel.enragedStamps : A.cancel.stamps, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const K = A.cancel;
        boss.facing = angleTo(boss, a);
        if (a.phase === 'windup') {
          const prey = preyOf(world, boss, target);
          if (a.time < a.windup - K.lock) {
            const step = Math.min(distance(a, prey), K.follow * dt);
            const angle = angleTo(a, prey);
            a.x += Math.cos(angle) * step;
            a.y += Math.sin(angle) * step;
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'cancelStamp', x: a.x, y: a.y });
        }
        const before = new Map(world.players.map((p) => [p.id, p.hp]));
        const [parrier] = hitPlayers(world, a, stampSpot(boss), { damage: K.damage, parryable: true, staggerOnParry: K.stagger });
        for (const p of living(world)) if (p.hp < before.get(p.id)) cancel(world, p);
        if (parrier) {
          world.cam.fizzle = true;
          world.events.push({ type: 'heCancelled', player: parrier.id, x: boss.x, y: boss.y });
          return { recover: 0.45 };
        }
        if (a.time < K.active) return;
        if (++a.index >= a.stamps) return { recover: K.punish };
        const next = inTurn(world, target, a.index);
        Object.assign(a, { phase: 'windup', time: 0, windup: K.nextWindup, prey: next.id });
      },
    },

    // Oat milk. Extra slippery.
    latte: {
      start: (world, boss) => ({ phase: 'windup', windup: A.latte.windup, thrown: 0, count: boss.enraged ? A.latte.enragedCount : A.latte.count }),
      step(world, boss, target) {
        const a = boss.attack;
        const L = A.latte;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: L.every });
        }
        if (a.thrown >= a.count) return a.time >= L.air ? { recover: L.punish } : undefined;
        if (a.time < L.every) return;
        a.time = 0;
        // At you, then where you are going, then somewhere near
        const prey = inTurn(world, target, a.thrown);
        const ahead = [0, L.lead, 0.2][a.thrown % 3];
        const off = a.thrown % 3 === 2 ? 34 : 0;
        const side = random(world) * Math.PI * 2;
        lobCup(world, boss, { x: prey.x + prey.vx * ahead + Math.cos(side) * off, y: prey.y + prey.vy * ahead + Math.sin(side) * off });
        a.thrown++;
        world.events.push({ type: 'camThrow', kind: 'cup', x: boss.x, y: boss.y, angle: angleTo(boss, prey) });
      },
    },

    // Walls of opinion. Everybody has to go through the same gap.
    hottake: {
      start(world, boss, target) {
        const from = target.x > (arena.left + arena.right) / 2 ? 1 : -1; // from the far side, so there is time
        return { phase: 'windup', windup: A.hottake.windup, thrown: 0, count: boss.enraged ? A.hottake.enragedCount : A.hottake.count, from, gap: target.y };
      },
      step(world, boss) {
        const a = boss.attack;
        const H = A.hottake;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: H.every });
        }
        if (a.time < H.every) return;
        if (a.thrown >= a.count) return { recover: H.punish };
        a.time = 0;
        // Every gap is a few steps from the last one, never across the whole room
        const shift = between(world, H.shift);
        const low = arena.top + H.gap / 2 + 4;
        const high = arena.bottom - H.gap / 2 - 4;
        const up = clamp(a.gap - shift, low, high);
        const down = clamp(a.gap + shift, low, high);
        a.gap = a.gap - up < 16 ? down : down - a.gap < 16 ? up : random(world) < 0.5 ? up : down;
        raiseWall(world, a.from, a.gap);
        a.thrown++;
      },
    },

    // Left. Left. No, your OTHER left. He only shows it once.
    left: {
      start(world, boss) {
        const count = boss.enraged ? A.left.enragedArrows : A.left.arrows;
        const arrows = [random(world) < 0.5 ? 'left' : 'right'];
        while (arrows.length < count) {
          const sides = ['left', 'left', 'right', 'up', 'down'].filter((side) => side !== arrows.at(-1));
          arrows.push(sides[Math.floor(random(world) * sides.length)]);
        }
        return { phase: 'show', windup: A.left.windup + count * A.left.show + A.left.ready, arrows, shown: -1, index: 0, done: [] };
      },
      step(world, boss) {
        const a = boss.attack;
        const L = A.left;
        const step = boss.enraged ? L.enragedStep : L.step;
        if (a.phase === 'show') {
          const shown = Math.min(a.arrows.length, Math.floor((a.time - L.windup) / L.show));
          if (shown > a.shown) {
            a.shown = shown;
            if (a.arrows[shown]) world.events.push({ type: 'arrow', side: a.arrows[shown], index: shown, x: boss.x, y: boss.y });
          }
          if (a.time >= a.windup) Object.assign(a, { phase: 'windup', time: 0, windup: step });
          return;
        }
        const side = a.arrows[a.index];
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          const { x, y } = halfBox(side);
          world.events.push({ type: 'halfBoom', side, index: a.index, x, y });
        }
        hitPlayers(world, a, halfBox(side), { damage: L.damage, parryable: false });
        if (a.time < L.active) return;
        if (++a.index >= a.arrows.length) return { recover: L.punish };
        Object.assign(a, { phase: 'windup', time: 0, windup: step - L.active });
      },
    },

    // Three. Two. One. HELLO. IS THIS ON.
    megaphone: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.megaphone.count * A.megaphone.beat * 1.15, angle: angleTo(boss, target), count: A.megaphone.count + 1, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const M = A.megaphone;
        const turn = (speed) => { a.angle += clamp(angleDiff(angleTo(boss, target), a.angle), -speed * dt, speed * dt); };
        if (a.phase === 'windup') {
          const count = Math.max(1, M.count - Math.floor((a.time / a.windup) * M.count));
          if (count < a.count) {
            a.count = count;
            world.events.push({ type: 'megaphoneCount', left: count, x: boss.x, y: boss.y });
          }
          if (a.time < a.windup - M.lock) turn(M.turnSpeed);
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, count: 0 });
          world.events.push({ type: 'megaphoneShout', x: boss.x, y: boss.y, angle: a.angle });
        }
        if (boss.enraged && a.time > 0.25) turn(M.sweep);
        const cone = shoutCone(boss);
        const blown = living(world).filter((p) => distance(p, boss) < M.range && Math.abs(angleDiff(angleTo(boss, p), a.angle)) < M.halfAngle && p.state !== 'roll');
        for (const p of blown) {
          const away = angleTo(boss, p);
          p.x += Math.cos(away) * M.push * TICK;
          p.y += Math.sin(away) * M.push * TICK;
          keepInArena(p, CONFIG.player.bodyRadius);
        }
        hitPlayers(world, a, cone, { damage: M.damage, parryable: false });
        if (a.time >= (boss.enraged ? M.enragedActive : M.active)) return { recover: M.punish };
      },
    },

    // 247 unread messages
    comments: {
      start: () => ({ phase: 'windup', windup: A.comments.windup, wave: 0 }),
      step(world, boss) {
        const a = boss.attack;
        const M = A.comments;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: M.every });
        }
        if (a.wave >= M.waves) return a.time >= M.fuse ? { recover: M.punish } : undefined;
        if (a.time < M.every) return;
        a.time = 0;
        a.wave++;
        dropComments(world);
      },
    },
  },
};

// It flies a little past you before it hangs there and comes home.
function aimSign(boss, prey) {
  const spot = { x: boss.x, y: boss.y };
  const angle = angleTo(boss, prey);
  const reach = Math.min(300, distance(boss, prey) + S.sign.past);
  const end = { x: spot.x + Math.cos(angle) * reach, y: spot.y + Math.sin(angle) * reach };
  const kept = { ...end };
  keepInArena(kept, S.sign.radius);
  // Shorter where a wall is in the way
  const share = Math.min(1, ...['x', 'y'].map((axis) => (Math.abs(end[axis] - spot[axis]) > 1e-6 ? (kept[axis] - spot[axis]) / (end[axis] - spot[axis]) : 1)));
  return { angle, reach: Math.max(0, reach * share) };
}
