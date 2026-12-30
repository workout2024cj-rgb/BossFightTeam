// His helpers. Small, brave, and not good with cannonballs. One hit each.

import { CONFIG, TICK } from '../../config.js';
import { addStagger, hitPlayers, living } from '../combat.js';
import { addHype } from '../crowd.js';
import { angleTo, distance, keepInArena } from '../geometry.js';
import { random } from '../random.js';
import { addStyle } from '../style.js';
import { stabLane } from './shapes.js';
import { ballComing } from './shots.js';

const K = CONFIG.kj;
const M = K.minion;
const { arena } = CONFIG;

export function spawnMinion(world) {
  const { minions } = world.kj;
  if (minions.length >= M.maxAlive + living(world).length - 1) return;
  const side = random(world) < 0.5 ? -1 : 1;
  const minion = {
    id: world.nextId++, x: side < 0 ? arena.left - 14 : arena.right + 14, y: arena.top + 26 + random(world) * 120,
    state: 'run', time: 0, facing: side < 0 ? 0 : Math.PI, dead: false,
    around: random(world) * Math.PI * 2, // which side of his victim he likes
    done: [],
  };
  minions.push(minion);
  world.events.push({ type: 'minionSpawn', x: minion.x, y: minion.y });
}

export function stepMinions(world) {
  const { kj } = world;
  kj.minionWait = Math.max(0, kj.minionWait - TICK);
  for (const minion of kj.minions) if (!minion.dead) stepMinion(world, minion);
  kj.minions = kj.minions.filter((m) => !m.dead);
}

function stepMinion(world, m) {
  const alive = living(world);
  const prey = alive[m.id % alive.length];
  m.time += TICK;
  if (!prey && m.state !== 'flee') return;
  switch (m.state) {
    case 'run': {
      const goal = { x: prey.x + Math.cos(m.around) * M.reach, y: prey.y + Math.sin(m.around) * M.reach };
      keepInArena(goal, 8);
      const gap = distance(m, goal);
      const step = Math.min(gap, M.speed * TICK);
      const heading = gap > 3 ? angleTo(m, goal) : angleTo(m, prey);
      m.facing = heading;
      if (gap > 1) { m.x += Math.cos(heading) * step; m.y += Math.sin(heading) * step; }
      if (distance(m, prey) < M.reach + 6 && mayStab(world, m, prey)) {
        Object.assign(m, { state: 'aim', time: 0, facing: angleTo(m, prey), prey: prey.id });
        world.kj.minionWait = M.aim + M.every;
        world.events.push({ type: 'minionAim', x: m.x, y: m.y });
      }
      break;
    }
    case 'aim': {
      const victim = world.players.find((p) => p.id === m.prey);
      if (victim && m.time < M.aim - M.lock) m.facing = angleTo(m, victim);
      if (m.time < M.aim) break;
      Object.assign(m, { state: 'stab', time: 0, done: [] });
      world.events.push({ type: 'minionStab', x: m.x, y: m.y });
      stab(world, m);
      break;
    }
    case 'stab':
      if (m.time < M.stab) stab(world, m);
      else Object.assign(m, { state: 'rest', time: 0, wait: M.rest });
      break;
    case 'rest':
      if (m.time >= m.wait) Object.assign(m, { state: 'run', time: 0, tripped: false, around: random(world) * Math.PI * 2 });
      break;
    case 'flee': {
      const toRight = m.x > CONFIG.screen.width / 2;
      m.facing = toRight ? 0 : Math.PI;
      m.x += Math.cos(m.facing) * M.fleeSpeed * TICK;
      m.dead = m.x < arena.left - 14 || m.x > arena.right + 14;
      break;
    }
  }
}

function stab(world, m) {
  const [parrier] = hitPlayers(world, m, stabLane(m), { damage: M.damage, parryable: true });
  if (!parrier) return;
  addStagger(world, M.stagger);
  killMinion(world, m, parrier);
}

// One at a time, and not while the same player has a ball to deal with.
function mayStab(world, m, prey) {
  const { kj, boss } = world;
  const red = boss.attack && K.attacks[boss.attack.name].color === 'red' || world.rings.length > 0;
  return !kj.minionWait && !red && !kj.cannons.some((c) => c.prey === prey.id && c.time > c.windup - M.quiet) && !ballComing(world, prey, M.quiet);
}

export function killMinion(world, m, p) {
  m.dead = true;
  if (p) {
    addHype(world, p, CONFIG.crowd.catDeath);
    addStyle(world, p, CONFIG.style.cat);
  }
  world.events.push({ type: 'minionDeath', player: p?.id, x: m.x, y: m.y });
}

// A cannonball on its way out trips them up. One on its way back goes through them like ninepins.
export function bowlOver(world, shot) {
  for (const m of world.kj.minions) {
    if (m.dead || m.tripped || m.state === 'flee' || distance(m, shot) > shot.radius + M.hurtRadius + (shot.state === 'reflected' ? M.bowl : 0)) continue;
    if (shot.state === 'out') {
      Object.assign(m, { state: 'rest', time: 0, wait: M.trip, tripped: true });
      world.events.push({ type: 'minionTrip', x: m.x, y: m.y });
      continue;
    }
    const p = world.players.find((q) => q.id === shot.by);
    killMinion(world, m, p);
    if (++shot.bowled < K.strike.from) continue;
    if (p) addHype(world, p, K.strike.hype);
    world.events.push({ type: 'strike', count: shot.bowled, player: shot.by, x: m.x, y: m.y });
  }
}
