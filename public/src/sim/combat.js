// Every hit in the game goes through here.

import { CONFIG, toTicks } from '../config.js';
import { addHype } from './crowd.js';
import { angleTo, clamp, touches } from './geometry.js';
import { absBlock } from './cameron/abs.js';
import { swordHitsBoys } from './cameron/boys.js';
import { swordHitsProps } from './kj/sword.js';
import { blocks, swordHitsMi } from './micah/sword.js';
import { startSlow } from './rush.js';
import { addStyle, styleDamage } from './style.js';

const P = CONFIG.player;
const B = CONFIG.boss;
const H = CONFIG.crowd;
const S = CONFIG.style;

export const isBeaten = (boss) => boss.state === 'dead';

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

// Can a sword get at him? Not while he digs, nor (KJ) up on his balcony, in the air, in armour or in the middle of a grand entrance.
export const outOfReach = (boss) =>
  Boolean(boss.under || boss.perched || boss.armored || boss.air > 0 || boss.encore) || boss.state === 'santa' || boss.state === 'mount' || boss.state === 'ascend';

// Not while he is dead or being yelled at, either.
const canBeHit = (boss) => !isBeaten(boss) && boss.state !== 'mom' && !outOfReach(boss) && boss.hp > 0;

// How much tougher he gets for each player after the first. A stage may have numbers of its own.
export const extraPer = (fight, what) => CONFIG.fights[fight][`${what}PerExtra`] ?? CONFIG.coop[`${what}PerExtra`];

// One player's hit must not stop time for the others.
export function freeze(world, seconds) {
  if (world.coop || world.cam?.poses) return; // nor does the group photo wait, it is on the beat
  world.freezeTicks = Math.max(world.freezeTicks, toTicks(seconds));
}

export function addDrama(world, amount) {
  const boss = world.boss;
  if (!boss || boss.divaTime > 0 || isBeaten(boss)) return;
  boss.drama = clamp(boss.drama + amount, 0, B.drama.max);
  if (boss.drama >= B.drama.max) {
    boss.divaTime = B.drama.divaTime;
    world.events.push({ type: 'divaMode' });
  }
}

// No use staggering him now
const HELPLESS = ['kneel', 'mom', 'santa', 'fall', 'downed', 'climb', 'mount', 'crashed', 'backflip', 'tangled', 'argue', 'bow', 'wake', 'ascend'];

export function addStagger(world, amount) {
  const boss = world.boss;
  if (!boss || HELPLESS.includes(boss.state) || boss.perched || boss.encore || isBeaten(boss)) return;
  boss.sinceHit = 0;
  boss.stagger = Math.min(B.stagger.max, boss.stagger + amount / world.toughness);
}

// Tests one attack against every player. `attack.done` lists players it has already
// been settled for, so nobody is hit twice by one swing, or again after dodging it.
// Returns the players who parried it.
export function hitPlayers(world, attack, shape, { damage, parryable, staggerOnParry = 0, from = shape }) {
  const parried = [];
  // In bullet time his blows take longer to land, so everyone's timing gets that much more room.
  const stretch = world.slowTicks > 0 ? P.rush.slow : 1;
  const parrying = (p) => p.state === 'parry' && p.stateTicks <= toTicks(P.parry.window) * stretch;
  const rolling = (p) => p.state === 'roll' && p.stateTicks <= toTicks(P.roll.invincible) * stretch;
  for (const p of world.players) {
    if (p.state === 'dead' || attack.done.includes(p.id)) continue;
    if (!touches(shape, p.x, p.y, P.hurtRadius)) continue;
    attack.done.push(p.id);
    if (world.cheats.invincible) continue;

    if (parryable && parrying(p)) {
      p.state = 'move';
      p.stateTicks = 0;
      p.safeTicks = toTicks(P.parry.safeAfter);
      if (p.buffer?.action === 'parry') p.buffer = null; // a double tap must not waste the success
      p.facing = angleTo(p, from);
      addStagger(world, staggerOnParry);
      addDrama(world, B.drama.onParry);
      addHype(world, p, H.parry);
      addStyle(world, p, S.parry);
      // His five balls have a reward of their own, see `encore` in kj/shots.js.
      if (++p.parries >= P.rush.parries && !attack.volley) startSlow(world, p);
      freeze(world, CONFIG.hitStop.parry);
      world.events.push({ type: 'parry', player: p.id, x: p.x, y: p.y, angle: p.facing });
      parried.push(p);
    } else if (isInvincible(p) || rolling(p)) {
      if (p.state === 'roll' && p.stateTicks <= toTicks(P.roll.lastMoment)) {
        addDrama(world, B.drama.onLastMomentDodge);
        addHype(world, p, H.lastMomentDodge);
        addStyle(world, p, S.dodge);
        p.counterTicks = toTicks(P.counter.time);
        world.events.push({ type: 'lastMomentDodge', player: p.id, x: p.x, y: p.y });
        startSlow(world, p);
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
  addStyle(world, p, S.hurt);
  p.rush = 0;
  p.parries = 0;
  freeze(world, CONFIG.hitStop.hurt);
  world.events.push({ type: p.hp > 0 ? 'hurt' : 'death', player: p.id, x: p.x, y: p.y, damage });
}

// Hits while he drinks his shake. Enough of them and he spills it (see stages/alpha.js).
export function offend(world, p, amount) {
  const a = world.boss.attack;
  amount /= world.toughness;
  if (a?.name !== 'protein') return;
  const { spillDamage } = B.attacks.protein;
  const spills = a.offence < spillDamage && a.offence + amount >= spillDamage;
  a.offence += amount;
  if (spills) addHype(world, p, H.interrupt);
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

// His own fan, or whatever KJ threw, sent back by a player. `thrown` reaches KJ where a sword doesn't.
export function bruiseBoss(world, { damage, stagger, by, angle, thrown = false }) {
  const { boss } = world;
  if (!canBeHit(boss) && !(thrown && boss.hp > 0)) return;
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
  if (world.kj) swordHitsProps(world, p, swing, shape);
  if (world.mi) swordHitsMi(world, p, swing, shape);
  if (world.cam && swordHitsBoys(world, p, swing, shape)) { freeze(world, CONFIG.hitStop[swing.heavy ? 'heavy' : 'light']); addStyle(world, p, S.light); }
  if (!boss || !canBeHit(boss) || swing.done.includes('boss')) return;
  if (!touches(shape, boss.x, boss.y, B.hurtRadius)) return;
  swing.done.push('boss');
  if (world.mi && blocks(world, p, swing)) return;
  if (world.cam && absBlock(world, p, swing)) return;

  const critical = swing.heavy && ['kneel', 'downed', 'crashed', 'tangled', 'bow'].includes(boss.state) && boss.criticalReady;
  if (critical) boss.criticalReady = false;
  let damage = Math.round((critical ? B.stagger.criticalDamage : swing.damage) * styleDamage(p));
  // Cameron's last bow: only a heavy ends it, and it always does.
  if (world.cam && boss.state === 'bow') damage = critical ? Math.ceil(boss.hp) : Math.max(0, Math.min(damage, Math.ceil(boss.hp) - 1));
  boss.hp = Math.max(0, boss.hp - damage);
  addStagger(world, swing.stagger * (boss.stilts ? CONFIG.kj.wobble : 1));
  offend(world, p, damage);
  if (critical) addHype(world, p, H.critical);
  if (swing.finisher) addHype(world, p, H.comboFinisher);
  if (boss.hp === 0) addHype(world, p, H.knockout);
  const kind = critical ? 'critical' : swing.kind ?? (swing.heavy ? 'heavy' : swing.finisher ? 'finisher' : 'light');
  addStyle(world, p, S[kind] + (swing.onBeat ? S.onBeat : 0));
  freeze(world, CONFIG.hitStop[kind] ?? CONFIG.hitStop.light);
  const angle = angleTo(p, boss);
  world.events.push({
    type: 'bossHit', player: p.id, x: boss.x - Math.cos(angle) * 8, y: boss.y - Math.sin(angle) * 8 - 14,
    angle, damage, heavy: swing.heavy, critical, kind, index: swing.index, onBeat: swing.onBeat,
  });
}

export function killCat(world, cat, p) {
  cat.dead = true;
  addHype(world, p, H.catDeath);
  addStyle(world, p, S.cat);
  world.events.push({ type: 'catDeath', player: p.id, x: cat.x, y: cat.y });
}
