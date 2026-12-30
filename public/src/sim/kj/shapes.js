// The exact shape of each of his hits. Markers are drawn from these, so they can't disagree.

import { CONFIG } from '../../config.js';
import { wallDistance } from '../geometry.js';

const K = CONFIG.kj;
const A = K.attacks;
const { arena } = CONFIG;

const circle = ({ x, y }, radius) => ({ kind: 'circle', x, y, radius });

// The way a shot will fly, from where it leaves the cannon to the far wall
export const cannonLane = (cannon) => {
  const from = { x: K.cannonsAt[cannon.index], y: arena.top };
  return { kind: 'lane', ...from, angle: cannon.angle, length: wallDistance(from, cannon.angle, 0), halfWidth: K.shots.cannonball.radius };
};

export const stabLane = (minion) =>
  ({ kind: 'lane', x: minion.x, y: minion.y, angle: minion.facing, length: K.minion.length, halfWidth: K.minion.halfWidth });

export const kickArc = (boss) =>
  ({ kind: 'arc', x: boss.x, y: boss.y, range: A.kick.range, angle: boss.attack.angle, halfAngle: A.kick.halfAngle });

export const stompSpot = (boss) => circle(boss, A.stomp.radius);

export const sweepArc = (boss) =>
  ({ kind: 'arc', x: boss.x, y: boss.y, range: A.sweep.range, angle: boss.attack.angle, halfAngle: A.sweep.halfAngle });

export const rideLane = (boss) =>
  ({ kind: 'lane', x: boss.x, y: boss.y, angle: boss.attack.angle, length: boss.attack.left, halfWidth: A[boss.attack.name].halfWidth });

export const tackleLane = rideLane;

// Where his next throw, note or shot goes: his attack's angle, as far as the first wall
export const throwLane = (boss, radius = K.shots.ball.radius) =>
  ({ kind: 'lane', x: boss.x, y: boss.y, angle: boss.attack.angle, length: wallDistance(boss, boss.attack.angle, radius), halfWidth: radius });

export const blastSpot = (grenade) => circle(grenade.to, grenade.radius);

// One key of the floor. Its round ends lie outside the walls.
export const keyStrip = (key) => {
  const half = (arena.right - arena.left) / K.keys / 2;
  return { kind: 'lane', x: arena.left + half * (key.index * 2 + 1), y: arena.top - half, angle: Math.PI / 2, length: arena.bottom - arena.top + half * 2, halfWidth: half };
};

export const sharkLane = ({ from, angle, length, halfWidth }) => ({ kind: 'lane', ...from, angle, length, halfWidth });
