// Things that lie on the floor now and then. Walk over one to pocket it, use it when it helps.

import { CONFIG, TICK, toTicks } from '../config.js';
import { startle } from './boss.js';
import { isOffstage } from './combat.js';
import { addHype } from './crowd.js';
import { distance } from './geometry.js';
import { between, pickWeighted } from './random.js';

const I = CONFIG.items;

export function stepItems(world) {
  const { item, boss } = world;
  if (isOffstage(boss)) return;
  if (!item) {
    world.itemIn -= TICK * (1 + (world.players.length - 1) * I.perExtraPlayer);
    if (world.itemIn <= 0) appear(world);
    return;
  }
  item.time += TICK;
  const p = world.players.find((q) => q.state !== 'dead' && !q.item && distance(q, item) <= I.pickup);
  if (p) {
    p.item = item.kind;
    world.events.push({ type: 'itemTaken', player: p.id, kind: item.kind, x: item.x, y: item.y });
  }
  if (p || item.time >= item.life) Object.assign(world, { item: null, itemIn: between(world, I.every) });
}

function appear(world) {
  const { left, top, right, bottom } = CONFIG.arena;
  const kind = pickWeighted(world, I.kinds);
  const others = [world.boss, ...world.players, ...(world.ball ? [world.ball] : [])];
  let spot;
  for (let i = 0; i < 20; i++) {
    spot = { x: between(world, [left + 24, right - 24]), y: between(world, [top + 24, bottom - 18]) };
    if (others.every((body) => distance(body, spot) > I.clear)) break;
  }
  world.item = { kind, ...spot, time: 0, life: I.life };
  world.events.push({ type: 'itemAppears', kind, x: spot.x, y: spot.y });
}

// Returns false when it would be wasted: then it stays in the pocket.
const USES = {
  pizza(world, p) {
    if (p.hp >= CONFIG.player.maxHp) return false;
    p.hp = Math.min(CONFIG.player.maxHp, p.hp + I.pizza.heal);
    return true;
  },
  preworkout(world, p) {
    p.boost = I.preworkout.time;
    p.stamina = CONFIG.player.stamina.max;
    return true;
  },
  airhorn(world, p) {
    if (!startle(world, I.airhorn)) return false;
    world.events.push({ type: 'airhorn', player: p.id, x: p.x, y: p.y });
    return true;
  },
};

export function useItem(world, p) {
  const kind = p.item;
  if (!kind || !world.boss || !USES[kind](world, p)) return;
  p.item = null;
  world.events.push({ type: 'itemUsed', player: p.id, kind, x: p.x, y: p.y });
}

// Two players who bow to each other. Heals a little, and the crowd loves it.
export function highFives(world) {
  const { reach, heal, hype, cooldown } = CONFIG.coop.highFive;
  const ready = world.players.filter((p) => p.state === 'bow' && !p.fiveCooldown);
  for (const p of ready) {
    const friend = ready.find((q) => q !== p && !q.fiveCooldown && distance(p, q) <= reach);
    if (p.fiveCooldown || !friend) continue;
    for (const q of [p, friend]) {
      q.fiveCooldown = toTicks(cooldown);
      q.hp = Math.min(CONFIG.player.maxHp, q.hp + heal);
      addHype(world, q, hype);
    }
    world.events.push({ type: 'highFive', player: p.id, with: friend.id, x: (p.x + friend.x) / 2, y: (p.y + friend.y) / 2 });
  }
}
