// Everything he throws or fires. A parry sends any of it back.

import { CONFIG, TICK } from '../../config.js';
import { addStagger, bruiseBoss, hitPlayers } from '../combat.js';
import { addHype } from '../crowd.js';
import { angleTo, distance, touches } from '../geometry.js';
import { random } from '../random.js';
import { bowlOver } from './minions.js';
import { damageWall, wallFoot } from './wall.js';

const K = CONFIG.kj;
const S = K.shots;
const { arena } = CONFIG;

export function fireShot(world, kind, from, angle, extra) {
  const { speed, life, bounces } = S[kind];
  const pace = extra?.speed ?? speed;
  const shot = {
    id: world.nextId++, kind, x: from.x, y: from.y, vx: Math.cos(angle) * pace, vy: Math.sin(angle) * pace,
    radius: S[kind].radius, height: 24, state: 'out', time: 0, life, color: 0, bounces, rally: 0, bowled: 0, volley: 0, by: null, done: [],
    ...extra,
  };
  delete shot.speed;
  shot.drop = shot.height; // where it started, on its way down
  world.kj.shots.push(shot);
  return shot;
}

export function stepShots(world) {
  for (const shot of world.kj.shots) stepShot(world, shot);
  world.kj.shots = world.kj.shots.filter((shot) => !shot.gone);
}

function stepShot(world, shot) {
  const { boss } = world;
  shot.time += TICK;
  shot.height = S.floats + (shot.drop - S.floats) * Math.max(0, 1 - shot.time / S.settle);
  if (shot.state === 'reflected') {
    const goal = goalOf(world);
    const angle = angleTo(shot, goal);
    const step = S.reflectSpeed * TICK;
    Object.assign(shot, { vx: Math.cos(angle) * S.reflectSpeed, vy: Math.sin(angle) * S.reflectSpeed });
    if (distance(shot, goal) <= step + 8) return arrive(world, shot, angle);
  }
  shot.x += shot.vx * TICK;
  shot.y += shot.vy * TICK;
  if (shot.kind === 'cannonball') bowlOver(world, shot);
  if (shot.state === 'reflected') {
    if (shot.time > S.reflectLife) shot.gone = true;
    return;
  }

  const { damage, stagger } = S[shot.kind];
  const [parrier] = hitPlayers(world, shot, { kind: 'circle', x: shot.x, y: shot.y, radius: shot.radius },
    { damage, parryable: true, staggerOnParry: stagger });
  if (parrier) return reflect(world, shot, parrier);
  // It is spent once it has hurt somebody.
  if (world.events.some((e) => ['hurt', 'death'].includes(e.type) && shot.done.includes(e.player))) return land(world, shot);
  hitWall(world, shot);
  if (shot.time >= shot.life) land(world, shot);
}

function reflect(world, shot, p) {
  Object.assign(shot, { state: 'reflected', time: 0, by: p.id, done: [], drop: shot.height });
  world.events.push({ type: 'shotReflect', kind: shot.kind, player: p.id, x: shot.x, y: shot.y });
}

// Balls bounce a few times. Everything else ends at the wall.
function hitWall(world, shot) {
  const { left, top, right, bottom } = arena;
  const r = shot.radius;
  const sideways = (shot.x < left + r && shot.vx < 0) || (shot.x > right - r && shot.vx > 0);
  const upright = (shot.y < top + r && shot.vy < 0) || (shot.y > bottom - r && shot.vy > 0);
  if (!sideways && !upright) return;
  if (shot.bounces-- <= 0) return land(world, shot);
  if (sideways) shot.vx *= -1;
  if (upright) shot.vy *= -1;
  shot.done = [];
  world.events.push({ type: 'ballBounce', x: shot.x, y: shot.y, color: shot.color });
}

function land(world, shot) {
  shot.gone = true;
  world.events.push({ type: 'cannonLand', kind: shot.kind, x: shot.x, y: shot.y });
}

const outOfReach = (boss) => boss.perched && !boss.piano || boss.air > 0;

// While he is up on his balcony, the wall under it is the thing to hit.
const goalOf = ({ boss, kj }) => (kj.wall && outOfReach(boss) ? wallFoot() : boss);

function arrive(world, shot, angle) {
  const { boss, kj } = world;
  shot.gone = true;
  if (outOfReach(boss)) {
    if (kj.wall && boss.perched) damageWall(world, K.wall.shot, shot.by);
    else land(world, shot);
    return;
  }
  if (batsBack(world, shot)) return;
  const { hitDamage, hitStagger } = S[shot.kind];
  const times = (shot.rally ? K.rally.bonus : 1) * (boss.piano ? K.piano.tough * (1 + (world.toughness - 1) * K.piano.friends) : 1);
  world.events.push({ type: 'shotHit', kind: shot.kind, player: shot.by, x: boss.x, y: boss.y, rally: shot.rally });
  if (boss.armored) return addStagger(world, hitStagger);
  bruiseBoss(world, { damage: Math.round(hitDamage * times), stagger: hitStagger * times, by: shot.by, angle, thrown: true });
  encore(world, shot);
}

// The angrier he is, the likelier. Never at someone too close to see it coming.
function batsBack(world, shot) {
  const { boss } = world;
  const { below, chance, speed, room } = K.rally;
  const p = world.players.find((q) => q.id === shot.by && q.state !== 'dead');
  const share = boss.hp / boss.maxHp;
  if (shot.kind !== 'ball' || shot.rally || shot.volley || !p || share > below || boss.stunned || boss.state === 'kneel') return false;
  if (distance(p, boss) < room || random(world) >= chance[0] + (chance[1] - chance[0]) * (1 - share / below)) return false;
  const batted = fireShot(world, 'ball', boss, angleTo(boss, p), { speed: S.ball.speed * speed, color: shot.color, rally: 1, bounces: 0, height: 12 });
  world.events.push({ type: 'ballBat', x: batted.x, y: batted.y, color: batted.color });
  return true;
}

// Every one of his five balls sent back: the crowd goes wild, and he forgets what he was doing.
function encore(world, shot) {
  const { boss, kj } = world;
  if (!shot.volley || shot.volley !== kj.volley?.id) return;
  if (++kj.volley.returned < K.attacks.five.count) return;
  kj.volley = null;
  const p = world.players.find((q) => q.id === shot.by);
  if (p) addHype(world, p, K.encore.hype);
  addStagger(world, K.encore.stagger);
  world.events.push({ type: 'encore', player: shot.by, x: boss.x, y: boss.y });
}

// Is one of these about to hit him?
export const ballComing = (world, p, within) => world.kj.shots.some((shot) => {
  if (shot.state !== 'out') return false;
  const speed = Math.hypot(shot.vx, shot.vy);
  return touches({ kind: 'lane', x: shot.x, y: shot.y, angle: Math.atan2(shot.vy, shot.vx), length: speed * within, halfWidth: shot.radius }, p.x, p.y, 10);
});
