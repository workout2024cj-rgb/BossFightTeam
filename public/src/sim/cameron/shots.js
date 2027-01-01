// Signs, weight plates and KJ's cannonballs. A parry sends any of them back.

import { CONFIG, TICK } from '../../config.js';
import { bruiseBoss, hitPlayers, outOfReach } from '../combat.js';
import { angleDiff, angleTo, distance } from '../geometry.js';
import { breakGuard } from './abs.js';
import { canLaunch, launchBoy } from './boys.js';

const C = CONFIG.cam;
const { arena } = CONFIG;

export function throwShot(world, kind, from, angle, extra) {
  const { speed, radius, bounces = 0 } = C.shots[kind];
  const shot = { id: world.nextId++, kind, x: from.x, y: from.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius, state: 'out', by: null, time: 0, bounces, done: [], ...extra };
  world.cam.shots.push(shot);
  world.events.push({ type: 'camThrow', kind, x: from.x, y: from.y, angle });
  return shot;
}

export function stepShot(world, shot) {
  const S = C.shots[shot.kind];
  shot.time += TICK;
  if (shot.state === 'reflected' && flyHome(world, shot)) return;
  if (shot.kind === 'sign' && shot.state !== 'reflected') steerSign(world, shot, S);
  shot.x += shot.vx * TICK;
  shot.y += shot.vy * TICK;
  if (shot.gone) return;
  if (shot.state === 'reflected') { shot.gone = shot.time > 3; return; }

  const looks = new Map(world.players.map((p) => [p.id, p.facing])); // a parry turns him towards the ball
  const [parrier] = hitPlayers(world, shot, { kind: 'circle', x: shot.x, y: shot.y, radius: shot.radius }, { damage: S.damage, parryable: true, staggerOnParry: S.stagger });
  if (parrier) {
    Object.assign(shot, { state: 'reflected', time: 0, by: parrier.id, goal: shot.kind === 'ball' ? pickGoal(world, parrier, looks.get(parrier.id)) : 'cameron' });
    world.events.push({ type: 'camReflect', kind: shot.kind, player: parrier.id, x: shot.x, y: shot.y });
    return;
  }
  const hurt = world.events.some((e) => ['hurt', 'death'].includes(e.type) && shot.done.includes(e.player));
  if (hurt || shot.time > S.life || (shot.kind !== 'sign' && hitsWall(world, shot))) land(world, shot);
}

// Out as far as it was thrown, a moment of hanging in the air, and home
function steerSign(world, shot, S) {
  const { boss } = world;
  if (shot.state === 'out') {
    const flight = shot.reach / S.speed;
    if (shot.time >= flight) Object.assign(shot, { vx: 0, vy: 0 });
    if (shot.time < flight + S.hover) return;
    Object.assign(shot, { state: 'back', done: [] });
  }
  const angle = angleTo(shot, boss);
  Object.assign(shot, { vx: Math.cos(angle) * S.back, vy: Math.sin(angle) * S.back });
  if (distance(shot, boss) < 14) shot.gone = true; // caught
}

// The plates bounce once. Cannonballs are done with walls.
function hitsWall(world, shot) {
  const { left, top, right, bottom } = arena;
  const r = shot.radius;
  const sideways = (shot.x < left + r && shot.vx < 0) || (shot.x > right - r && shot.vx > 0);
  const upright = (shot.y < top + r && shot.vy < 0) || (shot.y > bottom - r && shot.vy > 0);
  if (!sideways && !upright) return false;
  if (shot.bounces-- <= 0) return true;
  if (sideways) shot.vx *= -1;
  if (upright) shot.vy *= -1;
  shot.done = [];
  world.events.push({ type: 'plateBounce', x: shot.x, y: shot.y });
  return false;
}

function land(world, shot) {
  shot.gone = true;
  world.events.push({ type: 'camShotLand', kind: shot.kind, x: shot.x, y: shot.y });
}

// A cannonball goes to whoever you were looking at: Cameron, or one of his boys
function pickGoal({ boss, cam }, p, look) {
  const off = (body) => Math.abs(angleDiff(angleTo(p, body), look));
  const boy = cam.boys.filter(canLaunch).sort((a, b) => off(a) - off(b))[0];
  return boy && off(boy) < off(boss) ? boy.id : 'cameron';
}

// Returns whether it got there.
function flyHome(world, shot) {
  const { boss, cam } = world;
  const S = C.shots[shot.kind];
  const boy = cam.boys.find((b) => b.id === shot.goal && canLaunch(b));
  const goal = boy ?? boss;
  const angle = angleTo(shot, goal);
  Object.assign(shot, { vx: Math.cos(angle) * C.reflectSpeed, vy: Math.sin(angle) * C.reflectSpeed });
  if (distance(shot, goal) > C.reflectSpeed * TICK + 9) return false;
  shot.gone = true;
  world.events.push({ type: 'camShotHit', kind: shot.kind, player: shot.by, x: goal.x, y: goal.y });
  if (boy) launchBoy(world, boy, angle, shot.by);
  else if (!outOfReach(boss)) {
    bruiseBoss(world, { damage: S.hitDamage, stagger: S.hitStagger, by: shot.by, angle });
    if (shot.kind === 'plate') breakGuard(world);
  }
  return true;
}
