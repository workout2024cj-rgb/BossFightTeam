// The exact shape of each of Mi-Cuh's hits. Markers are drawn from these, so they can't disagree.

import { CONFIG } from '../../config.js';
import { clamp, wallDistance } from '../geometry.js';

const M = CONFIG.mi;
const A = M.attacks;

const circle = ({ x, y }, radius) => ({ kind: 'circle', x, y, radius });
const lane = ({ x, y }, angle, length, halfWidth) => ({ kind: 'lane', x, y, angle, length, halfWidth });

export const kickArc = (boss) => ({ kind: 'arc', x: boss.x, y: boss.y, range: A.backkick.range, angle: boss.attack.angle, halfAngle: A.backkick.halfAngle });

// Stampede, kickflip, grind and glide: from him to where he will stop
export const dashLane = (boss) => lane(boss, boss.attack.angle, boss.attack.left, A[boss.attack.name].halfWidth);
export const fetchLane = dashLane;

export const throwLane = (from, angle, kind) => lane(from, angle, wallDistance(from, angle, M.shots[kind].radius), M.shots[kind].radius);
export const sparkLane = (spark) => lane(spark, spark.angle, spark.length, M.spark.halfWidth);
export const landing = (boss) => circle(boss.attack, A.ollie.radius);
export const stepSpot = (boss) => circle(boss.attack, A.phrase.radius);
export const swipeArc = (boss) => ({ kind: 'arc', x: boss.x, y: boss.y, range: A.both.range, angle: boss.attack.angle, halfAngle: A.both.halfAngle });
export const purseSpot = (boss) => circle(boss.attack.purse, A.both.purse.radius);
export const spinSpot = (boss) => circle(boss, A.pirouette.radius);
export const roseSpot = (rose) => circle(rose.to, M.roses.radius);

// The leash, from her hand to his backpack
export function leashLine(boss, gf) {
  return lane(gf, Math.atan2(boss.y - gf.y, boss.x - gf.x), Math.hypot(boss.x - gf.x, boss.y - gf.y), A.leash.halfWidth);
}

// Light that leaves a very shiny head
export const beamLine = (boss) => {
  const { angle } = boss.attack;
  return lane(boss, angle, clamp(wallDistance(boss, angle, 0), 0, A.beam.length), A.beam.halfWidth);
};
