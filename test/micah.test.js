// Mi-Cuh's four fights.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, toTicks } from '../public/src/config.js';
import { SCRIPTS } from '../public/src/scripts.js';
import { diff, pack, patch } from '../public/src/net/delta.js';
import { distance } from '../public/src/sim/geometry.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { seededBot } from './kj-setup.js';
import { MI_ATTACKS, isTidy, stageMi } from './micah-setup.js';
import { fight, setup } from './setup.js';

const M = CONFIG.mi;
const A = M.attacks;
const { arena } = CONFIG;

// Lets the attack run and finish, and everything it left behind
const playOut = (s, name, input) => {
  s.until(() => s.b.attack?.name === name, input);
  s.until(() => s.world.outcome || s.b.state !== 'attack' && isTidy(s.world), (w) => {
    if (s.b.state !== 'attack') Object.assign(s.b, { time: 0, wait: 99, battery: 100 });
    return typeof input === 'function' ? input(w) : input;
  }, 3000);
};
const parryAt = (when) => (w) => ({ press: when(w) && w.players[0].state === 'move' ? ['parry'] : [] });
const soon = (w) => w.boss.attack?.phase === 'windup' && w.boss.attack.windup - w.boss.attack.time < 0.06;

test('mi: every attack can be survived with hardly a scratch by someone who only defends', () => {
  for (const name of Object.keys(MI_ATTACKS)) {
    for (const rage of [false, true]) {
      let lost = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const s = stageMi(name, { rage, seed, x: 40 + (seed * 53) % 400, y: 80 + (seed * 37) % 150 });
        playOut(s, name, seededBot(seed, { pacifist: true }));
        lost += s.seen.filter((e) => e.type === 'hurt').reduce((sum, e) => sum + e.damage, 0);
      }
      assert.ok(lost <= 60, `${name}${rage ? ' in a rage' : ''}: ${lost} damage in 20 attacks`);
    }
  }
});

test('mi: standing still is punished by every attack', () => {
  for (const name of Object.keys(MI_ATTACKS)) {
    const s = stageMi(name);
    playOut(s, name);
    assert.ok(s.count('hurt') + s.count('death') >= 1, name);
  }
});

test('mi: he announces every attack, uses all of his own, and leaves an opening', () => {
  for (const name of CONFIG.miStory) {
    const world = createWorld(['p1'], { boss: true, seed: 4, fight: name });
    world.cheats.invincible = true;
    const used = new Set();
    let rested = 0;
    for (let i = 0; i < 60 * 90; i++) {
      const { x, y } = world.players[0];
      step(world, { p1: { aim: { x, y }, move: { x: Math.sin(i / 70), y: Math.cos(i / 90) } } });
      if (i === 600) world.boss.hp = world.boss.maxHp * 0.85; // now he may sit down
      for (const e of world.events) if (e.type === 'attack') { used.add(e.name); assert.ok(['orange', 'red', 'green'].includes(e.color)); }
      if (world.boss.state === 'recover') rested++;
    }
    const { close, far } = CONFIG.fights[name].weights;
    assert.deepEqual([...used].sort(), [...new Set([...Object.keys(close), ...Object.keys(far)])].sort());
    assert.ok(rested > 300, name);
  }
});

test('donkey: a parried kick sends him sliding away, dizzy', () => {
  const s = stageMi('backkick', { y: 160 });
  s.until(() => s.count('kickedAway'), parryAt(soon));
  s.until(() => s.b.state === 'recover' && s.b.stunned, {}, 90);
  assert.equal(s.count('hurt'), 0);
});

test('donkey: he gets stuck in the barn wall, and only there', () => {
  const s = stageMi('stampede', { x: 240, y: 72 });
  s.world.cheats.invincible = true;
  s.until(() => s.b.state === 'downed');
  assert.equal(s.b.criticalReady, true);
  const low = stageMi('stampede', { x: 240, y: 225 });
  low.world.cheats.invincible = true;
  low.until(() => low.b.state === 'recover');
  assert.equal(low.count('barnStuck'), 0);
});

test('donkey: sitting, he blocks the front, not the back, and drops everything for a carrot', () => {
  const s = stageMi('sit', { x: 240, y: 148 });
  s.until(() => s.b.attack?.name === 'sit');
  const { hp } = s.b;
  s.run(40, () => ({ press: ['light'] }));
  assert.equal(s.b.hp, hp);
  assert.ok(s.count('blocked') >= 1);
  Object.assign(s.p, { y: 92 });
  s.b.attack.angle = Math.PI / 2;
  s.run(45, () => ({ press: ['light'] }));
  assert.ok(s.b.hp < hp);
  s.until(() => !['light'].includes(s.p.state));
  Object.assign(s.p, { x: s.world.mi.carrot.x, y: s.world.mi.carrot.y });
  s.until(() => s.b.state === 'eat', {}, 90);
  assert.equal(s.b.stunned, true);
});

test('donkey: a parried bale goes home', () => {
  const s = stageMi('bales', { y: 220 });
  s.until(() => s.count('miShotHit'), parryAt((w) => w.mi.shots.some((k) => k.state === 'out' && distance(k, w.players[0]) < k.radius + 5 + 0.07 * 200)));
  assert.ok(s.b.hp < s.b.maxHp);
});

test('wheel: tricks cost battery, and an empty one puts him on his face', () => {
  const s = stageMi('kickflip', { y: 200 });
  s.world.cheats.invincible = true;
  s.until(() => s.b.state !== 'attack' && s.b.attackCount > 0);
  assert.ok(s.b.battery <= M.battery.max - A.kickflip.battery);
  s.b.battery = 1;
  s.until(() => s.b.state === 'crashed');
  assert.equal(s.b.criticalReady, true);
  s.until(() => s.b.state === 'stalk');
  assert.ok(s.b.battery > 90);
});

test('wheel: one backflip, never two, and nothing reaches him up there', () => {
  const s = setup({ fight: 'wheel' });
  s.world.cheats.invincible = true;
  s.b.hp = 1;
  s.until(() => s.b.state === 'backflip' && s.b.air > 20);
  const { hp } = s.b;
  Object.assign(s.p, { x: s.b.x, y: s.b.y + 20 });
  s.run(20, () => ({ press: ['light'] }));
  assert.equal(s.b.hp, hp);
  s.until(() => s.b.state === 'crashed');
  s.until(() => s.b.state === 'stalk');
  s.run(300);
  assert.equal(s.count('backflip'), 1);
});

test('couple: a lamp post stops the leash and ties them both up', () => {
  const s = stageMi('leash', { x: 30, y: 230 });
  s.world.cheats.invincible = true;
  Object.assign(s.world.mi.gf, { x: 200, y: 154 });
  s.until(() => s.b.state === 'tangled');
  assert.equal(s.world.mi.posts.filter((q) => q.bent).length, 1);
  s.until(() => s.world.mi.posts.every((q) => !q.bent));
});

test('couple: a parried throw lands him on her', () => {
  const s = stageMi('fetch', { x: 286, y: 200 });
  s.until(() => s.count('coupleCrash'), parryAt((w) => w.boss.attack?.way === 'out' && distance(w.boss, w.players[0]) < 13 + 5 + 0.07 * A.fetch.speed));
  assert.equal(s.b.stunned, true);
});

test('couple: hitting only one of them makes the other jealous, sharing does not', () => {
  const jealousAfter = (share) => {
    const s = setup({ fight: 'couple', y: 140 });
    s.world.cheats.invincible = true;
    let n = 0;
    s.run(1500, () => {
      if (s.b.state !== 'stalk') Object.assign(s.b, { state: 'stalk', stunned: false, attack: null });
      Object.assign(s.b, { hp: s.b.maxHp, stagger: 0, wait: 1e9 });
      const at = share && Math.floor(n++ / 80) % 2 ? s.world.mi.gf : s.b;
      Object.assign(s.p, { x: at.x, y: at.y + 22, stamina: 100 });
      return { aim: { x: at.x, y: at.y - 40 }, press: ['light'] };
    });
    return s.count('jealous');
  };
  assert.ok(jealousAfter(false) > 0);
  assert.equal(jealousAfter(true), 0);
});

test('couple: they argue once, and only stop when they are interrupted often enough or bored', () => {
  const s = setup({ fight: 'couple' });
  s.world.cheats.invincible = true;
  s.b.hp = 1;
  s.run(2);
  assert.equal(s.b.state, 'argue');
  s.run(toTicks(M.argue.time) + 5);
  assert.equal(s.count('interrupted'), 1);
  s.run(200);
  assert.equal(s.count('argue'), 1);
});

test('couple: the leash holds, whatever they do', () => {
  const world = createWorld(['p1'], { boss: true, seed: 9, fight: 'couple' });
  world.cheats.invincible = true;
  for (let i = 0; i < 60 * 60; i++) {
    step(world, { p1: { aim: { x: 0, y: 0 }, move: { x: Math.sin(i / 50), y: Math.cos(i / 37) } } });
    assert.ok(distance(world.boss, world.mi.gf) <= M.leashLength + 90); // it gives a little when he is thrown
  }
});

test('recital: he dances the steps he showed, in that order', () => {
  const s = stageMi('phrase', { rage: true });
  s.world.cheats.invincible = true;
  s.until(() => s.b.state === 'recover');
  const steps = (type) => s.seen.filter((e) => e.type === type).map((e) => e.step);
  assert.equal(steps('pose').length, A.phrase.enragedSteps);
  assert.deepEqual(steps('danceStep'), steps('pose'));
  assert.equal(new Set(steps('pose')).size, 2);
});

test('recital: at zero he gets up, cannot be hurt until he bows, and then one hit ends it', () => {
  const s = setup({ fight: 'recital' });
  s.world.cheats.invincible = true;
  s.b.hp = 0;
  s.run(2);
  assert.equal(s.world.outcome, null);
  assert.equal(s.b.state, 'wake');
  const { hp } = s.b;
  s.until(() => s.b.state === 'bow', () => { Object.assign(s.p, { x: s.b.x, y: Math.min(arena.bottom - 6, s.b.y + 24) }); return { press: ['light'] }; }, 60 * 40);
  assert.equal(s.b.hp, hp);
  s.until(() => s.world.outcome === 'win', () => { Object.assign(s.p, { x: s.b.x, y: Math.min(arena.bottom - 6, s.b.y + 24) }); return { press: ['heavy'], hold: { heavy: s.p.stateTicks < 60 } }; }, 240);
});

test('recital: some roses heal and some explode', () => {
  const s = setup({ fight: 'recital', y: 200 });
  s.world.mi.roseIn = 0;
  s.until(() => s.count('roseBoom') && s.world.roses.length, () => { s.p.hp = 100; if (!s.world.mi.roses.length) s.world.mi.roseIn = 0; }, 6000);
  assert.ok(s.count('hurt') >= 1);
});

test('mi: knees, death and an airhorn stop whatever they were doing, in every attack', () => {
  for (const name of Object.keys(MI_ATTACKS)) {
    for (const how of ['kneel', 'dead', 'horn']) {
      for (const wait of [5, 70, 110]) {
        const s = stageMi(name, { y: 215 });
        s.world.cheats.invincible = true;
        s.until(() => s.b.attack?.name === name);
        s.run(wait);
        if (s.b.state !== 'attack' || s.b.air) continue;
        if (how === 'kneel') s.b.stagger = 100;
        if (how === 'dead') Object.assign(s.b, { hp: 0, danced: true, flipped: true }), (s.world.mi.argued = true);
        if (how === 'horn') s.p.item = 'airhorn';
        s.run(2, { press: how === 'horn' ? ['item'] : [] });
        if (how === 'horn') s.until(() => s.b.state !== 'attack', {}, 60);
        assert.notEqual(s.b.state, 'attack', `${name} ${how}`);
        if (how !== 'horn') assert.equal(s.world.mi.shots.length + s.world.mi.sparks.length, 0, `${name} ${how}`);
      }
    }
  }
});

test('mi: whatever anyone presses, everybody stays in the room and the numbers stay numbers', () => {
  const keys = ['light', 'heavy', 'parry', 'roll', 'heal', 'item', 'bow'];
  for (const name of CONFIG.miStory) {
    for (let seed = 1; seed <= 3; seed++) {
      const world = createWorld(['p1', 'p2'], { boss: true, seed, fight: name });
      let k = seed * 991;
      const rand = () => { k = (k * 16807 + 11) % 2147483647; return k / 2147483647; };
      const input = () => ({ aim: { x: rand() * 480, y: rand() * 270 }, move: { x: rand() * 2 - 1, y: rand() * 2 - 1 }, press: rand() < 0.2 ? [keys[Math.floor(rand() * 7)]] : [], hold: { heavy: rand() < 0.5 } });
      for (let i = 0; i < 60 * 60 && !world.outcome; i++) {
        for (const p of world.players) p.hp = Math.max(p.hp, 50);
        step(world, { p1: input(), p2: input() });
        for (const body of [world.boss, world.mi.gf, ...world.players].filter(Boolean)) {
          assert.ok(body.x >= arena.left && body.x <= arena.right && body.y >= arena.top && body.y <= arena.bottom, `${name} ${world.boss.attack?.name} ${body.x} ${body.y}`);
        }
        assert.ok(!/null,"y"|"[xy]":null|"hp":null/.test(i % 60 ? '' : JSON.stringify(world)));
      }
    }
  }
});

test('mi: whole fights end, are won by the skilled and lost by the careless', () => {
  for (const name of CONFIG.miStory) {
    let good = 0;
    let bad = 0;
    for (let seed = 1; seed <= 8; seed++) {
      if (fight(0.95, seed, null, { fight: name }).outcome === 'win') good++;
      if (fight(0.15, seed, null, { fight: name }).outcome === 'win') bad++;
    }
    assert.ok(good >= 6, `${name}: ${good} of 8 for the skilled`);
    assert.ok(bad <= 1, `${name}: ${bad} of 8 for the careless`);
  }
});

test('mi: two, three and four friends can win together', () => {
  for (const name of CONFIG.miStory) {
    for (const n of [2, 3, 4]) {
      let wins = 0;
      for (let seed = 1; seed <= 4; seed++) {
        const ids = ['p1', 'p2', 'p3', 'p4'].slice(0, n);
        const world = createWorld(ids, { boss: true, seed, fight: name });
        const bots = ids.map((id, i) => [id, seededBot(seed * 10 + i, { id, skill: 0.92 })]);
        while (!world.outcome && world.tick < 60 * 400) step(world, Object.fromEntries(bots.map(([id, bot]) => [id, bot(world)])));
        if (world.outcome === 'win') wins++;
      }
      assert.ok(wins >= 2, `${name} with ${n}: ${wins} of 4`);
    }
  }
});

test('mi: online, a browser that gets only the changes sees the same fight', () => {
  for (const name of CONFIG.miStory) {
    const world = createWorld(['p1'], { boss: true, seed: 2, fight: name });
    const bot = seededBot(3);
    let sent = pack(world);
    let seen = JSON.parse(JSON.stringify(sent));
    for (let i = 0; i < 1800 && !world.outcome; i++) {
      step(world, { p1: bot(world) });
      const now = pack(world);
      const change = diff(sent, now);
      if (change !== undefined) seen = patch(seen, JSON.parse(JSON.stringify(change)));
      sent = JSON.parse(JSON.stringify(now));
      assert.deepEqual(seen, sent);
    }
  }
});

test('mi: nobody says anything the font cannot write', async () => {
  const known = /^[A-Za-z0-9 .,:!\-/%+()>"_*=$'?&]*$/;
  for (const name of CONFIG.miStory) assert.deepEqual(JSON.stringify(Object.values(SCRIPTS[name])).match(/[^A-Za-z0-9 .,:!\-/%+()>"_*=$'?&[\]{}\\]/g) ?? [], [], name);
  assert.match('Mi-Cuh & Girlfriend', known);
});
