// What Mi-Cuh and his girlfriend throw, spill and set on fire. It keeps going on its own.

import { CONFIG, TICK } from '../../config.js';
import { bruiseBoss, hitPlayers, hitWhileInside, living } from '../combat.js';
import { angleTo, clamp, distance, keepInArena } from '../geometry.js';
import { between, random } from '../random.js';
import { stepCouple } from './couple.js';
import { stepCarrot } from './donkey.js';
import { roseSpot, sparkLane } from './shapes.js';

const M = CONFIG.mi;
const { arena } = CONFIG;

export const noMess = () => ({ shots: [], sparks: [], roses: [] });

export function stepMess(world) {
  if (world.boss.state === 'dead') return;
  for (const shot of world.mi.shots) stepShot(world, shot);
  world.mi.shots = world.mi.shots.filter((shot) => !shot.gone);
  stepSparks(world);
  if (world.fight === 'donkey') stepCarrot(world);
  if (world.fight === 'recital') stepRoses(world);
  if (world.fight === 'couple') stepCouple(world);
}

export function throwShot(world, kind, from, angle, extra) {
  const { speed, radius } = M.shots[kind];
  const shot = { id: world.nextId++, kind, x: from.x, y: from.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius, time: 0, state: 'out', by: null, done: [], ...extra };
  world.mi.shots.push(shot);
  return shot;
}

function stepShot(world, shot) {
  const { boss } = world;
  const S = M.shots[shot.kind];
  shot.time += TICK;
  if (shot.state === 'reflected') {
    const angle = angleTo(shot, boss);
    Object.assign(shot, { vx: Math.cos(angle) * M.reflectSpeed, vy: Math.sin(angle) * M.reflectSpeed });
    if (distance(shot, boss) < M.reflectSpeed * TICK + 9) {
      shot.gone = true;
      world.events.push({ type: 'miShotHit', kind: shot.kind, player: shot.by, x: boss.x, y: boss.y });
      return bruiseBoss(world, { damage: S.hitDamage, stagger: S.hitStagger, by: shot.by, angle });
    }
  }
  shot.x += shot.vx * TICK;
  shot.y += shot.vy * TICK;
  if (shot.state === 'reflected') { shot.gone = shot.time > 3; return; }
  const [parrier] = hitPlayers(world, shot, { kind: 'circle', x: shot.x, y: shot.y, radius: shot.radius }, { damage: S.damage, parryable: S.parryable, staggerOnParry: 5 });
  if (parrier) {
    Object.assign(shot, { state: 'reflected', time: 0, by: parrier.id });
    world.events.push({ type: 'miReflect', kind: shot.kind, player: parrier.id, x: shot.x, y: shot.y });
    return;
  }
  const hurt = world.events.some((e) => ['hurt', 'death'].includes(e.type) && shot.done.includes(e.player));
  const r = shot.radius;
  const out = shot.x < arena.left + r || shot.x > arena.right - r || shot.y < arena.top + r || shot.y > arena.bottom - r;
  if (!hurt && !out && shot.time < S.life) return;
  shot.gone = true;
  world.events.push({ type: 'miShotLand', kind: shot.kind, x: shot.x, y: shot.y });
}

// They grow behind him, and burn a while after he is gone.
function stepSparks(world) {
  for (const spark of world.mi.sparks) {
    spark.time += TICK;
    if (spark.time > 0.12) hitWhileInside(world, spark, sparkLane(spark), { damage: M.spark.damage, parryable: false });
  }
  world.mi.sparks = world.mi.sparks.filter((spark) => spark.time < M.spark.life);
}

// From her box. The pretty ones heal. The ticking ones do not.
function stepRoses(world) {
  const { mi, boss } = world;
  const R = M.roses;
  mi.roseIn -= TICK;
  if (mi.roseIn <= 0 && boss.state !== 'bow' && !boss.encore) {
    mi.roseIn = between(world, R.every);
    const alive = living(world);
    const bomb = random(world) < R.bombChance;
    const near = alive[Math.floor(random(world) * alive.length)];
    const to = { x: arena.left + 30 + random(world) * (arena.right - arena.left - 60), y: arena.top + 40 + random(world) * (arena.bottom - arena.top - 70) };
    if (bomb && near) Object.assign(to, { x: near.x, y: near.y });
    keepInArena(to, 12);
    mi.roses.push({ id: world.nextId++, bomb, from: M.box, to, time: 0, done: [] });
    world.events.push({ type: 'gfRose', bomb, ...M.box });
  }
  for (const rose of mi.roses) {
    rose.time += TICK;
    if (rose.bomb && rose.time >= R.air + R.fuse) {
      rose.gone = true;
      hitPlayers(world, rose, roseSpot(rose), { damage: R.damage, parryable: false });
      world.events.push({ type: 'roseBoom', ...rose.to });
    } else if (!rose.bomb && rose.time >= R.air) {
      rose.gone = true;
      world.roses.push({ id: rose.id, ...rose.to, time: 0, life: R.life });
    }
  }
  mi.roses = mi.roses.filter((rose) => !rose.gone);
}

// A trail from here on, along `angle`. `length` is set by whoever draws it.
export function lightSpark(world, { x, y }, angle) {
  const spark = { id: world.nextId++, x, y, angle, length: 0, time: 0, done: [] };
  world.mi.sparks.push(spark);
  return spark;
}

export const inRoom = (spot, r) => ({ x: clamp(spot.x, arena.left + r, arena.right - r), y: clamp(spot.y, arena.top + r, arena.bottom - r) });
