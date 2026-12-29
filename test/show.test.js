// The theatrical rules: the Monologue, the fake death and encore, the crowd, and bowing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../public/src/config.js';
import { addHype } from '../public/src/sim/crowd.js';
import { distance } from '../public/src/sim/geometry.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { fight, setup } from './setup.js';

const B = CONFIG.boss;
const M = B.attacks.monologue;
const H = CONFIG.crowd;
const { arena } = CONFIG;

const speaking = (s) => () => s.b.attack?.name === 'monologue' && s.b.attack.phase === 'active';
const follow = (s) => () => {
  if (s.world.spotlight) Object.assign(s.p, { x: s.world.spotlight.x, y: s.world.spotlight.y });
  return {};
};

test('monologue: the light starts within reach, drifts slowly and stays in the arena', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const s = setup({ attack: 'monologue', x: 30 + seed * 10, y: seed % 2 ? 80 : 230, seed });
    s.until(() => s.world.spotlight);
    const light = s.world.spotlight;
    const reach = distance(s.p, light) - light.radius;
    assert.ok(reach / CONFIG.player.walkSpeed < light.windup - 0.3, `seed ${seed}: ${reach}`);
    let last = { ...light };
    let furthest = 0;
    s.until(() => s.count('monologueFinished') > 0, () => {
      const now = s.world.spotlight;
      assert.ok(distance(now, last) * 60 < CONFIG.player.walkSpeed * 0.5);
      assert.ok(now.x - now.radius >= arena.left - 0.01 && now.x + now.radius <= arena.right + 0.01);
      assert.ok(now.y - now.radius >= arena.top - 0.01 && now.y + now.radius <= arena.bottom + 0.01);
      furthest = Math.max(furthest, distance(now, light));
      last = { ...now };
      return follow(s)();
    });
    assert.equal(s.p.hp, 100);
    assert.equal(s.world.spotlight, null);
    assert.equal(s.b.stunned, false);
  }
});

test('monologue: darkness hurts every 0.6 s without a flinch, and only during the speech', () => {
  const s = setup({ attack: 'monologue' });
  const outside = () => {
    const { spotlight } = s.world;
    if (spotlight) Object.assign(s.p, { x: spotlight.x > 240 ? 30 : 450, y: 230 });
    return { press: s.world.tick % 30 ? [] : ['roll', 'parry'] };
  };
  s.until(speaking(s), outside);
  assert.equal(s.p.hp, 100);
  s.until(() => s.b.state === 'recover', outside);
  const ticks = Math.floor(M.duration / M.damageEvery);
  assert.ok(Math.abs(s.count('outOfLight') - ticks) <= 1, `${s.count('outOfLight')}`);
  assert.equal(s.p.hp, 100 - s.count('outOfLight') * M.damage);
  assert.equal(s.count('hurt'), 0);
});

test('monologue: darkness can kill', () => {
  const s = setup({ attack: 'monologue', x: 40, y: 230 });
  s.p.hp = 5;
  s.until(() => s.world.outcome, () => { Object.assign(s.p, { x: 460, y: 230 }); return {}; });
  assert.equal(s.world.outcome, 'lose');
  assert.equal(s.count('death'), 1);
  s.run(2);
  assert.equal(s.world.spotlight, null);
});

test('monologue: 120 damage mid-speech interrupts it and stuns him', () => {
  const s = setup({ attack: 'monologue' });
  s.until(speaking(s), follow(s));
  const before = s.b.hp;
  s.until(() => s.count('monologueInterrupted') > 0, () => {
    Object.assign(s.p, { x: s.b.x, y: s.b.y + 24 });
    s.p.stamina = 100;
    return { press: ['light'] };
  });
  assert.ok(before - s.b.hp >= M.interruptDamage);
  assert.ok(s.b.stunned);
  assert.equal(s.b.wait, M.interruptStun);
  assert.equal(s.world.spotlight, null);
  assert.ok(M.interruptStun < B.attacks.entrance.wallStun);
});

test('monologue: two players far apart can both reach the light', () => {
  const world = createWorld(['a', 'b'], { boss: true, seed: 4 });
  Object.assign(world.boss, { x: 240, y: 110, wait: 0 });
  Object.assign(world.players[0], { x: 30, y: 230 });
  Object.assign(world.players[1], { x: 450, y: 230 });
  world.cheats.nextAttack = 'monologue';
  for (let i = 0; i < 700 && !world.events.some((e) => e.type === 'monologueFinished'); i++) {
    const inputs = {};
    for (const p of world.players) {
      const light = world.spotlight;
      const lost = light && distance(p, light) > 24;
      inputs[p.id] = { move: lost ? { x: (light.x - p.x) / 20, y: (light.y - p.y) / 20 } : {} };
    }
    step(world, inputs);
  }
  assert.deepEqual(world.players.map((p) => p.hp), [100, 100]);
});

test('the fake death: no outcome, no hits, a clear stage, then an encore at a quarter health', () => {
  const s = setup({ y: 145 });
  s.b.hp = 10;
  s.world.cats.push({ id: 99, x: 40, y: 80, state: 'rest', time: 0, orbitAngle: 0, spin: 1, angle: 0, done: [], dead: false });
  s.until(() => s.b.state === 'fakeDeath', { press: ['light'] });
  const start = s.world.tick;
  assert.equal(s.count('victory'), 0);
  assert.deepEqual([s.world.cats, s.world.rings, s.world.sandbags], [[], [], []]);
  const hits = s.count('bossHit');
  s.p.hp = 50;
  s.run(30);
  s.run(70, { press: ['heal'] });
  assert.equal(s.p.hp, 90);
  s.until(() => s.b.state === 'encore', { press: ['light'] });
  assert.ok(Math.abs((s.world.tick - start) / 60 - B.encore.deathTime) < 0.1);
  s.until(() => s.b.state === 'attack', { press: ['light'] });
  assert.equal(s.count('bossHit'), hits);
  assert.equal(s.world.outcome, null);
  assert.equal(s.b.hp, B.maxHp * B.encore.health);
  assert.ok(s.b.encore && s.b.enraged);
  assert.deepEqual([s.count('fakeDeath'), s.count('encore')], [1, 1]);

  s.b.hp = 0;
  s.run(1);
  assert.equal(s.b.state, 'dead');
  assert.equal(s.world.outcome, 'win');
  assert.equal(s.count('victory'), 1);
});

test('full hype: an ovation, three roses inside the arena and away from Cameron', () => {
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

test('bow: free, cannot be cancelled, pays near Cameron and not twice in a row', () => {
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

test('bow: worth nothing from afar, or to a man who is busy pretending to be dead', () => {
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

test('bow: upstaging the monologue counts towards interrupting it', () => {
  const s = setup({ attack: 'monologue' });
  s.until(speaking(s));
  s.run(1, { press: ['bow'] });
  s.until(() => s.count('bowPaid') > 0, {}, 60);
  assert.equal(s.b.attack.offence, M.bowOffence);
});

test('bow: a hit ends it without pay', () => {
  const s = setup({ attack: 'mic' });
  s.until(() => s.b.attack?.name === 'mic');
  s.run(1, { press: ['bow'] });
  s.until(() => s.count('hurt') > 0);
  s.run(30);
  assert.equal(s.count('bowPaid'), 0);
});

test('sandbags fall on Cameron too, but never finish him', () => {
  const bag = () => ({ kind: 'circle', x: 240, y: 120, radius: 15, time: 0.84, done: [] });
  const s = setup({ x: 40, y: 230 });
  s.world.sandbags = [bag()];
  s.run(2);
  assert.equal(s.b.hp, B.maxHp - B.attacks.sandbags.bonkDamage);
  s.b.hp = 5;
  s.world.sandbags = [bag()];
  s.run(2);
  assert.equal(s.b.hp, 5);
});

test('cats never aim or leap off during a red attack, and speeches are well spaced', () => {
  for (let seed = 1; seed <= 15; seed++) {
    let since = Infinity;
    fight(0.95, seed, (w) => {
      const red = w.boss.attack && B.attacks[w.boss.attack.name].color === 'red';
      for (const e of w.events) {
        // The attack event comes before the cats' turn, so the state is already current.
        if (e.type === 'catAim' || e.type === 'catLeap') assert.ok(!red && !w.rings.length, `seed ${seed}`);
        if (e.type !== 'attack') continue;
        if (e.name !== 'monologue') { since++; continue; }
        assert.ok(since >= M.minGap);
        assert.equal(w.sandbags.length, 0);
        since = 0;
      }
    });
  }
});

test('a perfect defender is almost never hit, even in Act III with endless Diva Mode', () => {
  let hits = 0;
  for (let seed = 1; seed <= 20; seed++) {
    fight(1, seed, (w) => {
      hits += w.events.filter((e) => e.type === 'hurt' || e.type === 'outOfLight').length;
      Object.assign(w.boss, { hp: 500, encore: true, divaTime: B.drama.divaTime });
      w.players[0].hp = 100;
      if (w.tick > 60 * 60) w.outcome = 'curtain';
    }, { pacifist: true });
  }
  assert.ok(hits <= 6, `${hits} hits in 20 minutes`);
});
