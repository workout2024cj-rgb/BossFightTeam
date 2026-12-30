// Every hit in the game goes through here.

import { CONFIG, toTicks } from '../config.js';
import { addHype } from './crowd.js';
import { angleTo, clamp, touches } from './geometry.js';

const P = CONFIG.player;
const B = CONFIG.boss;
const H = CONFIG.crowd;

// Dead, pretending to be dead, or bowing about it.
export const isOffstage = (boss) => ['dead', 'fakeDeath', 'encore'].includes(boss.state);

export const living = (world) => world.players.filter((p) => p.state !== 'dead');

// Together, attacks with several blows go round the team: his target first, then the others in turn.
export function inTurn(world, target, index) {
  const alive = living(world);
  return alive[(Math.max(0, alive.indexOf(target)) + index) % alive.length] ?? target;
}

// Who this blow is for, even once he is down, so its marker never jumps to someone else.
export const preyOf = (world, boss, target) => world.players.find((p) => p.id === boss.attack.prey) ?? target;

export const isInvincible = (p) =>
  p.state === 'dead' || p.safeTicks > 0 ||
  (p.state === 'roll' && p.stateTicks <= toTicks(P.roll.invincible));

export const isParrying = (p) => p.state === 'parry' && p.stateTicks <= toTicks(P.parry.window);

// Not while he is dead, or digging.
const canBeHit = (boss) => !isOffstage(boss) && !boss.under && boss.hp > 0;

// How much tougher he gets for each player after the first. Cameron has numbers of his own.
export const extraPer = (fight, what) => CONFIG.fights[fight][`${what}PerExtra`] ?? CONFIG.coop[`${what}PerExtra`];

// One player's hit must not stop time for the others.
export function freeze(world, seconds) {
  if (world.coop) return;
  world.freezeTicks = Math.max(world.freezeTicks, toTicks(seconds));
}

export function addDrama(world, amount) {
  const boss = world.boss;
  if (!boss || boss.divaTime > 0 || isOffstage(boss)) return;
  boss.drama = clamp(boss.drama + amount, 0, B.drama.max);
  if (boss.drama >= B.drama.max) {
    boss.divaTime = B.drama.divaTime;
    world.events.push({ type: 'divaMode' });
  }
}

export function addStagger(world, amount) {
  const boss = world.boss;
  if (!boss || boss.state === 'kneel' || isOffstage(boss)) return;
  boss.sinceHit = 0;
  boss.stagger = Math.min(B.stagger.max, boss.stagger + amount / world.toughness);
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
      addHype(world, p, H.parry);
      freeze(world, CONFIG.hitStop.parry);
      world.events.push({ type: 'parry', player: p.id, x: p.x, y: p.y, angle: p.facing });
      parried.push(p);
    } else if (isInvincible(p)) {
      if (p.state === 'roll' && p.stateTicks <= toTicks(P.roll.lastMoment)) {
        addDrama(world, B.drama.onLastMomentDodge);
        addHype(world, p, H.lastMomentDodge);
        p.counterTicks = toTicks(P.counter.time);
        world.events.push({ type: 'lastMomentDodge', player: p.id, x: p.x, y: p.y });
      }
    } else {
      hurtPlayer(world, p, damage, from);
    }
  }
  return parried;
}

// For attacks that stay: whoever is still inside when his roll or his safe moment ends is hit after all.
export function hitWhileInside(world, attack, shape, options) {
  attack.done = living(world)
    .filter((p) => attack.done.includes(p.id) && isInvincible(p) && touches(shape, p.x, p.y, P.hurtRadius))
    .map((p) => p.id);
  return hitPlayers(world, attack, shape, options);
}

function hurtPlayer(world, p, amount, from) {
  const damage = Math.round(amount * (1 + (world.players.length - 1) * extraPer(world.fight, 'damage')));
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
  addHype(world, p, H.hurt);
  freeze(world, CONFIG.hitStop.hurt);
  world.events.push({ type: p.hp > 0 ? 'hurt' : 'death', player: p.id, x: p.x, y: p.y, damage });
}

// Damage that wears a player down without a flinch, a push or a safe moment afterwards.
export function drainPlayer(world, p, damage) {
  if (world.cheats.invincible) return;
  p.hp = Math.max(0, p.hp - damage);
  addDrama(world, B.drama.onOutOfLight);
  addHype(world, p, H.outOfLight);
  world.events.push({ type: 'outOfLight', player: p.id, x: p.x, y: p.y, damage });
  if (p.hp > 0) return;
  Object.assign(p, { state: 'dead', stateTicks: 0, buffer: null });
  world.events.push({ type: 'death', player: p.id, x: p.x, y: p.y, damage });
}

// Anything rude done to him mid-speech or mid-shake. Enough of it and he stops (see attacks.js).
export function offend(world, p, amount) {
  const a = world.boss.attack;
  amount /= world.toughness;
  if (a?.name === 'protein') {
    const spills = a.offence < B.attacks.protein.spillDamage && a.offence + amount >= B.attacks.protein.spillDamage;
    a.offence += amount;
    if (spills) addHype(world, p, H.interrupt);
    return;
  }
  if (a?.name !== 'monologue' || a.phase !== 'active') return;
  const { interruptDamage } = B.attacks.monologue;
  const before = a.offence;
  a.offence += amount;
  if (before < interruptDamage && a.offence >= interruptDamage) {
    addDrama(world, B.drama.onInterrupt);
    addHype(world, p, H.interrupt);
  }
}

// His own sandbags don't care who he is. They never finish him off: that's the player's job.
export function bonkBoss(world, bag) {
  const { boss } = world;
  const { bonkDamage, bonkStagger } = B.attacks.sandbags;
  if (!canBeHit(boss) || boss.hp <= bonkDamage || !touches(bag, boss.x, boss.y, B.hurtRadius)) return;
  boss.hp -= bonkDamage;
  addStagger(world, bonkStagger);
  world.events.push({ type: 'bossHit', x: boss.x, y: boss.y - 14, angle: Math.PI / 2, damage: bonkDamage, heavy: false, critical: false });
}

// His own fan, sent back by a player.
export function bruiseBoss(world, { damage, stagger, by, angle }) {
  const { boss } = world;
  if (!canBeHit(boss)) return;
  boss.hp = Math.max(0, boss.hp - damage);
  addStagger(world, stagger);
  const p = world.players.find((q) => q.id === by);
  if (p && boss.hp === 0) addHype(world, p, H.knockout);
  world.events.push({ type: 'bossHit', player: by, x: boss.x, y: boss.y - 14, angle, damage, heavy: false, critical: false });
}

// One tick of a player's sword. `swing.done` works like `attack.done` above.
export function swordHits(world, p, swing, shape) {
  const { boss, cats } = world;
  for (const cat of cats) {
    if (cat.dead || !touches(shape, cat.x, cat.y, CONFIG.cat.hurtRadius)) continue;
    killCat(world, cat, p);
    freeze(world, CONFIG.hitStop.light);
  }
  if (!boss || !canBeHit(boss) || swing.done.includes('boss')) return;
  if (!touches(shape, boss.x, boss.y, B.hurtRadius)) return;
  swing.done.push('boss');

  const critical = swing.heavy && boss.state === 'kneel' && boss.criticalReady;
  if (critical) boss.criticalReady = false;
  const damage = critical ? B.stagger.criticalDamage : swing.damage;
  boss.hp = Math.max(0, boss.hp - damage);
  addStagger(world, swing.stagger);
  offend(world, p, damage);
  if (critical) addHype(world, p, H.critical);
  if (swing.finisher) addHype(world, p, H.comboFinisher);
  if (boss.hp === 0) addHype(world, p, H.knockout);
  freeze(world, swing.heavy ? CONFIG.hitStop.heavy : CONFIG.hitStop.light);
  const angle = angleTo(p, boss);
  world.events.push({
    type: 'bossHit', player: p.id, x: boss.x - Math.cos(angle) * 8, y: boss.y - Math.sin(angle) * 8 - 14,
    angle, damage, heavy: swing.heavy, critical,
  });
}

export function killCat(world, cat, p) {
  cat.dead = true;
  addHype(world, p, H.catDeath);
  world.events.push({ type: 'catDeath', player: p.id, x: cat.x, y: cat.y });
}
