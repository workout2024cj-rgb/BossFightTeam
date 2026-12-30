// Connects browsers to rooms and runs every room at 60 Hz.

import { randomInt } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { CONFIG, TICK } from '../public/src/config.js';
import { createRoom } from './room.js';

const N = CONFIG.net;
const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ'; // none that look alike

export function startOnline(server) {
  const rooms = new Map();
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 4096 });

  server.on('upgrade', (req, socket, head) => {
    // Browsers always say which site they are on. Other sites may not use this server.
    const { origin, host } = req.headers;
    const foreign = origin && (!URL.canParse(origin) || new URL(origin).host !== host);
    if (req.url !== '/play' || foreign) return socket.destroy();
    sockets.handleUpgrade(req, socket, head, welcome);
  });

  function newRoom() {
    if (rooms.size >= N.maxRooms) return null;
    let code;
    do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code));
    const room = createRoom(code);
    rooms.set(code, room);
    return room;
  }

  function welcome(socket) {
    let room = null;
    let member = null;
    let allowance = N.messagesPerSecond;
    let countedAt = Date.now();
    socket.heardAt = Date.now();
    const refuse = (text) => {
      socket.send(JSON.stringify({ t: 'error', text }));
      socket.close();
    };

    function join({ name, code, token }) {
      const wanted = typeof code === 'string' ? code.toUpperCase() : '';
      room = wanted ? rooms.get(wanted) : newRoom();
      if (!room) return refuse(wanted ? `There is no game called ${wanted.replace(/[^A-Z]/g, '').slice(0, 4)}` : 'The server is full. Try again later');
      if (room.full && !room.find(token)) return refuse('That game is full');
      member = room.enter(socket, name, token);
    }

    socket.on('message', (data) => {
      const now = Date.now();
      socket.heardAt = now;
      allowance = Math.min(N.messagesPerSecond, allowance + ((now - countedAt) / 1000) * N.messagesPerSecond);
      countedAt = now;
      if (--allowance < 0) return socket.close();
      let message;
      try { message = JSON.parse(data); } catch { return socket.close(); }
      if (typeof message !== 'object' || message === null) return socket.close();
      if (message.t === 'ping') return socket.send(JSON.stringify({ t: 'pong', c: message.c }));
      if (!member) return message.t === 'join' ? join(message) : undefined;
      if (message.t === 'leave') {
        room.leave(member);
        return socket.close();
      }
      room.command(member, message);
    });
    socket.on('close', () => { if (member) room.drop(member, socket); });
    socket.on('error', () => socket.terminate());
  }

  // Timers drift, so this counts real time instead of trusting them.
  let last = performance.now();
  let owed = 0;
  const clock = setInterval(() => {
    const now = performance.now();
    owed = Math.min(owed + (now - last) / 1000, 0.25);
    last = now;
    while (owed >= TICK) {
      owed -= TICK;
      for (const [code, room] of rooms) {
        try {
          room.step();
        } catch (error) { // one broken game must not take the others down
          console.error(`Game ${code} stopped:`, error);
          rooms.delete(code);
          room.close();
          continue;
        }
        if (room.empty) rooms.delete(code);
      }
    }
  }, 1000 / 120);
  const sweep = setInterval(() => {
    for (const socket of sockets.clients) if (Date.now() - socket.heardAt > N.silence * 1000) socket.terminate();
  }, 2000);

  server.on('close', () => { clearInterval(clock); clearInterval(sweep); });
  return { rooms, close() { clearInterval(clock); clearInterval(sweep); for (const s of sockets.clients) s.terminate(); } };
}
