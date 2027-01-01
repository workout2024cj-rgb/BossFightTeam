// The exact shape of each hit in Cameron's fights. Markers are drawn from these, so they can't disagree.
// `dangers(world)` lists all of them at once: what is about to hurt, where, and how soon.

import { CONFIG } from '../../config.js';
import { bossSpeed } from '../boss.js';
import { touches, wallDistance } from '../geometry.js';

const C = CONFIG.cam;
const A = C.attacks;
const B = C.boyAttacks;
const { arena } = CONFIG;
const TURN = Math.PI * 2;

const circle = ({ x, y }, radius) => ({ kind: 'circle', x, y, radius });
const lane = ({ x, y }, angle, length, halfWidth) => ({ kind: 'lane', x, y, angle, length, halfWidth });
const box = (left, top, right, bottom) => ({ kind: 'box', x: (left + right) / 2, y: (top + bottom) / 2, halfWidth: (right - left) / 2, halfHeight: (bottom - top) / 2 });

// The coffee shop
export const twirlSpot = (boss) => circle(boss, A.twirl.radius);
export const stampSpot = (boss) => circle(boss.attack, A.cancel.radius);
export const signLane = (from, angle, length) => lane(from, angle, length, C.shots.sign.radius);
export const cupSpot = (cup) => circle(cup.to, cup.radius);
export const commentSpot = (comment) => circle(comment, comment.radius);
export const shoutCone = (boss) => ({ kind: 'arc', x: boss.x, y: boss.y, range: A.megaphone.range, angle: boss.attack.angle, halfAngle: A.megaphone.halfAngle });

// 'left' | 'right' | 'up' | 'down': that half of the room
export function halfBox(side) {
  const { left, top, right, bottom } = arena;
  const [x, y] = [(left + right) / 2, (top + bottom) / 2];
  return { left: box(left, top, x, bottom), right: box(x, top, right, bottom), up: box(left, top, right, y), down: box(left, y, right, bottom) }[side];
}

// A speech bubble has a part on each side of its gap. `gap` is measured in the room, like x and y.
export function wallParts({ x, y, w, h, gap, axis }) {
  const parts = axis === 'x' ? [box(x, y, x + w, gap.from), box(x, gap.to, x + w, y + h)] : [box(x, y, gap.from, y + h), box(gap.to, y, x + w, y + h)];
  return parts.filter((part) => part.halfWidth > 0 && part.halfHeight > 0);
}

// The temple
export const repArc = (boss) => ({ kind: 'arc', x: boss.x, y: boss.y, range: A.reps.range, angle: boss.attack.angle, halfAngle: A.reps.halfAngle });
export const chargeLane = (boss) => lane(boss, boss.attack.angle, boss.attack.left, A.charge.halfWidth);
export const auraBeams = (boss) => Array.from({ length: boss.attack.arms }, (_, i) => {
  const angle = boss.attack.beam + (i / boss.attack.arms) * TURN;
  return lane(boss, angle, Math.min(A.aura.length, wallDistance(boss, angle, 0)), A.aura.halfWidth);
});
// Four of his eight at a time: `half` 0, then 1 between them
export const flexLanes = (boss, half = boss.attack.half) => Array.from({ length: 4 }, (_, i) => {
  const angle = boss.attack.angle + (i + (half % 2) / 2) * (TURN / 4);
  return lane(boss, angle, Math.min(A.flexline.length, wallDistance(boss, angle, 0)), A.flexline.halfWidth);
});
// Before the throw it starts at him, after that at the boy who is flying
export function spotLane({ boss, cam }) {
  const boy = cam.boys.find((b) => b.id === boss.attack.boy && b.state === 'thrown' && b.phase === 'fly');
  return boy ? lane(boy, boy.angle, boy.left, A.spotme.halfWidth) : lane(boss, boss.attack.angle, boss.attack.left, A.spotme.halfWidth);
}
export const roomBox = () => box(arena.left, arena.top, arena.right, arena.bottom);

// A rolling plate, and where it goes after the wall: [there, and back]
export function plateLanes(from, angle) {
  const { radius } = C.shots.plate;
  const first = lane(from, angle, wallDistance(from, angle, radius), radius);
  const end = { x: from.x + Math.cos(angle) * first.length, y: from.y + Math.sin(angle) * first.length };
  const sideways = Math.min(end.x - arena.left, arena.right - end.x) < radius + 1;
  const back = sideways ? Math.PI - angle : -angle;
  return [first, lane(end, back, wallDistance(end, back, radius), radius)];
}

// Safe from a full flex: the shadow behind each boy who is still on his feet
export const isStanding = (boy) => !['thrown', 'launched', 'down', 'arrive'].includes(boy.state);
export const shadowOf = (boss, boy) => lane(boy, Math.atan2(boy.y - boss.y, boy.x - boss.x), A.fullflex.shadow.length, A.fullflex.shadow.halfWidth);
export const shadows = ({ boss, cam }) => cam.boys.filter(isStanding).map((boy) => shadowOf(boss, boy));
export const inShadow = (world, { x, y }) => shadows(world).some((shape) => touches(shape, x, y, 0));

// The boys
export const boyArc = (boy) => ({ kind: 'arc', x: boy.x, y: boy.y, range: B.mic.range, angle: boy.angle, halfAngle: B.mic.halfAngle });
export const boyLane = (boy) => lane(boy, boy.angle, boy.left, B.ride.halfWidth);
export const ballLane = (boy) => lane(boy, boy.angle, wallDistance(boy, boy.angle, C.shots.ball.radius), C.shots.ball.radius);

// Everything that is marked on the floor right now: { id, name, shape, color, left, total, by }.
// `left` is real seconds until it hurts, 0 while it does, `total` how long that was at the start. Lanes of things that will
// be thrown have `thrown: true`: the thing hurts, not the line. Shots, rings and walls are on their way already, so they are not in here.
export function dangers(world) {
  const { boss, cam } = world;
  const list = [];
  const a = boss.attack;
  if (a && boss.state === 'attack') {
    const windup = a.phase === 'windup';
    const left = windup ? Math.max(0, (a.windup - a.time) / bossSpeed(boss)) : 0;
    const add = (shape, extra) => list.push({ id: `${a.name}${a.index ?? a.thrown ?? ''}-${list.length}`, name: a.name, shape, color: A[a.name].color, left, total: a.windup / bossSpeed(boss), by: 'cameron', ...extra });
    MARKS[a.name]?.(boss, a, windup, add, world);
  }
  for (const boy of cam.boys) {
    const live = boy.state === 'act';
    if (!live && boy.state !== 'windup') continue;
    const { windup, color } = B[boy.move];
    const shape = { mic: boyArc, cannon: ballLane, ride: boyLane }[boy.move](boy);
    if (live && boy.move === 'cannon') continue;
    list.push({ id: `${boy.id}${boy.attacks}`, name: boy.move, shape, color, left: live ? 0 : Math.max(0, windup - boy.time), total: windup, by: boy.id, thrown: boy.move === 'cannon' });
  }
  for (const cup of cam.cups) list.push({ id: `cup${cup.id}`, name: 'latte', shape: cupSpot(cup), color: 'red', left: Math.max(0, cup.air - cup.time), total: cup.air, by: 'cup' });
  for (const c of cam.comments) list.push({ id: `comment${c.id}`, name: 'comments', shape: commentSpot(c), color: 'red', left: Math.max(0, c.fuse - c.time), total: c.fuse, by: 'comment' });
  return list;
}

const MARKS = {
  twirl: (boss, a, windup, add) => add(twirlSpot(boss)),
  cancel: (boss, a, windup, add) => add(stampSpot(boss)),
  signs(boss, a, windup, add) { if (a.thrown < a.count) add(signLane(boss, a.angle, a.reach), { left: untilThrow(boss, a, A.signs), thrown: true }); },
  // He shows the arrows, not the floor. That lights up only just before.
  left(boss, a, windup, add) { if (a.phase !== 'show' && (!windup || a.windup - a.time < A.left.flash)) add(halfBox(a.arrows[a.index])); },
  megaphone: (boss, a, windup, add) => add(shoutCone(boss)),
  reps: (boss, a, windup, add) => add(repArc(boss)),
  plates(boss, a, windup, add) { if (a.thrown < a.count) for (const shape of plateLanes(boss, a.angle)) add(shape, { left: untilThrow(boss, a, A.plates), thrown: true }); },
  charge: (boss, a, windup, add) => add(chargeLane(boss)),
  aura(boss, a, windup, add) { for (const shape of auraBeams(boss)) add(shape); },
  flexline(boss, a, windup, add) { for (const shape of flexLanes(boss)) add(shape); },
  spotme: (boss, a, windup, add, world) => add(spotLane(world)),
  fullflex: (boss, a, windup, add) => add(roomBox(), { left: windup ? Math.max(0, a.windup - a.time) : 0, total: a.windup }), // on the beat, however angry he is
  photo(boss, a, windup, add, { cam }) {
    if (cam.poses?.phase === 'go' && a.phase !== 'ready') add(roomBox(), { color: cam.poses.steps[cam.poses.index] === 'parry' ? 'orange' : 'red', left: windup ? Math.max(0, a.windup - a.time) : 0, total: a.windup });
  },
};

const untilThrow = (boss, a, { every }) => Math.max(0, ((a.phase === 'windup' ? a.windup : every) - a.time) / bossSpeed(boss));
