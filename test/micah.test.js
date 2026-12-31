// Mi-Cuh's four fights.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, TICK, toTicks } from '../public/src/config.js';
import { SCENES, sceneInFight } from '../public/src/scenes.js';
import { SCRIPTS } from '../public/src/scripts.js';
import { diff, pack, patch } from '../public/src/net/delta.js';
import { distance } from '../public/src/sim/geometry.js';
import { lightSpark, throwShot } from '../public/src/sim/micah/hazards.js';
import { createWorld, removePlayer, step } from '../public/src/sim/world.js';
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

// The team at the moment he falls, a hit away from the encore
const encoreFor = (ids) => {
  const world = createWorld(ids, { boss: true, seed: 5, coop: ids.length > 1, fight: 'recital' });
  const seen = [];
  const run = (ticks, inputs = () => ({})) => {
    for (let i = 0; i < ticks; i++) { step(world, inputs(world)); seen.push(...world.events); }
  };
  world.boss.hp = 0;
  run(1);
  return { world, b: world.boss, run, seen, count: (type) => seen.filter((e) => e.type === type).length };
};
const skipBy = (...ids) => () => Object.fromEntries(ids.map((id) => [id, { press: ['bow'] }]));

test('recital: the encore scene lasts exactly as long as he takes to get up', () => {
  const { name, state } = sceneInFight({ state: 'wake' });
  assert.deepEqual([name, state], ['miEncore', 'wake']);
  assert.equal(SCENES[name].seconds, M.encore.time);
});

test('recital: during the encore scene nobody can act, be hurt or lose style', () => {
  const s = setup({ fight: 'recital', x: 100, y: 200 });
  const { world, p, b } = s;
  throwShot(world, 'sequin', { x: 100, y: 180 }, Math.PI / 2);
  lightSpark(world, { x: 60, y: 200 }, 0).length = 100;
  world.mi.roses.push({ id: 99, bomb: true, from: M.box, to: { x: 100, y: 200 }, time: 1, done: [] });
  world.rings.push({ kind: 'ring', x: 240, y: 120, radius: 10, thickness: 10, done: [] });
  world.mi.roseIn = 0.5;
  Object.assign(p, { style: 60, styleHold: 0.05 });
  b.hp = 0;
  s.run(1);
  assert.equal(b.state, 'wake');
  assert.ok(isTidy(world));
  const now = () => [p.x, p.y, p.hp, p.state, p.heals, p.style, b.x, b.y, b.hp, b.state];
  const before = now();
  const keys = ['light', 'heavy', 'parry', 'roll', 'heal', 'item'];
  s.run(toTicks(M.encore.time) - 3, (w) => ({ press: [keys[w.tick % 6]], move: { x: 1, y: 0 }, hold: { heavy: true } }));
  assert.deepEqual(now(), before);
  assert.ok(Math.abs(b.time - world.tick * TICK) < 0.05, 'boss.time is the clock of the scene');
  s.run(5);
  assert.deepEqual([s.count('recitalEncore'), s.count('encoreOver'), s.count('hurt'), b.state], [1, 1, 0, 'stalk']);
  const over = s.seen.find((e) => e.type === 'encoreOver');
  assert.deepEqual([over.skipped, over.x, over.y], [false, M.encore.x, M.encore.y]);
});

test('recital: whatever brings him down, the encore comes exactly once', () => {
  const ways = {
    sword: (s) => { s.b.hp = 1; s.p.y = 144; return { press: ['light'] }; },
    rush: (s) => { Object.assign(s.b, { hp: 1 }); Object.assign(s.world, { slowTicks: 60 }); Object.assign(s.p, { y: 150, rush: 3 }); return { press: ['light'] }; },
    shot: (s) => {
      s.b.hp = 1;
      const shot = throwShot(s.world, 'bale', { x: 240, y: 135 }, 0);
      Object.assign(shot, { state: 'reflected', by: 'p1' });
      return {};
    },
  };
  for (const [name, prepare] of Object.entries(ways)) {
    const s = setup({ fight: 'recital' });
    const press = prepare(s);
    s.until(() => s.b.state === 'wake', press, 120);
    assert.deepEqual([s.world.slowTicks, s.p.rush, s.world.outcome], [0, 0, null], name);
    s.world.cheats.invincible = true;
    s.until(() => s.b.state === 'bow', {}, 60 * 40);
    s.b.hp = 0;
    s.until(() => s.world.outcome, {}, 60);
    assert.deepEqual([s.world.outcome, s.count('recitalEncore'), s.count('encoreOver'), s.count('victory')], ['win', 1, 1, 1], name);
  }
});

test('recital: one to four players, once all who still stand have asked, face him with room and time to breathe', () => {
  for (const n of [1, 2, 3, 4]) {
    const ids = ['a', 'b', 'c', 'd'].slice(0, n);
    const s = encoreFor(ids);
    for (const id of ids.slice(0, -1)) { s.run(2, skipBy(id)); assert.equal(s.b.state, 'wake'); }
    s.run(1, skipBy(ids.at(-1)));
    assert.equal(s.seen.find((e) => e.type === 'encoreOver').skipped, true);
    for (const p of s.world.players) {
      assert.ok(distance(p, s.b) > 80 && p.x > arena.left + 10 && p.x < arena.right - 10 && p.y < arena.bottom - 10);
      for (const q of s.world.players) assert.ok(p === q || distance(p, q) >= 30);
    }
    s.run(toTicks(M.encore.breath) - 2);
    assert.equal(s.b.state, 'stalk');
    s.run(10);
    assert.deepEqual([s.b.state, s.b.attack?.name], ['attack', M.encore.dance[0]]);
  }
});

test('recital: the fallen have no vote, and can be picked up again when the scene is over', () => {
  const s = encoreFor(['a', 'b', 'c']);
  Object.assign(s.world.players[1], { state: 'dead', hp: 0, x: 440, y: 80 });
  s.run(1, skipBy('a', 'c'));
  assert.deepEqual([s.count('encoreOver'), s.world.players[1].state], [1, 'dead']);
  s.world.cheats.invincible = true;
  s.world.players[0].x += 20;
  s.run(toTicks(CONFIG.coop.revive.duration) + 3, (w) => ({ a: { press: w.players[0].state === 'move' ? ['bow'] : [] } }));
  assert.equal(s.count('revived'), 1);
});

test('recital: whoever leaves during the encore scene holds nobody up', () => {
  const s = encoreFor(['a', 'b', 'c']);
  s.run(3, skipBy('a', 'b'));
  assert.equal(s.b.state, 'wake');
  removePlayer(s.world, 'c');
  s.run(1);
  assert.deepEqual([s.b.state, s.count('encoreOver')], ['stalk', 1]);
  assert.ok(Math.abs(s.b.hp - M.encore.health * s.world.toughness) < 1e-6);

  // Only a fallen one is left
  const t = encoreFor(['a', 'b']);
  Object.assign(t.world.players[1], { state: 'dead', hp: 0 });
  removePlayer(t.world, 'a');
  t.run(5);
  assert.deepEqual([t.world.outcome, t.count('victory')], ['lose', 0]);
});

test('recital: the first dance after the scene can be survived without a scratch', () => {
  let hurt = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = setup({ fight: 'recital', seed, x: 30 + seed * 20, y: 70 + seed * 8 });
    const bot = seededBot(seed, { pacifist: true });
    s.b.hp = 0;
    s.until(() => s.b.encore?.length === M.encore.dance.length - 1 && s.b.state === 'recover', (w) => bot(w));
    hurt += s.count('hurt');
  }
  assert.ok(hurt <= 1, `${hurt} hits in 20 encores`);
});

test('recital: nobody dares, so he dances on, and there is no second encore', () => {
  const s = setup({ fight: 'recital' });
  s.world.cheats.invincible = true;
  s.b.hp = 0;
  s.until(() => s.b.state === 'bow', {}, 60 * 40);
  s.until(() => s.b.state === 'stalk');
  assert.deepEqual([s.b.encore, s.b.criticalReady], [null, false]);
  s.until(() => s.b.state === 'attack');
  s.b.hp = 0;
  s.run(2);
  assert.deepEqual([s.world.outcome, s.count('recitalEncore')], ['win', 1]);
});

test('recital: a new try after dying in the encore starts from the top', () => {
  const s = setup({ fight: 'recital' });
  s.b.hp = 0;
  s.until(() => s.world.outcome === 'lose', {}, 60 * 120);
  assert.equal(s.count('recitalEncore'), 1);
  assert.deepEqual(M.encore.dance, ['tap', 'glide', 'phrase', 'beam']);
  const again = createWorld(['p1'], { boss: true, seed: 3, fight: 'recital' });
  assert.deepEqual([again.boss.danced, again.boss.encore, again.boss.hp, again.boss.skips], [false, null, again.boss.maxHp, []]);
});

test('all fights: if everybody falls together, he wins, and neither collapses nor starts a scene afterwards', () => {
  for (const name of Object.keys(CONFIG.fights)) {
    const s = setup({ fight: name });
    s.b.hp = 0;
    Object.assign(s.p, { state: 'dead', hp: 0 });
    s.run(120);
    assert.equal(s.world.outcome, 'lose', name);
    assert.deepEqual(s.seen.map((e) => e.type).filter((t) => ['victory', 'recitalEncore', 'santa', 'mom', 'backflip', 'argue', 'enraged'].includes(t)), [], name);
  }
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
