// One online game: who is in it, which screen everyone is on, and the fight itself.
// The server is the referee. Browsers only send key presses (see net/session.js).

import { randomBytes } from 'node:crypto';
import { CONFIG, STAGES, TICK, storyOf } from '../public/src/config.js';
import { diff, pack } from '../public/src/net/delta.js';
import { ENDINGS, INTO, SCENES, endingOf } from '../public/src/scenes.js';
import { cleanInput } from '../public/src/sim/input-message.js';
import { createWorld, removePlayer, step } from '../public/src/sim/world.js';

const { net: N, coop: C, story } = CONFIG;
const NOTHING = cleanInput(null);

// Only letters the game's own font can draw
export const cleanName = (name) =>
  String(name ?? '').replace(/[^a-z0-9 .!?'-]/gi, '').trim().slice(0, 12) || 'Knight';

export function createRoom(code) {
  const members = new Map();
  let nextMember = 1;
  let world = null;
  let sent = null; // the state every browser has by now
  let events = []; // since the last update
  let time = 0; // on this screen
  const show = { id: 0, phase: 'lobby', fight: story[0], scene: null }; // lobby | scene | fight | beaten | lost | won
  const stats = { attempts: 1, time: 0, bossHealth: 1 };

  const list = () => [...members.values()];
  const online = () => list().filter((m) => m.socket);
  const host = () => (online()[0] ?? list()[0])?.id;
  const tell = (member, message) => { if (member.socket?.readyState === 1) member.socket.send(message); };
  const tellAll = (message) => {
    const text = JSON.stringify(message);
    for (const member of members.values()) tell(member, text);
  };

  const roomMessage = () => ({
    t: 'room', ...show, host: host(), stats,
    members: list().map(({ id, name, slot, socket, skip }) => ({ id, name, slot, away: !socket, skip })),
  });
  const announce = () => tellAll(roomMessage());

  function go(phase, changes = {}) {
    Object.assign(show, { id: show.id + 1, phase, scene: null }, changes);
    time = 0;
    for (const member of members.values()) member.skip = false;
    announce();
  }

  // Everyone who is here now plays. Whoever comes later watches until the next fight.
  // `act`: where Daddy Cameron begins, after a wipe
  function startFight(fight, act = 1) {
    const players = online();
    world = createWorld(players.map((m) => m.id), { boss: true, fight, act, coop: true, seed: randomBytes(4).readInt32LE() });
    world.players.forEach((p, i) => { p.slot = players[i].slot; });
    for (const member of members.values()) Object.assign(member, { queue: new Map(), late: [], last: NOTHING, newest: null });
    events = [];
    sent = snapshot();
    tellAll({ t: 's', full: { ...sent, fresh: true } });
    go('fight', { fight });
  }

  function startStage(stage) {
    if (!INTO[stage]) return startFight(stage);
    go('scene', { fight: stage, scene: INTO[stage] });
  }

  function finishScene() {
    if (ENDINGS.includes(show.scene)) go('won');
    else startFight(show.fight);
  }

  // What the browsers need to run the game themselves, key presses aside
  function snapshot() {
    const { events: _, ...state } = world;
    const inputs = {};
    for (const p of world.players) {
      const { move, aim, hold } = members.get(p.id)?.last ?? NOTHING;
      inputs[p.id] = { move, aim, hold, press: [] };
    }
    return pack({ ...state, inputs });
  }

  function sendUpdate() {
    const next = snapshot();
    const m = {};
    for (const p of world.players) {
      const { newest } = members.get(p.id) ?? {};
      if (newest) m[p.id] = newest - world.tick;
    }
    tellAll({ t: 's', d: diff(sent, next), m, e: events.length ? pack(events) : undefined });
    sent = next;
    events = [];
  }

  function takeInput(member) {
    const tick = world.tick + 1;
    const due = member.queue.get(tick);
    member.queue.delete(tick);
    // A press that arrived too late for its tick still counts, on this one.
    const press = [...member.late, ...(due?.press ?? [])].slice(0, 8);
    member.late = [];
    if (due) member.last = { ...due, press: [] };
    return { ...member.last, press };
  }

  function stepFight() {
    const inputs = {};
    for (const p of world.players) {
      const member = members.get(p.id);
      if (member) inputs[p.id] = member.socket ? takeInput(member) : NOTHING;
    }
    step(world, inputs);
    if (world.events.length) events.push([world.tick, world.events]);
    if (world.tick % N.snapshotEvery === 0) sendUpdate();
    if (show.phase !== 'fight' || !world.outcome) return;
    stats.bossHealth = world.boss.hp / world.boss.maxHp;
    if (world.outcome === 'win') stats.time += world.tick * TICK;
    go(world.outcome === 'lose' ? 'lost' : 'beaten');
  }

  function remove(member) {
    members.delete(member.id);
    if (world) {
      removePlayer(world, member.id);
      sent = snapshot();
      tellAll({ t: 's', full: sent });
    }
    checkSkips();
    announce();
  }

  function checkSkips() {
    const here = online();
    if (show.phase !== 'scene' || !here.length || !here.every((m) => m.skip)) return;
    finishScene();
  }

  const COMMANDS = {
    start(member, { stage }) {
      if (show.phase !== 'lobby' || member.id !== host()) return;
      if (!STAGES.includes(stage)) return;
      Object.assign(stats, { attempts: 1, time: 0 });
      startStage(stage);
    },
    skip(member) {
      if (show.phase !== 'scene' || time < C.skipDelay || member.skip) return;
      member.skip = true;
      announce();
      checkSkips();
    },
    // After a wipe the whole team goes back to the start, or against Mi-Cuh and Cameron to the start of this stage, without a scene.
    // Daddy Cameron goes on at the act they reached. The browsers read it from `world.cam.act`.
    again() {
      if (show.phase === 'lost' && time > CONFIG.screens.deathDelay) {
        stats.attempts++;
        if (CONFIG.fights[show.fight].mi) return startFight(show.fight); // four in a row is a lot
        if (CONFIG.fights[show.fight].cam) return startFight(show.fight, world.cam.act);
        stats.time = 0;
        startFight(storyOf(show.fight)[0]);
      } else if (show.phase === 'won' && time > CONFIG.screens.victoryDelay) go('lobby', { fight: story[0] });
    },
    i(member, { k, i }) {
      if (!world?.players.some((p) => p.id === member.id) || !Number.isSafeInteger(k) || !Array.isArray(i) || i.length > 8) return;
      if (k > world.tick + N.maxLead * 2 || k < world.tick - 600) return; // not from this fight
      i.forEach((message, at) => {
        const tick = k - i.length + 1 + at;
        const input = cleanInput(message);
        if (tick > world.tick) member.queue.set(tick, input);
        else {
          member.late = [...member.late, ...input.press].slice(-8);
          member.last = { ...input, press: [] };
        }
      });
      member.newest = Math.max(member.newest ?? k, k);
    },
  };

  return {
    code,
    get empty() { return members.size === 0; },
    get full() { return members.size >= C.maxPlayers; },
    find: (token) => list().find((m) => token && m.token === token),

    // `token` brings back a player whose connection dropped.
    enter(socket, name, token) {
      let member = this.find(token);
      if (member) {
        member.socket?.close();
        Object.assign(member, { socket, lostAt: null });
      } else {
        const slot = [0, 1, 2, 3].find((s) => !list().some((m) => m.slot === s));
        member = { id: `p${nextMember++}`, token: randomBytes(12).toString('hex'), name: cleanName(name), slot, socket, lostAt: null, skip: false, queue: new Map(), late: [], last: NOTHING, newest: null };
        members.set(member.id, member);
      }
      tell(member, JSON.stringify({ t: 'joined', you: member.id, token: member.token, code }));
      if (world) tell(member, JSON.stringify({ t: 's', full: { ...sent, fresh: true } }));
      announce();
      return member;
    },

    drop(member, socket) {
      if (member.socket !== socket) return; // already back on another connection
      member.socket = null;
      member.lostAt = Date.now();
      announce();
      checkSkips();
    },
    leave(member) { if (members.has(member.id)) remove(member); },
    close() { for (const member of online()) member.socket.close(); },
    command(member, message) {
      if (members.has(member.id) && Object.hasOwn(COMMANDS, message.t)) COMMANDS[message.t](member, message);
    },

    step() {
      time += TICK;
      for (const member of list()) {
        if (member.lostAt && Date.now() - member.lostAt > N.comeBack * 1000) remove(member);
      }
      if (!members.size) return;
      // With everyone's connection lost, the next fight would have no players: wait for someone to come back.
      if (show.phase === 'scene' && time > SCENES[show.scene].seconds && online().length) finishScene();
      else if (show.phase === 'beaten' && time > C.beaten) {
        const stages = storyOf(show.fight);
        const next = stages[stages.indexOf(show.fight) + 1];
        if (next) startStage(next);
        else if (endingOf(show.fight)) go('scene', { scene: endingOf(show.fight) });
        else go('won');
      } else if (world && ['fight', 'beaten', 'lost', 'won'].includes(show.phase)) stepFight();
    },
  };
}
