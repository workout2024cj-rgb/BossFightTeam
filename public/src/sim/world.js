import { CONFIG } from '../config.js';
import { cleanInput } from './input-message.js';
import { createPlayer, stepPlayer } from './player.js';

export function createWorld(playerIds) {
  const { left, right, bottom } = CONFIG.arena;
  const middle = (left + right) / 2;
  return {
    tick: 0,
    players: playerIds.map((id, i) =>
      createPlayer(id, middle + (i - (playerIds.length - 1) / 2) * 30, bottom - 50)),
    events: [], // what happened during the last tick, for rendering and audio
  };
}

// Advances the world by one 60 Hz tick. `inputs` maps player id to input message.
export function step(world, inputs) {
  world.tick++;
  world.events = [];
  const emit = (event) => world.events.push(event);
  for (const player of world.players) stepPlayer(player, cleanInput(inputs[player.id]), emit);
}
