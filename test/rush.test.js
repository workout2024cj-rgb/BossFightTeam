import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, toTicks } from '../public/src/config.js';
import { hitPlayers } from '../public/src/sim/combat.js';
import { addStyle, rankOf } from '../public/src/sim/style.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { fight, setup } from './setup.js';

const P = CONFIG.player;
const R = P.rush;
const strike = (s, options = {}) => hitPlayers(s.world, { done: [] }, { kind: 'circle', x: s.p.x, y: s.p.y, radius: 30 }, { damage: 20, ...options });

// Rolls just before a blow would have landed
function dodged(options) {
  const s = setup(options);
  s.run(2, { press: ['roll'], move: { x: 1, y: 0 } });
  strike(s);
  s.seen.push(...s.world.events);
  return s;
}

test('bullet time: a perfect dodge slows the world but not the player', () => {
  const s = dodged();
  assert.equal(s.count('slowStart'), 1);
  s.until(() => s.p.state === 'move');
  assert.ok(s.world.slowTicks > 8);
  const before = s.b.time;
  const x = s.p.x;
  s.run(8, { move: { x: 1, y: 0 } });
  assert.ok(Math.abs(s.b.time - before) <= 8 / R.slow * (1 / 60) + 1e-9, 'he barely moves');
  assert.ok(s.p.x - x > 8 * (1 / 60) * P.walkSpeed * 0.5, 'you move as ever');
});

test('bullet time: ends by itself when nothing is done with it', () => {
  const s = dodged();
  s.run(toTicks(R.time) + 1);
  assert.deepEqual([s.world.slowTicks, s.world.slowPhase, s.p.rush, s.count('slowEnd')], [0, 0, 0, 1]);
});

test('rush: every click is a cut, the last one breaks his attack and ends it', () => {
  const s = dodged({ attack: 'mic' });
  const { hp } = s.b;
  s.until(() => s.world.slowTicks === 0, () => ({ press: s.p.buffer ? [] : ['light'] }), 300);
  const kinds = s.seen.filter((e) => e.type === 'bossHit').map((e) => e.kind);
  assert.deepEqual(kinds, ['counter', 'cut', 'cut', 'cut', 'cut', 'rushFinish']);
  assert.equal(s.count('rushFinish'), 1);
  assert.ok(s.b.stunned);
  assert.ok(hp - s.b.hp >= P.counter.damage + 4 * R.cut.damage + R.finish.damage);
  assert.equal(s.p.hp, P.maxHp);
  assert.ok(s.p.safeTicks > 0, 'time to get your bearings');
});

test('rush: not again until the cooldown is over, the counter always', () => {
  const s = dodged();
  s.run(toTicks(R.time) + 1);
  s.until(() => s.p.safeTicks === 0);
  s.run(2, { press: ['roll'], move: { x: -1, y: 0 } });
  strike(s);
  assert.equal(s.world.slowTicks, 0);
  assert.ok(s.p.counterTicks > 0);
});

test('bullet time: three parries in a row earn it, a blow in between does not', () => {
  for (const hurt of [false, true]) {
    const s = setup();
    for (let i = 0; i < R.parries; i++) {
      if (hurt && i === 2) { s.p.safeTicks = 0; strike(s); }
      Object.assign(s.p, { state: 'parry', stateTicks: 1 });
      strike(s, { parryable: true });
    }
    assert.equal(s.world.slowTicks > 0, !hurt);
  }
});

test('bullet time: a friend gets more room for a parry, as the blow comes slower', () => {
  const world = createWorld(['p1', 'p2'], { boss: true, seed: 1, coop: true });
  const [, friend] = world.players;
  const late = toTicks(P.parry.window) + 3;
  const parries = () => {
    Object.assign(friend, { state: 'parry', stateTicks: late, safeTicks: 0 });
    world.events = [];
    hitPlayers(world, { done: ['p1'] }, { kind: 'circle', x: friend.x, y: friend.y, radius: 5 }, { damage: 1, parryable: true });
    return world.events.some((e) => e.type === 'parry' && e.player === 'p2');
  };
  assert.equal(parries(), false);
  world.slowTicks = 20;
  assert.equal(parries(), true);
});

test('style: ranks go up with good play, hit harder, and drop when hurt', () => {
  const s = setup();
  addStyle(s.world, s.p, 95);
  assert.equal(CONFIG.style.ranks[rankOf(s.p)].letter, 'S');
  s.p.y = s.b.y + 25;
  const { hp } = s.b;
  s.until(() => s.count('bossHit') === 1, { press: ['light'] }, 60);
  assert.equal(hp - s.b.hp, Math.round(P.light.hits[0].damage * CONFIG.style.ranks.at(-1).damage));
  s.p.safeTicks = 0;
  strike(s);
  assert.ok(s.p.style <= 100 + CONFIG.style.hurt);
});

test('style: a press on the beat gives extra style and no extra damage', () => {
  const hit = (beat) => {
    const s = setup({ y: 145 });
    s.until(() => s.count('bossHit') === 1, { press: ['light'], beat }, 60);
    const e = s.seen.find((event) => event.type === 'bossHit');
    return { ...s, damage: e.damage, onBeat: e.onBeat, style: s.p.style };
  };
  const [on, off] = [hit(true), hit(false)];
  assert.deepEqual([on.damage, on.onBeat, off.onBeat], [off.damage, true, false]);
  assert.ok(on.style - off.style > CONFIG.style.onBeat - 1);
});

test('bullet time never outlasts a fight or leaves anyone out of the arena', () => {
  for (const name of CONFIG.story) for (let seed = 1; seed <= 6; seed++) {
    const world = fight(0.9, seed, (w) => {
      const { arena } = CONFIG;
      for (const p of w.players) assert.ok(p.x >= arena.left && p.x <= arena.right && p.y >= arena.top && p.y <= arena.bottom);
      assert.ok(w.slowTicks <= toTicks(R.rushTime));
    }, { fight: name });
    for (let i = 0; i < 200; i++) step(world, {});
    assert.equal(world.slowTicks, 0);
  }
});

test('bullet time: a win in the middle of a rush ends it', () => {
  const s = dodged();
  s.b.hp = 10;
  s.until(() => s.count('victory') === 1, { press: ['light'] }, 60);
  s.run(3);
  assert.equal(s.world.slowTicks, 0);
});
