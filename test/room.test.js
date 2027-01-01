// A whole online game from lobby to credits, without a real connection or real time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, TICK, toTicks } from '../public/src/config.js';
import { createSession } from '../public/src/net/session.js';
import { SCENES } from '../public/src/scenes.js';
import { createRoom } from '../server/room.js';
import { seededBot } from './kj-setup.js';

const { miStory: STORY } = CONFIG;

function gameRoom() {
  const room = createRoom('TEST');
  const players = [];

  // What the server and the browser do at each end of a socket
  function join(name, { skill = 1 } = {}) {
    const p = { name, screens: [], seen: [], member: null, plays: true };
    const connect = () => {
      const near = { readyState: 1 };
      const far = { readyState: 1, send: (text) => near.onmessage({ data: String(text) }), close: () => {} };
      near.send = (text) => {
        const message = JSON.parse(text);
        if (message.t === 'join') p.member = room.enter(far, message.name, message.token);
        else if (message.t !== 'ping') room.command(p.member, message);
      };
      near.close = () => {};
      p.unplug = () => { far.readyState = 3; room.drop(p.member, far); };
      queueMicrotask(() => near.onopen());
      return near;
    };
    const onRoom = ({ id, phase, scene, fight }) => {
      if (p.last === id) return;
      p.last = id;
      p.screens.push(phase === 'scene' ? scene : phase === 'fight' ? fight : phase);
    };
    p.session = createSession({ connect, onRoom });
    p.session.join(name);
    p.act = () => {
      const { world, me } = p.session;
      if (p.bot?.of !== me) p.bot = Object.assign(seededBot(players.length + 3, { id: me, skill }), { of: me });
      p.session.step(p.plays ? p.bot(world) : null).events.forEach((e) => p.seen.push(e.type));
    };
    players.push(p);
    return new Promise((resolve) => setTimeout(() => resolve(p), 0));
  }

  const screen = () => players[0].session.room;
  function run(ticks) {
    for (let i = 0; i < ticks; i++) {
      for (const p of players) if (p.session.ready && ['fight', 'beaten', 'lost', 'won'].includes(p.session.room.phase)) p.act();
      room.step();
    }
  }
  function until(phase, limit = 60 * 200) {
    for (let i = 0; i < limit; i++) { if (screen().phase === phase) return; run(1); }
    assert.fail(`${phase} never came, still ${screen().phase} ${screen().scene ?? screen().fight}`);
  }
  function skip(...voters) {
    run(toTicks(CONFIG.coop.skipDelay) + 1);
    for (const p of voters) p.session.send({ t: 'skip' });
  }
  return { room, players, join, screen, run, until, skip };
}

// Fights short enough to be won in a moment
function withHealth(maxHp, play) {
  return async () => {
    const before = STORY.map((name) => CONFIG.fights[name].maxHp);
    for (const name of STORY) CONFIG.fights[name].maxHp = maxHp;
    try { await play(); } finally { STORY.forEach((name, i) => { CONFIG.fights[name].maxHp = before[i]; }); }
  };
}

test('mi, online: from the lobby through every scene and stage to the end, and back', withHealth(80, async () => {
  const g = gameRoom();
  const a = await g.join('Ann');
  const b = await g.join('Bo');
  a.session.send({ t: 'start', stage: 'donkey' });
  for (const [i, stage] of STORY.entries()) {
    assert.deepEqual([g.screen().phase, g.screen().fight, SCENES[g.screen().scene].into], ['scene', stage, stage]);
    g.skip(a);
    assert.equal(g.screen().phase, 'scene', 'one of two is not enough');
    if (i % 2) g.until('fight', toTicks(SCENES[g.screen().scene].seconds) + 2); // nobody skips this one
    else b.session.send({ t: 'skip' });
    assert.deepEqual([g.screen().phase, g.screen().fight], ['fight', stage]);
    g.until('beaten');
    g.until('scene');
  }
  assert.equal(g.screen().scene, 'miEnding');
  g.skip(a, b);
  const screens = ['lobby', 'donkeyIntro', 'donkey', 'beaten', 'toWheel', 'wheel', 'beaten', 'toCouple', 'couple', 'beaten', 'toRecital', 'recital', 'beaten', 'miEnding', 'won'];
  for (const p of [a, b]) {
    assert.deepEqual(p.screens, screens);
    for (const type of ['recitalEncore', 'encoreOver']) assert.equal(p.seen.filter((t) => t === type).length, 1, `${p.name} sees ${type} once`);
  }

  // The next game starts afresh.
  g.run(toTicks(CONFIG.screens.victoryDelay) + 2);
  b.session.send({ t: 'again' });
  assert.deepEqual([g.screen().phase, g.screen().fight], ['lobby', CONFIG.story[0]]);
  a.session.send({ t: 'start', stage: 'recital' });
  assert.deepEqual([g.screen().scene, g.screen().stats.time, g.screen().stats.attempts], ['toRecital', 0, 1]);
}));

test('mi, online: the ending that nobody skips leads to the victory screen', withHealth(80, async () => {
  const g = gameRoom();
  const a = await g.join('Ann');
  a.session.send({ t: 'start', stage: 'recital' });
  g.skip(a);
  g.until('beaten');
  g.until('scene');
  g.until('won', toTicks(SCENES.miEnding.seconds) + 2);
}));

test('mi, online: after a wipe the stage starts again at once, and the time of the stages before it still counts', withHealth(80, async () => {
  const g = gameRoom();
  const a = await g.join('Ann');
  a.session.send({ t: 'start', stage: 'donkey' });
  g.skip(a);
  g.until('scene');
  const { time } = g.screen().stats;
  assert.ok(time > 0);
  g.skip(a);
  a.plays = false;
  g.until('lost');
  g.run(toTicks(CONFIG.screens.deathDelay) + 2);
  a.session.send({ t: 'again' });
  assert.deepEqual(a.screens.slice(-3), ['wheel', 'lost', 'wheel']);
  assert.deepEqual([g.screen().stats.attempts, g.screen().stats.time], [2, time]);
  assert.ok(a.session.world.tick < 30, 'a new fight');
}));

test('cam, online: after a wipe Daddy Cameron goes on at the act they reached, and a late friend sees the same', async () => {
  const before = [CONFIG.fights.daddy.maxHp, ...CONFIG.cam.acts.map((act) => act.maxHp)];
  CONFIG.fights.daddy.maxHp = 80;
  for (const act of CONFIG.cam.acts) act.maxHp = 80;
  try {
    const g = gameRoom();
    const a = await g.join('Ann');
    a.session.send({ t: 'start', stage: 'daddy' });
    if (g.screen().phase === 'scene') g.skip(a); // he has none yet
    assert.equal(a.session.world.cam.act, 1);
    for (let i = 0; i < 60 * 60 && a.session.world.cam.act === 1; i++) g.run(1);
    a.plays = false;
    g.run(60);
    assert.ok(a.session.world.cam.act === 2 && a.seen.filter((t) => t === 'actOver').length === 1);
    const b = await g.join('Bo');
    g.run(20);
    assert.deepEqual([b.session.world.cam.act, b.session.world.cam.boys.length], [2, 3]);
    g.until('lost');
    g.run(toTicks(CONFIG.screens.deathDelay) + 2);
    a.session.send({ t: 'again' });
    for (const p of [a, b]) {
      const { world, room } = p.session;
      assert.deepEqual([room.phase, room.fight, room.stats.attempts], ['fight', 'daddy', 2]);
      assert.ok(world.tick < 30 && world.players.length === 2, 'a new fight, for both');
      assert.deepEqual([world.cam.act, world.cam.boys.length], [2, 3]);
    }
  } finally {
    [CONFIG.fights.daddy.maxHp] = before;
    CONFIG.cam.acts.forEach((act, i) => { act.maxHp = before[i + 1]; });
  }
});

test('mi, online: whoever comes during a scene has a vote and plays the next fight, later ones watch', async () => {
  const g = gameRoom();
  const a = await g.join('Ann');
  a.session.send({ t: 'start', stage: 'couple' });
  assert.equal(g.screen().scene, 'toCouple');
  const b = await g.join('Bo');
  g.skip(a);
  assert.equal(g.screen().phase, 'scene');
  g.skip(b);
  assert.deepEqual([g.screen().phase, g.screen().fight, b.session.world.players.length], ['fight', 'couple', 2]);
  const c = await g.join('Cy');
  g.run(5);
  assert.deepEqual([c.session.room.phase, c.session.world.players.length], ['fight', 2]);
});

test('mi, online: a friend who leaves in the encore scene does not hold it up, and one who comes sees it', withHealth(80, async () => {
  const g = gameRoom();
  const a = await g.join('Ann');
  const b = await g.join('Bo');
  a.session.send({ t: 'start', stage: 'recital' });
  g.skip(a, b);
  const boss = () => a.session.world.boss;
  for (let i = 0; i < 60 * 60 && boss().state !== 'wake'; i++) g.run(1);
  a.plays = b.plays = false;
  g.run(60);
  assert.equal(boss().state, 'wake');
  const c = await g.join('Cy');
  assert.equal(c.session.world.boss.state, 'wake');
  g.room.leave(b.member);
  g.players.splice(1, 1);
  a.plays = true;
  g.run(20);
  assert.equal(boss().state, 'stalk');
  assert.equal(a.seen.filter((t) => t === 'encoreOver').length, 1);
}));

test('online: a scene waits when every connection is lost, instead of starting a fight with nobody in it', async () => {
  const g = gameRoom();
  const a = await g.join('Ann');
  a.session.send({ t: 'start', stage: 'wheel' });
  a.unplug();
  for (let t = 0; t < SCENES.toWheel.seconds + 3; t += TICK) g.room.step();
  assert.equal(g.screen().phase, 'scene');
  let shown = null;
  const back = { readyState: 1, close: () => {}, send: (text) => { const m = JSON.parse(text); if (m.t === 'room') shown = m; } };
  assert.equal(g.room.enter(back, 'Ann', a.member.token), a.member);
  g.room.step();
  assert.deepEqual([shown.phase, shown.fight], ['fight', 'wheel']);
});
