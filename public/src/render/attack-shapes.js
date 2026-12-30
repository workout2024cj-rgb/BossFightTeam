// Where the newer attacks hit, for drawing. Every reader copes with fields that are missing.

import { CONFIG } from '../config.js';

const A = CONFIG.boss.attacks;
const TWO_PI = Math.PI * 2;

const circle = (at, radius) => ({ kind: 'circle', x: at.x, y: at.y, radius });
export const lagSpot = (boss) => circle(boss.attack.x === undefined ? boss : boss.attack, A.lag?.radius ?? 44);
export const flexCircle = (boss) => circle(boss, A.flex?.radius ?? 70);
export const digCircle = (boss) => circle(boss, A.dig?.radius ?? 40);
export const fanRadius = () => A.fans?.radius ?? 9;
// The exact circle that has to be parried
export const fanCircles = (world) => (world.fans ?? []).filter((f) => f.state !== 'reflected').map((f) => circle(f, fanRadius()));
export const crackLane = (crack) => ({ kind: 'lane', x: crack.x, y: crack.y, angle: crack.angle, length: crack.length, halfWidth: crack.halfWidth });

export function teaLanes({ x, y, attack }) {
  const { angle = 0, streams = 2 } = attack;
  return Array.from({ length: streams }, (_, i) => (
    { kind: 'lane', x, y, angle: angle + (i / streams) * TWO_PI, length: A.tea?.length ?? 150, halfWidth: A.tea?.halfWidth ?? 9 }));
}

// 0 to 1: how far the ground under him has come in tearing open
export function eruption(attack) {
  const total = attack.windup || A.dig?.rise || 0.6;
  return Math.min(1, Math.max(0, 1 - (attack.left ?? total - (attack.time ?? 0)) / total));
}

export const inPuddle = (world, p) => (world.puddles ?? []).find((q) => Math.hypot(p.x - q.x, p.y - q.y) <= q.radius);
