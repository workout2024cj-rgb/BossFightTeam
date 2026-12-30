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
