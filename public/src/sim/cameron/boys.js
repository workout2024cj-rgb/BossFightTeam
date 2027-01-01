// His boys: Christian, KJ and Mi-Cuh. Each remembers exactly one move from his own fight.
// Two fight while one cheers, and a good hit sends one flying, best of all into Cameron.

import { CONFIG, TICK } from '../../config.js';
import { bruiseBoss, hitPlayers, living, outOfReach } from '../combat.js';
import { angleDiff, angleTo, clamp, distance, keepInArena, touches, wallDistance } from '../geometry.js';
import { clearGuest, setState } from '../guest.js';
import { between, random } from '../random.js';
import { breakGuard } from './abs.js';
import { boyArc, isStanding } from './shapes.js';
import { throwShot } from './shots.js';
import { clash } from './timing.js';

const C = CONFIG.cam;
const G = C.boys;
const B = C.boyAttacks;
const { arena } = CONFIG;
const MOVES = { christian: 'mic', kj: 'cannon', micah: 'ride' };
const RADIUS = 9;

export function callBoys(world, { arriving }) {
  const { cam } = world;
  cam.boys = Object.entries(MOVES).map(([id, move], i) => ({
    id, move, ...G.spots[i], facing: Math.PI / 2, hp: G.hp, maxHp: G.hp, state: arriving ? 'arrive' : 'cheer', time: 0,
    angle: 0, left: 0, phase: null, vx: 0, vy: 0, prey: null, attacks: 0, done: [], rested: 0, fighting: false,
  }));
  if (arriving) for (const boy of cam.boys) Object.assign(boy, { from: { x: boy.x < 240 ? arena.left + 9 : boy.x > 240 ? arena.right - 9 : 240, y: arena.top + 9 } });
  Object.assign(cam, { boyIn: 2.4, rotateIn: G.rotate });
}

export const go = (boy, state, extra) => Object.assign(boy, { state, time: 0, phase: null, ...extra });
const busy = (boy) => ['windup', 'act', 'thrown'].includes(boy.state);
export const canLaunch = (boy) => ['cheer', 'roam', 'windup', 'act', 'recover'].includes(boy.state);

// Whatever they were up to is over.
export function calmBoys({ cam }) {
  for (const boy of cam.boys) if (busy(boy) || boy.state === 'pose') go(boy, 'recover');
}

export function stepBoys(world) {
  const { cam, boss } = world;
  if (!cam.boys.length) return;
  if (!living(world).length) {
    for (const boy of cam.boys) if (boy.state !== 'cheer') go(boy, 'cheer');
  } else if (!['ascend', 'bow'].includes(boss.state) && !boss.encore) {
    cam.boyIn -= TICK;
    takeTurns(world);
  }
  for (const boy of cam.boys) {
    boy.time += TICK;
    STATES[boy.state](world, boy);
    keepInArena(boy, RADIUS);
  }
}

// How many of them fight, and who has a rest
function takeTurns({ cam, events }) {
  const ready = cam.boys.filter((boy) => isStanding(boy) && boy.state !== 'pose');
  const want = cam.act === 3 ? 3 : 2;
  const fighters = cam.boys.filter((boy) => boy.fighting && !['launched', 'down'].includes(boy.state));
  const resting = ready.filter((boy) => !boy.fighting).sort((a, b) => b.time - a.time);
  const idle = fighters.filter((boy) => boy.state === 'roam').sort((a, b) => b.rested - a.rested);
  cam.rotateIn -= TICK;
  if (fighters.length < want && resting.length) join(resting[0]);
  else if (fighters.length > want && idle.length) Object.assign(go(idle[0], 'cheer'), { fighting: false });
  else if (cam.rotateIn <= 0 && resting.length && idle.length) {
    cam.rotateIn = G.rotate;
    Object.assign(go(idle[0], 'cheer'), { fighting: false });
    join(resting[0]);
    events.push({ type: 'boySwap', boy: resting[0].id, x: resting[0].x, y: resting[0].y });
  }
  for (const boy of fighters) boy.rested += TICK;
}
const join = (boy) => Object.assign(boy.state === 'recover' ? boy : go(boy, 'roam'), { fighting: true, rested: 0 });

function walkTo(boy, goal, speed) {
  const gap = distance(boy, goal);
  const angle = angleTo(boy, goal);
  const step = Math.min(gap, speed * TICK);
  boy.x += Math.cos(angle) * step;
  boy.y += Math.sin(angle) * step;
  return gap - step;
}

// Together, each of them picks a knight of his own.
function preyOf(world, boy) {
  const alive = living(world);
  const taken = world.cam.boys.filter((b) => b !== boy && b.fighting).map((b) => b.prey);
  const load = (p) => taken.filter((id) => id === p.id).length * 120 + distance(boy, p);
  return alive.sort((a, b) => load(a) - load(b))[0];
}
const preyNow = (world, boy) => living(world).find((p) => p.id === boy.prey) ?? preyOf(world, boy);

const STATES = {
  // They come in over the clouds.
  arrive(world, boy) {
    const spot = G.spots[world.cam.boys.indexOf(boy)];
    const t = Math.min(1, boy.time / G.arrive);
    Object.assign(boy, { x: boy.from.x + (spot.x - boy.from.x) * t, y: boy.from.y + (spot.y - boy.from.y) * t });
    if (t >= 1) go(boy, 'cheer');
  },

  cheer(world, boy) {
    const gap = walkTo(boy, G.spots[world.cam.boys.indexOf(boy)], G.speed * 1.3);
    boy.facing = gap > 1 ? angleTo(boy, G.spots[world.cam.boys.indexOf(boy)]) : Math.PI / 2;
  },

  // Somewhere round his knight, out of Cameron's light
  roam(world, boy) {
    const { cam, boss } = world;
    const prey = preyOf(world, boy);
    if (!prey) return;
    boy.prey = prey.id;
    boy.facing = angleTo(boy, prey);
    const turn = cam.boys.indexOf(boy) * 2.1 + world.tick * 0.004;
    const goal = { x: clamp(prey.x + Math.cos(turn) * G.keep, arena.left + 14, arena.right - 14), y: clamp(prey.y + Math.sin(turn) * G.keep * 0.8, arena.top + 12, arena.bottom - 12) };
    if (distance(goal, boss) < 34) goal.x += goal.x < boss.x ? -34 : 34;
    if (distance(boy, goal) > 6) walkTo(boy, goal, G.speed);
    if (cam.boyIn > 0 || boy.time < 0.5 || !mayAttack(world, boy, prey)) return;
    cam.boyIn = between(world, cam.act === 3 ? G.everyFinal : G.every);
    boy.attacks++;
    go(boy, 'windup', { angle: boy.facing, left: 0, done: [] });
    world.events.push({ type: 'boyAttack', boy: boy.id, name: boy.move, x: boy.x, y: boy.y });
  },

  windup(world, boy) {
    const move = B[boy.move];
    const prey = preyNow(world, boy);
    if (prey && boy.time < move.windup - move.lock) {
      boy.angle = angleTo(boy, prey);
      if (boy.move === 'mic' && distance(boy, prey) > 30) walkTo(boy, prey, move.step);
      if (boy.move === 'ride') boy.left = Math.min(move.length, wallDistance(boy, boy.angle, move.halfWidth));
    }
    boy.facing = boy.angle;
    if (boy.time < move.windup) return;
    go(boy, 'act');
    world.events.push({ type: 'boyAct', boy: boy.id, name: boy.move, x: boy.x, y: boy.y, angle: boy.angle });
    if (boy.move === 'cannon') throwShot(world, 'ball', boy, boy.angle, { from: boy.id });
  },

  act(world, boy) {
    const move = B[boy.move];
    if (boy.move === 'mic') {
      const [parrier] = hitPlayers(world, boy, boyArc(boy), { damage: move.damage, parryable: true, staggerOnParry: move.stagger });
      if (parrier) return launchBoy(world, boy, angleTo(parrier, world.boss), parrier.id, true);
      if (boy.time < move.active) return;
    }
    if (boy.move === 'ride') {
      const step = Math.min(boy.left, move.speed * TICK);
      boy.left -= step;
      boy.x += Math.cos(boy.angle) * step;
      boy.y += Math.sin(boy.angle) * step;
      hitPlayers(world, boy, { kind: 'circle', x: boy.x, y: boy.y, radius: move.halfWidth }, { damage: move.damage, parryable: false });
      if (reaches(world, boy)) return crash(world, boy, null); // Bro. BRO.
      if (boy.left > 0) return;
    }
    go(boy, 'recover');
  },

  recover(world, boy) {
    if (boy.time >= (boy.dazed ?? G.rest)) go(boy, boy.fighting ? 'roam' : 'cheer', { dazed: undefined });
  },

  // Held up over Cameron's head, then in the air. See `spotme` in daddy.js.
  thrown(world, boy) {
    const { boss } = world;
    if (boy.phase !== 'fly') {
      const t = Math.min(1, TICK * 9);
      boy.x += (boss.x + Math.cos(boss.facing) * 6 - boy.x) * t;
      boy.y += (boss.y - 2 - boy.y) * t;
      return;
    }
    const S = C.attacks.spotme;
    const step = Math.min(boy.left, S.speed * TICK);
    boy.left -= step;
    boy.x += Math.cos(boy.angle) * step;
    boy.y += Math.sin(boy.angle) * step;
    const [parrier] = hitPlayers(world, boy, { kind: 'circle', x: boy.x, y: boy.y, radius: S.halfWidth }, { damage: S.damage, parryable: true, staggerOnParry: S.stagger });
    if (parrier) return launchBoy(world, boy, angleTo(parrier, boss), parrier.id, true);
    if (boy.left <= 0) go(boy, 'recover', { dazed: 1.8 });
  },

  launched(world, boy) {
    const L = G.launch;
    if (boy.sent && !outOfReach(world.boss)) {
      const angle = angleTo(boy, world.boss);
      Object.assign(boy, { vx: Math.cos(angle) * L.speed, vy: Math.sin(angle) * L.speed });
    } else Object.assign(boy, { vx: boy.vx * L.drag, vy: boy.vy * L.drag });
    boy.x += boy.vx * TICK;
    boy.y += boy.vy * TICK;
    if (reaches(world, boy)) return crash(world, boy, boy.by);
    // Anyone in the way goes with him
    for (const other of world.cam.boys) if (other !== boy && canLaunch(other) && distance(other, boy) < 18) knockOut(world, other);
    if (boy.time > L.time + (boy.sent ? 0.6 : 0)) knockOut(world, boy);
  },

  down(world, boy) { if (boy.time >= G.down) getUp(world, boy); },

  // A place to be, for a full flex or a picture
  pose(world, boy) {
    if (boy.goal) walkTo(boy, boy.goal, 430);
    boy.facing = boy.look ?? Math.PI / 2;
  },
};

// Never in the middle of something of Cameron's, and never so that two blows land at once
function mayAttack(world, boy, prey) {
  const { boss, cam } = world;
  const calm = boss.state === 'stalk' || (boss.state === 'recover' && !boss.stunned) || (boss.state === 'attack' && C.acts[cam.act - 1].join?.includes(boss.attack.name));
  const { windup, speed } = B[boy.move];
  const pace = boy.move === 'cannon' ? C.shots.ball.speed : speed;
  const lands = windup + (pace ? distance(boy, prey) / pace : 0);
  if (boy.move === 'mic' && distance(boy, prey) > 135) return false;
  if (boy.move === 'ride' && boss.attack?.name === 'aura') return false; // one red thing to walk out of is enough
  return calm && !clash(world, prey, lands, lands);
}

const reaches = ({ boss }, boy) => !outOfReach(boss) && boss.hp > 0 && distance(boy, boss) < G.launch.reach;

// A heavy hit, a parry, or a cannonball with his name on it. `sent`: straight at Cameron.
export function launchBoy(world, boy, angle, by, sent = false) {
  const toCameron = Math.abs(angleDiff(angle, angleTo(boy, world.boss))) < G.launch.assist;
  go(boy, 'launched', { vx: Math.cos(angle) * G.launch.speed, vy: Math.sin(angle) * G.launch.speed, angle, by, sent: sent || toCameron });
  world.events.push({ type: 'boyLaunched', boy: boy.id, player: by, x: boy.x, y: boy.y, angle });
}

export function knockOut(world, boy) {
  go(boy, 'down', { hp: 0, fighting: false });
  world.events.push({ type: 'boyDown', boy: boy.id, x: boy.x, y: boy.y });
}

export function getUp(world, boy) {
  go(boy, 'cheer', { hp: boy.maxHp });
  world.events.push({ type: 'boyUp', boy: boy.id, x: boy.x, y: boy.y });
}

// Right into the eight pack
function crash(world, boy, by) {
  const { boss } = world;
  const K = C.crash;
  world.events.push({ type: 'boyCrash', boy: boy.id, player: by ?? undefined, x: boss.x, y: boss.y });
  knockOut(world, boy);
  breakGuard(world, K.broken);
  bruiseBoss(world, { damage: K.damage, stagger: K.stagger, by, angle: boy.angle });
  if (boss.hp <= 0 || boss.state === 'kneel') return;
  clearGuest(world);
  setState(boss, 'recover', { wait: K.stun, stunned: true, chained: false });
}

// One of them, for Cameron to throw: the nearest who has nothing better to do
export const pickSpotter = ({ boss, cam }) => cam.boys.filter((boy) => ['roam', 'cheer', 'recover'].includes(boy.state)).sort((a, b) => distance(a, boss) - distance(b, boss))[0];

// What a sword does to them
export function swordHitsBoys(world, p, swing, shape) {
  let hit = false;
  for (const boy of world.cam.boys) {
    if (!canLaunch(boy) || swing.done.includes(boy.id) || !touches(shape, boy.x, boy.y, G.hurtRadius)) continue;
    swing.done.push(boy.id);
    hit = true;
    boy.hp = Math.max(0, boy.hp - swing.damage);
    world.events.push({ type: 'boyHit', boy: boy.id, player: p.id, damage: swing.damage, heavy: swing.heavy, x: boy.x, y: boy.y });
    if (swing.heavy || boy.hp <= 0) launchBoy(world, boy, angleTo(p, boy), p.id);
  }
  return hit;
}

export const coin = (world) => (random(world) < 0.5 ? -1 : 1);
