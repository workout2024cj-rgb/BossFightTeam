import { CONFIG, TICK } from '../config.js';
import { ATTACKS } from './attacks.js';
import { addStagger, living } from './combat.js';
import { angleTo, distance, keepInArena } from './geometry.js';
import { clearHazards, leftovers } from './hazards.js';
import { between, pickWeighted, random } from './random.js';

const B = CONFIG.boss;

export function createBoss(world, x, y) {
  return {
    x,
    y,
    facing: Math.PI / 2,
    hp: CONFIG.fights[world.fight].maxHp * world.toughness,
    maxHp: CONFIG.fights[world.fight].maxHp * world.toughness,
    targetId: null, // the player he is after, see world.js
    speed: CONFIG.fights[world.fight].speed ?? 1,
    stagger: 0,
    sinceHit: 0,
    drama: 0,
    divaTime: 0,
    enraged: false, // below 40% health: Act II
    encore: false, // after his fake death: Act III
    state: 'stalk', // stalk | approach | attack | recover | kneel | taunt | fetch | fakeDeath | encore | dead
    time: 0,
    wait: 1,
    attack: null, // { name, phase, time, windup, ... }
    lastAttack: null,
    repeats: 0,
    attackCount: 0,
    usedAt: {}, // attack name -> attackCount when he last used it
    chained: false, // is this the second attack of a chain?
    stunned: false,
    under: false, // digging: can't be hit, and can be walked over
    criticalReady: false,
    strafe: random(world) < 0.5 ? -1 : 1,
  };
}

export const bossSpeed = (boss) =>
  boss.speed * (boss.divaTime > 0 ? B.drama.divaSpeed : 1) * (boss.enraged ? B.enragedSpeed : 1);

function setState(boss, state, extra) {
  Object.assign(boss, { state, time: 0, attack: null, stunned: false, under: false }, extra);
}

export function stepBoss(world, target) {
  const boss = world.boss;
  if (boss.state === 'dead') return;
  if (boss.state === 'fakeDeath' || boss.state === 'encore') {
    boss.time += TICK;
    STATES[boss.state](world, boss, target);
    return;
  }
  if (boss.hp <= 0) {
    collapse(world, boss);
    return;
  }

  if (!boss.enraged && boss.hp < boss.maxHp * B.enragedBelow) {
    boss.enraged = true;
    world.events.push({ type: 'enraged' });
  }
  if (boss.divaTime > 0) {
    boss.divaTime = Math.max(0, boss.divaTime - TICK);
    boss.drama = (boss.divaTime / B.drama.divaTime) * B.drama.max;
  }
  if (boss.stagger >= B.stagger.max) {
    setState(boss, 'kneel', { criticalReady: true, stagger: 0, chained: false });
    clearHazards(world);
    world.events.push({ type: 'staggered', x: boss.x, y: boss.y });
  }
  boss.sinceHit += TICK;
  if (boss.sinceHit > B.stagger.drainDelay) boss.stagger = Math.max(0, boss.stagger - B.stagger.drainPerSecond * TICK);

  if (!target) {
    if (boss.state !== 'taunt') setState(boss, 'taunt');
    Object.assign(world, { spotlight: null, frame: null, beams: [] });
    boss.time += TICK;
    return;
  }

  // Being staggered or stunned lasts its full time, however fast he is.
  const dt = boss.state === 'kneel' || boss.stunned ? TICK : TICK * bossSpeed(boss);
  boss.time += dt;
  STATES[boss.state]?.(world, boss, target, dt);
  keepInArena(boss, B.bodyRadius);
}

// Cameron's first death is an act. The second one isn't.
function collapse(world, boss) {
  const final = boss.encore || !CONFIG.fights[world.fight].encore;
  const event = final ? 'victory' : 'fakeDeath';
  setState(boss, final ? 'dead' : 'fakeDeath', {
    stagger: 0, drama: 0, divaTime: 0, enraged: true, criticalReady: false, chained: false, chainNext: false,
  });
  clearHazards(world);
  world.cats = [];
  world.events.push({ type: event, x: boss.x, y: boss.y });
}

const STATES = {
  fakeDeath(world, boss) {
    if (boss.time < B.encore.deathTime) return;
    setState(boss, 'encore', { encore: true });
    world.events.push({ type: 'encore', x: boss.x, y: boss.y });
  },

  encore(world, boss, target) {
    boss.hp = boss.maxHp * B.encore.health * Math.min(1, boss.time / B.encore.bowTime);
    if (boss.time < B.encore.bowTime) return;
    if (target) startAttack(world, boss, target, boss.lastAttack === 'entrance' ? 'note' : 'entrance');
    else rest(world, boss);
  },

  stalk(world, boss, target, dt) {
    boss.facing = angleTo(boss, target);
    if (reactToPlayer(world, boss, target)) return;
    const gap = distance(boss, target);
    if (gap > 70) walk(boss, boss.facing, B.walkSpeed * dt);
    else walk(boss, boss.facing + (Math.PI / 2) * boss.strafe, B.walkSpeed * 0.5 * dt);
    if (boss.time >= boss.wait) chooseAttack(world, boss, target);
  },

  // Walks into range for a Mic Swing. If the player keeps away, he does something else.
  approach(world, boss, target, dt) {
    boss.facing = angleTo(boss, target);
    if (reactToPlayer(world, boss, target)) return;
    walk(boss, boss.facing, B.approachSpeed * dt);
    if (distance(boss, target) <= B.attacks.mic.startRange) startAttack(world, boss, target, 'mic');
    else if (boss.time >= B.approachTime) chooseAttack(world, boss, target, ['mic']);
  },

  attack(world, boss, target, dt) {
    const a = boss.attack;
    a.time += dt;
    boss.facing = a.angle ?? angleTo(boss, target);
    const end = ATTACKS[a.name].step(world, boss, target, dt);
    if (!end) return;
    // Enraged, the first attack of a pair flows into the second, unless he hit a wall.
    const chains = boss.enraged && !boss.chained && !end.stunned;
    setState(boss, 'recover', {
      wait: chains ? Math.min(B.chainPause, end.recover) : end.recover,
      stunned: Boolean(end.stunned),
      chained: chains,
      chainNext: chains,
    });
  },

  recover(world, boss, target) {
    if (boss.time < boss.wait) return;
    if (boss.chainNext) {
      boss.chainNext = false;
      const far = distance(boss, target) > B.attacks.mic.startRange + 20;
      startAttack(world, boss, target, pickAttack(world, boss, target, far ? ['mic'] : []));
    } else {
      rest(world, boss);
    }
  },

  kneel(world, boss) {
    if (boss.time >= B.stagger.duration) rest(world, boss);
  },

  taunt(world, boss) { rest(world, boss); },

  // He runs to the ball, then sits down with it and forgets all about you.
  fetch(world, boss) {
    const { ball } = world;
    if (boss.sitting) {
      if (boss.time >= CONFIG.ball.sit) rest(world, boss);
      return;
    }
    boss.facing = angleTo(boss, ball);
    const gap = distance(boss, ball);
    walk(boss, boss.facing, Math.min(gap, CONFIG.ball.runSpeed * TICK));
    if (gap > 4 || ball.state !== 'landed') return;
    Object.assign(boss, { sitting: true, stunned: true, time: 0 });
    ball.state = 'gone';
    world.events.push({ type: 'ballFetched', x: boss.x, y: boss.y });
  },
};

function rest(world, boss) {
  setState(boss, 'stalk', { wait: between(world, B.pause), criticalReady: false, chained: false, chainNext: false });
  boss.strafe = random(world) < 0.5 ? -1 : 1;
  boss.targetId = null;
}

// Whatever he was doing, the ball is more important.
export function distract(world) {
  const { boss } = world;
  if (boss.hp <= 0 || ['kneel', 'dead'].includes(boss.state)) return false;
  setState(boss, 'fetch', { sitting: false, chained: false, chainNext: false });
  world.beams = [];
  return true;
}

// An airhorn. Whatever he was up to is over, unless he is already helpless. Returns whether he heard it.
export function startle(world, { stun, stagger }) {
  const { boss } = world;
  if (boss.hp <= 0 || ['kneel', 'dead', 'fakeDeath', 'encore'].includes(boss.state)) return false;
  addStagger(world, stagger);
  for (const cat of world.cats) Object.assign(cat, { state: 'flee', time: 0 });
  if (boss.stunned || boss.state === 'fetch') return true;
  clearHazards(world);
  setState(boss, 'recover', { wait: stun, stunned: true, chained: false, chainNext: false });
  return true;
}

function walk(boss, angle, step) {
  boss.x += Math.cos(angle) * step;
  boss.y += Math.sin(angle) * step;
}

// Healing is an opening and bowing is an insult. Decides once for each, on its first tick.
function reactToPlayer(world, boss, target) {
  const chance = { heal: CONFIG.fights[world.fight].healPunish ?? B.healPunishChance, bow: B.bowPunishChance }[target.state];
  if (!chance || target.stateTicks !== 1 || random(world) >= chance) return false;
  const ranged = ['entrance', 'note', 'sandbags'].find((name) => name !== boss.lastAttack && name in weightsOf(world).far);
  startAttack(world, boss, target, distance(boss, target) < B.closeRange ? 'mic' : ranged);
  return true;
}

const weightsOf = (world) => CONFIG.fights[world.fight].weights ?? B.weights;

// Attacks that ask for a parry, or for standing in one place.
const NEEDS_CALM = ['mic', 'monologue', 'photo', 'lag', 'slam', 'flex', 'moon', 'fans', 'tea'];

function pickAttack(world, boss, target, exclude = []) {
  const forced = world.cheats.nextAttack;
  if (forced) {
    world.cheats.nextAttack = null;
    return forced;
  }
  const { close, far } = weightsOf(world);
  const weights = { ...(distance(boss, target) < B.closeRange ? close : far) };
  for (const name of exclude) delete weights[name];
  if (boss.hp > boss.maxHp - B.attacks.protein.heal * world.toughness) delete weights.protein;
  // Big attacks never repeat. The swing may, once.
  if (boss.lastAttack !== 'mic' || boss.repeats >= 2) delete weights[boss.lastAttack];
  if (world.cats.length > 1) delete weights.bingus;
  if (leftovers(world)) for (const name of NEEDS_CALM) delete weights[name];
  for (const name of Object.keys(weights)) {
    const age = name in boss.usedAt ? boss.attackCount - boss.usedAt[name] + 1 : Infinity;
    if (name === 'monologue' && age <= B.attacks.monologue.minGap) delete weights.monologue;
    else weights[name] *= Math.min(B.freshness.max, age * B.freshness.perAttack) * (boss.encore && B.encore.weights[name] || 1);
  }
  return pickWeighted(world, weights);
}

function chooseAttack(world, boss, target, exclude) {
  const name = pickAttack(world, boss, target, exclude);
  if (name === 'mic' && distance(boss, target) > B.attacks.mic.startRange) setState(boss, 'approach');
  else startAttack(world, boss, target, name);
}

function startAttack(world, boss, target, name) {
  setState(boss, 'attack');
  boss.repeats = name === boss.lastAttack ? boss.repeats + 1 : 1;
  boss.lastAttack = name;
  boss.usedAt[name] = ++boss.attackCount;
  boss.attack = { name, time: 0, ...ATTACKS[name].start(world, boss, target, bossSpeed(boss)) };
  world.events.push({ type: 'attack', name, x: boss.x, y: boss.y, color: B.attacks[name].color });
}
