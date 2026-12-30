import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { WebSocket } from 'ws';
import { CONFIG, toTicks } from '../public/src/config.js';
import { diff, pack, patch } from '../public/src/net/delta.js';
import { createSession } from '../public/src/net/session.js';
import { fallenFriend } from '../public/src/sim/player.js';
import { createWorld, removePlayer, step } from '../public/src/sim/world.js';
import { startOnline } from '../server/online.js';
import { cleanName } from '../server/room.js';

const team = (count = 2, fight = 'chud') => {
  const world = createWorld(['p1', 'p2', 'p3', 'p4'].slice(0, count), { boss: true, fight, coop: true, seed: 5 });
  Object.assign(world.boss, { x: 240, y: 90, wait: 1e9 });
  return world;
};
const run = (world, ticks, inputs = {}) => {
  const seen = [];
  for (let i = 0; i < ticks; i++) {
    step(world, i ? {} : inputs);
    world.boss.time = 0;
    world.boss.wait = 1e9;
    Object.assign(world.boss, { x: 240, y: 90 });
    seen.push(...world.events.map((e) => e.type));
  }
  return seen;
};

test('a fallen friend can be revived, but not from afar', () => {
  const world = team();
  const [a, b] = world.players;
  Object.assign(b, { state: 'dead', hp: 0, x: 100, y: 230 });
  Object.assign(a, { x: 200, y: 230 });
  assert.equal(fallenFriend(world, a), undefined);
  a.x = 115;
  const seen = run(world, toTicks(CONFIG.coop.revive.duration) + 2, { p1: { press: ['bow'] } });
  assert.ok(seen.includes('reviveStart') && seen.includes('revived'));
  assert.equal(b.hp, CONFIG.coop.revive.health);
  assert.equal(b.state, 'move');
  assert.equal(a.state, 'move');
});

test('being hit stops a revive', () => {
  const world = team();
  const [a, b] = world.players;
  Object.assign(b, { state: 'dead', hp: 0, x: 100, y: 230 });
  Object.assign(a, { x: 115, y: 230 });
  run(world, 30, { p1: { press: ['bow'] } });
  assert.equal(a.state, 'revive');
  world.rings.push({ kind: 'ring', x: 115, y: 200, radius: 26, thickness: 10, done: [] });
  assert.ok(!run(world, 200).includes('revived'));
  assert.equal(b.state, 'dead');
});

test('one player down is not a loss, everyone down is', () => {
  const world = team();
  world.players[0].state = 'dead';
  run(world, 1);
  assert.equal(world.outcome, null);
  world.players[1].state = 'dead';
  run(world, 1);
  assert.equal(world.outcome, 'lose');
});

test('he is tougher against a team, and gets weaker when someone leaves', () => {
  const alone = createWorld(['p1'], { boss: true, fight: 'chud' }).boss.maxHp;
  const world = team(3);
  assert.equal(world.boss.maxHp, alone * (1 + 2 * CONFIG.coop.healthPerExtra));
  world.boss.hp = world.boss.maxHp / 2;
  removePlayer(world, 'p2');
  removePlayer(world, 'p3');
  assert.ok(Math.abs(world.boss.maxHp - alone) < 1e-6 && Math.abs(world.boss.hp - alone / 2) < 1e-6);
});

test('a change contains only what is new, and rebuilds the state', () => {
  const before = pack({ a: 1.23456, list: [{ x: 1 }, { x: 2 }], gone: 1, none: null, done: [] });
  const next = pack({ a: 1.23456, list: [{ x: 1 }, { x: 3 }], none: { y: 1 }, done: ['p1'], '0': [] });
  const change = JSON.parse(JSON.stringify(diff(before, next)));
  assert.deepEqual(Object.keys(change).sort(), ['-', '0', 'done', 'list', 'none']);
  assert.deepEqual(patch(before, change), next);
  assert.equal(diff(next, structuredClone(next)), undefined);
});

test('names keep to what the font can draw', () => {
  assert.equal(cleanName('  <b>Chris</b> 🎮tian the 3rd '), 'bChrisb tian'.slice(0, 12));
  assert.equal(cleanName({}), 'object Objec');
  assert.equal(cleanName('🎮'), 'Knight');
});

// Over a real connection
const server = createServer();
const online = startOnline(server);
await new Promise((resolve) => server.listen(0, resolve));
const url = `ws://localhost:${server.address().port}/play`;
after(() => { online.close(); server.close(); });

const until = async (check, what) => {
  for (let i = 0; i < 500; i++) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.fail(`never happened: ${what}`);
};
async function player(name, code) {
  const sockets = [];
  const p = { phases: [], reason: null, sockets };
  p.session = createSession({
    connect: () => { sockets.push(new WebSocket(url)); return sockets.at(-1); },
    onRoom: (room) => { if (p.phases.at(-1) !== room.phase) p.phases.push(room.phase); },
    onEnd: (reason) => { p.reason = reason; },
  });
  p.session.join(name, code);
  await until(() => p.session.room || p.reason, 'joining');
  return p;
}
const roomOf = (p) => online.rooms.get(p.session.code);

test('friends join by code, the host starts, and all see the same fight', async () => {
  const a = await player('Ann');
  const b = await player('Bo', a.session.code.toLowerCase());
  b.session.send({ t: 'start', stage: 'alpha' });
  a.session.send({ t: 'start', stage: 'nonsense' });
  await until(() => a.session.room.members.length === 2, 'both in the room');
  assert.equal(a.session.room.phase, 'lobby');

  a.session.send({ t: 'start', stage: 'alpha' });
  await until(() => b.session.room.phase === 'scene', 'the scene');
  await new Promise((resolve) => setTimeout(resolve, CONFIG.coop.skipDelay * 1000 + 100));
  a.session.send({ t: 'skip' });
  await until(() => b.session.room.members[0].skip, 'the vote');
  assert.equal(b.session.room.phase, 'scene', 'one of two is not enough');
  b.session.send({ t: 'skip' });
  await until(() => a.session.room.phase === 'fight' && b.session.room.phase === 'fight', 'the fight');
  assert.equal(a.session.room.fight, 'alpha');
  assert.equal(b.session.world.players.length, 2);

  // A press acts at once here, and arrives there
  a.session.step({ press: ['light'], aim: { x: 0, y: 0 } });
  assert.equal(a.session.world.players[0].state, 'light');
  for (let i = 0; i < 3; i++) a.session.step(null);
  await until(() => b.session.world.players[0].stamina < 100, 'his friend seeing it');

  // Someone who comes late waits for the next fight
  const c = await player('Cy', a.session.code);
  assert.equal(c.session.world.players.length, 2);
  assert.ok(c.session.step({ press: ['light'] }));

  // A dropped connection comes back to the same knight
  b.sockets[0].terminate();
  await until(() => a.session.room.members[1].away, 'the loss being noticed');
  const back = setInterval(() => b.session.upkeep(), 20);
  await until(() => !a.session.room.members[1].away, 'the return');
  clearInterval(back);
  assert.equal(b.session.me, 'p2');
  assert.equal(a.session.room.members.length, 3);

  a.session.leave();
  await until(() => b.session.world.players.length === 1, 'leaving the fight');
  assert.equal(b.session.room.host, 'p2');
  b.session.leave();
  c.session.leave();
  await until(() => online.rooms.size === 0, 'the empty room being cleared away');
});

test('a wipe sends the team back to the first stage', async () => {
  const a = await player('Ann');
  a.session.send({ t: 'start', stage: 'wolf' });
  await until(() => a.session.room.phase === 'scene', 'the scene');
  await new Promise((resolve) => setTimeout(resolve, CONFIG.coop.skipDelay * 1000 + 100));
  a.session.send({ t: 'skip' });
  await until(() => a.session.room.phase === 'fight', 'the fight');
  const room = roomOf(a);
  for (let i = 0; i < 60 * 120 && !a.phases.includes('lost'); i++) { // nobody defends themselves
    room.step();
    if (i % 600 === 0) await new Promise((resolve) => setTimeout(resolve, 5));
  }
  await until(() => a.session.room.phase === 'lost', 'the loss');
  for (let i = 0; i < 60; i++) room.step();
  a.session.send({ t: 'again' });
  await until(() => a.session.room.phase === 'fight', 'the retry');
  assert.equal(a.session.room.fight, 'chud');
  assert.equal(a.session.room.stats.attempts, 2);
  a.session.leave();
});

test('a scene nobody skips ends by itself', async () => {
  const a = await player('Ann');
  a.session.send({ t: 'start', stage: 'cameron' }); // no longer in the game
  a.session.send({ t: 'start', stage: 'chud' });
  await until(() => a.session.room.phase === 'scene', 'the opening');
  assert.equal(a.session.room.fight, 'chud');
  a.session.leave();
  const b = await player('Bo');
  b.session.send({ t: 'start', stage: 'bestie' });
  await until(() => b.session.room.phase === 'scene', 'the scene');
  const room = roomOf(b);
  for (let i = 0; i < 60 * 20; i++) room.step();
  await until(() => b.session.room.phase === 'lost' || b.session.room.phase === 'fight', 'the scene running out by itself');
  b.session.leave();
});

test('nonsense is refused without harm', async () => {
  assert.match((await player('Ann', 'ZZZZ')).reason, /no game called ZZZZ/i);
  const open = (options) => new Promise((resolve) => {
    const socket = new WebSocket(url, options);
    socket.on('error', () => resolve(null));
    socket.on('open', () => resolve(socket));
  });
  assert.equal(await open({ origin: 'https://elsewhere.example' }), null);
  for (const text of ['{', 'null', '[]', '{"t":"join","code":{},"name":[]}', '{"t":"constructor"}', '{"t":"i","k":1e9,"i":[null,5]}', '{"t":"i"}', 'x'.repeat(9000)]) {
    const socket = await open();
    socket.send('{"t":"join"}');
    socket.send(text);
    await new Promise((resolve) => setTimeout(resolve, 20));
    socket.terminate();
  }
  const a = await player('Ann');
  assert.equal(a.session.room.members.length, 1);
  a.session.leave();
});

test('a game holds four', async () => {
  const a = await player('1');
  for (const name of ['2', '3', '4']) assert.equal((await player(name, a.session.code)).reason, null);
  assert.match((await player('5', a.session.code)).reason, /full/);
});
