// Bullet time. A perfect dodge, or a few parries in a row without being hit, slows everything except the players, and lets the one who
// earned it fly in and cut him up from all sides.
//
// While `world.slowTicks` runs, the players move every tick and the rest of the world only
// every `slow`th one. That is all part of the simulation, so it works the same online.

import { CONFIG, toTicks } from '../config.js';
import { isBeaten, outOfReach } from './combat.js';
import { staggerBack } from './boss.js';
import { angleTo } from './geometry.js';

const R = CONFIG.player.rush;

export function startSlow(world, p) {
  const { boss } = world;
  // No rush gets through his armour, but there is time for a lot of gel.
  const gel = Boolean(boss?.armored) && p.gel > 0;
  if (world.slowTicks > 0 || p.rushCooldown > 0 || !boss || (outOfReach(boss) && !gel) || isBeaten(boss)) return;
  world.slowTicks = toTicks(gel ? CONFIG.kj.gel.bulletTime : R.time);
  world.slowPhase = 0;
  p.rush = gel ? 0 : R.hits;
  p.parries = 0;
  p.rushCooldown = toTicks(R.cooldown);
  p.counterTicks = Math.max(p.counterTicks, world.slowTicks);
  p.safeTicks = Math.max(p.safeTicks, world.slowTicks + toTicks(R.grace));
  world.events.push({ type: 'slowStart', player: p.id, x: p.x, y: p.y });
}

// Counts down, and tells whether the world stands still this tick.
export function stepSlow(world) {
  if (!(world.slowTicks > 0)) return false;
  if (isBeaten(world.boss)) { // his fall is slow enough
    endSlow(world);
    return false;
  }
  world.slowTicks--;
  world.slowPhase = (world.slowPhase + 1) % R.slow;
  if (!world.slowTicks) endSlow(world);
  return world.slowPhase !== 0;
}

export function endSlow(world) {
  world.slowTicks = 0;
  world.slowPhase = 0;
  for (const p of world.players) p.rush = 0;
  world.events.push({ type: 'slowEnd' });
}

export const canRush = (world, p) =>
  p.rush > 0 && world.slowTicks > 0 && Boolean(world.boss) && !outOfReach(world.boss) && !isBeaten(world.boss);

// The dash that starts it gives him time for the rest.
export function holdSlow(world, p) {
  if (!canRush(world, p)) return;
  world.slowTicks = Math.max(world.slowTicks, toTicks(R.rushTime));
  p.safeTicks = Math.max(p.safeTicks, world.slowTicks + toTicks(R.grace));
}

// Where the next cut starts from: straight through him, to somewhere behind.
export function rushPath(p, boss, seconds) {
  const angle = angleTo(boss, p) + (p.rush % 2 ? 1 : -1) * R.turn;
  const x = boss.x + Math.cos(angle) * R.stopAt;
  const y = boss.y + Math.sin(angle) * R.stopAt;
  return { vx: (x - p.x) / seconds, vy: (y - p.y) / seconds };
}

// The last cut throws him out of whatever he was doing.
export function finishRush(world, p) {
  world.events.push({ type: 'rushFinish', player: p.id, x: world.boss.x, y: world.boss.y, angle: p.facing });
  staggerBack(world, R.stun);
  p.safeTicks = Math.max(p.safeTicks, toTicks(R.grace));
  endSlow(world);
}
