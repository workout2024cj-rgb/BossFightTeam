import { CONFIG, TICK } from '../config.js';
import { addStagger, hitPlayers, killCat } from './combat.js';
import { angleTo, distance, keepInArena, wallDistance } from './geometry.js';
import { between, random } from './random.js';

const C = CONFIG.cat;

export function spawnCats(world, count) {
  const { boss, cats } = world;
  for (let i = 0; i < count && cats.length < C.maxAlive; i++) {
    const angle = (i / count) * Math.PI * 2 + random(world);
    const cat = {
      id: world.nextId++,
      x: boss.x + Math.cos(angle) * 24,
      y: boss.y + Math.sin(angle) * 24,
      angle, // facing
      orbitAngle: angle,
      spin: random(world) < 0.5 ? -1 : 1,
      state: 'circle', // circle | aim | leap | rest | flee
      time: 0,
      done: [],
      dead: false,
    };
    keepInArena(cat, C.halfWidth);
    cats.push(cat);
    world.events.push({ type: 'catSpawn', x: cat.x, y: cat.y });
  }
  world.pounceIn = C.spawnGrace + between(world, C.pounceEvery);
}

export const pounceLane = (cat) =>
  ({ kind: 'lane', x: cat.x, y: cat.y, angle: cat.angle, length: cat.length, halfWidth: C.halfWidth });

export function stepCats(world, target) {
  const { cats, boss } = world;
  // One pounce at a time, and none while a red attack needs the player's roll.
  // The Chud's lag asks for as much attention as a red one.
  const redAttack = world.rings.length > 0 || world.sandbags.length > 0 || world.cans.length > 0 ||
    (boss.attack && (CONFIG.boss.attacks[boss.attack.name].color === 'red' || boss.attack.name === 'lag'));
  // A cat caught mid-aim by a red attack stands down: understudies never upstage the star.
  if (redAttack) for (const cat of cats) if (cat.state === 'aim') Object.assign(cat, { state: 'circle', time: 0 });
  const busy = cats.some((c) => c.state === 'aim' || c.state === 'leap');
  if (target && cats.length && !busy && !redAttack) {
    world.pounceIn -= TICK;
    const ready = cats.filter((c) => c.state === 'circle');
    if (world.pounceIn <= 0 && ready.length) {
      const cat = ready[Math.floor(random(world) * ready.length)];
      cat.state = 'aim';
      cat.time = 0;
      world.pounceIn = between(world, C.pounceEvery);
      world.events.push({ type: 'catAim', x: cat.x, y: cat.y });
    }
  }
  for (const cat of cats) if (!cat.dead) stepCat(world, cat, preyOf(world, cat, target));
  world.cats = world.cats.filter((c) => !c.dead);
}

// Together, each cat picks on a player of its own.
function preyOf(world, cat, target) {
  const alive = world.players.filter((p) => p.state !== 'dead');
  return alive.length > 1 ? alive[cat.id % alive.length] : target;
}

function stepCat(world, cat, target) {
  cat.time += TICK;
  if (cat.state === 'circle' && target) {
    cat.orbitAngle += cat.spin * 1.1 * TICK;
    const goal = {
      x: target.x + Math.cos(cat.orbitAngle) * C.orbit,
      y: target.y + Math.sin(cat.orbitAngle) * C.orbit,
    };
    const gap = distance(cat, goal);
    if (gap > 2) {
      const heading = angleTo(cat, goal);
      const step = Math.min(gap, C.speed * TICK);
      cat.x += Math.cos(heading) * step;
      cat.y += Math.sin(heading) * step;
      cat.angle = heading;
    }
  } else if (cat.state === 'aim') {
    if (target && cat.time < C.aim - C.lock) cat.angle = angleTo(cat, target);
    cat.length = Math.min(C.leapLength, wallDistance(cat, cat.angle, C.halfWidth));
    if (cat.time >= C.aim) {
      cat.state = 'leap';
      cat.time = 0;
      cat.done = [];
      cat.left = cat.length;
      world.events.push({ type: 'catLeap', x: cat.x, y: cat.y });
    }
  } else if (cat.state === 'leap') {
    const step = Math.min(cat.left, C.leapSpeed * TICK);
    cat.left -= step;
    cat.x += Math.cos(cat.angle) * step;
    cat.y += Math.sin(cat.angle) * step;
    const parried = hitPlayers(world, cat, { kind: 'circle', x: cat.x, y: cat.y, radius: C.halfWidth }, { damage: C.damage, parryable: true });
    if (parried.length) {
      addStagger(world, CONFIG.boss.stagger.catParry);
      killCat(world, cat, parried[0]);
    } else if (cat.left <= 0) {
      cat.state = 'rest';
      cat.time = 0;
    }
  } else if (cat.state === 'flee') {
    // Straight to the nearest side wall and out
    const toRight = cat.x > CONFIG.screen.width / 2;
    cat.angle = toRight ? 0 : Math.PI;
    cat.x += Math.cos(cat.angle) * C.fleeSpeed * TICK;
    cat.dead = toRight ? cat.x >= CONFIG.arena.right - C.halfWidth : cat.x <= CONFIG.arena.left + C.halfWidth;
  } else if (cat.state === 'rest' && cat.time >= C.rest) {
    cat.state = 'circle';
    cat.time = 0;
  }
  keepInArena(cat, C.halfWidth);
}
