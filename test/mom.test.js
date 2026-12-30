import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, toTicks } from '../public/src/config.js';
import { secondsOf } from '../public/src/script-parts.js';
import { SCRIPTS } from '../public/src/scripts.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { fight, setup } from './setup.js';

const M = CONFIG.mom;

test('mom: he yells for her once, she comes when he is between attacks, and he takes it', () => {
  const s = setup({ fight: 'chud' });
  s.b.hp = s.b.maxHp * M.below - 1;
  s.run(2);
  assert.deepEqual([s.count('callsMom'), s.count('mom')], [1, 0]);
  s.run(toTicks(M.after) + 2);
  assert.deepEqual([s.count('mom'), s.b.state], [1, 'mom']);
  s.p.y = s.b.y + 25;
  s.b.stagger = 30;
  const { x, y, hp } = s.b;
  const from = [s.p.x, s.p.y];
  s.run(toTicks(M.time) - 10, (w) => ({ press: w.tick % 8 ? [] : ['light', 'roll'], move: { x: 1, y: 0 }, hold: { heavy: true } }));
  assert.deepEqual([s.b.hp, s.p.x, s.p.y, s.p.state], [hp, ...from, 'move']);
  assert.deepEqual([s.b.state, s.b.x, s.b.y, s.count('attack'), s.b.stagger], ['mom', x, y, 0, 30]);
  assert.equal(s.count('bossHit'), 0, 'nobody can hurt him');
  s.run(2 * toTicks(M.time), { move: { x: -1, y: 0 } });
  assert.deepEqual([s.count('mom'), s.count('momLeaves'), s.count('momOver'), s.count('callsMom')], [1, 1, 1, 1]);
});

test('mom: her part and his answer fit in the time he stands there', () => {
  const { lines } = SCRIPTS.chud.CONVERSATIONS.find((c) => c.id === 'mom');
  const lasts = (some) => some.reduce((sum, line) => sum + secondsOf(line) + CONFIG.christian.talk.pause, 0);
  assert.equal(secondsOf(lines[0]), M.talks);
  assert.ok(Math.abs(lasts(lines.slice(0, 2)) - M.leaves) < 0.3, `she leaves after ${lasts(lines.slice(0, 2))}`);
  const all = lasts(lines);
  assert.ok(M.time >= all - 0.25 && M.time < all + 0.5, `everything takes ${all}`);
  assert.ok(secondsOf(SCRIPTS.chud.CONVERSATIONS.find((c) => c.id === 'supps').lines[0]) < M.after);
});

test('mom: only lives in the basement', () => {
  for (const stage of ['alpha', 'wolf', 'bestie']) fight(0.9, 1, (w) => assert.ok(!w.events.some((e) => e.type === 'mom')), { fight: stage });
});

test('mom: together, she is only skipped once everyone still standing has asked', () => {
  const world = createWorld(['a', 'b', 'c'], { boss: true, coop: true });
  world.players[2].state = 'dead';
  world.boss.hp = world.boss.maxHp * M.below - 1;
  const run = (ticks, inputs = {}) => { const seen = []; for (let i = 0; i < ticks; i++) { step(world, inputs); seen.push(...world.events); } return seen; };
  while (world.boss.state !== 'mom') { for (const p of world.players) p.safeTicks = 9; run(1); }
  run(60, { a: { press: ['bow'] } });
  assert.deepEqual([world.boss.state, world.boss.skips], ['mom', ['a']]);
  const over = run(2, { b: { press: ['bow'] } }).filter((e) => e.type === 'momOver');
  assert.deepEqual([over.length, over[0].skipped, world.boss.state === 'mom'], [1, true, false]);
});
