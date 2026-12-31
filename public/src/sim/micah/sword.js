// What a sword meets in Mi-Cuh's fights, apart from him.

import { CONFIG, toTicks } from '../../config.js';
import { freeze } from '../combat.js';
import { angleDiff, angleTo, touches } from '../geometry.js';
import { styleDamage, addStyle } from '../style.js';
import { hitGirlfriend, onHit } from './couple.js';
import { offendDonkey } from './donkey.js';

const M = CONFIG.mi;

export function swordHitsMi(world, p, swing, shape) {
  const { gf } = world.mi;
  if (!gf || gf.away || swing.done.includes('gf') || world.boss.hp <= 0 || !touches(shape, gf.x, gf.y, M.gf.hurtRadius)) return;
  swing.done.push('gf');
  freeze(world, CONFIG.hitStop[swing.heavy ? 'heavy' : 'light']);
  addStyle(world, p, CONFIG.style.light);
  hitGirlfriend(world, p, Math.round(swing.damage * M.gf.share * styleDamage(p)), swing);
}

// Called for every sword that reaches him. A stubborn donkey blocks whatever comes from the front.
export function blocks(world, p, swing) {
  const { boss } = world;
  if (world.fight === 'couple') onHit(world, 'him', swing.damage);
  if (boss.attack?.name !== 'sit') return false;
  const front = Math.abs(angleDiff(angleTo(boss, p), boss.attack.angle)) < M.attacks.sit.guard;
  if (front) {
    p.safeTicks = Math.max(p.safeTicks, toTicks(0.1));
    world.events.push({ type: 'blocked', player: p.id, x: boss.x, y: boss.y - 14, angle: angleTo(p, boss) });
    return true;
  }
  offendDonkey(world, swing.damage);
  return false;
}
