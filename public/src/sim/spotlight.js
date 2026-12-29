// The only safe place during The Monologue. It appears near the players, then wanders
// around Cameron: close enough to tempt them into attacking, never close for long.

import { CONFIG, TICK } from '../config.js';
import { drainPlayer } from './combat.js';
import { angleTo, clamp, distance, keepInArena } from './geometry.js';
import { random } from './random.js';

const M = CONFIG.boss.attacks.monologue;
const L = M.light;

const living = (world) => world.players.filter((p) => p.state !== 'dead');

// `speed` is how fast Cameron's clock runs, so a hurried wind-up still leaves time to walk.
export function createSpotlight(world, boss, speed) {
  const players = living(world);
  const middle = {
    x: players.reduce((sum, p) => sum + p.x, 0) / players.length,
    y: players.reduce((sum, p) => sum + p.y, 0) / players.length,
  };
  const heading = angleTo(middle, boss) + (random(world) - 0.5) * L.spread;
  const lead = clamp(distance(middle, boss) - L.near, 0, L.lead);
  const light = {
    x: middle.x + Math.cos(heading) * lead,
    y: middle.y + Math.sin(heading) * lead,
    radius: L.radius,
    time: 0, // harmless until `windup`, then `duration` seconds of speech
    windup: M.windup,
    duration: M.duration,
    vx: 0,
    vy: 0,
    spin: random(world) < 0.5 ? -1 : 1,
    turnsBack: random(world) < L.turnBackChance,
    phase: random(world) * Math.PI * 2,
  };
  keepInArena(light, L.radius);
  // Players who are far apart need longer to reach one light.
  const furthest = Math.max(...players.map((p) => distance(p, light)));
  const walk = (furthest - L.radius + 10) / CONFIG.player.walkSpeed + L.reaction;
  light.windup = Math.max(M.windup, walk * speed);
  for (const p of world.players) p.darkTime = 0;
  return light;
}

export function driftSpotlight(world, boss) {
  const light = world.spotlight;
  const spoken = light.time - light.windup;
  const spin = light.turnsBack && spoken > light.duration / 2 ? -light.spin : light.spin;
  const angle = angleTo(boss, light) + spin * L.ahead;
  const orbit = L.orbit + L.sway * Math.sin(light.phase + spoken * L.swaySpeed);
  const goal = { x: boss.x + Math.cos(angle) * orbit, y: boss.y + Math.sin(angle) * orbit };
  keepInArena(goal, L.radius);
  const heading = angleTo(light, goal);
  const speed = Math.min(L.speed, distance(light, goal) * 2);
  light.vx += (Math.cos(heading) * speed - light.vx) * L.smoothing * TICK;
  light.vy += (Math.sin(heading) * speed - light.vy) * L.smoothing * TICK;
  light.x += light.vx * TICK;
  light.y += light.vy * TICK;
  keepInArena(light, L.radius);
}

// Darkness hurts by time spent in it, not by contact: it never knocks anyone about, and
// neither rolling nor the safe moment after a hit helps. Stepping back in winds it down.
export function hurtOutsideLight(world) {
  for (const p of living(world)) {
    const lit = distance(p, world.spotlight) <= world.spotlight.radius;
    p.darkTime = Math.max(0, p.darkTime + (lit ? -TICK : TICK));
    if (p.darkTime < M.damageEvery) continue;
    p.darkTime = 0;
    drainPlayer(world, p, M.damage);
  }
}
