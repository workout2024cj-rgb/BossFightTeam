// A tennis ball turns up on the floor every so often. Walk over it and the knight throws it,
// and the werewolf can't help himself.

import { CONFIG, TICK } from '../config.js';
import { distract } from './boss.js';
import { clamp, distance } from './geometry.js';
import { between, random } from './random.js';

const B = CONFIG.ball;

// gone -> lying -> flying -> landed -> gone (he has it)
export const createBall = () => ({ state: 'gone', x: 0, y: 0, time: 0, wait: B.first });

export function stepBall(world) {
  const { ball, boss } = world;
  if (!ball || boss.state === 'dead') return;
  ball.time += TICK;
  if (ball.state === 'gone' && boss.state !== 'fetch') {
    ball.wait -= TICK;
    if (ball.wait <= 0) appear(world);
  } else if (ball.state === 'lying') {
    const thrower = world.players.find((p) => p.state !== 'dead' && distance(p, ball) <= B.pickup);
    if (thrower && distract(world)) launch(world, thrower);
  } else if (ball.state === 'flying') {
    const t = Math.min(1, ball.time / B.air);
    ball.x = ball.from.x + (ball.to.x - ball.from.x) * t;
    ball.y = ball.from.y + (ball.to.y - ball.from.y) * t;
    if (t === 1) ball.state = 'landed';
  } else if (ball.state === 'landed' && boss.state !== 'fetch') {
    Object.assign(ball, { state: 'gone', wait: B.every }); // he was knocked to his knees on the way
  }
}

function appear(world) {
  const { left, top, right, bottom } = CONFIG.arena;
  const { ball } = world;
  for (let i = 0; i < 20; i++) {
    ball.x = between(world, [left + 30, right - 30]);
    ball.y = between(world, [top + 30, bottom - 20]);
    if ([world.boss, ...world.players].every((body) => distance(body, ball) > 60)) break;
  }
  Object.assign(ball, { state: 'lying', time: 0, wait: B.every });
  world.events.push({ type: 'ballAppears', x: ball.x, y: ball.y });
}

function launch(world, thrower) {
  const { left, top, right, bottom } = CONFIG.arena;
  const { ball } = world;
  let to;
  for (let i = 0; i < 16; i++) {
    const angle = random(world) * Math.PI * 2;
    const far = between(world, B.distance);
    to = {
      x: clamp(thrower.x + Math.cos(angle) * far, left + 24, right - 24),
      y: clamp(thrower.y + Math.sin(angle) * far, top + 24, bottom - 14),
    };
    if (distance(to, thrower) >= B.distance[0]) break;
  }
  Object.assign(ball, { state: 'flying', time: 0, from: { x: thrower.x, y: thrower.y }, to });
  world.events.push({ type: 'ballThrown', player: thrower.id, x: thrower.x, y: thrower.y });
}
