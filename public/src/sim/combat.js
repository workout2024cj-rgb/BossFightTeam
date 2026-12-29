// Every hit in the game goes through here.

import { CONFIG, toTicks } from '../config.js';
import { angleTo, clamp, touches } from './geometry.js';

const P = CONFIG.player;
const B = CONFIG.boss;

export const isInvincible = (p) =>
  p.state === 'dead' || p.safeTicks > 0 ||
  (p.state === 'roll' && p.stateTicks <= toTicks(P.roll.invincible));

export const isParrying = (p) => p.state === 'parry' && p.stateTicks <= toTicks(P.parry.window);

export function freeze(world, seconds) {
  world.freezeTicks = Math.max(world.freezeTicks, toTicks(seconds));
}

export function addDrama(world, amount) {
  const boss = world.boss;
  if (!boss || boss.divaTime > 0 || boss.state === 'dead') return;
  boss.drama = clamp(boss.drama + amount, 0, B.drama.max);
  if (boss.drama >= B.drama.max) {
    boss.divaTime = B.drama.divaTime;
    world.events.push({ type: 'divaMode' });
  }
}

export function addStagger(world, amount) {
  const boss = world.boss;
  if (!boss || boss.state === 'kneel' || boss.state === 'dead') return;
  boss.sinceHit = 0;
  boss.stagger = Math.min(B.stagger.max, boss.stagger + amount);
}

// Tests one attack against every player. `attack.done` lists players it has already
// been settled for, so nobody is hit twice by one swing, or again after dodging it.
// Returns the players who parried it.
export function hitPlayers(world, attack, shape, { damage, parryable, staggerOnParry = 0, from = shape }) {
  const parried = [];
  for (const p of world.players) {
    if (p.state === 'dead' || attack.done.includes(p.id)) continue;
    if (!touches(shape, p.x, p.y, P.hurtRadius)) continue;
    attack.done.push(p.id);
    if (world.cheats.invincible) continue;

    if (parryable && isParrying(p)) {
      p.state = 'move';
      p.stateTicks = 0;
      p.safeTicks = toTicks(P.parry.safeAfter);
      if (p.buffer?.action === 'parry') p.buffer = null; // a double tap must not waste the success
      p.facing = angleTo(p, from);
      addStagger(world, staggerOnParry);
      addDrama(world, B.drama.onParry);
      freeze(world, CONFIG.hitStop.parry);
      world.events.push({ type: 'parry', player: p.id, x: p.x, y: p.y, angle: p.facing });
      parried.push(p);
    } else if (isInvincible(p)) {
      if (p.state === 'roll' && p.stateTicks <= toTicks(P.roll.lastMoment)) {
        addDrama(world, B.drama.onLastMomentDodge);
        world.events.push({ type: 'lastMomentDodge', player: p.id, x: p.x, y: p.y });
      }
    } else {
      hurtPlayer(world, p, damage, from);
    }
  }
  return parried;
}

function hurtPlayer(world, p, damage, from) {
  p.hp = Math.max(0, p.hp - damage);
  p.buffer = null;
  p.combo = 0;
  p.stateTicks = 0;
  const away = angleTo(from, p);
  p.vx = Math.cos(away) * P.hurt.knockback;
  p.vy = Math.sin(away) * P.hurt.knockback;
  p.state = p.hp > 0 ? 'hurt' : 'dead';
  p.safeTicks = toTicks(P.hurt.flinch + P.hurt.invincible);
  addDrama(world, B.drama.onHit);
  freeze(world, CONFIG.hitStop.hurt);
  world.events.push({ type: p.hp > 0 ? 'hurt' : 'death', player: p.id, x: p.x, y: p.y, damage });
}

// One tick of a player's sword. `swing.done` works like `attack.done` above.
export function swordHits(world, p, swing, shape) {
  const { boss, cats } = world;
  for (const cat of cats) {
    if (cat.dead || !touches(shape, cat.x, cat.y, CONFIG.cat.hurtRadius)) continue;
    killCat(world, cat);
    freeze(world, CONFIG.hitStop.light);
  }
  if (!boss || boss.state === 'dead' || swing.done.includes('boss')) return;
  if (!touches(shape, boss.x, boss.y, B.hurtRadius)) return;
  swing.done.push('boss');

  const critical = swing.heavy && boss.state === 'kneel' && boss.criticalReady;
  if (critical) boss.criticalReady = false;
  const damage = critical ? B.stagger.criticalDamage : swing.damage;
  boss.hp = Math.max(0, boss.hp - damage);
  addStagger(world, swing.heavy ? B.stagger.heavy : B.stagger.light);
  freeze(world, swing.heavy ? CONFIG.hitStop.heavy : CONFIG.hitStop.light);
  const angle = angleTo(p, boss);
  world.events.push({
    type: 'bossHit', x: boss.x - Math.cos(angle) * 8, y: boss.y - Math.sin(angle) * 8 - 14,
    angle, damage, heavy: swing.heavy, critical,
  });
}

export function killCat(world, cat) {
  cat.dead = true;
  world.events.push({ type: 'catDeath', x: cat.x, y: cat.y });
}
