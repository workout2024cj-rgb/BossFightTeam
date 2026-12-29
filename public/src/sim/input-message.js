// The only thing a player can send to the simulation. It is plain JSON, so later
// it can arrive over the network, which is why it is cleaned here rather than trusted.
//
//   move:  { x, y }  direction, each -1..1
//   aim:   { x, y }  point in the arena the player is looking at
//   press: [action]  actions pressed since the last message

import { CONFIG } from '../config.js';

export const ACTIONS = ['roll'];

const num = (value, min, max, fallback) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function cleanInput(message) {
  const { width, height } = CONFIG.screen;
  const move = { x: num(message?.move?.x, -1, 1, 0), y: num(message?.move?.y, -1, 1, 0) };
  const length = Math.hypot(move.x, move.y);
  if (length > 1) {
    move.x /= length;
    move.y /= length;
  }
  const hasAim = Number.isFinite(message?.aim?.x) && Number.isFinite(message?.aim?.y);
  return {
    move,
    aim: hasAim ? { x: num(message.aim.x, 0, width), y: num(message.aim.y, 0, height) } : null,
    press: Array.isArray(message?.press) ? ACTIONS.filter((a) => message.press.includes(a)) : [],
  };
}
