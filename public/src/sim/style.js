// Style: how good a fight looks. Hitting, parrying and dodging raise it, on the beat of the
// music even more; standing around and getting hit lower it. A higher rank hits a little harder.

import { CONFIG, TICK } from '../config.js';
import { clamp } from './geometry.js';

const S = CONFIG.style;

export const rankOf = (p) => S.ranks.findLastIndex((rank) => p.style >= rank.from);
export const styleDamage = (p) => S.ranks[rankOf(p)].damage;

export function addStyle(world, p, amount) {
  if (p.state === 'dead') return;
  const before = rankOf(p);
  p.style = clamp(p.style + amount, 0, S.max);
  if (amount > 0) p.styleHold = S.hold;
  const rank = rankOf(p);
  if (rank > before) world.events.push({ type: 'rankUp', player: p.id, rank, x: p.x, y: p.y });
}

export function stepStyle(p) {
  p.styleHold = Math.max(0, p.styleHold - TICK);
  if (!p.styleHold) p.style = Math.max(0, p.style - S.fadePerSecond * TICK);
}
