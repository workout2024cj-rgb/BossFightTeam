// Counters, items and high fives.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, toTicks } from '../public/src/config.js';
import { distance } from '../public/src/sim/geometry.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { setup } from './setup.js';

const P = CONFIG.player;
const I = CONFIG.items;

const dodged = (x = 240, y = 220, rushCooldown = 0) => {
  const s = setup({ x, y });
  s.p.rushCooldown = rushCooldown;
  s.world.rings.push({ kind: 'ring', x: 240, y: 120, radius: distance(s.p, s.b) - 16, thickness: 10, done: [] });
  s.run(1, { press: ['roll'], move: { x: 1, y: 0 } });
  s.until(() => s.count('lastMomentDodge') === 1, {}, 10);
  return s;
};

test('counter: a last-moment dodge turns the next light attack into a dash strike', () => {
  const s = dodged(240, 220, 100); // too soon for more bullet time
  assert.ok(s.p.counterTicks > 50);
  const { stamina } = s.p;
  const { hp } = s.b;
  s.until(() => s.p.state !== 'roll');
  s.run(1, { press: ['light'] });
  assert.equal(s.p.state, 'counter');
  assert.equal(s.count('counter'), 1);
  s.until(() => s.count('bossHit') === 1, {}, 20);
  assert.equal(s.b.hp, hp - P.counter.damage);
  assert.equal(s.b.stagger, P.counter.stagger);
  assert.ok(s.p.stamina >= stamina, 'free');
  s.until(() => s.p.state === 'move');
  s.run(1, { press: ['light'] });
  assert.equal(s.p.state, 'light', 'only once');
});

test('counter: can break off the end of the roll, but not the start', () => {
  const s = dodged();
  s.until(() => s.p.stateTicks >= toTicks(P.roll.invincible) - 3);
  s.run(1, { press: ['light'] });
  assert.equal(s.p.state, 'roll');
  s.run(4);
  assert.equal(s.p.state, 'counter');
});

test('counter: runs out, and an ordinary roll earns none', () => {
  const s = dodged();
  s.run(toTicks(P.counter.time) + 1);
  s.run(1, { press: ['light'] });
  assert.equal(s.p.state, 'light');

  const t = setup();
  t.run(30, { press: ['roll'] });
  assert.equal(t.p.counterTicks, 0);
});

test('counter: never at a man who is underground or beaten', () => {
  for (const change of [{ under: true }, { state: 'dead' }]) {
    const s = setup();
    s.p.counterTicks = 40;
    Object.assign(s.b, change);
    s.run(1, { press: ['light'] });
    assert.equal(s.p.state, 'light');
  }
});

const itemAt = (s, kind, x = s.p.x, y = s.p.y) => { s.world.item = { kind, x, y, time: 0, life: I.life }; };

test('items: appear away from everyone, go in the pocket, and vanish if ignored', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = setup({ seed, x: 40, y: 230 });
    s.until(() => s.count('itemAppears') === 1, {}, 14 * 60);
    assert.ok(distance(s.world.item, s.p) > I.pickup);
    s.run(toTicks(I.life) + 1);
    assert.equal(s.world.item, null);
    assert.equal(s.count('itemTaken'), 0);
  }
  const s = setup();
  itemAt(s, 'pizza');
  s.run(1);
  assert.equal(s.p.item, 'pizza');
  itemAt(s, 'airhorn');
  s.run(1);
  assert.deepEqual([s.p.item, s.world.item.kind, s.count('itemTaken')], ['pizza', 'airhorn', 1], 'one pocket');
});

test('pizza heals at once, and is not wasted on the healthy', () => {
  const s = setup();
  s.p.item = 'pizza';
  s.run(1, { press: ['item'] });
  assert.equal(s.p.item, 'pizza');
  s.p.hp = 40;
  s.run(1, { press: ['item'] });
  assert.deepEqual([s.p.hp, s.p.item, s.count('itemUsed')], [40 + I.pizza.heal, null, 1]);
});

test('preworkout: free stamina and quick feet, for six seconds', () => {
  const s = setup({ x: 40, y: 200 });
  Object.assign(s.p, { item: 'preworkout', stamina: 10 });
  s.run(1, { press: ['item'] });
  s.run(20, { move: { x: 1, y: 0 } });
  assert.ok(Math.abs(s.p.vx - P.walkSpeed * I.preworkout.walk) < 1);
  s.run(1, { press: ['roll'] });
  assert.deepEqual([s.p.state, s.p.stamina], ['roll', 100]);
  s.run(toTicks(I.preworkout.time));
  assert.equal(s.p.boost, 0);
  s.run(1, { press: ['roll'] });
  assert.ok(s.p.stamina < 100);
});

test('airhorn: ends his wind-up, stuns him, clears the floor and scares the cats', () => {
  const s = setup({ fight: 'chud', attack: 'lag' });
  s.p.item = 'airhorn';
  s.world.cats.push({ id: 99, x: 200, y: 150, state: 'aim', time: 0, orbitAngle: 0, spin: 1, angle: 0, done: [], dead: false });
  s.until(() => s.b.attack?.name === 'lag');
  s.run(1, { press: ['item'] });
  assert.deepEqual([s.b.state, s.b.stunned, s.b.stagger, s.p.item], ['recover', true, I.airhorn.stagger, null]);
  assert.equal(s.count('airhorn'), 1);
  s.run(90);
  assert.equal(s.world.cats.length, 0);
  assert.equal(s.count('hurt'), 0);
});

test('airhorn: stays in the pocket when he cannot hear it', () => {
  for (const state of ['kneel', 'dead']) {
    const s = setup();
    s.p.item = 'airhorn';
    s.b.state = state;
    s.run(1, { press: ['item'] });
    assert.deepEqual([s.b.state, s.p.item, s.count('airhorn')], [state, 'airhorn', 0]);
  }
});

test('airhorn: brings him up from underground', () => {
  const s = setup({ fight: 'wolf', attack: 'dig' });
  s.p.item = 'airhorn';
  s.until(() => s.b.under);
  s.run(1, { press: ['item'] });
  assert.ok(!s.b.under && s.b.stunned);
});

test('high five: two who bow side by side, once in a while', () => {
  const world = createWorld(['a', 'b'], { boss: true, fight: 'chud', coop: true });
  Object.assign(world.boss, { state: 'recover', wait: 1e9 });
  const [a, b] = world.players;
  const { heal, hype, reach, cooldown } = CONFIG.coop.highFive;
  const seen = [];
  const bow = (gap) => {
    Object.assign(a, { x: 100, y: 230, hp: 50 });
    Object.assign(b, { x: 100 + gap, y: 230, hp: 95 });
    for (let i = 0; i < 70; i++) {
      step(world, { a: { press: i === 0 ? ['bow'] : [] }, b: { press: i === 20 ? ['bow'] : [] } });
      seen.push(...world.events.filter((e) => e.type === 'highFive'));
    }
  };
  bow(reach + 5);
  assert.equal(seen.length, 0);
  bow(reach - 5);
  assert.equal(seen.length, 1);
  assert.deepEqual([seen[0].player, seen[0].with], ['a', 'b']);
  assert.deepEqual([a.hp, b.hp, a.hype, b.hype], [50 + heal, 100, hype, hype]);
  bow(reach - 5);
  assert.equal(seen.length, 1);
  a.fiveCooldown = b.fiveCooldown = 1;
  bow(reach - 5);
  assert.equal(seen.length, 2);
  assert.ok(cooldown >= 10);
});
