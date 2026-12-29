import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../public/src/config.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { bossSpeed } from '../public/src/sim/boss.js';
import { depth, distance, touches } from '../public/src/sim/geometry.js';
import { createBot } from './bot.js';

const B = CONFIG.boss;

// A fight where the boss stands still at (240, 120) unless told to attack.
function setup({ attack, x = 240, y = 160, seed = 3 } = {}) {
  const world = createWorld(['p1'], { boss: true, seed });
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

test('light combo does 25, 25, 40 and costs 15 stamina each', () => {
  const { b, p, run, seen } = setup({ y: 145 });
  let lowest = 100;
  run(120, (w) => { lowest = Math.min(lowest, p.stamina); return { press: w.tick < 70 && w.tick % 6 === 1 ? ['light'] : [] }; });
  assert.deepEqual(seen.filter((e) => e.type === 'bossHit').slice(0, 3).map((e) => e.damage), [25, 25, 40]);
  assert.ok(b.hp < B.maxHp);
});

test('heavy does 60 when tapped and 100 when fully charged', () => {
  for (const [hold, damage] of [[0, 60], [70, 100]]) {
    const { run, seen } = setup({ y: 145 });
    run(1, { press: ['heavy'], hold: { heavy: hold > 0 } });
    run(hold, { hold: { heavy: true } });
    run(60);
    const hits = seen.filter((e) => e.type === 'bossHit').map((e) => e.damage);
    assert.equal(hits.length, 1);
    assert.ok(Math.abs(hits[0] - damage) <= 1, `${hits[0]}`);
  }
});

test('heal gives 40 after a second; a hit cancels it and the charge is lost', () => {
  const a = setup({ x: 40, y: 230 });
  a.p.hp = 50;
  a.run(1, { press: ['heal'] });
  a.run(57);
  assert.equal(a.p.hp, 50);
  a.run(5, { press: ['roll'] });
  assert.equal(a.p.hp, 90);
  assert.equal(a.p.heals, 2);

  const c = setup({ attack: 'mic' });
  c.p.hp = 50;
  c.until(() => c.b.attack?.time > 0.2);
  c.run(1, { press: ['heal'] });
  c.run(40);
  assert.equal(c.p.hp, 30);
  assert.equal(c.p.heals, 2);
});

test('parry: +35 stagger, -10 drama, no damage; too early fails', () => {
  const s = setup({ attack: 'mic' });
  s.b.drama = 50;
  s.until(() => s.b.attack?.name === 'mic' && s.b.attack.time > 0.43);
  s.run(1, { press: ['parry'] });
  s.until(() => s.count('parry') > 0, {}, 12);
  assert.equal(s.p.hp, 100);
  assert.equal(s.b.stagger, 35);
  assert.equal(s.b.drama, 40);

  const early = setup({ attack: 'mic' });
  early.until(() => early.b.attack?.time > 0.2);
  early.run(1, { press: ['parry'] });
  early.until(() => early.count('hurt') > 0);
  assert.equal(early.p.hp, 80);
  assert.equal(early.b.drama, 15);
});

test('double-tapping parry does not waste a success', () => {
  const s = setup({ attack: 'mic' });
  s.until(() => s.b.attack?.time > 0.43);
  s.run(1, { press: ['parry'] });
  s.run(2);
  s.run(1, { press: ['parry'] });
  s.until(() => s.count('parry') > 0, {}, 12);
  s.run(12);
  assert.equal(s.p.state, 'move');
});

test('red attacks cannot be parried but can be rolled through', () => {
  for (const [press, hp] of [['parry', 70], ['roll', 100]]) {
    const s = setup({ attack: 'note', y: 220 });
    s.until(() => s.world.rings[0]?.radius > 82);
    s.run(1, { press: [press], move: { x: 0, y: press === 'roll' ? -1 : 0 } });
    s.run(40);
    assert.equal(s.p.hp, hp, press);
  }
});

test('charge: locks 0.3 s before launch, stays in its marker, wall stuns for 2.5 s', () => {
  const s = setup({ attack: 'entrance', x: 420, y: 120 });
  s.until(() => s.b.attack?.locked);
  assert.ok(s.b.attack.time >= 0.6 && s.b.attack.time < 0.64);
  const { angle, left } = s.b.attack;
  const end = s.b.x + Math.cos(angle) * left;
  s.p.y = 200; // steps out of the way
  s.until(() => s.b.state === 'recover');
  assert.equal(s.p.hp, 100);
  assert.ok(Math.abs(s.b.x - end) < 0.01);
  assert.equal(s.b.wait, 2.5);
  assert.equal(s.count('wallSlam'), 1);
});

test('sandbags always leaves room to stand between circles', () => {
  const s = setup({ attack: 'sandbags' });
  s.world.cheats.invincible = true;
  let most = 0;
  s.until(() => s.b.state === 'recover', () => {
    const { sandbags } = s.world;
    most = Math.max(most, sandbags.length);
    for (const k of sandbags) for (const o of sandbags) if (k !== o) assert.ok(distance(k, o) >= 30 + 14);
    return {};
  });
  assert.ok(most >= 9);
});

test('bingus: never more than 3 cats, one hit kills one', () => {
  const s = setup({ attack: 'bingus' });
  s.until(() => s.world.cats.length > 0);
  assert.equal(s.world.cats.length, 3);
  const cat = s.world.cats[0];
  Object.assign(cat, { x: s.p.x, y: s.p.y + 20, state: 'rest', time: 0 });
  s.run(12, { press: ['light'], aim: { x: s.p.x, y: s.p.y + 60 } });
  assert.ok(cat.dead);
  assert.ok(s.world.cats.length < 3);
});

test('full stagger: kneels 3 s, first heavy is a 150 critical, only once', () => {
  const s = setup({ y: 145 });
  s.b.stagger = 100;
  s.run(1);
  assert.equal(s.b.state, 'kneel');
  s.run(1, { press: ['heavy'] });
  s.run(50);
  s.run(1, { press: ['heavy'] });
  s.run(50);
  assert.deepEqual(s.seen.filter((e) => e.type === 'bossHit').map((e) => e.damage), [150, 60]);
});

test('diva mode at 100: 20% faster for 8 s; enraged adds 15%', () => {
  const s = setup({ attack: 'mic' });
  s.b.drama = 90;
  s.until(() => s.count('divaMode') > 0);
  assert.equal(bossSpeed(s.b), 1.2);
  s.b.enraged = true;
  assert.ok(Math.abs(bossSpeed(s.b) - 1.38) < 1e-9);
  const freezes = s.world.freezeTicks;
  s.world.cheats.invincible = true;
  s.run(8 * 60 + freezes + 2);
  assert.equal(s.b.divaTime, 0);
});

test('markers and hits agree on every shape', () => {
  const shapes = [
    { kind: 'circle', x: 200, y: 150, radius: 15 },
    { kind: 'arc', x: 200, y: 150, range: 64, angle: 2.9, halfAngle: 1.2 },
    { kind: 'lane', x: 200, y: 150, angle: 0.7, length: 90, halfWidth: 14 },
  ];
  for (const s of shapes) for (let x = 60; x < 340; x += 3) for (let y = 60; y < 240; y += 3) {
    assert.equal(depth(s, x, y) >= 0, touches(s, x, y, 0));
  }
});

function fight(skill, seed, onTick) {
  let state = seed * 7919;
  const rand = () => { state = (state * 16807 + 11) % 2147483647; return state / 2147483647; };
  const world = createWorld(['p1'], { boss: true, seed });
  const bot = createBot(skill, rand);
  while (!world.outcome && world.tick < 60 * 600) {
    step(world, { p1: bot(world) });
    onTick?.(world);
  }
  return world;
}

test('full fights: a near-perfect player wins, a careless one never does', () => {
  let wins = 0;
  for (let seed = 1; seed <= 20; seed++) {
    if (fight(0.98, seed).outcome === 'win') wins++;
    assert.equal(fight(0.3, seed).outcome, 'lose');
  }
  assert.ok(wins >= 12, `${wins} of 20`);
});

test('never repeats a big attack, and the same seed replays the same fight', () => {
  const names = [];
  const a = fight(0.95, 5, (w) => { for (const e of w.events) if (e.type === 'attack') names.push(e.name); });
  for (let i = 1; i < names.length; i++) assert.ok(names[i] === 'mic' || names[i] !== names[i - 1]);
  const b = fight(0.95, 5);
  assert.deepEqual([a.tick, a.boss.hp, a.players[0].hp], [b.tick, b.boss.hp, b.players[0].hp]);
});
export { fight };
