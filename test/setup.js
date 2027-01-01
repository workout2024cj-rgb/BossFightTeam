// Shared by the boss tests: a staged situation, and a whole fight played by the bot.
import assert from 'node:assert/strict';
import { createWorld, step } from '../public/src/sim/world.js';
import { createBot } from './bot.js';

// A fight where the boss stands still at (240, 120) unless told to attack.
export function setup({ attack, x = 240, y = 160, seed = 3, fight, act } = {}) {
  const world = createWorld(['p1'], { boss: true, seed, fight, act });
  const p = world.players[0];
  const b = world.boss;
  Object.assign(b, { x: 240, y: 120, wait: attack ? 0 : 1e9 });
  Object.assign(p, { x, y });
  world.cheats.nextAttack = attack ?? null;
  const seen = [];
  const run = (ticks, input = {}) => {
    for (let i = 0; i < ticks; i++) {
      const message = typeof input === 'function' ? input(world) : input;
      step(world, { p1: { aim: { x: b.x, y: b.y }, ...message } });
      seen.push(...world.events);
    }
  };
  const until = (check, input, limit = 1200) => {
    for (let i = 0; i < limit; i++) { if (check()) return i; run(1, input); }
    assert.fail('never happened');
  };
  const count = (type) => seen.filter((e) => e.type === type).length;
  return { world, p, b, run, until, seen, count };
}

export function fight(skill, seed, onTick, options) {
  let state = seed * 7919;
  const rand = () => { state = (state * 16807 + 11) % 2147483647; return state / 2147483647; };
  const world = createWorld(['p1'], { boss: true, seed, fight: options?.fight });
  const bot = createBot(skill, rand, options);
  while (!world.outcome && world.tick < 60 * 600) {
    step(world, { p1: bot(world) });
    onTick?.(world);
  }
  return world;
}
