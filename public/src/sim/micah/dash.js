// Lines he runs along: the stampede, the kickflip, the grind and the grand jete.

import { CONFIG } from '../../config.js';
import { hitPlayers } from '../combat.js';
import { angleTo, wallDistance } from '../geometry.js';

const A = CONFIG.mi.attacks;

export const startDash = (name, extra) => ({ phase: 'windup', windup: A[name].windup, angle: 0, left: 0, locked: false, index: 0, done: [], ...extra });

export function aimDash(boss, prey) {
  const a = boss.attack;
  const { lock, halfWidth, length = Infinity } = A[a.name];
  if (a.locked) return;
  a.angle = angleTo(boss, prey);
  a.left = Math.min(length, wallDistance(boss, a.angle, halfWidth));
  a.locked = a.time >= a.windup - lock;
}

// Returns whether he has arrived, and who parried him
export function runDash(world, boss, dt, { parryable = false, stagger = 0 } = {}) {
  const a = boss.attack;
  const { speed, halfWidth, damage } = A[a.name];
  const step = Math.min(a.left, speed * dt);
  a.left -= step;
  boss.x += Math.cos(a.angle) * step;
  boss.y += Math.sin(a.angle) * step;
  const parried = hitPlayers(world, a, { kind: 'circle', x: boss.x, y: boss.y, radius: halfWidth }, { damage, parryable, staggerOnParry: stagger });
  return { arrived: a.left <= 0, parried };
}

export const nextDash = (a, name) => Object.assign(a, { phase: 'windup', time: 0, windup: A[name].nextWindup, locked: false, done: [] });
