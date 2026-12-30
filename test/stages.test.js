// Christian's own attacks, two for each stage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, TICK, toTicks } from '../public/src/config.js';
import { beamLane, digSpot, fanLanes, flexSpot, lagSpot, teaStreams } from '../public/src/sim/attacks.js';
import { angleDiff, distance, touches } from '../public/src/sim/geometry.js';
import { createWorld, removePlayer, step } from '../public/src/sim/world.js';
import { createBot } from './bot.js';
import { setup } from './setup.js';

const A = CONFIG.boss.attacks;
const { arena } = CONFIG;
const R = CONFIG.player.hurtRadius;
const NEW = { lag: 'chud', cans: 'chud', slam: 'alpha', flex: 'alpha', dig: 'wolf', moon: 'wolf', fans: 'bestie', tea: 'bestie' };
const HAZARDS = ['rings', 'sandbags', 'cans', 'puddles', 'cracks', 'beams', 'fans'];

const staged = (attack, options) => setup({ fight: NEW[attack], attack, ...options });
const during = (s, name, phase) => () => s.b.attack?.name === name && (!phase || s.b.attack.phase === phase);
const seededBot = (seed, options) => {
  let k = seed * 7919;
  return createBot(options?.skill ?? 1, () => { k = (k * 16807 + 11) % 2147483647; return k / 2147483647; }, options);
};

test('every new attack can be survived without a scratch by someone who only defends', () => {
  for (const [name, fight] of Object.entries(NEW)) {
    for (const rage of [false, true]) {
      let hits = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const s = setup({ fight, attack: name, seed, x: 40 + (seed * 53) % 400, y: 80 + (seed * 37) % 150 });
        if (rage) Object.assign(s.b, { hp: s.b.maxHp * 0.3, divaTime: 8 });
        const bot = seededBot(seed, { pacifist: true });
        s.until(during(s, name), bot);
        s.until(() => s.b.state !== 'attack', bot);
        hits += s.count('hurt');
      }
      assert.ok(hits <= 1, `${name}${rage ? ' in a rage' : ''}: ${hits} hits in 20 attacks`);
    }
  }
});

test('standing still in front of him is punished by every new attack', () => {
  for (const name of Object.keys(NEW)) {
    const s = staged(name, { y: 170 });
    if (name === 'moon') s.p.x = 60;
    s.until(during(s, name));
    s.until(() => s.b.state !== 'attack');
    s.run(30);
    assert.ok(s.count('hurt') >= 1, name);
  }
});

test('each new attack leaves an opening, and nothing dangerous behind', () => {
  for (const [name, fight] of Object.entries(NEW)) {
    const s = staged(name, { x: 30, y: 235 });
    s.world.cheats.invincible = true;
    s.until(during(s, name));
    s.until(() => s.b.state === 'recover');
    assert.ok(s.b.wait >= 0.9, `${fight} ${name}`);
    assert.ok(!s.b.under);
    for (const list of HAZARDS) if (list !== 'puddles') assert.equal(s.world[list].length, 0, `${name}: ${list}`);
  }
});

test('orange can be parried, red cannot', () => {
  for (const name of Object.keys(NEW)) {
    const s = staged(name, { y: 170 });
    if (name === 'moon') s.p.x = 60;
    s.until(during(s, name));
    // Always parrying, with no time passing for the parry itself
    s.until(() => s.b.state !== 'attack', () => { Object.assign(s.p, { state: 'parry', stateTicks: 1, stamina: 100 }); return {}; });
    if (A[name].color === 'orange') assert.ok(s.count('parry') > 0 && s.count('hurt') === 0, name);
    else assert.ok(s.count('parry') === 0 && s.count('hurt') > 0, name);
  }
});

test('lag: he appears where the marker was, and it holds still first', () => {
  const s = staged('lag');
  s.world.cheats.invincible = true;
  s.until(during(s, 'lag'));
  const start = { x: s.b.x, y: s.b.y };
  s.until(() => s.b.attack.time > A.lag.windup - A.lag.lock + TICK);
  const { x, y } = s.b.attack;
  assert.deepEqual({ x: s.b.x, y: s.b.y }, start);
  s.p.x = 60;
  s.until(during(s, 'lag', 'active'));
  assert.deepEqual([s.b.x, s.b.y], [x, y]);
  assert.equal(s.count('lagBlink'), 1);
  s.until(() => s.b.state === 'recover');
  assert.equal(s.count('lagSwipe'), A.lag.hits);
});

test('round attacks hit exactly inside their circle', () => {
  for (const [name, spot, radius] of [['lag', lagSpot, A.lag.radius], ['flex', flexSpot, A.flex.radius], ['dig', digSpot, A.dig.radius]]) {
    for (const [off, hurt] of [[R - 1, 1], [R + 1, 0]]) {
      const s = staged(name, { y: 180 });
      s.until(during(s, name));
      s.until(() => s.count('hurt') || during(s, name, 'active')(), () => {
        const { x, y } = spot(s.b);
        const { windup, time, phase } = s.b.attack;
        const follows = phase === 'under' || name === 'lag' && windup - time > A.lag.lock - 0.03;
        if (follows || name === 'dig' && phase === 'windup') return {};
        Object.assign(s.p, { x, y: y + radius + off });
        return {};
      });
      assert.equal(s.count('hurt'), hurt, `${name} ${off}`);
    }
  }
});

test('cans burst where they were aimed and leave a sticky puddle for a while', () => {
  const s = staged('cans');
  s.until(() => s.world.cans.length);
  const { to } = s.world.cans[0];
  assert.deepEqual(to, { x: 240, y: 160 });
  s.p.x = 60;
  s.until(() => s.count('canBurst') === 1);
  const [puddle] = s.world.puddles;
  assert.deepEqual([puddle.x, puddle.y, puddle.radius], [to.x, to.y, A.cans.radius]);
  assert.equal(s.count('hurt'), 0);

  s.world.cheats.invincible = true;
  const speedAt = (x, y) => {
    Object.assign(s.p, { x, y, vx: 0, vy: 0, state: 'move' });
    s.world.puddles = [{ ...puddle, time: 0 }];
    s.run(8, { move: { x: 0, y: 1 } });
    return s.p.vy;
  };
  assert.ok(Math.abs(speedAt(puddle.x, puddle.y) - CONFIG.player.walkSpeed * A.cans.puddle.slow) < 1);
  assert.ok(Math.abs(speedAt(60, 100) - CONFIG.player.walkSpeed) < 1);
  s.until(() => s.b.state === 'recover');
  Object.assign(s.b, { state: 'recover', wait: 1e9 });
  s.run(toTicks(A.cans.puddle.life) + 2);
  assert.equal(s.world.puddles.length, 0);
});

test('deadlift: the second fan runs through the gaps of the first', () => {
  const s = staged('slam', { y: 220 });
  s.world.cheats.invincible = true;
  s.until(() => s.world.cracks.length);
  const first = s.world.cracks.map((c) => c.angle);
  assert.equal(first.length, 5);
  s.until(() => s.count('crackSlam') === 1);
  const second = s.world.cracks.filter((c) => c.time < c.warning).map((c) => c.angle);
  assert.equal(second.length, 4);
  for (const angle of second) {
    const nearest = Math.min(...first.map((other) => Math.abs(angleDiff(angle, other))));
    assert.ok(Math.abs(nearest - A.slam.spread / 2) < 1e-9);
  }
  // Room to stand between two lanes, from not very far away
  assert.ok(80 * A.slam.spread > 2 * (A.slam.halfWidth + R) + 10);
  s.until(() => s.b.state === 'recover');
  assert.equal(s.count('crackRun'), 2);
});

test('flex: a parry hurts his feelings more than any other', () => {
  const s = staged('flex');
  s.until(() => during(s, 'flex')() && s.b.attack.windup - s.b.attack.time < 0.07);
  s.run(1, { press: ['parry'] });
  s.until(() => s.count('flexHurt') === 1, {}, 12);
  assert.equal(s.b.stagger, A.flex.stagger);
  assert.ok(A.flex.stagger > CONFIG.boss.stagger.parry);
});

test('dig: nobody can hit him or bump into him down there, and he always shows where he comes up', () => {
  const s = staged('dig');
  s.until(during(s, 'dig', 'under'));
  assert.ok(s.b.under);
  const { hp } = s.b;
  s.world.cheats.invincible = true;
  s.until(during(s, 'dig', 'rise'), () => {
    Object.assign(s.p, { x: s.b.x, y: s.b.y, stamina: 100 });
    return { press: ['light'] };
  });
  assert.equal(s.b.hp, hp);
  assert.equal(distance(s.p, s.b) < 15, true);
  const { x, y } = s.b;
  const from = s.world.tick;
  s.p.x = x > 240 ? 40 : 440;
  s.until(() => s.count('digErupt') === 1);
  assert.deepEqual([s.b.x, s.b.y], [x, y]);
  assert.ok((s.world.tick - from) * TICK > A.dig.rise / CONFIG.fights.wolf.speed - 0.05);
  s.until(() => s.b.state === 'recover');
  assert.ok(s.b.stunned && !s.b.under);
  assert.equal(s.count('digErupt'), A.dig.digs);
});

test('dig: the marker is always up long enough to walk out from the middle or roll', () => {
  const fastest = CONFIG.fights.wolf.speed * CONFIG.boss.enragedSpeed * CONFIG.boss.drama.divaSpeed;
  assert.ok(A.dig.rise / fastest > 0.4);
  assert.ok((A.dig.rise / CONFIG.fights.wolf.speed) * CONFIG.player.walkSpeed > A.dig.radius + R);
});

test('moonbeams: gaps between them, a warning first, and his target starts in a gap', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = staged('moon', { seed, x: 40 + seed * 20 });
    s.world.cheats.invincible = true;
    s.until(() => s.world.beams.length);
    assert.ok(s.world.beams.every((b) => !touches(beamLane(b), s.p.x, s.p.y, R)));
    for (let i = 1; i < s.world.beams.length; i++) {
      const gap = Math.abs(s.world.beams[i].x - s.world.beams[i - 1].x) - 2 * A.moon.halfWidth;
      assert.ok(gap > 80);
    }
    s.until(() => s.count('moonRise') === 1);
    s.until(() => s.b.state === 'recover', () => {
      assert.ok(s.world.beams.some((b) => b.x > arena.left && b.x < arena.right), 'never an empty sky');
      return {};
    });
  }
  assert.ok(A.moon.speed < CONFIG.player.walkSpeed * 0.6);
});

test('a roll carries you through a moonbeam or a stream of tea, but not into one to stay', () => {
  const s = setup({ fight: 'wolf', x: 200 });
  const beam = () => ({ x: 225, halfWidth: A.moon.halfWidth, vx: 0, time: 9, warning: 1, done: [] });
  s.world.beams = [beam()];
  s.p.y = 230;
  s.run(1, { press: ['roll'], move: { x: 1, y: 0 } });
  s.run(40);
  assert.equal(s.count('hurt'), 0);
  assert.ok(s.p.x > 245);

  const t = setup({ fight: 'wolf', x: 160, y: 230 });
  t.world.beams = [beam()];
  t.run(1, { press: ['roll'], move: { x: 1, y: 0 } });
  t.run(40);
  assert.equal(t.count('hurt'), 1);
});

test('fans fly along their markers, come home, and one that is parried hits him', () => {
  const s = staged('fans', { y: 200 });
  s.until(() => during(s, 'fans')() && s.b.attack.windup - s.b.attack.time < A.fans.lock - 0.05);
  const lanes = fanLanes(s.b);
  assert.equal(lanes.length, 3);
  s.world.cheats.invincible = true;
  s.until(() => s.b.state === 'recover', () => {
    s.world.fans.forEach((fan) => {
      if (fan.state === 'out') assert.ok(lanes.some((lane) => touches(lane, fan.x, fan.y, 1)));
    });
    return {};
  });
  assert.equal(s.count('fanThrow'), 3);

  const t = staged('fans', { y: 200 });
  t.until(during(t, 'fans'));
  const { hp } = t.b;
  t.until(() => t.count('fanHit') === 1, () => {
    if (!t.count('fanReflect')) Object.assign(t.p, { state: 'parry', stateTicks: 1 });
    return {};
  });
  assert.equal(t.b.hp, hp - A.fans.reflectDamage);
  assert.equal(t.b.stagger, A.fans.stagger + A.fans.reflectStagger);
});

test('fans always come home, even from the corners', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const s = staged('fans', { seed, x: 25 + (seed * 71) % 430, y: 72 + (seed * 41) % 164 });
    s.world.cheats.invincible = true;
    Object.assign(s.b, { x: 30 + (seed * 97) % 420, y: 80 + (seed * 29) % 150 });
    s.until(during(s, 'fans'));
    const ticks = s.until(() => s.b.state === 'recover');
    assert.ok(ticks < 240, `${ticks}`);
  }
});

test('tea: the streams are opposite each other, start beside you and can be walked with', () => {
  const s = staged('tea', { y: 165 });
  s.world.cheats.invincible = true;
  s.until(during(s, 'tea'));
  const streams = teaStreams(s.b);
  assert.equal(streams.length, 2);
  assert.ok(Math.abs(Math.abs(angleDiff(streams[0].angle, streams[1].angle)) - Math.PI) < 1e-9);
  assert.ok(streams.every((stream) => !touches(stream, s.p.x, s.p.y, R)));
  const still = s.b.attack.angle;
  s.run(20);
  assert.equal(s.b.attack.angle, still);
  const fastest = A.tea.spinSpeed * CONFIG.boss.enragedSpeed * CONFIG.boss.drama.divaSpeed;
  assert.ok(45 * fastest < CONFIG.player.walkSpeed);
});

test('tea: he steps away from the walls before he pours', () => {
  const s = staged('tea', { x: 40, y: 230 });
  Object.assign(s.b, { x: 28, y: 232 });
  s.until(during(s, 'tea', 'active'));
  assert.ok(s.b.x >= arena.left + A.tea.wallGap - 1 && s.b.y <= arena.bottom - A.tea.wallGap + 1);
});

test('kneeling and dying sweep the floor clean', () => {
  for (const end of ['stagger', 'death']) {
    for (const name of Object.keys(NEW)) {
      const s = staged(name, { y: 200 });
      s.world.cheats.invincible = true;
      s.until(() => during(s, name)() && s.b.attack.phase !== 'windup');
      s.run(10);
      if (end === 'death') s.b.hp = 0; else s.b.stagger = 100;
      s.run(1);
      assert.equal(s.b.state, end === 'death' ? 'dead' : 'kneel');
      assert.ok(!s.b.under);
      for (const list of HAZARDS) assert.equal(s.world[list].length, 0, `${end}, ${name}: ${list}`);
    }
  }
});

test('nothing that needs a parry or a quiet spot starts while leftovers are about', () => {
  const calm = new Set(['mic', 'photo', 'lag', 'slam', 'flex', 'moon', 'fans', 'tea']);
  for (const fight of CONFIG.story) {
    for (let seed = 1; seed <= 6; seed++) {
      const world = createWorld(['p1', 'p2'], { boss: true, fight, coop: true, seed });
      const bots = [seededBot(seed, { skill: 0.9 }), seededBot(seed + 50, { skill: 0.9, id: 'p2' })];
      while (!world.outcome && world.tick < 60 * 120) {
        step(world, { p1: bots[0](world), p2: bots[1](world) });
        const { attack } = world.boss;
        if (attack && calm.has(attack.name) && world.events.some((e) => e.type === 'attack')) {
          assert.equal(world.sandbags.length + world.cans.length + world.fans.length, 0, attack.name);
        }
      }
    }
  }
});

// Together

const team = (attack, count = 3) => {
  const world = createWorld(['p1', 'p2', 'p3', 'p4'].slice(0, count), { boss: true, fight: NEW[attack], coop: true, seed: 9 });
  Object.assign(world.boss, { x: 240, y: 120, wait: 0 });
  world.players.forEach((p, i) => Object.assign(p, { x: 100 + i * 120, y: 200 }));
  world.cheats.nextAttack = attack;
  return world;
};

test('when his target falls or leaves mid-attack, no marker jumps to someone else', () => {
  for (const name of ['lag', 'fans', 'dig']) {
    for (const end of ['falls', 'leaves']) {
      const world = team(name);
      while (world.boss.attack?.name !== name || world.boss.attack.time < 0.3) step(world, {});
      const target = world.players.find((p) => p.id === world.boss.targetId);
      let last = structuredClone(world.boss);
      if (end === 'falls') Object.assign(target, { state: 'dead', hp: 0 }); else removePlayer(world, target.id);
      while (world.boss.attack?.phase === 'windup' && world.boss.attack.index !== 1 && !world.fans.length) {
        step(world, {});
        const now = world.boss.attack;
        if (name === 'lag' && now?.phase === 'windup' && !now.index) assert.ok(distance(now, last.attack) < 3, end);
        if (name === 'fans' && end === 'falls') assert.ok(Math.abs(angleDiff(now.angle, last.attack.angle)) < 0.1);
        last = structuredClone(world.boss);
      }
    }
  }
});

test('together, his blows go round the team', () => {
  const world = team('lag');
  const prey = new Set();
  world.cheats.invincible = true;
  for (let i = 0; i < 400; i++) {
    step(world, {});
    if (world.boss.attack?.name === 'lag') prey.add(world.boss.attack.prey);
  }
  assert.equal(prey.size, 3);
});

test('Cameron keeps his own numbers for teams', () => {
  const world = createWorld(['a', 'b'], { boss: true, coop: true });
  assert.equal(world.boss.maxHp, 1500 * 1.6);
  Object.assign(world.boss, { x: 240, y: 120, wait: 1e9 });
  Object.assign(world.players[0], { x: 240, y: 200 });
  world.rings.push({ kind: 'ring', x: 240, y: 120, radius: 78, thickness: 10, done: [] });
  step(world, {});
  assert.equal(world.players[0].hp, 100 - A.note.damage);
});

test('a copy of the world, sent as JSON at any moment, plays on exactly the same', () => {
  for (const fight of Object.keys(CONFIG.fights)) {
    for (const count of [1, 3]) {
      const ids = ['p1', 'p2', 'p3'].slice(0, count);
      const world = createWorld(ids, { boss: true, fight, coop: count > 1, seed: 4 });
      const bots = ids.map((id, i) => seededBot(i + 3, { skill: 0.8, id }));
      let copy = null;
      while (!world.outcome && world.tick < 60 * 90) {
        const inputs = Object.fromEntries(ids.map((id, i) => [id, bots[i](world)]));
        if (world.tick % 45 === 0) {
          if (copy) assert.deepEqual(copy, JSON.parse(JSON.stringify(world)), `${fight}, tick ${world.tick}`);
          copy = structuredClone(JSON.parse(JSON.stringify(world)));
        }
        step(world, inputs);
        step(copy, inputs);
        copy = JSON.parse(JSON.stringify(copy));
      }
    }
  }
});

test('the state is always plain JSON', () => {
  const check = (value, path) => {
    if (typeof value === 'number') assert.ok(Number.isFinite(value), path);
    else if (value && typeof value === 'object') {
      assert.ok(Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype, path);
      for (const [key, inner] of Object.entries(value)) check(inner, `${path}.${key}`);
    } else assert.notEqual(typeof value, 'function', path);
  };
  for (const [name, fight] of Object.entries(NEW)) {
    const s = setup({ fight, attack: name });
    s.until(during(s, name));
    s.until(() => s.b.state !== 'attack', () => { check(s.world, name); return {}; });
  }
});
