// KJ SHARK, GO! Quick over a short distance, and then it remembers that it is a fish.

import { CONFIG, TICK } from '../../config.js';
import { addStagger, hitPlayers } from '../combat.js';
import { angleTo, distance, wallDistance } from '../geometry.js';

const { shark: S } = CONFIG.kj.attacks;
const { arena } = CONFIG;

export function callShark(world, { x, y }, prey) {
  world.kj.shark = { x, y, from: { x, y }, angle: 0, length: 0, halfWidth: S.halfWidth, state: 'warn', time: 0, done: [], by: null, whacked: false };
  aimShark(world.kj.shark, prey);
}

export function aimShark(shark, prey) {
  shark.angle = angleTo(shark, prey);
  shark.length = wallDistance(shark, shark.angle, S.halfWidth);
}

export const launchShark = (shark) => Object.assign(shark, { state: 'charge', time: 0, done: [], left: shark.length });

export function flop(world, shark) {
  Object.assign(shark, { state: 'flop', time: 0, by: null });
  world.events.push({ type: 'sharkFlop', x: shark.x, y: shark.y });
}

export function stepShark(world) {
  const { shark } = world.kj;
  if (!shark) return;
  shark.time += TICK;
  if (shark.state === 'charge') (shark.by ? slideHome : charge)(world, shark);
  else if (shark.state === 'flop' && shark.time >= S.flop) Object.assign(shark, { state: 'gone', time: 0, angle: shark.x > CONFIG.screen.width / 2 ? 0 : Math.PI });
  else if (shark.state === 'gone') {
    shark.x += Math.cos(shark.angle) * S.crawl * TICK;
    if (shark.x > arena.left - S.length && shark.x < arena.right + S.length) return;
    world.kj.shark = null;
    world.events.push({ type: 'sharkGone', x: shark.x, y: shark.y });
  }
}

function charge(world, shark) {
  const step = Math.min(shark.left, S.speed * TICK);
  shark.left -= step;
  shark.x += Math.cos(shark.angle) * step;
  shark.y += Math.sin(shark.angle) * step;
  hitPlayers(world, shark, { kind: 'circle', x: shark.x, y: shark.y, radius: shark.halfWidth }, { damage: S.damage, parryable: false, from: shark.from });
  // It eats whatever lies in its way, and grenades look delicious.
  for (const g of world.kj.grenades) {
    if (g.time < g.air || distance(g, shark) > shark.halfWidth + S.gulp) continue;
    g.gone = true;
    world.events.push({ type: 'sharkGulp', x: g.x, y: g.y });
  }
  if (shark.left <= 0) shark.landed = true;
}

// Someone hit it with a sword. It slides all the way back to him.
export function whackShark(world, p) {
  const { shark } = world.kj;
  Object.assign(shark, { state: 'charge', time: 0, by: p.id, whacked: true, angle: angleTo(shark, world.boss) });
  world.events.push({ type: 'sharkWhack', player: p.id, x: shark.x, y: shark.y, angle: shark.angle });
}

function slideHome(world, shark) {
  const { boss } = world;
  shark.angle = angleTo(shark, boss);
  shark.x += Math.cos(shark.angle) * S.whackSpeed * TICK;
  shark.y += Math.sin(shark.angle) * S.whackSpeed * TICK;
  if (distance(shark, boss) > CONFIG.boss.hurtRadius + 10) return;
  addStagger(world, S.whackStagger);
  world.events.push({ type: 'sharkHit', player: shark.by, x: boss.x, y: boss.y });
  Object.assign(shark, { state: 'gone', time: 0, by: null, angle: shark.x > CONFIG.screen.width / 2 ? 0 : Math.PI });
}

// Once is enough. It has feelings.
export const isStranded = (shark) => Boolean(shark) && !shark.whacked && ['flop', 'gone'].includes(shark.state);
