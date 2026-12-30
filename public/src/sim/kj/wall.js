// The part of the castle wall nobody repaired. It holds up his balcony.

import { CONFIG } from '../../config.js';
import { clamp, touches } from '../geometry.js';
import { knockDown } from './lord.js';

const { wall: W } = CONFIG.kj;

export const createWall = (world, falls = 0) => {
  const hp = (W.hp + W.perFall * falls) * world.toughness;
  return { hp, maxHp: hp, broken: false };
};

// Where a ball that was sent back hits it, on the floor
export const wallFoot = () => ({ x: W.x + W.w / 2, y: W.y + W.h });

// A sword only has to reach the foot of it.
export const reachesWall = (shape, from) => touches(shape, clamp(from.x, W.x, W.x + W.w), W.y + W.h, 3);

export function damageWall(world, amount, by, angle = -Math.PI / 2) {
  const { kj: { wall }, players } = world;
  if (!wall || wall.broken) return;
  wall.hp = Math.max(0, wall.hp - amount);
  wall.broken = wall.hp === 0;
  const p = players.find((q) => q.id === by);
  world.events.push({ type: 'wallHit', broken: wall.broken, damage: Math.round(amount), player: by, x: p ? clamp(p.x, W.x, W.x + W.w) : W.x + W.w / 2, y: W.y + W.h / 2, angle });
  if (wall.broken) knockDown(world, world.boss);
}
