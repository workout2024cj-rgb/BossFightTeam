// Things thrown in an arc: his fire pins, and his grenades, which lie there for a moment first.

import { CONFIG, TICK } from '../../config.js';
import { addStagger, hitPlayers } from '../combat.js';
import { distance } from '../geometry.js';

const A = CONFIG.kj.attacks;

export function throwAt(world, kind, { x, y }, to, { air, fuse, radius }) {
  world.kj.grenades.push({ id: world.nextId++, kind, from: { x, y }, to, x, y, time: 0, air, fuse, radius, done: [] });
}

export function stepGrenades(world) {
  const { kj } = world;
  for (const g of kj.grenades) {
    const before = g.time;
    g.time += TICK;
    const t = Math.min(1, g.time / g.air);
    g.x = g.from.x + (g.to.x - g.from.x) * t;
    g.y = g.from.y + (g.to.y - g.from.y) * t;
    if (g.kind === 'grenade' && before < g.air && g.time >= g.air) world.events.push({ type: 'grenadeBounce', x: g.x, y: g.y });
    if (g.time >= g.air + g.fuse) burst(world, g);
  }
  kj.grenades = kj.grenades.filter((g) => !g.gone);
}

function burst(world, g) {
  const { boss } = world;
  const pin = g.kind === 'pin';
  g.gone = true;
  hitPlayers(world, g, { kind: 'circle', x: g.x, y: g.y, radius: g.radius }, { damage: (pin ? A.pins : A.grenades).damage, parryable: false });
  world.events.push({ type: pin ? 'pinLand' : 'grenadeBurst', x: g.x, y: g.y });
  // They are gel grenades. He should have thought of that.
  if (pin || distance(g, boss) > g.radius + CONFIG.boss.hurtRadius) return;
  addStagger(world, A.grenades.stagger);
  world.events.push({ type: 'gelHit', x: boss.x, y: boss.y });
}
