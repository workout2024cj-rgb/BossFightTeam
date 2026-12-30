// KJ Lark's three fights.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, TICK, toTicks } from '../public/src/config.js';
import { diff, pack, patch } from '../public/src/net/delta.js';
import { distance, touches } from '../public/src/sim/geometry.js';
import { throwAt } from '../public/src/sim/kj/grenades.js';
import { knockDown } from '../public/src/sim/kj/lord.js';
import { spawnMinion } from '../public/src/sim/kj/minions.js';
import { blastSpot, cannonLane, keyStrip, kickArc, rideLane, sharkLane, stabLane, stompSpot, sweepArc, tackleLane } from '../public/src/sim/kj/shapes.js';
import { fireShot } from '../public/src/sim/kj/shots.js';
import { createWorld, step } from '../public/src/sim/world.js';
import { KJ_ATTACKS, isQuiet, seededBot, stageKj } from './kj-setup.js';
import { fight, setup } from './setup.js';

const K = CONFIG.kj;
const A = K.attacks;
const { arena } = CONFIG;
const R = CONFIG.player.hurtRadius;

const quiet = (fightName, options) => {
  const s = setup({ fight: fightName, ...options });
  if (s.b.perched) Object.assign(s.b, K.balcony);
  return s;
};
// Lets the attack run and finish, and everything it left behind
const playOut = (s, name, input) => {
  s.until(() => s.b.attack?.name === name, input);
  s.until(() => s.world.outcome || s.b.state !== 'attack' && isQuiet(s.world), (w) => {
    if (s.b.state !== 'attack') Object.assign(s.b, { time: 0, wait: 99 });
    return typeof input === 'function' ? input(w) : input;
  }, 3000);
};
// Presses parry just before the nearest ball arrives
const parryBalls = (w) => {
  const p = w.players[0];
  const due = w.kj.shots.some((k) => k.state === 'out' && distance(k, p) < k.radius + R + 0.07 * Math.hypot(k.vx, k.vy));
  return { press: due && p.state === 'move' ? ['parry'] : [] };
};

test('kj: every attack can be survived without a scratch by someone who only defends', () => {
  for (const name of Object.keys(KJ_ATTACKS)) {
    for (const rage of [false, true]) {
      let hits = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const s = stageKj(name, { rage, seed, x: 40 + (seed * 53) % 400, y: 80 + (seed * 37) % 150 });
        playOut(s, name, seededBot(seed, { pacifist: true }));
        hits += s.count('hurt');
      }
      assert.ok(hits <= 1, `${name}${rage ? ' in a rage' : ''}: ${hits} hits in 20 attacks`);
    }
  }
});

test('kj: standing still is punished by every attack', () => {
  for (const name of Object.keys(KJ_ATTACKS)) {
    const s = stageKj(name);
    playOut(s, name);
    if (name === 'minions') s.until(() => s.count('hurt'));
    assert.ok(s.count('hurt') + s.count('death') >= 1, name);
  }
});

// What is on the floor right now to warn you
function markers({ boss, kj }) {
  const a = boss.attack;
  const own = { kick: !a?.punt && kickArc, stomp: stompSpot, sweep: sweepArc, ride: rideLane, tackle: tackleLane }[a?.name];
  return [
    ...(own ? [own(boss)] : []),
    ...kj.cannons.map(cannonLane),
    ...kj.minions.filter((m) => m.state === 'aim').map(stabLane),
    ...kj.grenades.map(blastSpot),
    ...kj.keys.map(keyStrip),
    ...(kj.shark?.state === 'warn' ? [sharkLane(kj.shark)] : []),
  ];
}

test('kj: nothing hurts anyone who was not standing in its marker', () => {
  let hits = 0;
  for (const name of ['cannons', 'minions', 'kick', 'stomp', 'sweep', 'ride', 'pins', 'scale', 'grenades', 'tackle', 'shark']) {
    for (let seed = 1; seed <= 15; seed++) {
      const s = stageKj(name, { seed, x: 60 + (seed * 97) % 360, y: 80 + (seed * 41) % 150 });
      const spot = { x: s.p.x, y: s.p.y };
      if (name === 'kick') Object.assign(spot, { x: s.b.x + 30 + seed * 3, y: s.b.y });
      let warned = false;
      let next = false;
      playOut(s, name, (w) => {
        s.p.hp = 100;
        Object.assign(s.p, spot);
        s.world.rings = []; // a ring is its own marker
        const hurt = w.events.some((e) => e.type === 'hurt');
        if (hurt) { assert.ok(warned || next, `${name}, seed ${seed}`); hits++; }
        next = warned;
        if (markers(w).some((shape) => touches(shape, spot.x, spot.y, R + 1))) warned = true;
        return {};
      });
    }
  }
  assert.ok(hits > 60, `only ${hits} hits`);
});

test('kj: circles, arcs and keys hit everyone inside them and nobody outside', () => {
  const shapes = { stomp: (w) => stompSpot(w.boss), sweep: (w) => sweepArc(w.boss), kick: (w) => kickArc(w.boss), scale: (w) => keyStrip(w.kj.keys[0]) };
  for (const [name, shapeOf] of Object.entries(shapes)) {
    for (let i = 0; i < 40; i++) {
      const s = stageKj(name, { y: 150, seed: i + 1 });
      const strikes = () => (name === 'scale' ? s.world.kj.keys.length && s.world.kj.keys.every((k) => k.time < k.warning) && s.world.kj.keys.some((k) => k.warning - k.time < 0.02) : s.b.attack?.phase === 'windup' && s.b.attack.windup - s.b.attack.time < 0.025);
      s.until(() => s.b.attack?.name === name && (name !== 'kick' || !s.b.attack.punt) && strikes());
      if (name === 'scale') s.world.kj.keys = [s.world.kj.keys.find((k) => k.warning - k.time < 0.02)];
      const spot = name === 'scale' ? { x: 20 + i * 11, y: 150 } : { x: s.b.x + Math.cos(i) * (20 + i * 2.2), y: s.b.y + Math.sin(i) * (20 + i * 2.2) };
      if (spot.y < arena.top + 6) continue;
      Object.assign(s.p, spot);
      const inside = touches(shapeOf(s.world), spot.x, spot.y, R);
      s.run(2);
      assert.equal(s.count('hurt') === 1, inside, `${name} ${i}`);
    }
  }
});

test('kj: he announces every attack, uses all of his own, and leaves an opening', () => {
  for (const stage of CONFIG.kjStory) {
    const names = new Set();
    for (let seed = 1; seed <= 10; seed++) fight(0.85, seed, (w) => w.events.forEach((e) => e.type === 'attack' && names.add(e.name)), { fight: stage });
    assert.deepEqual([...names].sort(), Object.keys(KJ_ATTACKS).filter((n) => KJ_ATTACKS[n] === stage).sort());
  }
  for (const name of Object.keys(KJ_ATTACKS)) {
    const s = stageKj(name);
    s.world.cheats.invincible = true;
    s.b.enraged = false;
    s.b.hp = s.b.maxHp;
    if (s.b.stilts || s.b.piano) s.b.enraged = true;
    s.until(() => s.b.attack?.name === name);
    s.until(() => s.b.state === 'recover');
    assert.ok(s.b.wait >= (s.b.enraged ? 0.3 : 0.8), name);
  }
});

// Lord Lark

test('lord: up on his balcony no sword, counter or rush reaches him', () => {
  const s = quiet('lord', { x: 240, y: 72 });
  s.run(60, { press: ['light'], aim: { x: 240, y: 49 } });
  assert.equal(s.b.hp, s.b.maxHp);
  Object.assign(s.p, { counterTicks: 50, rush: 5, state: 'move', stamina: 100 });
  s.world.slowTicks = 60;
  s.run(30, { press: ['light'], aim: { x: 240, y: 49 } });
  assert.equal(s.count('counter') + s.count('cut') + s.count('bossHit'), 0);
  assert.ok(s.p.y >= arena.top + CONFIG.player.bodyRadius);
});

test('lord: the sword breaks the wall, he falls, lies there, climbs back, and the wall is patched', () => {
  const s = quiet('lord', { x: 225, y: 74 });
  const { wall } = s.world.kj;
  const swing = { press: ['light'], aim: { x: 225, y: 40 } };
  s.until(() => s.count('wallHit') === 1, swing);
  assert.ok(wall.hp < wall.maxHp);
  s.until(() => s.count('lordFalls') === 1, (w) => { s.p.stamina = 100; return swing; });
  assert.ok(s.seen.some((e) => e.type === 'wallHit' && e.broken) && wall.broken);
  s.until(() => s.b.state === 'downed');
  assert.deepEqual([s.b.perched, s.b.air, s.count('lordLands')], [false, 0, 1]);
  Object.assign(s.p, { x: 240, y: s.b.y + 24, state: 'move', stamina: 100 });
  s.until(() => s.count('bossHit') === 1, { press: ['light'] });
  assert.ok(s.b.hp < s.b.maxHp);
  s.until(() => s.b.state === 'perch');
  assert.deepEqual([s.b.x, s.b.y, s.b.perched, s.count('lordClimbs')], [K.balcony.x, K.balcony.y, true, 1]);
  assert.ok(!s.world.kj.wall.broken && s.world.kj.wall.hp > wall.maxHp);
});

test('lord: the wall can only be hit from right below it', () => {
  for (const [x, y, hits] of [[215, 80, true], [265, 90, true], [180, 74, false], [240, 125, false]]) {
    const s = quiet('lord', { x, y });
    s.run(20, { press: ['light'], aim: { x, y: 40 } });
    assert.equal(s.count('wallHit') > 0, hits, `${x}, ${y}`);
  }
});

test('lord: a parried cannonball flies back into the wall and takes minions with it', () => {
  const s = quiet('lord', { x: 240, y: 200 });
  fireShot(s.world, 'cannonball', { x: 240, y: 230 }, -Math.PI / 2);
  for (const y of [150, 120]) {
    spawnMinion(s.world);
    Object.assign(s.world.kj.minions.at(-1), { x: 240, y, state: 'rest', wait: 99 });
  }
  s.until(() => s.count('wallHit') === 1, parryBalls);
  assert.deepEqual([s.count('parry'), s.count('shotReflect'), s.count('minionDeath'), s.count('strike')], [1, 1, 2, 1]);
  assert.equal(s.world.kj.wall.hp, s.world.kj.wall.maxHp - K.wall.shot);
  s.world.kj.wall.hp = 10;
  s.p.stamina = 100;
  s.p.state = 'move';
  fireShot(s.world, 'cannonball', { x: 240, y: 230 }, -Math.PI / 2);
  s.until(() => s.count('lordFalls') === 1, parryBalls);
});

test('lord: a minion trips over a cannonball, dies in one hit, and can be parried', () => {
  const s = quiet('lord', { x: 60, y: 200 });
  spawnMinion(s.world);
  const [m] = s.world.kj.minions;
  Object.assign(m, { x: 300, y: 150, state: 'rest', wait: 9 });
  fireShot(s.world, 'cannonball', { x: 300, y: 100 }, Math.PI / 2);
  s.until(() => m.tripped);
  assert.deepEqual([m.state, s.count('minionTrip')], ['rest', 1]);
  s.until(() => m.state === 'aim');
  s.until(() => m.dead, () => ({ press: m.time > K.minion.aim - 0.06 ? ['parry'] : [] }));
  assert.deepEqual([s.count('hurt'), s.count('parry'), s.count('minionDeath')], [0, 1, 1]);
  spawnMinion(s.world);
  Object.assign(s.world.kj.minions[0], { x: s.p.x + 25, y: s.p.y });
  s.until(() => s.count('minionDeath') === 2, { press: ['light'], aim: { x: s.p.x + 40, y: s.p.y } }, 60);
});

test('lord: at 40% he gets his stilts, once, and never climbs again', () => {
  const s = quiet('lord');
  knockDown(s.world, s.b);
  s.until(() => s.b.state === 'downed');
  s.b.hp = s.b.maxHp * K.stiltsBelow - 1;
  s.run(1);
  assert.deepEqual([s.b.state, s.b.enraged, s.count('enraged')], ['mount', true, 1]);
  s.until(() => s.b.stilts);
  s.world.cheats.invincible = true;
  s.run(60 * 20);
  assert.deepEqual([s.count('stiltsOn'), s.count('lordClimbs'), s.b.perched], [1, 0, false]);
  s.until(() => s.b.state === 'stalk');
  s.b.stagger = 100;
  s.run(1);
  assert.deepEqual([s.b.state, s.b.stilts, s.b.criticalReady, s.count('timber')], ['kneel', false, true, 1]);
  s.until(() => s.b.stilts);
});

test('lord: an airhorn blows him off his balcony', () => {
  const s = quiet('lord');
  s.p.item = 'airhorn';
  s.run(1, { press: ['item'] });
  assert.deepEqual([s.b.state, s.p.item], ['fall', null]);
  s.until(() => s.b.state === 'perch');
});

// The Amazing Lark

test('juggler: a parry sends a ball back at him, and he bats some back faster', () => {
  const s = quiet('juggler', { y: 230 });
  const throwOne = () => { Object.assign(s.b, { x: 240, y: 110 }); Object.assign(s.p, { stamina: 100, state: 'move', x: 240, y: 230 }); fireShot(s.world, 'ball', { x: 240, y: 170 }, Math.PI / 2); };
  throwOne();
  s.until(() => s.count('shotHit') === 1, parryBalls);
  assert.equal(s.b.maxHp - s.b.hp, K.shots.ball.hitDamage);
  assert.ok(s.b.stagger > 0);
  s.b.hp = s.b.maxHp * 0.55;
  for (let i = 0; i < 30 && !s.count('ballBat'); i++) {
    throwOne();
    s.until(() => !s.world.kj.shots.length || s.count('ballBat'), parryBalls);
    s.b.stagger = 0;
  }
  const [ball] = s.world.kj.shots;
  assert.ok(ball.rally === 1 && Math.hypot(ball.vx, ball.vy) > K.shots.ball.speed * 1.3);
  const before = s.b.hp;
  s.until(() => !s.world.kj.shots.length, parryBalls);
  assert.equal(before - s.b.hp, Math.round(K.shots.ball.hitDamage * K.rally.bonus));
  assert.equal(s.count('ballBat'), 1);
});

test('juggler: balls bounce off the walls a few times and stay inside', () => {
  const s = quiet('juggler', { x: 30, y: 230 });
  s.world.cheats.invincible = true;
  fireShot(s.world, 'ball', { x: 300, y: 150 }, 0.6);
  s.until(() => {
    for (const k of s.world.kj.shots) assert.ok(k.x > arena.left && k.x < arena.right && k.y > arena.top && k.y < arena.bottom);
    return !s.world.kj.shots.length;
  });
  assert.equal(s.count('ballBounce'), K.shots.ball.bounces);
});

test('juggler: all five balls sent back is an encore', () => {
  const s = stageKj('five', { y: 210 });
  s.until(() => s.count('encore') === 1, (w) => { s.p.stamina = 100; return parryBalls(w); });
  assert.deepEqual([s.count('hurt'), s.count('slowStart')], [0, 0]);
});

test('juggler: after his last ride he is dizzy', () => {
  const s = stageKj('ride');
  s.world.cheats.invincible = true;
  s.until(() => s.b.state === 'recover');
  assert.deepEqual([s.b.stunned, s.count('rideLaunch'), s.count('wallSlam')], [true, A.ride.legs, A.ride.legs]);
});

test('juggler: Santa comes once, nobody can move or be hurt, and he ends up at the keyboard', () => {
  const s = quiet('juggler');
  fireShot(s.world, 'ball', { x: 240, y: 200 }, Math.PI / 2);
  s.b.hp = s.b.maxHp * K.santa.below - 1;
  s.run(1);
  assert.deepEqual([s.b.state, s.count('santa'), s.world.kj.shots.length], ['santa', 1, 0]);
  const at = [s.p.x, s.p.y, s.p.hp, s.b.hp];
  s.run(toTicks(K.santa.time) - 5, (w) => ({ press: w.tick % 7 ? [] : ['light', 'roll'], move: { x: 1, y: 0 } }));
  assert.deepEqual([s.p.x, s.p.y, s.p.hp, s.b.hp, s.b.state], [...at, 'santa']);
  assert.ok(Math.abs(s.b.time - s.world.tick * TICK) < 0.05, 'boss.time is the clock of the scene');
  s.run(20);
  assert.deepEqual([s.b.piano, s.b.perched, s.count('santaOver')], [true, true, 1]);
  assert.equal(s.seen.find((e) => e.type === 'santaOver').skipped, false);
  s.world.cheats.invincible = true;
  s.run(60 * 25);
  assert.deepEqual([s.count('santa'), s.b.y], [1, K.piano.y]);
});

test('juggler: one enormous hit does not cheat Santa out of his visit', () => {
  const s = quiet('juggler');
  s.b.hp = 0;
  s.world.slowTicks = 40;
  s.run(4);
  assert.deepEqual([s.b.state, s.b.hp > 0, s.world.outcome], ['santa', true, null]);
});

test('juggler: together, the scene is skipped once everyone still standing has asked', () => {
  const world = createWorld(['a', 'b', 'c'], { boss: true, coop: true, fight: 'juggler' });
  world.players[2].state = 'dead';
  world.boss.hp = world.boss.maxHp * 0.2;
  step(world, { a: { press: ['bow'] } });
  step(world, { a: { press: ['bow'] } });
  assert.deepEqual([world.boss.state, world.boss.skips], ['santa', ['a']]);
  step(world, { b: { press: ['bow'] } });
  assert.deepEqual([world.boss.state, world.events.find((e) => e.type === 'santaOver').skipped], ['perch', true]);
});

test('juggler: at the keyboard only what is sent back hurts him', () => {
  const s = stageKj('piano', { y: 74 });
  s.b.wait = 1e9;
  const { hp } = s.b;
  s.run(60, { press: ['light'] });
  assert.equal(s.b.hp, hp);
  Object.assign(s.p, { y: 180, stamina: 100, state: 'move', buffer: null });
  fireShot(s.world, 'note', { x: 240, y: 100 }, Math.PI / 2);
  s.until(() => s.count('shotHit') === 1, parryBalls);
  assert.ok(s.b.hp < hp);
});

// Petty Officer Lark

test('seal: a sword bounces off him, gel brings him down, and then the sword works', () => {
  const s = quiet('seal', { y: 150 });
  s.until(() => s.count('swordBounces') === 1, { press: ['light'] });
  assert.deepEqual([s.b.hp, s.b.stagger, s.count('bossHit')], [s.b.maxHp, 0, 0]);
  s.world.kj.blasters.push({ id: 99, x: s.p.x, y: s.p.y, time: 0, life: 9 });
  s.run(1);
  assert.deepEqual([s.p.gel, s.count('blasterTaken')], [K.gel.shots, 1]);
  s.until(() => s.b.state === 'kneel', () => { s.p.gel = Math.max(s.p.gel, 3); return { press: ['light'] }; });
  assert.ok(s.count('gelHit') >= 100 / K.gel.stagger - 1);
  assert.deepEqual([s.b.armored, s.b.hp, s.b.criticalReady], [false, s.b.maxHp, true]);
  s.run(30);
  s.until(() => s.count('bossHit') === 1, { press: ['light'] });
  assert.ok(s.b.hp < s.b.maxHp);
  s.until(() => s.b.state === 'stalk');
  assert.ok(s.b.armored);
});

test('seal: a click fires one burst towards the cursor, and an empty blaster is a sword again', () => {
  const s = quiet('seal', { x: 60, y: 200 });
  s.world.kj.blasterIn = 1e9;
  s.p.gel = 4;
  const aim = { x: 60, y: 100 };
  s.run(1, { press: ['light'], aim });
  s.run(30, { aim });
  assert.deepEqual([s.count('gelFire'), s.p.gel, s.count('swing')], [K.gel.burst, 1, 0]);
  assert.ok(s.seen.filter((e) => e.type === 'gelFire').every((e) => Math.abs(e.angle + Math.PI / 2) < 0.1));
  s.run(30, { press: ['light'], aim });
  assert.ok(s.count('gelEmpty') === 1 && s.p.gel === 0 && s.count('swing') >= 1);
});

test('seal: there is always another blaster, however often one is ignored or used up', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = quiet('seal', { seed, x: 30, y: 235 });
    s.world.cheats.invincible = true;
    let without = 0;
    for (let i = 0; i < 60 * 90; i++) {
      s.run(1);
      without = s.world.kj.blasters.length ? 0 : without + 1;
      if (s.p.gel && i % 200 === 0) s.p.gel = 0;
      assert.ok(s.p.gel || without < 60 * (K.blaster.empty + 0.2), `seed ${seed}`);
    }
    for (const spot of s.seen.filter((e) => e.type === 'blasterAppears')) assert.ok(spot.x > arena.left + 10 && spot.x < arena.right - 10 && spot.y > arena.top + 10 && spot.y < arena.bottom - 10);
  }
});

test('seal: a perfect dodge with a blaster in hand buys time for gel, not a rush', () => {
  const s = quiet('seal', { x: 240, y: 200 });
  s.p.gel = 24;
  fireShot(s.world, 'gel', { x: 240, y: 170 }, Math.PI / 2);
  s.until(() => s.count('slowStart') === 1, (w) => ({ press: w.kj.shots.some((k) => k.y > 176) ? ['roll'] : [], move: { x: 0, y: -1 } }));
  assert.equal(s.p.rush, 0);
  s.run(toTicks(K.gel.bulletTime) + 5, { press: ['light'] });
  assert.ok(s.count('gelHit') >= 9 && s.count('cut') + s.count('counter') === 0);
});

test('seal: the shark runs down its lane, flops once, and leaves', () => {
  const s = stageKj('shark', { x: 400, y: 200 });
  s.until(() => s.count('sharkLaunch') === 1);
  const lane = sharkLane(s.world.kj.shark);
  Object.assign(s.p, { x: 30, y: 230 });
  while (s.world.kj.shark.state === 'charge') {
    assert.ok(touches(lane, s.world.kj.shark.x, s.world.kj.shark.y, 0.01));
    s.run(1);
  }
  s.until(() => !s.world.kj.shark);
  assert.deepEqual([s.count('sharkGo'), s.count('sharkFlop'), s.count('sharkGone'), s.count('hurt')], [1, 1, 1, 0]);
});

test('seal: the shark swallows grenades, and slides home when it is whacked', () => {
  const s = stageKj('shark', { x: 400, y: 120 });
  s.until(() => s.b.attack?.phase === 'windup' && s.b.attack.time > 1);
  throwAt(s.world, 'grenade', s.b, { x: 320, y: 120 }, { air: 0.01, fuse: 9, radius: 32 });
  s.world.cheats.invincible = true;
  s.until(() => s.count('sharkFlop') === 1);
  assert.deepEqual([s.count('sharkGulp'), s.world.kj.grenades.length], [1, 0]);
  const { shark } = s.world.kj;
  Object.assign(s.p, { x: shark.x - 24, y: shark.y, state: 'move', gel: 10 });
  s.until(() => s.count('sharkHit') === 1, { press: ['light'], aim: { x: shark.x, y: shark.y } });
  assert.ok(s.b.stagger >= A.shark.whackStagger - 1);
  s.run(60, { press: ['light'] });
  assert.equal(s.count('sharkWhack'), 1);
});

test('seal: angry, the shark always eats the grenade that is thrown down its lane', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = stageKj('shark', { rage: true, seed, x: 40 + seed * 33, y: 220 - seed * 10 });
    playOut(s, 'shark', seededBot(seed, { pacifist: true }));
    assert.deepEqual([s.count('grenadeThrow'), s.count('sharkGulp'), s.count('grenadeBurst')], [1, 1, 0]);
  }
});

// All three

test('kj: knees, death and an airhorn stop whatever he was doing, in every attack', () => {
  for (const name of Object.keys(KJ_ATTACKS)) {
    for (const end of ['kneel', 'dead', 'horn']) {
      const s = stageKj(name, { y: 220 });
      s.world.cheats.invincible = true;
      s.until(() => s.b.attack?.name === name && s.b.attack.phase !== 'windup' || s.b.state === 'recover');
      if (end === 'kneel' && s.b.perched) continue;
      if (end === 'dead') s.b.hp = 0;
      else if (end === 'kneel') s.b.stagger = 100;
      else s.p.item = 'airhorn';
      const lives = end === 'dead' && (s.world.fight === 'lord' && !s.b.stilts || s.world.fight === 'juggler' && !s.b.piano);
      s.run(1, { press: end === 'horn' ? ['item'] : [] });
      if (lives) assert.ok(['mount', 'santa'].includes(s.b.state), `${name}: ${s.b.state}`); // he isn't done yet
      else if (end !== 'horn') assert.equal(s.b.state, end, name);
      assert.ok(isQuiet(s.world), `${end}, ${name}`);
      s.run(120);
      if (end === 'dead' && !lives) assert.ok(isQuiet(s.world) && s.world.outcome === 'win');
    }
  }
});

test('kj: whatever anyone presses, everybody stays in the room and the numbers stay numbers', () => {
  const actions = ['light', 'heavy', 'parry', 'roll', 'heal', 'bow', 'item'];
  for (const stage of CONFIG.kjStory) {
    for (let seed = 1; seed <= 6; seed++) {
      let k = seed * 7919;
      const dice = (n) => { k = (k * 16807 + 11) % 2147483647; return k % n; };
      const world = createWorld(['p1', 'p2'], { boss: true, fight: stage, coop: true, seed });
      world.cheats.invincible = true;
      for (let i = 0; i < 60 * 60; i++) {
        if (i % 900 === 0) for (const p of world.players) Object.assign(p, { item: 'airhorn', gel: 24 });
        if (i % 1500 === 0) world.boss.hp -= world.boss.maxHp * 0.2;
        const input = () => ({ move: { x: dice(3) - 1, y: dice(3) - 1 }, aim: { x: dice(480), y: dice(270) }, press: dice(5) ? [] : [actions[dice(7)]], hold: { heavy: dice(2) === 1 } });
        step(world, { p1: input(), p2: input() });
        const { boss, players } = world;
        if (world.outcome) break;
        for (const p of players) assert.ok(p.x >= arena.left && p.x <= arena.right && p.y >= arena.top && p.y <= arena.bottom, `${stage}, tick ${i}`);
        assert.ok([boss.x, boss.y, boss.hp, boss.stagger, boss.air].every(Number.isFinite));
        assert.ok(boss.perched || boss.air || ['fall', 'climb', 'mount'].includes(boss.state) || boss.y >= arena.top);
      }
    }
  }
});

test('kj: whole fights end, are won by the skilled and lost by the careless', () => {
  for (const stage of CONFIG.kjStory) {
    const wins = { 0.92: 0, 0.3: 0 };
    for (const skill of [0.92, 0.3]) {
      for (let seed = 1; seed <= 25; seed++) {
        const world = fight(skill, seed, null, { fight: stage });
        assert.ok(world.outcome && world.tick < 60 * 240, `${stage}, seed ${seed}: ${world.boss.state}`);
        wins[skill] += world.outcome === 'win';
      }
    }
    assert.ok(wins[0.92] >= 20 && wins[0.3] <= 3, `${stage}: ${JSON.stringify(wins)}`);
  }
});

test('kj: the same seed plays the same fight', () => {
  for (const stage of CONFIG.kjStory) assert.deepEqual(fight(0.8, 5, null, { fight: stage }), fight(0.8, 5, null, { fight: stage }));
});

test('kj: two, three and four friends can win together', () => {
  for (const stage of CONFIG.kjStory) {
    for (const count of [2, 3, 4]) {
      const ids = ['p1', 'p2', 'p3', 'p4'].slice(0, count);
      let wins = 0;
      for (let seed = 1; seed <= 6; seed++) {
        const world = createWorld(ids, { boss: true, fight: stage, coop: true, seed });
        const bots = ids.map((id, i) => seededBot(seed * 10 + i, { skill: 0.85, id }));
        while (!world.outcome && world.tick < 60 * 400) step(world, Object.fromEntries(ids.map((id, i) => [id, bots[i](world)])));
        assert.ok(world.outcome, `${stage} with ${count}`);
        wins += world.outcome === 'win';
      }
      assert.ok(wins >= 4, `${stage} with ${count}: ${wins}`);
    }
  }
});

test('kj: online, a browser that gets only the changes plays the same fight', () => {
  for (const stage of CONFIG.kjStory) {
    const ids = ['p1', 'p2'];
    const world = createWorld(ids, { boss: true, fight: stage, coop: true, seed: 8 });
    const bots = ids.map((id, i) => seededBot(i + 1, { skill: 0.9, id }));
    const state = () => { const { events: _, ...rest } = world; return pack(rest); };
    let sent = state();
    let theirs = structuredClone(sent);
    let wrong = 0;
    let total = 0;
    while (!world.outcome && world.tick < 60 * 200) {
      const guess = { ...structuredClone(theirs), events: [] };
      for (let i = 0; i < CONFIG.net.snapshotEvery; i++) {
        const inputs = Object.fromEntries(ids.map((id, n) => [id, bots[n](world)]));
        step(world, inputs);
        step(guess, inputs);
      }
      // Rounding may move something by a tick, never more
      if (distance(guess.boss, world.boss) > 8 || guess.boss.state !== world.boss.state) wrong++;
      total++;
      const next = state();
      theirs = patch(theirs, JSON.parse(JSON.stringify(diff(sent, next))));
      assert.deepEqual(theirs, JSON.parse(JSON.stringify(next)));
      sent = next;
    }
    assert.ok(world.outcome);
    assert.ok(wrong < total * 0.01, `${stage}: ${wrong} of ${total} guesses were wrong`);
  }
});
