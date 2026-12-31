// Staged moments of Mi-Cuh's fights.
import { startAttack } from '../public/src/sim/guest.js';
import { setup } from './setup.js';

export const MI_ATTACKS = {
  backkick: 'donkey', stampede: 'donkey', heehaw: 'donkey', bales: 'donkey',
  kickflip: 'wheel', grind: 'wheel', ollie: 'wheel',
  fetch: 'couple', leash: 'couple', both: 'couple', shoes: 'couple',
  phrase: 'recital', beam: 'recital', pirouette: 'recital', glide: 'recital', tap: 'recital',
};

// About to start this attack
export function stageMi(attack, { rage = false, x = 240, y = 175, ...options } = {}) {
  const s = setup({ fight: MI_ATTACKS[attack] ?? 'donkey', x, y, ...options });
  const { b, world } = s;
  if (rage) Object.assign(b, { enraged: true, flipped: true, hp: b.maxHp * 0.4 });
  if (world.mi.gf) Object.assign(world.mi.gf, { x: 286, y: 126 });
  if (attack === 'sit') b.hp = b.maxHp * 0.7;
  if (world.mi.roseIn) world.mi.roseIn = 1e9;
  startAttack(world, b, s.p, attack);
  world.events.length = 0;
  world.cheats.nextAttack = null;
  return s;
}

// Nothing left that could hurt anyone
export const isTidy = ({ mi, rings }) => !mi.shots.some((s) => s.state === 'out') && !mi.sparks.length && !mi.roses.some((r) => r.bomb) && !rings.length;
