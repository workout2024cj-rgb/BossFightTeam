// What only the best friend does.

import { CONFIG, TICK } from '../../config.js';
import { bossSpeed } from '../boss.js';
import { bruiseBoss, hitPlayers, hitWhileInside } from '../combat.js';
import { angleDiff, angleTo, clamp, distance, keepInArena } from '../geometry.js';
import { between, random } from '../random.js';

const A = CONFIG.boss.attacks;
const { fans: FANS, tea: TEA } = A;

export const outsideFrame = ({ x, y }) =>
  ({ kind: 'outside', x, y, halfWidth: A.photo.halfWidth, halfHeight: A.photo.halfHeight });

const fanAngle = (aim, index) => aim + (index - (FANS.count - 1) / 2) * FANS.spread;

// Where the fans still in his hand will fly before they turn, for the floor markers.
export const fanLanes = ({ x, y, attack: a }) =>
  Array.from({ length: FANS.count - a.thrown }, (_, i) =>
    ({ kind: 'lane', x, y, angle: fanAngle(a.angle, a.thrown + i), length: a.out * FANS.speed, halfWidth: FANS.radius }));

export const teaStreams = ({ x, y, attack: a }) =>
  Array.from({ length: a.streams }, (_, i) =>
    ({ kind: 'lane', x, y, angle: a.angle + (i / a.streams) * Math.PI * 2, length: TEA.length, halfWidth: TEA.halfWidth }));

export const bestieAttacks = {
  photo: {
    start(world, boss, target) {
      return { phase: 'windup', windup: placeFrame(world, boss, target, A.photo.windup), index: 0, done: [], shots: boss.enraged ? A.photo.enragedShots : A.photo.shots };
    },
    step(world, boss, target) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        world.frame.progress = Math.min(1, a.time / a.windup);
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0, done: [] });
        world.events.push({ type: 'photoFlash', x: world.frame.x, y: world.frame.y });
        hitPlayers(world, a, outsideFrame(world.frame), { damage: A.photo.damage, parryable: false, from: boss });
      }
      if (a.time < A.photo.active) return;
      world.frame = null;
      if (++a.index >= a.shots) return { recover: A.photo.punish };
      Object.assign(a, { phase: 'windup', time: 0, windup: placeFrame(world, boss, target, A.photo.nextWindup) });
    },
  },

  // They come home one after another. He waits for them.
  fans: {
    start: (world, boss, target) => ({ phase: 'windup', windup: FANS.windup, thrown: 0, ...aimFans(boss, target) }),
    step(world, boss, target) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        if (a.time < a.windup - FANS.lock) Object.assign(a, aimFans(boss, target));
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
      }
      if (a.thrown < FANS.count) {
        if (a.time >= a.thrown * FANS.every) throwFan(world, boss);
      } else if (!world.fans.length) return { recover: FANS.punish };
    },
  },

  tea: {
    start(world, boss, target) {
      const streams = boss.enraged ? TEA.enragedStreams : TEA.streams;
      return {
        phase: 'windup', windup: TEA.windup, streams, spin: random(world) < 0.5 ? -1 : 1,
        angle: angleTo(boss, target) + Math.PI / streams, // his target starts between two of them
        pours: Array.from({ length: streams }, () => ({ done: [] })),
      };
    },
    step(world, boss, target, dt) {
      const a = boss.attack;
      if (a.phase === 'windup') {
        leaveWalls(boss, dt);
        if (a.time < a.windup) return;
        Object.assign(a, { phase: 'active', time: 0 });
        world.events.push({ type: 'teaPour', x: boss.x, y: boss.y });
      }
      if (a.time >= TEA.duration) return { recover: TEA.punish };
      a.angle += a.spin * TEA.spinSpeed * Math.min(1, a.time / TEA.ramp) * dt;
      teaStreams(boss).forEach((stream, i) => hitWhileInside(world, a.pours[i], stream, { damage: TEA.damage, parryable: false }));
    },
  },
};

function leaveWalls(boss, dt) {
  const spot = { x: boss.x, y: boss.y };
  keepInArena(spot, TEA.wallGap);
  const angle = angleTo(boss, spot);
  const step = Math.min(distance(boss, spot), TEA.strideSpeed * dt);
  boss.x += Math.cos(angle) * step;
  boss.y += Math.sin(angle) * step;
}

const aimFans = (boss, target) => ({
  angle: angleTo(boss, target),
  out: clamp((distance(boss, target) + FANS.past) / FANS.speed, ...FANS.out),
});

function throwFan(world, boss) {
  const a = boss.attack;
  const angle = fanAngle(a.angle, a.thrown);
  world.fans.push({
    id: world.nextId++, x: boss.x, y: boss.y, vx: Math.cos(angle) * FANS.speed, vy: Math.sin(angle) * FANS.speed,
    time: 0, state: 'out', angle, out: a.out, curve: a.thrown % 2 ? -1 : 1, by: null, done: [],
  });
  a.thrown++;
  world.events.push({ type: 'fanThrow', x: boss.x, y: boss.y });
}

export function stepFans(world) {
  for (const fan of world.fans) stepFan(world, fan);
  world.fans = world.fans.filter((fan) => !fan.gone);
}

function stepFan(world, fan) {
  const { boss } = world;
  fan.time += TICK;
  if (fan.state === 'out' && fan.time >= fan.out) Object.assign(fan, { state: 'back', time: 0, done: [] });
  if (fan.state === 'back') {
    // Always round the same way at first. The turn gets tighter, so it can't circle him for ever.
    const off = angleDiff(angleTo(fan, boss), fan.angle);
    const turn = (FANS.turn + FANS.tighten * fan.time) * TICK;
    fan.angle += Math.abs(off) > 2.6 ? fan.curve * turn : clamp(off, -turn, turn);
  }
  if (fan.state === 'reflected') fan.angle = angleTo(fan, boss);
  const speed = fan.state === 'reflected' ? FANS.reflectSpeed : FANS.speed;
  Object.assign(fan, { vx: Math.cos(fan.angle) * speed, vy: Math.sin(fan.angle) * speed });
  fan.x += fan.vx * TICK;
  fan.y += fan.vy * TICK;
  keepInArena(fan, FANS.radius);

  if (fan.state !== 'out' && distance(fan, boss) <= FANS.catchAt) {
    fan.gone = true;
    if (fan.state !== 'reflected') return;
    world.events.push({ type: 'fanHit', x: boss.x, y: boss.y });
    bruiseBoss(world, { damage: FANS.reflectDamage, stagger: FANS.reflectStagger, by: fan.by, angle: fan.angle });
    return;
  }
  if (fan.state === 'reflected') return;
  const shape = { kind: 'circle', x: fan.x, y: fan.y, radius: FANS.radius };
  const [parrier] = hitPlayers(world, fan, shape, { damage: FANS.damage, parryable: true, staggerOnParry: FANS.stagger });
  if (!parrier) return;
  Object.assign(fan, { state: 'reflected', time: 0, by: parrier.id });
  world.events.push({ type: 'fanReflect', player: parrier.id, x: fan.x, y: fan.y });
}

// Never where the player already stands, always near enough to walk to. Players who are
// far apart get more time to reach it. Returns the wind-up.
function placeFrame(world, boss, target, windup) {
  const { halfWidth, halfHeight, reach } = A.photo;
  const { left, top, right, bottom } = CONFIG.arena;
  let best = null;
  for (let i = 0; i < 12; i++) {
    const angle = random(world) * Math.PI * 2;
    const far = between(world, reach);
    const spot = {
      x: clamp(target.x + Math.cos(angle) * far, left + halfWidth + 4, right - halfWidth - 4),
      y: clamp(target.y + Math.sin(angle) * far, top + halfHeight + 4, bottom - halfHeight - 4),
      progress: 0,
    };
    if (!best || distance(spot, target) > distance(best, target)) best = spot;
    if (distance(spot, target) >= reach[0]) break;
  }
  world.frame = best;
  const others = world.players.filter((p) => p.state !== 'dead' && p !== target);
  const furthest = Math.max(0, ...others.map((p) => distance(p, best) - halfHeight));
  return Math.max(windup, (furthest / CONFIG.player.walkSpeed + A.photo.reaction) * bossSpeed(boss));
}
