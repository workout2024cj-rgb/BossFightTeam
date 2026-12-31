// Stage three. Two of them, one leash, one health bar.

import { CONFIG, TICK } from '../../config.js';
import { spawnRing } from '../attacks.js';
import { addStagger, bruiseBoss, hitPlayers, inTurn } from '../combat.js';
import { angleDiff, angleTo, clamp, distance, keepInArena, touches } from '../geometry.js';
import { byDistance, interrupt, rest, setState, walk } from '../guest.js';
import { random } from '../random.js';
import { addHype } from '../crowd.js';
import { enrage, volley } from './donkey.js';
import { inRoom } from './hazards.js';
import { leashLine, purseSpot, swipeArc } from './shapes.js';

const M = CONFIG.mi;
const A = M.attacks;

export const couple = {
  enter(world, boss) {
    boss.wait = 1.6;
    Object.assign(world.mi, {
      gf: { x: boss.x + 46, y: boss.y + 6, facing: Math.PI / 2, side: 1 },
      posts: M.posts.map((at) => ({ ...at, bent: 0 })),
      jealous: 0, // seconds left
      ignored: { him: 0, her: 0 }, // damage since the other was last hit
      praise: 0, argued: false,
    });
  },

  phase(world, boss) {
    const { mi } = world;
    if (!mi.argued && boss.hp < boss.maxHp * M.argue.below) {
      mi.argued = true;
      boss.hp = Math.max(1, boss.hp);
      interrupt(world);
      setState(boss, 'argue', { stunned: false, hits: 0, stagger: 0, chained: false });
      world.events.push({ type: 'argue', x: boss.x, y: boss.y });
      return true;
    }
    enrage(world, boss);
    return false;
  },

  weights: byDistance,

  // Good boy, or bad boy
  after(world, boss, end) {
    const { attack } = boss;
    if (attack.scored || end.stunned || !['fetch', 'both'].includes(attack.name) || random(world) < 0.35) return end;
    world.events.push({ type: 'scold', x: world.mi.gf.x, y: world.mi.gf.y });
    return { recover: end.recover + M.mope, stunned: true };
  },

  states: {
    tangled(world, boss) { if (boss.time >= boss.wait) rest(world, boss); },

    // You forgot our anniversary, didn't you?
    argue(world, boss) {
      const { gf } = world.mi;
      const side = boss.x > gf.x ? 1 : -1;
      const step = Math.min(M.gf.speed * TICK, Math.abs(Math.abs(boss.x - gf.x) - 34));
      if (Math.abs(boss.x - gf.x) > 34) { boss.x -= side * step; } else boss.x += side * step;
      boss.y += clamp(gf.y - boss.y, -1, 1);
      boss.facing = angleTo(boss, gf);
      gf.facing = angleTo(gf, boss);
      if (boss.time < M.argue.time && boss.hits < M.argue.hits) return;
      spawnRing(world, gf);
      world.events.push({ type: 'interrupted', x: gf.x, y: gf.y });
      rest(world, boss, [0.7, 0.9]);
    },
  },

  attacks: {
    // Out, and straight back. Parry him and he comes home early.
    fetch: {
      start: (world, boss) => ({ phase: 'windup', windup: A.fetch.windup, angle: 0, left: 0, index: 0, throws: boss.enraged ? A.fetch.enragedThrows : A.fetch.throws, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const F = A.fetch;
        const { gf } = world.mi;
        if (a.phase === 'windup') {
          // She swings him round first
          if (a.time < a.windup - F.lock) {
            const prey = inTurn(world, target, a.index);
            const goal = inRoom({ x: gf.x + Math.cos(angleTo(gf, prey)) * 22, y: gf.y + Math.sin(angleTo(gf, prey)) * 22 }, 12);
            boss.x += (goal.x - boss.x) * Math.min(1, dt * 7);
            boss.y += (goal.y - boss.y) * Math.min(1, dt * 7);
            a.angle = angleTo(boss, prey);
            a.left = Math.min(M.leashLength + 60, reachOf(boss, a.angle));
          }
          gf.facing = a.angle;
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [], way: 'out' });
          world.events.push({ type: 'gfThrow', x: gf.x, y: gf.y, angle: a.angle });
        }
        if (a.way === 'hang') {
          if (a.time < F.wait) return;
          Object.assign(a, { way: 'back', angle: angleTo(boss, gf), left: Math.max(0, distance(boss, gf) - 20), done: [] });
          world.events.push({ type: 'gfYank', x: gf.x, y: gf.y, angle: a.angle });
        }
        if (a.way === 'back') { a.angle = angleTo(boss, gf); a.left = Math.max(0, distance(boss, gf) - 20); }
        const step = Math.min(a.left, (a.way === 'out' ? F.speed : F.back) * dt);
        a.left -= step;
        walk(boss, a.angle, step);
        const [parrier] = hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: F.halfWidth }, { damage: F.damage, parryable: true, staggerOnParry: A.both.stagger });
        if (parrier) return crash(world, boss, parrier);
        if (a.way === 'back' && caught(world, boss)) return { recover: 0 };
        if (a.left > 0) return;
        if (a.way === 'out') return void Object.assign(a, { way: 'hang', time: 0 });
        if (++a.index >= a.throws) return { recover: F.punish };
        Object.assign(a, { phase: 'windup', time: 0, windup: F.nextWindup, way: null });
      },
    },

    // Once round with everything she has. A lamp post in the way is the end of it.
    leash: {
      start(world, boss, target) {
        const { gf } = world.mi;
        return { phase: 'windup', windup: A.leash.windup, at: angleTo(gf, boss), spin: random(world) < 0.5 ? -1 : 1, turned: 0, passed: 0, turns: boss.enraged ? A.leash.enragedTurns : A.leash.turns, done: [], prey: target.id };
      },
      step(world, boss, target, dt) {
        const a = boss.attack;
        const L = A.leash;
        const { gf } = world.mi;
        const goal = { x: gf.x + Math.cos(a.at) * M.leashLength, y: gf.y + Math.sin(a.at) * M.leashLength };
        if (a.phase === 'windup') {
          // To the middle of the room, or the wall is in the way
          const middle = { x: clamp(gf.x, 136, 344), y: 154 };
          const step = Math.min(distance(gf, middle), 130 * dt);
          const angle = angleTo(gf, middle);
          gf.x += Math.cos(angle) * step;
          gf.y += Math.sin(angle) * step;
          boss.x += (goal.x - boss.x) * Math.min(1, dt * 6);
          boss.y += (goal.y - boss.y) * Math.min(1, dt * 6);
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0 });
          world.events.push({ type: 'leashSpin', x: gf.x, y: gf.y });
        }
        const turn = L.spin * dt;
        a.turned += turn;
        a.at += turn * a.spin;
        Object.assign(boss, { x: gf.x + Math.cos(a.at) * M.leashLength, y: gf.y + Math.sin(a.at) * M.leashLength });
        keepInArena(boss, 10);
        gf.facing = a.at;
        const round = Math.floor(a.turned / (Math.PI * 2));
        if (round !== a.passed) Object.assign(a, { passed: round, done: [] });
        hitPlayers(world, a, leashLine(boss, gf), { damage: L.damage, parryable: false });
        hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: L.body }, { damage: L.damage, parryable: false });
        if (caught(world, boss)) return { recover: 0 };
        if (a.turned >= a.turns * Math.PI * 2) return { recover: L.punish };
      },
    },

    // He swipes, she swings her purse, or the other way round. Parry one, roll through the other.
    both: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.both.windup, angle: angleTo(boss, target), purse: { x: target.x, y: target.y }, first: random(world) < 0.5 ? 'him' : 'her', did: [], index: 0, rounds: boss.enraged ? A.both.enragedRounds : A.both.rounds, done: [], purseDone: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const D = A.both;
        const prey = inTurn(world, target, a.index);
        const due = dueOf(a);
        if (a.time < due.him - D.lock) {
          a.angle = angleTo(boss, prey);
          if (distance(boss, prey) > 34) walk(boss, a.angle, D.stepSpeed * dt);
        }
        if (a.time < due.her - D.purse.lock) a.purse = inRoom(prey, 8);
        if (a.time >= due.her && !a.did.includes('her')) {
          a.did.push('her');
          world.events.push({ type: 'purseSlam', ...a.purse });
          hitPlayers(world, { done: a.purseDone }, purseSpot(boss), { damage: D.purse.damage, parryable: false });
        }
        if (a.time >= due.him) {
          if (!a.did.includes('him')) { a.did.push('him'); world.events.push({ type: 'bossSwing', x: boss.x, y: boss.y }); }
          if (a.time < due.him + D.active) hitPlayers(world, a, swipeArc(boss), { damage: D.damage, parryable: true, staggerOnParry: D.stagger });
        }
        if (a.did.length < 2 || a.time < Math.max(due.him, due.her) + D.active) return;
        if (++a.index >= a.rounds) return { recover: D.punish };
        Object.assign(a, { time: 0, windup: D.nextWindup, did: [], done: [], purseDone: [], first: random(world) < 0.5 ? 'him' : 'her' });
      },
    },

    shoes: {
      start: (world, boss, target) => ({ phase: 'windup', windup: A.shoes.windup, angle: angleTo(world.mi.gf, target), thrown: 0, count: boss.enraged ? A.shoes.enragedCount : A.shoes.count }),
      step: (world, boss, target) => volley(world, boss, target, 'shoes', 'shoe', world.mi.gf),
    },
  },
};

// When each of them hits, in seconds of the attack
export const dueOf = ({ first, windup }) => ({ him: windup + (first === 'him' ? 0 : A.both.gap), her: windup + (first === 'her' ? 0 : A.both.gap) });

function reachOf(boss, angle) {
  let far = 0;
  while (far < 200) {
    const spot = { x: boss.x + Math.cos(angle) * (far + 4), y: boss.y + Math.sin(angle) * (far + 4) };
    const kept = { ...spot };
    keepInArena(kept, 13);
    if (kept.x !== spot.x || kept.y !== spot.y) break;
    far += 4;
  }
  return far;
}

// The leash ran into a lamp post. Babe, go left. No, YOUR left.
function caught(world, boss) {
  const { gf, posts } = world.mi;
  const line = leashLine(boss, gf);
  if (line.length < 40) return false;
  const post = posts.find((q) => !q.bent && touches(line, q.x, q.y, M.post.radius) && distance(q, gf) > 16);
  if (!post) return false;
  post.bent = M.post.bent;
  interrupt(world);
  Object.assign(boss, inRoom({ x: post.x + 15, y: post.y + 5 }, 12));
  Object.assign(gf, inRoom({ x: post.x - 15, y: post.y + 5 }, 12));
  setState(boss, 'tangled', { stunned: true, criticalReady: true, chained: false, wait: M.tangled });
  world.events.push({ type: 'tangled', x: post.x, y: post.y });
  return true;
}

function crash(world, boss, parrier) {
  const { gf } = world.mi;
  const angle = angleTo(parrier, gf);
  interrupt(world);
  Object.assign(boss, inRoom({ x: gf.x - Math.cos(angle) * 18, y: gf.y - Math.sin(angle) * 18 }, 12));
  setState(boss, 'recover', { wait: A.fetch.crash, stunned: true, chained: false });
  bruiseBoss(world, { damage: A.fetch.crashDamage, stagger: 14, by: parrier.id, angle });
  world.events.push({ type: 'coupleCrash', player: parrier.id, x: gf.x, y: gf.y });
  return { recover: 0 };
}

export function hitGirlfriend(world, p, damage, swing) {
  const { boss, mi: { gf } } = world;
  boss.hp = Math.max(0, boss.hp - damage);
  addStagger(world, swing.stagger);
  onHit(world, 'her', damage);
  if (boss.hp === 0) addHype(world, p, CONFIG.crowd.knockout);
  const angle = angleTo(p, gf);
  world.events.push({ type: 'bossHit', girlfriend: true, player: p.id, x: gf.x, y: gf.y - 14, angle, damage, heavy: swing.heavy, critical: false, kind: swing.heavy ? 'heavy' : 'light', index: swing.index, onBeat: swing.onBeat });
}

// Whoever is left out gets jealous. Bullet time makes it hard to share, so that does not count.
export function onHit(world, who, damage) {
  const { mi, boss } = world;
  if (boss.state === 'argue') boss.hits++;
  if (boss.stunned || boss.state === 'kneel' || world.slowTicks > 0) return;
  const other = who === 'him' ? 'her' : 'him';
  mi.ignored[who] = 0;
  mi.ignored[other] += damage;
  if (mi.ignored[other] < M.jealous.after * world.toughness || mi.jealous) return;
  mi.ignored[other] = 0;
  mi.jealous = M.jealous.time;
  const at = other === 'her' ? mi.gf : boss;
  world.events.push({ type: 'jealous', who: other, x: at.x, y: at.y });
}

// Whatever goes on between the two of them, every tick
export function stepCouple(world) {
  const { mi, boss } = world;
  const { gf } = mi;
  for (const post of mi.posts) post.bent = Math.max(0, post.bent - TICK);
  mi.jealous = Math.max(0, mi.jealous - TICK);
  mi.praise = Math.max(0, mi.praise - TICK);
  boss.speed = (mi.jealous ? M.jealous.speed : 1) * (mi.praise ? M.praise.speed : 1);
  if (world.events.some((e) => e.type === 'hurt' || e.type === 'death')) {
    if (boss.attack) boss.attack.scored = true;
    if (!mi.praise) world.events.push({ type: 'goodBoy', x: gf.x, y: gf.y });
    mi.praise = M.praise.time;
  }
  const busy = ['fetch', 'leash'].includes(boss.attack?.name) || ['tangled', 'argue', 'kneel'].includes(boss.state) || boss.stunned;
  if (!busy) follow(world, boss, gf);
  // He can't get further away than this.
  if (boss.attack?.name !== 'fetch' && distance(boss, gf) > M.leashLength) {
    const angle = angleTo(gf, boss);
    Object.assign(boss, { x: gf.x + Math.cos(angle) * M.leashLength, y: gf.y + Math.sin(angle) * M.leashLength });
  }
  keepInArena(gf, 9);
}

// Next to him, on the far side from the knight
function follow(world, boss, gf) {
  const prey = world.players.find((p) => p.id === boss.targetId) ?? world.players[0];
  if (!prey) return;
  const away = angleTo(prey, boss) + gf.side * 0.9;
  const goal = inRoom({ x: boss.x + Math.cos(away) * M.gf.keep * 0.8, y: boss.y + Math.sin(away) * M.gf.keep * 0.8 }, 14);
  const gap = distance(gf, goal);
  if (gap > 16) {
    const heading = angleTo(gf, goal);
    const step = Math.min(gap, M.gf.speed * TICK * (gap > 60 ? 1.4 : 1));
    gf.x += Math.cos(heading) * step;
    gf.y += Math.sin(heading) * step;
  }
  if (Math.abs(angleDiff(gf.facing, angleTo(gf, prey))) > 0.05) gf.facing = angleTo(gf, prey);
}
