// The bot's knowledge of Cameron's fights. `kit` is what bot.js shares, as in kj-bot.js.
// It reads the same list of dangers as the markers on the floor.
import { CONFIG } from '../public/src/config.js';
import { angleDiff, angleTo, clamp, distance, touches } from '../public/src/sim/geometry.js';
import { absNow } from '../public/src/sim/cameron/abs.js';
import { canLaunch } from '../public/src/sim/cameron/boys.js';
import { dangers, halfBox, shadows } from '../public/src/sim/cameron/shapes.js';

const C = CONFIG.cam;
const A = C.attacks;
const B = C.boyAttacks;
const RING_SPEED = CONFIG.boss.attacks.note.ringSpeed;
const { arena } = CONFIG;
const TURN = Math.PI * 2;
const WALK = CONFIG.player.walkSpeed;

export function playCameron(world, p, kit) {
  const { input, go, act, reacts, once, wayOut, sidestep, pacifist, holdHeavy } = kit;
  const { boss: b, cam } = world;
  const a = b.attack;
  const gap = distance(p, b);
  const free = p.state === 'move' || p.state === 'light';
  const cancelled = cam.cancelled[p.id]?.move;

  if (!pacifist && world.slowTicks && p.rush && reacts(b.usedAt, `rush${b.attackCount}`)) {
    return p.state === 'rush' && p.stateTicks < p.swing.cancelTicks || p.buffer ? input : act('light');
  }

  // The picture: whatever he showed, in the same order
  if (cam.poses) {
    if (cam.poses.phase !== 'go' || !['windup', 'active'].includes(a.phase)) return input;
    const step = cam.poses.steps[cam.poses.index];
    if (a.phase === 'windup' && a.windup - a.time < 0.06 && reacts(a, `pose${cam.poses.index}`) && once(a, `pose${cam.poses.index}`)) return act(step === 'parry' ? 'parry' : 'roll');
    return input;
  }

  let watching = false;
  const orange = (until, threat, key) => {
    if (until < -0.02 || until > 0.35) return false;
    if (until < 0.07 && reacts(threat, key) && once(threat, `parry ${key}`)) return true;
    watching = true;
    return false;
  };
  const threatOf = (d) => (d.by === 'cameron' ? a : cam.boys.find((boy) => boy.id === d.by) ?? cam.cups.find((cup) => `cup${cup.id}` === d.id) ?? cam.comments.find((c) => `comment${c.id}` === d.id) ?? world);
  const marks = dangers(world).filter((d) => !d.thrown);
  const moving = ['charge', 'ride', 'spotme']; // it runs along its lane
  for (const d of marks) {
    if (d.color !== 'orange' || moving.includes(d.name) || d.left <= 0) continue;
    if (touches(d.shape, p.x, p.y, 6) && orange(d.left, threatOf(d), d.id)) return act('parry');
  }
  for (const boy of cam.boys) {
    if (boy.state === 'thrown' && boy.phase === 'fly' && touches({ kind: 'lane', x: boy.x, y: boy.y, angle: boy.angle, length: boy.left, halfWidth: A.spotme.halfWidth }, p.x, p.y, 4) &&
      orange((distance(p, boy) - A.spotme.halfWidth - 4) / A.spotme.speed, a ?? b, `spot${b.attackCount}`)) return act('parry');
  }
  for (const shot of cam.shots) {
    if (shot.state === 'reflected') continue;
    const pace = Math.hypot(shot.vx, shot.vy);
    if (pace < 1 || (p.x - shot.x) * shot.vx + (p.y - shot.y) * shot.vy <= 0) continue;
    const aside = Math.abs((p.x - shot.x) * shot.vy - (p.y - shot.y) * shot.vx) / pace;
    if (aside < shot.radius + 5 && orange((distance(p, shot) - shot.radius - 4) / pace, shot, `${shot.state}${shot.bounces}`)) return act('parry');
  }

  // Runners: off to the side, with a roll at the last moment
  for (const d of marks) {
    if (!['charge', 'ride'].includes(d.name) || !touches(d.shape, p.x, p.y, 7)) continue;
    const speed = d.name === 'ride' ? B.ride.speed : A.charge.speed;
    const until = d.left + Math.max(0, distance(p, d.shape) - d.shape.halfWidth - 4) / speed;
    if (until > 0.45 || !reacts(threatOf(d), d.id)) continue;
    go(sidestep(p, d.shape, Math.PI / 2));
    if (until < 0.12 && once(threatOf(d), `roll ${d.id}`)) return act('roll');
    return input;
  }
  // Right next to the barbell there is no time to see the ring coming
  if (a?.name === 'deadlift' && gap < 42 && a.windup - a.time < 0.05 && reacts(a, `slam${a.index}`) && once(a, `slam${a.index}`)) { go(angleTo(p, b)); return act('roll'); }
  for (const ring of world.rings) {
    const until = (distance(p, ring) - ring.radius) / RING_SPEED;
    if (until > 0 && until < 0.1 && reacts(ring) && once(ring, 'roll')) { go(sidestep(p, ring, gap > 60 ? 0.9 : Math.PI / 2)); return act('roll'); } // not straight at the next one
  }

  // FULL FLEX: into the nearest shadow
  if (a?.name === 'fullflex') {
    const shade = shadows(world).sort((s, t) => distance(p, s) - distance(p, t))[0];
    if (shade && reacts(a, 'shadow')) {
      const spot = { x: clamp(shade.x + Math.cos(shade.angle) * 26, arena.left + 8, arena.right - 8), y: clamp(shade.y + Math.sin(shade.angle) * 26, arena.top + 8, arena.bottom - 8) };
      if (distance(p, spot) > 4) go(angleTo(p, spot));
      return input;
    }
  }

  // Far Left: to the other half, from memory
  if (a?.name === 'left' && a.phase !== 'show' && reacts(a, `half${a.index}`)) {
    const side = a.arrows[a.index];
    if (touches(halfBox(side), p.x, p.y, 8)) {
      go({ left: 0, right: Math.PI, up: Math.PI / 2, down: -Math.PI / 2 }[side]);
      return a.phase === 'windup' && a.windup - a.time < 0.12 ? act('roll') : input;
    }
  }

  // Speech bubbles: to the gap, or straight through at the last moment
  const wall = cam.walls.filter((w) => (w.vx > 0 ? w.x < p.x + 6 : w.x + w.w > p.x - 6)).sort((v, w) => Math.abs(v.x - p.x) - Math.abs(w.x - p.x))[0];
  if (wall && reacts(wall)) {
    const far = (wall.vx > 0 ? p.x - wall.x - wall.w : wall.x - p.x) - 4;
    const until = far / A.hottake.speed + Math.max(0, A.hottake.warning - wall.time);
    const middle = (wall.gap.from + wall.gap.to) / 2;
    const off = Math.abs(p.y - middle) - (wall.gap.to - wall.gap.from) / 2 + 8;
    if (off > 0) {
      if (until < 0.07) { go(wall.vx > 0 ? Math.PI : 0); return act('roll'); }
      if (until < off / WALK + 0.7) { go(p.y < middle ? Math.PI / 2 : -Math.PI / 2); return input; }
    } else if (until < 0.6) return input;
  }

  // Red markers: out, on foot or with a roll
  const reds = marks.filter((d) => d.color === 'red' && !moving.includes(d.name) && !['fullflex', 'left', 'aura'].includes(d.name));
  const near = reds.filter((d) => touches(d.shape, p.x, p.y, 7) && reacts(threatOf(d), d.id.split('-')[0]));
  if (near.length && !(watching && near.every((d) => d.left > 0.5))) {
    const out = wayOut(p, reds.filter((d) => d.left < 1.1).map((d) => d.shape), b);
    const soon = Math.min(...near.map((d) => d.left));
    if (out) { go(out.angle); return soon < 0.13 ? act('roll') : input; }
  }
  // The aura: walk along with the beams, in the middle of two of them
  if (a?.name === 'aura' && reacts(a, `aura${Math.floor(a.time / 1.5)}`)) {
    const arc = TURN / a.arms;
    const mine = angleTo(b, p);
    const middle = a.beam + (Math.round((mine - a.beam - arc / 2) / arc) + 0.5) * arc; // of the gap he is in
    const off = angleDiff(middle + a.spin * 0.12, mine);
    const reach = Math.max(38, Math.min(70, gap));
    const goal = { x: b.x + Math.cos(mine + off) * reach, y: b.y + Math.sin(mine + off) * reach };
    const beam = marks.find((d) => touches(d.shape, p.x, p.y, 3));
    if (beam && a.phase === 'active') { go(mine - a.spin * Math.PI / 2); return act('roll'); }
    if (Math.abs(off) * gap > 7 || gap > 80) { go(angleTo(p, goal)); return input; }
  }
  if (watching) return input;

  if (!pacifist && ((p.item === 'pizza' && p.hp <= 70) || p.item === 'preworkout' || (p.item === 'airhorn' && a?.phase === 'windup')) && p.state === 'move' && reacts(a ?? b, 'item')) return act('item');

  const friend = world.players.filter((q) => q !== p && q.state === 'dead').sort((q, r) => distance(p, q) - distance(p, r))[0];
  if (friend && p.state === 'revive') return input;
  if (friend && !world.players.some((q) => q !== p && q.state === 'revive')) {
    if (distance(p, friend) < CONFIG.coop.revive.reach - 6) return act('bow');
    go(angleTo(p, friend));
    return input;
  }
  if (pacifist || b.state === 'ascend' || b.encore) return input;
  if (p.counterTicks && gap < 150 && reacts(b.usedAt, `counter${b.attackCount}`)) return act('light');

  const quiet = !cam.shots.some((s) => s.state !== 'reflected') && !world.rings.length && !cam.boys.some((boy) => ['windup', 'act'].includes(boy.state));
  const down = ['kneel', 'bow'].includes(b.state) || b.stunned;
  const opening = b.state === 'recover' && !b.chained ? b.wait - b.time : 0;
  if (p.hp <= 50 && p.heals && p.state === 'move' && cancelled !== 'heal' && quiet && (opening > 1.02 || (down && b.state === 'kneel') || (a?.phase === 'show' && a.time < 0.5))) return act('heal');

  const treat = world.item && !p.item && world.item.life - world.item.time > distance(p, world.item) / WALK ? world.item : null;
  if (treat && quiet && b.state !== 'attack' && !down && p.state === 'move') { go(angleTo(p, treat)); return input; }

  const abs = absNow(world);
  const close = (body, s = 1) => { if (distance(p, body) > 36) go(angleTo(p, body), s); };
  // A boy in reach: a heavy, from the side that sends him into Cameron
  const boy = cam.boys.filter((one) => canLaunch(one) && one.state !== 'act').sort((c, d) => distance(p, c) - distance(p, d))[0];
  if (boy && abs && (abs === 'all' || distance(p, boy) < 60) && cancelled !== 'heavy') {
    const angle = angleTo(b, boy);
    const from = { x: boy.x + Math.cos(angle) * 30, y: boy.y + Math.sin(angle) * 30 };
    input.aim = { x: boy.x, y: boy.y };
    const lined = Math.abs(angleDiff(angleTo(p, boy), angle + Math.PI)) < 0.9;
    if (distance(p, boy) < 44 && (lined || !reacts(b.usedAt, `line${b.attackCount}`)) && p.stamina >= 50 && p.state === 'move' && boy.state !== 'windup') { holdHeavy(2); return act('heavy'); }
    if (p.state === 'move') go(angleTo(p, lined ? boy : from), b.state === 'attack' ? 0.6 : 1);
    return input;
  }
  // Round him, to where the abs are not
  if (abs === 'front' && Math.abs(angleDiff(angleTo(b, p), b.facing)) < C.abs.guard + 0.15) {
    const side = Math.sign(angleDiff(angleTo(b, p), b.facing)) || 1;
    const on = angleTo(b, p) + side * 0.7;
    if (gap < 80 && b.state === 'stalk') go(angleTo(p, { x: b.x + Math.cos(on) * 34, y: b.y + Math.sin(on) * 34 }));
    else if (gap > 62) close(b, gap > 80 ? 1 : 0.4);
    return input;
  }
  const open = down || opening > 0.3 || (a?.name === 'left' && a.phase === 'show') || (abs === null && world.fight === 'daddy' && !a) || (world.fight === 'daddy' && abs === 'front');
  if (gap > 38) go(angleTo(p, b), open || gap > 80 ? 1 : 0);
  if (open && gap < 46 && p.state !== 'charge') {
    if (b.criticalReady && p.stamina >= 30 && cancelled !== 'heavy') { holdHeavy(2); return act('heavy'); }
    if (cancelled === 'light') { if (p.stamina >= 50 && free) { holdHeavy(2); return act('heavy'); } } else if (p.stamina >= 40 && free) return act('light');
  }
  return input;
}
