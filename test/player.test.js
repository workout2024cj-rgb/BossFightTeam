import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../public/src/config.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { isInvincible } from '../public/src/sim/player.js';

const setup = () => {
  const world = createWorld(['p1']);
  const p = world.players[0];
  p.x = 240;
  p.y = 150;
  const run = (ticks, input = {}) => { for (let i = 0; i < ticks; i++) step(world, { p1: input }); };
  return { world, p, run };
};
const near = (a, b, tolerance = 0.01) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not close to ${b}`);

test('walking diagonally is no faster than walking straight', () => {
  const { p, run } = setup();
  run(30, { move: { x: 1, y: 1 } });
  near(Math.hypot(p.vx, p.vy), CONFIG.player.walkSpeed);
});

test('faces the aim point', () => {
  const { p, run } = setup();
  run(1, { aim: { x: 240, y: 200 } });
  near(p.facing, Math.PI / 2);
});

test('roll lasts 27 ticks, covers its distance and is invincible for the first 18', () => {
  const { p, run } = setup();
  let rolling = 0;
  let invincible = 0;
  run(1, { move: { x: 1, y: 0 }, press: ['roll'] });
  while (p.state === 'roll' && rolling < 100) {
    rolling++;
    if (isInvincible(p)) invincible++;
    if (rolling === 27) near(p.x, 240 + CONFIG.player.roll.distance);
    run(1);
  }
  assert.equal(rolling, 27);
  assert.equal(invincible, 18);
});

test('roll without movement goes away from the cursor', () => {
  const { p, run } = setup();
  run(10, { aim: { x: 400, y: 150 }, press: ['roll'] });
  assert.ok(p.x < 240);
});

test('stamina: roll costs 25, waits 0.6 s, then returns at 35 per second', () => {
  const { p, run } = setup();
  run(1, { press: ['roll'] });
  assert.equal(p.stamina, 75);
  run(35);
  assert.equal(p.stamina, 75);
  run(30);
  near(p.stamina, 75 + 17.5, 0.7);
  run(120);
  assert.equal(p.stamina, 100);
});

test('a roll without enough stamina is refused, and says so once', () => {
  const { world, p, run } = setup();
  p.stamina = 10;
  p.ticksSinceSpend = -1000;
  let refusals = 0;
  for (let i = 0; i < 12; i++) {
    run(1, i === 0 ? { press: ['roll'] } : {});
    refusals += world.events.filter((e) => e.type === 'noStamina').length;
  }
  assert.equal(p.state, 'move');
  assert.equal(p.stamina, 10);
  assert.equal(refusals, 1);
});

test('a press is buffered for 150 ms: late in a roll it counts, early it is dropped', () => {
  for (const [pressAt, rollsAgain] of [[20, true], [10, false]]) {
    const { world, run } = setup();
    let rolls = 0;
    for (let i = 0; i < 40; i++) {
      run(1, { press: i === 0 || i === pressAt ? ['roll'] : [] });
      rolls += world.events.filter((e) => e.type === 'roll').length;
    }
    assert.equal(rolls, rollsAgain ? 2 : 1, `pressed at tick ${pressAt}`);
  }
});

test('walls stop walking and rolling', () => {
  const { p, run } = setup();
  for (let i = 0; i < 20; i++) run(30, { move: { x: -1, y: -1 }, press: i % 3 ? [] : ['roll'] });
  assert.equal(p.x, CONFIG.arena.left + CONFIG.player.bodyRadius);
  assert.equal(p.y, CONFIG.arena.top + CONFIG.player.bodyRadius);
});

test('broken or hostile input messages cannot corrupt the world', () => {
  const { p, run } = setup();
  for (const bad of [null, 5, {}, { move: { x: NaN, y: 'a' }, aim: { x: Infinity }, press: 'roll' }, { press: ['__proto__'] }]) run(2, bad);
  assert.deepEqual([p.x, p.y, p.state], [240, 150, 'move']);
  run(30, { move: { x: 999, y: 0 } });
  near(p.vx, CONFIG.player.walkSpeed);
});
