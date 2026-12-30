// What a sword can hit in his fights, apart from him.

import { CONFIG } from '../../config.js';
import { freeze } from '../combat.js';
import { angleTo, touches } from '../geometry.js';
import { addStyle } from '../style.js';
import { killMinion } from './minions.js';
import { isStranded, whackShark } from './shark.js';
import { damageWall, reachesWall } from './wall.js';

const K = CONFIG.kj;

export function swordHitsProps(world, p, swing, shape) {
  const { kj, boss } = world;
  for (const minion of kj.minions) {
    if (minion.dead || !touches(shape, minion.x, minion.y, K.minion.hurtRadius)) continue;
    killMinion(world, minion, p);
    freeze(world, CONFIG.hitStop.light);
  }
  if (kj.wall && boss.perched && !swing.done.includes('wall') && reachesWall(shape, p)) {
    swing.done.push('wall');
    addStyle(world, p, CONFIG.style.light);
    freeze(world, swing.heavy ? CONFIG.hitStop.heavy : CONFIG.hitStop.light);
    damageWall(world, swing.damage * K.wall.sword, p.id);
  }
  if (isStranded(kj.shark) && touches(shape, kj.shark.x, kj.shark.y, K.attacks.shark.hurtRadius)) {
    freeze(world, CONFIG.hitStop.heavy);
    whackShark(world, p);
  }
  if (boss.armored && !swing.done.includes('boss') && touches(shape, boss.x, boss.y, CONFIG.boss.hurtRadius)) {
    swing.done.push('boss');
    const angle = angleTo(p, boss);
    world.events.push({ type: 'swordBounces', player: p.id, x: boss.x - Math.cos(angle) * 8, y: boss.y - Math.sin(angle) * 8 - 14, angle });
  }
}
