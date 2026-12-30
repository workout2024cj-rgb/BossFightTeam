// Showing off: hype, the snacks it earns, and bowing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../public/src/config.js';
import { addHype } from '../public/src/sim/crowd.js';
import { distance } from '../public/src/sim/geometry.js';
import { fight, setup } from './setup.js';

const B = CONFIG.boss;
const H = CONFIG.crowd;
const { arena } = CONFIG;

test('full hype: an ovation, three roses inside the arena and away from him', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = setup({ seed, x: 22 + (seed * 53) % 436, y: 70 + (seed * 37) % 168 });
    s.p.hype = H.max - 1;
    s.world.events = [];
    addHype(s.world, s.p, 5);
    assert.equal(s.p.hype, 0);
    assert.deepEqual(s.world.events.map((e) => e.type), ['ovation']);
    assert.equal(s.world.roses.length, 3);
    for (const r of s.world.roses) {
      assert.ok(r.x > arena.left && r.x < arena.right && r.y > arena.top && r.y < arena.bottom);
      assert.ok(distance(r, s.b) > 25, `seed ${seed}: ${distance(r, s.b)}`);
    }
  }
});

test('a rose lands after half a second, heals once, and wilts if ignored', () => {
  const s = setup({ x: 60, y: 230 });
  Object.assign(s.p, { hp: 50, stamina: 20, ticksSinceSpend: -9999 });
  s.world.roses = [{ id: 1, x: 60, y: 230, time: 0, life: H.roses.life }, { id: 2, x: 400, y: 230, time: 0, life: H.roses.life }];
  s.run(28);
  assert.equal(s.count('rosePickup'), 0);
  s.run(4);
  assert.equal(s.count('roseLand'), 2);
  assert.equal(s.count('rosePickup'), 1);
  assert.deepEqual([s.p.hp, s.p.stamina], [50 + H.roses.heal, 20 + H.roses.stamina]);
  s.run(H.roses.life * 60);
  assert.equal(s.world.roses.length, 0);
  assert.equal(s.p.hp, 50 + H.roses.heal);
});

test('hype: parries raise it, getting hit lowers it', () => {
  const s = setup({ attack: 'mic' });
  s.p.hype = 40;
  s.until(() => s.b.attack?.time > 0.43);
  s.run(1, { press: ['parry'] });
  s.until(() => s.count('parry') > 0, {}, 12);
  assert.equal(s.p.hype, 40 + H.parry);
  s.until(() => s.count('hurt') > 0);
  assert.equal(s.p.hype, 40 + H.parry + H.hurt);
});

test('bow: free, cannot be cancelled, pays near him and not twice in a row', () => {
  const s = setup();
  Object.assign(s.b, { state: 'recover', wait: 1e9 }); // he can't answer the insult
  const bow = () => { s.run(1, { press: ['bow'] }); s.run(56, { press: ['roll'] }); s.run(40); };
  s.run(1, { press: ['bow'] });
  assert.equal(s.p.state, 'bow');
  s.run(40, { press: ['roll'] });
  assert.equal(s.p.state, 'bow');
  assert.equal(s.p.stamina, 100);
  s.run(16);
  assert.deepEqual([s.count('bow'), s.count('bowPaid')], [1, 1]);
  assert.equal(s.p.hype, H.bow);
  assert.equal(s.b.drama, CONFIG.player.bow.drama);
  bow();
  assert.equal(s.count('bowPaid'), 1);
});

test('bow: worth nothing from afar, or to a man who is beaten', () => {
  const far = setup({ x: 440, y: 230 });
  far.run(1, { press: ['bow'] });
  far.run(60);
  assert.equal(far.count('bowPaid'), 0);

  const s = setup();
  s.b.hp = 0;
  s.run(2);
  s.run(1, { press: ['bow'] });
  s.run(60);
  assert.deepEqual([s.count('bow'), s.count('bowPaid'), s.p.hype], [1, 0, 0]);
});

test('bow: counts towards spilling his shake', () => {
  const s = setup({ fight: 'alpha', attack: 'protein' });
  s.until(() => s.b.attack?.name === 'protein');
  s.run(1, { press: ['bow'] });
  s.until(() => s.count('bowPaid') > 0, {}, 60);
  assert.equal(s.count('proteinSpilled'), 1);
});

test('bow: a hit ends it without pay', () => {
  const s = setup({ attack: 'mic' });
  s.until(() => s.b.attack?.name === 'mic');
  s.run(1, { press: ['bow'] });
  s.until(() => s.count('hurt') > 0);
  s.run(30);
  assert.equal(s.count('bowPaid'), 0);
});

test('sandbags fall on him too, but never finish him', () => {
  const bag = () => ({ kind: 'circle', x: 240, y: 120, radius: 15, time: 0.84, done: [] });
  const s = setup({ x: 40, y: 230 });
  s.world.sandbags = [bag()];
  s.run(2);
  assert.equal(s.b.hp, CONFIG.fights.chud.maxHp - B.attacks.sandbags.bonkDamage);
  s.b.hp = 5;
  s.world.sandbags = [bag()];
  s.run(2);
  assert.equal(s.b.hp, 5);
});

test('cats never aim or leap off during a red attack', () => {
  for (let seed = 1; seed <= 15; seed++) {
    fight(0.95, seed, (w) => {
      const red = w.boss.attack && B.attacks[w.boss.attack.name].color === 'red';
      // The attack event comes before the cats' turn, so the state is already current.
      for (const e of w.events) if (e.type === 'catAim' || e.type === 'catLeap') assert.ok(!red && !w.rings.length, `seed ${seed}`);
    });
  }
});

test('a perfect defender is almost never hit, even enraged and at full drama without end', () => {
  let hits = 0;
  for (let seed = 1; seed <= 20; seed++) {
    fight(1, seed, (w) => {
      hits += w.events.filter((e) => e.type === 'hurt').length;
      Object.assign(w.boss, { hp: 500, divaTime: B.drama.divaTime });
      w.players[0].hp = 100;
      if (w.tick > 60 * 60) w.outcome = 'curtain';
    }, { pacifist: true });
  }
  assert.ok(hits <= 6, `${hits} hits in 20 minutes`);
});
