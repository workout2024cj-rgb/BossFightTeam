import { CONFIG, TICK } from '../config.js';
import { ATTACKS } from './attacks.js';
import { angleTo, distance, keepInArena } from './geometry.js';
import { between, pickWeighted, random } from './random.js';

const B = CONFIG.boss;

export function createBoss(world, x, y) {
  return {
    x,
    y,
    facing: Math.PI / 2,
    hp: B.maxHp,
    stagger: 0,
    sinceHit: 0,
    drama: 0,
    divaTime: 0,
    enraged: false, // below 40% health: Act II
    encore: false, // after his fake death: Act III
    state: 'stalk', // stalk | approach | attack | recover | kneel | taunt | dead
    time: 0,
    wait: 1,
    attack: null, // { name, phase, time, windup, ... }
    lastAttack: null,
    repeats: 0,
    chained: false, // is this the second attack of a chain?
    stunned: false,
    criticalReady: false,
    strafe: random(world) < 0.5 ? -1 : 1,
  };
}

export const bossSpeed = (boss) =>
  (boss.divaTime > 0 ? B.drama.divaSpeed : 1) * (boss.enraged ? B.enragedSpeed : 1);

function setState(boss, state, extra) {
  Object.assign(boss, { state, time: 0, attack: null, stunned: false }, extra);
}

export function stepBoss(world, target) {
  const boss = world.boss;
  if (boss.state === 'dead') return;
  if (boss.hp <= 0) {
    setState(boss, 'dead');
    clearHazards(world);
    world.cats = [];
    world.events.push({ type: 'victory', x: boss.x, y: boss.y });
    return;
  }

  if (!boss.enraged && boss.hp < B.maxHp * B.enragedBelow) {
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
    boss.time += TICK;
    return;
  }

  // Being staggered or stunned lasts its full time, however fast he is.
  const dt = boss.state === 'kneel' || boss.stunned ? TICK : TICK * bossSpeed(boss);
  boss.time += dt;
  STATES[boss.state]?.(world, boss, target, dt);
  keepInArena(boss, B.bodyRadius);
}

const STATES = {
  stalk(world, boss, target, dt) {
    boss.facing = angleTo(boss, target);
    if (reactToHeal(world, boss, target)) return;
    const gap = distance(boss, target);
    if (gap > 70) walk(boss, boss.facing, B.walkSpeed * dt);
    else walk(boss, boss.facing + (Math.PI / 2) * boss.strafe, B.walkSpeed * 0.5 * dt);
    if (boss.time >= boss.wait) chooseAttack(world, boss, target);
  },

  // Walks into range for a Mic Swing. If the player keeps away, he does something else.
  approach(world, boss, target, dt) {
    boss.facing = angleTo(boss, target);
    if (reactToHeal(world, boss, target)) return;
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
};

function rest(world, boss) {
  setState(boss, 'stalk', { wait: between(world, B.pause), criticalReady: false, chained: false, chainNext: false });
  boss.strafe = random(world) < 0.5 ? -1 : 1;
}

function walk(boss, angle, step) {
  boss.x += Math.cos(angle) * step;
  boss.y += Math.sin(angle) * step;
}

// Decides once per heal, on its first tick.
function reactToHeal(world, boss, target) {
  if (target.state !== 'heal' || target.stateTicks !== 1) return false;
  if (random(world) >= B.healPunishChance) return false;
  const ranged = boss.lastAttack === 'entrance' ? 'note' : 'entrance';
  startAttack(world, boss, target, distance(boss, target) < B.closeRange ? 'mic' : ranged);
  return true;
}

function pickAttack(world, boss, target, exclude = []) {
  const forced = world.cheats.nextAttack;
  if (forced) {
    world.cheats.nextAttack = null;
    return forced;
  }
  const weights = { ...(distance(boss, target) < B.closeRange ? B.weights.close : B.weights.far) };
  for (const name of exclude) delete weights[name];
  // Big attacks never repeat. The swing may, once.
  if (boss.lastAttack !== 'mic' || boss.repeats >= 2) delete weights[boss.lastAttack];
  if (world.cats.length > 1) delete weights.bingus;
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
  boss.attack = { name, time: 0, ...ATTACKS[name].start(world, boss, target) };
  world.events.push({ type: 'attack', name, x: boss.x, y: boss.y, color: B.attacks[name].color });
}

function clearHazards(world) {
  world.rings = [];
  world.sandbags = [];
}
