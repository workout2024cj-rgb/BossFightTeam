// His abs. Eight of them, and every one blocks swords.

import { CONFIG, toTicks } from '../../config.js';
import { angleDiff, angleTo } from '../geometry.js';

const C = CONFIG.cam;
const PIERCES = ['counter', 'cut', 'rushFinish']; // a perfect dodge catches him in the middle of a pose

// Which side they cover right now: null | 'front' | 'all'
export function absNow({ fight, boss, cam }) {
  if (fight !== 'daddy' || cam.guardBroken > 0 || boss.stunned || ['kneel', 'bow', 'dead'].includes(boss.state)) return null;
  const { abs } = C.acts[cam.act - 1];
  return abs === 'front' && boss.state === 'recover' ? null : abs;
}

// Called for every sword that reaches him. Returns whether it bounced off.
export function absBlock(world, p, swing) {
  const { boss } = world;
  const abs = absNow(world);
  if (!abs || PIERCES.includes(swing.kind)) return false;
  const angle = angleTo(boss, p);
  if (abs === 'front' && Math.abs(angleDiff(angle, boss.facing)) > C.abs.guard) return false;
  p.safeTicks = Math.max(p.safeTicks, toTicks(0.1));
  world.events.push({ type: 'absBlock', player: p.id, x: boss.x, y: boss.y - 14, angle });
  return true;
}

export function breakGuard(world, seconds = C.abs.broken) {
  const { boss, cam } = world;
  if (world.fight !== 'daddy' || boss.hp <= 0) return;
  const fresh = !cam.guardBroken;
  cam.guardBroken = Math.max(cam.guardBroken, seconds);
  if (fresh) world.events.push({ type: 'guardBreak', x: boss.x, y: boss.y });
}
