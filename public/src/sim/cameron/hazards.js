// What Cameron and his boys throw, spill and shout. It keeps going on its own.

import { CONFIG, TICK } from '../../config.js';
import { hitPlayers, living } from '../combat.js';
import { clamp, distance } from '../geometry.js';
import { random } from '../random.js';
import { absNow } from './abs.js';
import { stepBoys } from './boys.js';
import { commentSpot, cupSpot, wallParts } from './shapes.js';
import { stepShot } from './shots.js';

const C = CONFIG.cam;
const A = C.attacks;
const { arena } = CONFIG;

export const noProps = () => ({ shots: [], cups: [], slicks: [], walls: [], comments: [] });

export function stepProps(world) {
  const { cam, boss } = world;
  if (boss.state === 'dead') return;
  stepCancelled(world);
  cam.guardBroken = Math.max(0, cam.guardBroken - TICK);
  for (const shot of cam.shots) stepShot(world, shot);
  cam.shots = cam.shots.filter((shot) => !shot.gone);
  stepCups(world);
  stepSlicks(world);
  stepWalls(world);
  stepComments(world);
  stepBoys(world);
  cam.abs = absNow(world);
}

// --- Cancelled ---

export function cancel(world, p) {
  const { cam } = world;
  const moves = ['light', 'heavy', ...(p.heals > 0 ? ['heal'] : [])].filter((move) => move !== cam.cancelled[p.id]?.move);
  const move = moves[Math.floor(random(world) * moves.length)];
  cam.cancelled[p.id] = { move, left: C.cancelled.time }; // never more than one, so there is always a way to fight
  world.events.push({ type: 'cancelled', player: p.id, move, x: p.x, y: p.y });
}

export const isCancelled = (world, p, action) => world.cam?.cancelled[p.id]?.move === action;

function stepCancelled({ cam, events, players }) {
  for (const [id, one] of Object.entries(cam.cancelled)) {
    one.left -= TICK;
    const p = players.find((q) => q.id === id);
    if (one.left > 0 && p && p.state !== 'dead') continue;
    delete cam.cancelled[id];
    if (p) events.push({ type: 'uncancelled', player: id, move: one.move, x: p.x, y: p.y });
  }
}

// --- Coffee ---

export function lobCup(world, from, to) {
  const { air, radius } = A.latte;
  const spot = { x: clamp(to.x, arena.left + 12, arena.right - 12), y: clamp(to.y, arena.top + 12, arena.bottom - 12) };
  world.cam.cups.push({ id: world.nextId++, from: { x: from.x, y: from.y }, to: spot, time: 0, air, radius, done: [] });
}

function stepCups(world) {
  const { cam } = world;
  for (const cup of cam.cups) {
    cup.time += TICK;
    if (cup.time < cup.air) continue;
    cup.gone = true;
    hitPlayers(world, cup, cupSpot(cup), { damage: A.latte.damage, parryable: false });
    world.events.push({ type: 'cupLand', ...cup.to });
    cam.slicks = cam.slicks.filter((slick) => distance(slick, cup.to) > 14); // no point in spilling it twice
    cam.slicks.push({ id: cup.id, ...cup.to, radius: C.slick.radius, time: 0, life: C.slick.life, on: [] });
  }
  cam.cups = cam.cups.filter((cup) => !cup.gone);
}

export const inSlick = (world, p) => Boolean(world.cam?.slicks.some((slick) => distance(slick, p) < slick.radius));

function stepSlicks(world) {
  const { cam } = world;
  for (const slick of cam.slicks) {
    slick.time += TICK;
    const sliding = living(world).filter((p) => distance(slick, p) < slick.radius && (slick.on.includes(p.id) || Math.hypot(p.vx, p.vy) > C.slick.slipFrom));
    for (const p of sliding) if (!slick.on.includes(p.id)) world.events.push({ type: 'slip', player: p.id, x: p.x, y: p.y });
    slick.on = sliding.map((p) => p.id);
  }
  cam.slicks = cam.slicks.filter((slick) => slick.time < slick.life);
}

// --- Hot takes ---

// From one end of the room to the other. `from` is 1 for left to right, -1 for right to left, `at` the middle of the gap.
export function raiseWall(world, from, at) {
  const { width, speed, gap } = A.hottake;
  const h = arena.bottom - arena.top;
  const middle = clamp(at, arena.top + gap / 2 + 4, arena.bottom - gap / 2 - 4);
  world.cam.walls.push({
    id: world.nextId++, x: from > 0 ? arena.left : arena.right - width, y: arena.top, w: width, h, vx: from * speed, vy: 0,
    gap: { from: middle - gap / 2, to: middle + gap / 2 }, axis: 'x', time: 0, done: [],
  });
  world.events.push({ type: 'wallStart', x: from > 0 ? arena.left : arena.right, y: middle });
}

function stepWalls(world) {
  const { cam } = world;
  for (const wall of cam.walls) {
    wall.time += TICK;
    if (wall.time < A.hottake.warning) continue;
    wall.x += wall.vx * TICK;
    wall.y += wall.vy * TICK;
    for (const part of wallParts(wall)) hitPlayers(world, wall, part, { damage: A.hottake.damage, parryable: false });
  }
  cam.walls = cam.walls.filter((wall) => wall.x > arena.left - 1 && wall.x + wall.w < arena.right + 1);
}

// --- His group chat ---

// One for everybody where they stand, and the others with room between them
export function dropComments(world) {
  const { radius: r, gap, perWave } = A.comments;
  const wave = [];
  const add = (x, y) => {
    const one = { id: world.nextId++, x: clamp(x, arena.left + r, arena.right - r), y: clamp(y, arena.top + r, arena.bottom - r), radius: r, time: 0, fuse: A.comments.fuse, done: [] };
    if (![...world.cam.comments, ...wave].some((k) => distance(k, one) < r * 2 + gap)) wave.push(one);
  };
  for (const p of living(world)) add(p.x, p.y);
  for (let tries = 0; tries < 60 && wave.length < perWave; tries++) add(arena.left + random(world) * (arena.right - arena.left), arena.top + random(world) * (arena.bottom - arena.top));
  world.cam.comments.push(...wave);
  world.events.push({ type: 'commentDrop', x: world.boss.x, y: world.boss.y });
}

function stepComments(world) {
  const { cam } = world;
  for (const comment of cam.comments) {
    comment.time += TICK;
    if (comment.time < comment.fuse) continue;
    comment.gone = true;
    hitPlayers(world, comment, commentSpot(comment), { damage: A.comments.damage, parryable: false });
    world.events.push({ type: 'commentLand', x: comment.x, y: comment.y });
  }
  cam.comments = cam.comments.filter((comment) => !comment.gone);
}
