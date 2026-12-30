// Gel blasters, and what comes out of them. Nothing else gets through his armour.

import { CONFIG, TICK, toTicks } from '../../config.js';
import { addStagger, living } from '../combat.js';
import { angleTo, clamp, distance } from '../geometry.js';
import { between, random } from '../random.js';
import { addStyle } from '../style.js';
import { isStranded } from './shark.js';

const K = CONFIG.kj;
const G = K.gel;
const { blaster: B } = K;
const { arena } = CONFIG;

// Does a click fire, rather than swing the sword? Not while he is open to the sword, nor next to the stranded shark.
export function isArmed(world, p) {
  const { kj, boss } = world;
  if (!kj || !p.gel || !boss.armored) return false;
  return !(isStranded(kj.shark) && distance(p, kj.shark) < K.attacks.shark.hurtRadius + 28);
}

export const pullTrigger = (p) => Object.assign(p, { burst: G.burst, gelTicks: 0 });

// The rest of the burst. He can walk while it lasts, but anything else breaks it off.
export function stepTrigger(world, p) {
  if (p.gelTicks > 0) p.gelTicks--;
  if (!p.burst || p.gelTicks > 0) return;
  if (p.state !== 'move' || !p.gel) {
    p.burst = 0;
    return;
  }
  const angle = p.facing + ((p.burst % G.burst) - 1) * G.spread; // no dice: the browser has to guess the same
  const x = p.x + Math.cos(p.facing) * 12;
  const y = p.y + Math.sin(p.facing) * 12;
  world.kj.gels.push({ id: world.nextId++, x, y, vx: Math.cos(angle) * G.speed, vy: Math.sin(angle) * G.speed, player: p.id });
  p.gel--;
  p.burst--;
  p.gelTicks = toTicks(p.burst ? G.gap : G.again);
  world.events.push({ type: 'gelFire', player: p.id, x, y, angle });
  if (p.gel) return;
  p.burst = 0;
  world.events.push({ type: 'gelEmpty', player: p.id, x: p.x, y: p.y });
}

// Runs even while everything else is in bullet time.
export function stepGels(world) {
  const { kj, boss } = world;
  for (const gel of kj.gels) {
    gel.x += gel.vx * TICK;
    gel.y += gel.vy * TICK;
    gel.gone = gel.x < arena.left || gel.x > arena.right || gel.y < arena.top || gel.y > arena.bottom;
    if (gel.gone || !boss.armored || distance(gel, boss) > CONFIG.boss.hurtRadius + G.radius) continue;
    gel.gone = true;
    addStagger(world, G.stagger);
    const p = world.players.find((q) => q.id === gel.player);
    if (p) addStyle(world, p, G.style);
    world.events.push({ type: 'gelHit', player: gel.player, x: gel.x, y: gel.y, angle: angleTo(gel, boss) });
  }
  kj.gels = kj.gels.filter((gel) => !gel.gone);
}

// There is always one on its way for someone without: he can't be beaten otherwise.
export function stepBlasters(world) {
  const { kj } = world;
  const alive = living(world);
  const unarmed = alive.filter((p) => !p.gel);
  for (const blaster of kj.blasters) {
    blaster.time += TICK;
    const p = alive.find((q) => q.gel < G.shots && distance(q, blaster) <= B.pickup);
    if (!p) continue;
    blaster.taken = true;
    p.gel = G.shots;
    world.events.push({ type: 'blasterTaken', player: p.id, x: blaster.x, y: blaster.y });
  }
  kj.blasters = kj.blasters.filter((blaster) => !blaster.taken && blaster.time < blaster.life);
  if (unarmed.length === alive.length && !kj.blasters.length) kj.blasterIn = Math.min(kj.blasterIn, B.empty);
  kj.blasterIn = Math.max(0, kj.blasterIn - TICK);
  if (kj.blasterIn > 0 || kj.blasters.length >= unarmed.length) return;
  appear(world, unarmed[Math.floor(random(world) * unarmed.length)]);
  kj.blasterIn = between(world, B.every) / alive.length;
}

// Close enough to fetch, far enough to have to
function appear(world, p) {
  let spot;
  for (let i = 0; i < 20; i++) {
    const angle = random(world) * Math.PI * 2;
    const far = between(world, [B.clear, B.near]);
    spot = {
      x: clamp(p.x + Math.cos(angle) * far, arena.left + 20, arena.right - 20),
      y: clamp(p.y + Math.sin(angle) * far, arena.top + 20, arena.bottom - 14),
    };
    if (distance(spot, world.boss) > B.clear && distance(spot, p) > B.clear * 0.7) break;
  }
  world.kj.blasters.push({ id: world.nextId++, ...spot, time: 0, life: B.life });
  world.events.push({ type: 'blasterAppears', ...spot });
}
