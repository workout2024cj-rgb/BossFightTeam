// The audience. Stylish play fills a player's hype; a full bar is a standing ovation,
// and the crowd throws roses that heal whoever picks them up.

import { CONFIG, TICK } from '../config.js';
import { clamp, distance } from './geometry.js';
import { random } from './random.js';

const H = CONFIG.crowd;

export function addHype(world, p, amount) {
  if (p.state === 'dead') return;
  p.hype = clamp(p.hype + amount, 0, H.max);
  if (p.hype < H.max) return;
  p.hype = 0;
  throwRoses(world, p);
  world.events.push({ type: 'ovation', player: p.id, x: p.x, y: p.y });
}

function throwRoses(world, p) {
  const { count, reach, life } = H.roses;
  const start = random(world) * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const { x, y } = roseSpot(world, p, start + (i / count) * Math.PI * 2, reach);
    world.roses.push({ id: world.nextId++, x, y, time: 0, life });
  }
}

// Turns the throw a little at a time until it lands clear of the walls and Cameron.
function roseSpot(world, p, angle, reach) {
  const { left, top, right, bottom } = CONFIG.arena;
  const { wallGap, bossGap } = H.roses;
  const far = reach[0] + (reach[1] - reach[0]) * random(world);
  let best;
  let bestRoom = -Infinity;
  for (let i = 0; i < 12; i++) {
    const turn = angle + Math.ceil(i / 2) * (i % 2 ? 0.5 : -0.5);
    const spot = {
      x: clamp(p.x + Math.cos(turn) * far, left + wallGap, right - wallGap),
      y: clamp(p.y + Math.sin(turn) * far, top + wallGap, bottom - wallGap),
    };
    const room = Math.min(distance(spot, world.boss) - bossGap, distance(spot, p) - H.roses.pickup * 1.5,
      ...world.roses.map((r) => distance(spot, r) - H.roses.pickup));
    if (room >= 0) return spot;
    if (room > bestRoom) [best, bestRoom] = [spot, room];
  }
  return best;
}

export function stepRoses(world) {
  const { land, pickup, heal, stamina } = H.roses;
  for (const rose of world.roses) {
    const falling = rose.time < land;
    rose.time += TICK;
    if (rose.time < land) continue;
    if (falling) world.events.push({ type: 'roseLand', x: rose.x, y: rose.y });
    const p = world.players.find((q) => q.state !== 'dead' && distance(q, rose) <= pickup);
    if (!p) continue;
    rose.taken = true;
    p.hp = Math.min(CONFIG.player.maxHp, p.hp + heal);
    p.stamina = Math.min(CONFIG.player.stamina.max, p.stamina + stamina);
    world.events.push({ type: 'rosePickup', player: p.id, x: rose.x, y: rose.y, heal });
  }
  world.roses = world.roses.filter((rose) => !rose.taken && rose.time < rose.life);
}
