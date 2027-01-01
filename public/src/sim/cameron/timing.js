// When things are going to hit, so that two of them never ask for two answers at once.

import { CONFIG } from '../../config.js';
import { distance } from '../geometry.js';
import { dangers } from './shapes.js';

const C = CONFIG.cam;
const A = C.attacks;
const RING_SPEED = CONFIG.boss.attacks.note.ringSpeed;

// Seconds until something that moves passes this player. Nothing for what is going the other way.
function passes({ x, y, vx, vy }, p) {
  const pace = Math.hypot(vx, vy);
  const along = ((p.x - x) * vx + (p.y - y) * vy) / (pace || 1);
  return pace > 1 && along > -12 ? [along / pace] : [];
}

export function impacts(world, p) {
  const { cam, boss } = world;
  const times = dangers(world).filter((d) => d.by !== 'comment').map((d) => d.left);
  for (const boy of cam.boys) {
    const move = C.boyAttacks[boy.move];
    if (boy.state === 'windup') times.push(move.windup - boy.time + (boy.move === 'mic' ? 0 : distance(boy, p) / (move.speed ?? C.shots.ball.speed)));
    if (boy.state === 'thrown' && boy.phase === 'fly') times.push(distance(boy, p) / A.spotme.speed);
  }
  if (boss.attack?.name === 'charge' && boss.attack.phase === 'windup') times.push(boss.attack.windup - boss.attack.time + distance(boss, p) / A.charge.speed);
  for (const shot of cam.shots) if (shot.state !== 'reflected') times.push(...passes(shot, p));
  for (const wall of cam.walls) times.push(...passes(wall, p).map((t) => t + Math.max(0, A.hottake.warning - wall.time)));
  for (const ring of world.rings) { const gap = distance(ring, p) - ring.radius; if (gap > -10) times.push(gap / RING_SPEED); }
  return times;
}

// Would something else land on this player between `from` and `to` seconds from now, or right before or after?
export const clash = (world, p, from, to) => impacts(world, p).some((t) => t > from - C.boys.apart && t < to + C.boys.apart);

// From the first to the last blow of each attack, in seconds after he starts it
export function spanOf(name, gap) {
  const K = A[name];
  const windup = K.windup ?? 0;
  switch (name) {
    case 'twirl': return [windup, windup + 1.4];
    case 'reps': return [windup, windup + 2.3];
    case 'deadlift': return [windup + gap / RING_SPEED, windup + 2 * K.every + gap / RING_SPEED];
    case 'plates': case 'signs': return [windup, windup + K.every * 3 + 1];
    case 'charge': return [windup, windup + 0.9];
    case 'flexline': return [windup, windup + 1.4];
    case 'spotme': return [windup, windup + 0.7];
    case 'cancel': return [windup, windup + 0.9];
    case 'fullflex': return [K.gather + K.count * K.beat, K.gather + K.count * K.beat + K.active];
    default: return [windup, windup + 1.5];
  }
}
