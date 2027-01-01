// The rules of a guest: KJ Lark, Mi-Cuh and Cameron, shared by all their fights. What only one fight does is in its own
// file, in kj/, micah/ or cameron/. Each has `enter`, `phase` (is it time for something new?), `weights` (which attacks he
// can choose now), `attacks` and `states` of its own, and may have `after`, which can change how an attack ends,
// and `before`, which can end one early.

import { CONFIG, TICK } from '../config.js';
import { bossSpeed } from './boss.js';
import { addStagger } from './combat.js';
import { angleTo, distance, keepInArena } from './geometry.js';
import { clearHazards } from './hazards.js';
import { between, pickWeighted, random } from './random.js';
import { endSlow } from './rush.js';
import { juggler } from './kj/juggler.js';
import { lord } from './kj/lord.js';
import { seal } from './kj/seal.js';
import { flop } from './kj/shark.js';
import { couple } from './micah/couple.js';
import { donkey } from './micah/donkey.js';
import { recital } from './micah/recital.js';
import { wheel } from './micah/wheel.js';
import { noMess } from './micah/hazards.js';
import { daddy } from './cameron/daddy.js';
import { liberal } from './cameron/liberal.js';
import { calmBoys } from './cameron/boys.js';
import { noProps } from './cameron/hazards.js';

const K = CONFIG.kj;
const B = CONFIG.boss;
const FORMS = () => ({ lord, juggler, seal, donkey, wheel, couple, recital, liberal, daddy });
const formOf = (world) => FORMS()[world.fight];
const rulesOf = (world) => (world.mi ? CONFIG.mi : world.cam ? CONFIG.cam : K);

// These run in real time, however angry he is.
const TIMED = ['kneel', 'santa', 'fall', 'downed', 'climb', 'mount', 'slide', 'crashed', 'backflip', 'tangled', 'argue', 'bow', 'wake', 'ascend'];

const nothingAbout = () => ({ minions: [], shots: [], cannons: [], grenades: [], shark: null, keys: [] });

// `act`: where to begin, for a fight in acts
export function enterGuest(world, act) {
  if (CONFIG.fights[world.fight].mi) {
    world.mi = { ...noMess(), carrot: null, gf: null, posts: [] };
    Object.assign(world.boss, { perched: false, air: 0, encore: null });
    formOf(world).enter?.(world, world.boss);
    return;
  }
  if (CONFIG.fights[world.fight].cam) {
    world.cam = { act: 1, ...noProps(), cancelled: {}, fizzle: false, boys: [], guardBroken: 0, abs: null, poses: null };
    Object.assign(world.boss, { perched: false, air: 0, encore: null });
    formOf(world).enter?.(world, world.boss, act);
    return;
  }
  world.kj = {
    wall: null, gels: [], blasters: [], ...nothingAbout(),
    minionWait: 0, // seconds until one of them may attack
    blasterIn: K.blaster.first, // seconds until the next blaster
    volley: null, // how many of his five balls came back
  };
  Object.assign(world.boss, { perched: false, stilts: false, piano: false, armored: false, air: 0 });
  formOf(world).enter?.(world, world.boss);
}

// Everything that could still hurt someone
export function clearGuest(world) {
  clearHazards(world);
  if (world.mi) {
    Object.assign(world.mi, noMess());
    return;
  }
  if (world.cam) {
    Object.assign(world.cam, noProps(), { poses: null });
    calmBoys(world);
    return;
  }
  const { shark, minions } = world.kj;
  Object.assign(world.kj, nothingAbout(), { minions, shark });
  if (shark && !shark.by && ['warn', 'charge'].includes(shark.state)) flop(world, shark);
  for (const minion of world.kj.minions) Object.assign(minion, { state: 'flee', time: 0 });
}

export function setState(boss, state, extra) {
  Object.assign(boss, { state, time: 0, attack: null, stunned: false, criticalReady: false }, extra);
}

// Something bigger than bullet time is happening.
export function interrupt(world) {
  clearGuest(world);
  if (world.slowTicks > 0) endSlow(world);
}

export function stepGuest(world, target) {
  const { boss } = world;
  const form = formOf(world);
  if (boss.state === 'dead') return;
  if (!target) { // he outlived them all: no falling over any more, and no new scenes
    if (boss.state !== 'taunt') setState(boss, 'taunt');
    boss.time += TICK;
    return;
  }
  if (!form.phase?.(world, boss)) {
    if (boss.hp <= 0) return collapse(world, boss);
    if (boss.stagger >= B.stagger.max) kneel(world, boss);
  }
  if (boss.divaTime > 0) {
    boss.divaTime = Math.max(0, boss.divaTime - TICK);
    boss.drama = (boss.divaTime / B.drama.divaTime) * B.drama.max;
  }
  boss.sinceHit += TICK;
  const drain = form.drain ?? B.stagger.drainPerSecond;
  if (boss.sinceHit > B.stagger.drainDelay) boss.stagger = Math.max(0, boss.stagger - drain * TICK);

  const dt = TIMED.includes(boss.state) || boss.stunned ? TICK : TICK * bossSpeed(boss);
  boss.time += dt;
  (form.states?.[boss.state] ?? STATES[boss.state])(world, boss, target, dt);
  if (!boss.perched && !boss.air) keepInArena(boss, B.bodyRadius);
  // Cameron is tall. Between attacks he steps away from the back wall, so that his face clears the health bar.
  if (world.cam && ['stalk', 'approach', 'recover'].includes(boss.state) && !boss.stunned && boss.y < CONFIG.arena.top + CONFIG.cam.headroom) boss.y += CONFIG.cam.stepAway * TICK;
}

function collapse(world, boss) {
  setState(boss, 'dead', { stagger: 0, drama: 0, divaTime: 0, enraged: true, perched: false, piano: false, armored: false, air: 0, chained: false });
  interrupt(world);
  if (world.kj) Object.assign(world.kj, { minions: [], blasters: [], gels: [] });
  world.events.push({ type: 'victory', x: boss.x, y: boss.y });
}

function kneel(world, boss) {
  clearGuest(world);
  setState(boss, 'kneel', { criticalReady: true, stagger: 0, chained: false, armored: false });
  world.events.push({ type: 'staggered', x: boss.x, y: boss.y });
  if (boss.stilts) world.events.push({ type: 'timber', x: boss.x, y: boss.y, angle: boss.facing });
  boss.stilts = false;
}

const STATES = {
  // On the balcony, or at the keyboard
  perch(world, boss, target) {
    boss.facing = angleTo(boss, target);
    if (boss.time >= boss.wait) chooseAttack(world, boss, target);
  },

  stalk(world, boss, target, dt) {
    boss.facing = angleTo(boss, target);
    if (distance(boss, target) > 80) walk(boss, boss.facing, B.walkSpeed * dt);
    else walk(boss, boss.facing + (Math.PI / 2) * boss.strafe, B.walkSpeed * 0.5 * dt);
    if (boss.time >= boss.wait) chooseAttack(world, boss, target);
  },

  attack(world, boss, target, dt) {
    const a = boss.attack;
    a.time += dt;
    boss.facing = a.angle ?? angleTo(boss, target);
    const form = formOf(world);
    let end = form.before?.(world, boss) ?? form.attacks[a.name].step(world, boss, target, dt);
    if (!end) return;
    if (boss.state !== 'attack') return; // it became something bigger
    end = form.after?.(world, boss, end) ?? end;
    if (boss.state !== 'attack') return;
    const chained = boss.enraged && !boss.perched && !boss.chained && !end.stunned;
    setState(boss, 'recover', { wait: chained ? Math.min(B.chainPause, end.recover) : end.recover, stunned: Boolean(end.stunned), chained });
  },

  recover(world, boss, target) {
    if (boss.time < boss.wait) return;
    if (boss.chained) chooseAttack(world, boss, target);
    else rest(world, boss);
  },

  kneel(world, boss) {
    if (boss.time >= B.stagger.duration) rest(world, boss);
  },

  taunt(world, boss) { rest(world, boss); },
};

export function rest(world, boss, pause = rulesOf(world).pause) {
  setState(boss, boss.perched ? 'perch' : 'stalk', { wait: between(world, pause), chained: false });
  boss.strafe = random(world) < 0.5 ? -1 : 1;
  boss.targetId = null;
}

export function walk(boss, angle, step) {
  boss.x += Math.cos(angle) * step;
  boss.y += Math.sin(angle) * step;
}

export function chooseAttack(world, boss, target) {
  const form = formOf(world);
  if (boss.encore?.length) return startAttack(world, boss, target, boss.encore.shift());
  const weights = form.weights(world, boss, target);
  const forced = world.cheats.nextAttack;
  if (forced in weights) world.cheats.nextAttack = null;
  else {
    if (Object.keys(weights).length > 1) delete weights[boss.lastAttack];
    for (const name of Object.keys(weights)) {
      const age = name in boss.usedAt ? boss.attackCount - boss.usedAt[name] + 1 : Infinity;
      weights[name] *= Math.min(rulesOf(world).freshness.max, age * rulesOf(world).freshness.perAttack);
    }
  }
  const name = forced in weights ? forced : pickWeighted(world, weights);
  // Nothing suits right now: look around a little longer
  if (!name) return rest(world, boss);
  startAttack(world, boss, target, name);
}

export function byDistance(world, boss, target) {
  const { close, far } = CONFIG.fights[world.fight].weights;
  return { ...(distance(boss, target) < B.closeRange ? close : far) };
}

export function startAttack(world, boss, target, name) {
  const { chained } = boss;
  setState(boss, 'attack', { chained });
  boss.lastAttack = name;
  boss.usedAt[name] = ++boss.attackCount;
  boss.attack = { name, time: 0, ...formOf(world).attacks[name].start(world, boss, target) };
  world.events.push({ type: 'attack', name, x: boss.x, y: boss.y, color: rulesOf(world).attacks[name].color });
}

// An airhorn. Returns whether he heard it.
export function startleGuest(world, { stun, stagger }) {
  const { boss } = world;
  if (boss.hp <= 0 || boss.encore || boss.air || [...TIMED, 'dead'].includes(boss.state)) return false;
  const form = formOf(world);
  if (form.startle?.(world, boss)) return true;
  addStagger(world, stagger);
  if (boss.stunned) return true;
  clearGuest(world);
  setState(boss, 'recover', { wait: stun, stunned: true, chained: false });
  return true;
}

// The end of a rush
export function staggerGuestBack(world, seconds) {
  const { boss } = world;
  if (boss.hp <= 0 || boss.encore || boss.stunned || boss.perched || boss.air || [...TIMED, 'dead'].includes(boss.state)) return;
  clearGuest(world);
  setState(boss, 'recover', { wait: seconds, stunned: true, chained: false });
}
