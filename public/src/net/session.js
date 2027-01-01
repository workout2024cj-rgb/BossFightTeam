// One player's connection to a game on the server. No DOM in here, so tests can play too.
//
// The server decides what happens, but news from it is old by the time it arrives. So the
// browser runs the same simulation a little ahead of the server: a key press acts at once,
// and reaches the server just in time for the tick it was made on. That is what keeps a
// parry fair. When an update arrives, the browser starts from it and replays the ticks
// that the server hasn't seen yet. Only the other players' key presses can surprise it.

import { CONFIG, TICK } from '../config.js';
import { clamp } from '../sim/geometry.js';
import { step } from '../sim/world.js';
import { pack, patch } from './delta.js';

const N = CONFIG.net;
const SAME_EVENT = 20; // ticks. A predicted event and the server's are one if this close
const STILL = { move: { x: 0, y: 0 }, aim: null, press: [], hold: { heavy: false } };
// Too important to show on a guess
const CERTAIN = new Set(['victory', 'enraged', 'staggered', 'divaMode', 'death', 'revived', 'ovation', 'callsMom', 'mom', 'momLeaves', 'momOver',
  'santa', 'santaOver', 'lordFalls', 'timber', 'stiltsOn', 'encore', 'strike', 'recitalEncore', 'encoreOver', 'takesABow',
  'actOver', 'actStart', 'fullFlex', 'flexCount', 'posesStart', 'pose', 'poseGo', 'finalBow', 'cancelled', 'heCancelled', 'fizzle', 'guardBreak', 'boyCrash', 'boyDown', 'boyUp', 'boySwap']);

export function createSession({ connect, now = () => performance.now(), onRoom, onEnd }) {
  let socket = null;
  let ended = false;
  let token = null;
  let lostAt = null; // when the connection dropped, while trying to get it back
  let lastTry = 0;
  let lastPing = 0;
  let heardAt = now();
  let rtt = 0.1;
  let joinMessage = null;

  let base = null; // the last state from the server
  let world = null; // the predicted one
  let inputs = new Map(); // my own by tick, kept until the server has passed that tick
  let lastInput = STILL;
  let batch = [];
  let news = []; // server events nobody has seen yet
  let shown = []; // { key, tick } of events already seen, to recognise the server's version
  let offsets = new Map(); // what a correction moved, so that it can glide instead of jump
  let margin = null;
  let wanted = N.margin[0] + 1;

  const session = {
    me: null,
    code: null,
    room: null,
    rate: 1, // how fast this browser's clock should run
    get ping() { return Math.round(rtt * 1000); },
    get reconnecting() { return lostAt !== null; },
    get ready() { return world !== null; },
    get world() { return display([]); },

    join(name, code) {
      joinMessage = { t: 'join', name, code };
      open();
    },
    send,
    leave() {
      send({ t: 'leave' });
      ended = true;
      socket?.close();
    },

    // Called every frame: keeps the connection alive or tries to get it back.
    upkeep() {
      if (ended) return;
      const time = now();
      if (lostAt === null && time - heardAt > N.silence * 1000) drop();
      if (lostAt !== null) {
        if (time - lostAt > N.comeBack * 1000) return end('The connection was lost');
        if (!socket && time - lastTry > 1000) open();
      } else if (time - lastPing > N.ping * 1000) {
        lastPing = time;
        send({ t: 'ping', c: time });
      }
    },

    // One tick of the game with this input. Returns the world to draw, with its new events.
    step(input) {
      if (!world) return null;
      if (world.tick - base.tick < N.maxLead) {
        const tick = world.tick + 1;
        const mine = tidy(input);
        lastInput = { ...mine, press: [] };
        inputs.set(tick, mine);
        batch.push(mine);
        if (batch.length >= N.sendEvery) {
          send({ t: 'i', k: tick, i: batch });
          batch = [];
        }
        advance();
        for (const event of world.events) {
          const guess = !CERTAIN.has(event.type) && (event.player === undefined || event.player === session.me);
          if (guess && !shown.some((s) => s.key === keyOf(event) && s.tick !== tick && Math.abs(s.tick - tick) < 10)) news.push(note(event, tick));
        }
      }
      for (const [id, offset] of offsets) {
        offset.x *= 0.84;
        offset.y *= 0.84;
        if (Math.hypot(offset.x, offset.y) < 0.2) offsets.delete(id);
      }
      const events = news;
      news = [];
      return display(events);
    },
  };

  function send(message) {
    if (socket?.readyState === 1) socket.send(JSON.stringify(message));
  }

  function open() {
    lastTry = now();
    const mine = connect();
    socket = mine;
    mine.onopen = () => {
      heardAt = now();
      send({ ...joinMessage, code: session.code ?? joinMessage.code, token });
    };
    mine.onmessage = ({ data }) => { if (socket === mine && !ended) receive(JSON.parse(data)); };
    mine.onerror = () => {}; // `onclose` follows
    mine.onclose = () => { if (socket === mine) drop(); };
  }

  function drop() {
    const old = socket;
    socket = null;
    old?.close();
    if (ended) return;
    if (!token) return end('No game server here. Online play needs the Render site');
    lostAt ??= now();
  }

  function end(reason) {
    if (ended) return;
    ended = true;
    socket?.close();
    onEnd?.(reason);
  }

  function receive(message) {
    heardAt = now();
    switch (message.t) {
      case 'joined':
        session.me = message.you;
        session.code = message.code;
        token = message.token;
        lostAt = null;
        break;
      case 'room':
        session.room = message;
        onRoom?.(message);
        break;
      case 'pong':
        rtt += ((now() - message.c) / 1000 - rtt) * 0.3;
        break;
      case 's': update(message); break;
      case 'error': end(message.text); break;
    }
  }

  const goodLead = () => clamp(Math.round(rtt / TICK) + Math.ceil(wanted), 2, N.maxLead - 5);

  function update({ full, d, m, e = [] }) {
    if (full) {
      base = full;
      if (!world || full.fresh) startOver();
    } else {
      if (!base) return;
      base = patch(base, d);
    }
    for (const [tick, events] of e) {
      for (const event of events) {
        const match = shown.findIndex((s) => s.key === keyOf(event) && Math.abs(s.tick - tick) <= SAME_EVENT);
        if (match >= 0) shown.splice(match, 1);
        else news.push(note(event, tick));
      }
    }
    shown = shown.filter((s) => s.tick > base.tick - SAME_EVENT * 2);
    for (const tick of inputs.keys()) if (tick <= base.tick) inputs.delete(tick);
    keepPace(m?.[session.me]);
    replay();
  }

  function startOver() {
    world = null;
    inputs = new Map();
    lastInput = STILL;
    batch = [];
    news = [];
    shown = [];
    offsets = new Map();
    margin = null;
  }

  // `spare` is how many ticks early my input reached the server. Too few and presses come
  // late, too many and I am guessing further ahead than I need to.
  function keepPace(spare) {
    if (spare === undefined) return;
    const [least, most] = N.margin;
    margin = margin === null ? spare : margin + (spare - margin) * 0.15;
    if (spare < 1) wanted = Math.min(most, wanted + 0.5);
    else wanted = Math.max(least + 1, wanted - 0.01);
    session.rate = 1 + clamp((wanted - margin) * 0.012, -0.05, 0.08);
  }

  // Runs from the server's state back to the tick I am on.
  function replay() {
    const before = world && positions(world);
    let goal = world?.tick ?? 0;
    const lost = goal <= base.tick || goal > base.tick + N.maxLead * 2 || (margin !== null && Math.abs(margin - wanted) > 25);
    if (lost) {
      goal = base.tick + goodLead();
      margin = null;
    }
    world = structuredClone(base);
    world.events = [];
    while (world.tick < goal) advance();
    if (!before || lost) return;
    const after = positions(world);
    for (const [id, old] of before) {
      const now = after.get(id);
      if (!now) continue;
      const offset = offsets.get(id) ?? { x: 0, y: 0 };
      const x = old.x + offset.x - now.x;
      const y = old.y + offset.y - now.y;
      if (Math.hypot(x, y) > 60) offsets.delete(id);
      else offsets.set(id, { x, y });
    }
  }

  function advance() {
    const all = { ...base.inputs };
    all[session.me] = inputs.get(world.tick + 1) ?? lastInput;
    step(world, all);
  }

  const keyOf = (event) => `${event.type} ${event.player ?? ''} ${event.name ?? event.boy ?? event.index ?? ''}`;
  function note(event, tick) {
    shown.push({ key: keyOf(event), tick });
    return event;
  }

  const positions = (w) => new Map([
    ...w.players.map((p) => [p.id, { x: p.x, y: p.y }]),
    ['boss', { x: w.boss.x, y: w.boss.y }],
    ...w.cats.map((c) => [`cat${c.id}`, { x: c.x, y: c.y }]),
    ...(w.cam?.boys ?? []).map((b) => [b.id, { x: b.x, y: b.y }]),
  ]);

  function display(events) {
    const glide = (id, body) => {
      const offset = offsets.get(id);
      return offset ? { ...body, x: body.x + offset.x, y: body.y + offset.y } : body;
    };
    return {
      ...world,
      events,
      players: world.players.map((p) => glide(p.id, p)),
      boss: glide('boss', world.boss),
      cats: world.cats.map((c) => glide(`cat${c.id}`, c)),
      ...(world.cam ? { cam: { ...world.cam, boys: world.cam.boys.map((b) => glide(b.id, b)) } } : {}),
    };
  }

  return session;
}

// Exactly what is sent, so that my own copy of the game gets the same numbers as the server.
const tidy = (input) => pack({ ...STILL, ...input });
