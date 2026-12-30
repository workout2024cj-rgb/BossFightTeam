// The bot's knowledge of KJ Lark's fights. `kit` is what bot.js shares: reacts, once, the input being built...
import { CONFIG } from '../public/src/config.js';
import { bossSpeed } from '../public/src/sim/boss.js';
import { angleTo, distance, touches } from '../public/src/sim/geometry.js';
import { blastSpot, keyStrip, kickArc, rideLane, sharkLane, stabLane, stompSpot, sweepArc, tackleLane } from '../public/src/sim/kj/shapes.js';

const K = CONFIG.kj;
const A = K.attacks;
const { arena } = CONFIG;
const RING_SPEED = CONFIG.boss.attacks.note.ringSpeed;

const REACH = 7; // room to leave around a marker

// How far to walk sideways so that no key ever strikes where he is by then. Null when it is too late for that.
function quietKey(keys, p) {
  const safe = (dx) => keys.every((key) => {
    const strip = keyStrip(key);
    const x = p.x + Math.sign(dx) * Math.min(Math.abs(dx), Math.max(0, key.warning - key.time - 0.05) * 88);
    return Math.abs(x - strip.x) > strip.halfWidth + 5;
  });
  for (let far = 0; far < 130; far += 4) {
    for (const dx of [far, -far]) if (p.x + dx > arena.left + 6 && p.x + dx < arena.right - 6 && safe(dx)) return dx;
  }
  return null;
}

export function playLark(world, p, kit) {
  const { input, go, act, reacts, once, wayOut, sidestep, pacifist, holdHeavy } = kit;
  const { boss: b, kj } = world;
  const a = b.attack;
  const gap = distance(p, b);
  const free = p.state === 'move' || p.state === 'light';
  const left = a?.windup ? (a.windup - a.time) / bossSpeed(b) : Infinity;

  // Bullet time: straight back in, one cut after the other
  if (!pacifist && world.slowTicks && p.rush && !b.perched && !b.armored && reacts(b.usedAt, `rush${b.attackCount}`)) {
    return p.state === 'rush' && p.stateTicks < p.swing.cancelTicks || p.buffer ? input : act('light');
  }

  // Orange: wait for it, then parry
  let watching = false;
  const orange = (until, threat, key) => {
    if (until < 0 || until > 0.35) return false;
    if (until < 0.07 && reacts(threat, key) && once(threat, `parry ${key}`)) return true;
    watching = true;
    return false;
  };
  if (a?.phase === 'windup' && a.name === 'kick' && !a.punt && touches(kickArc(b), p.x, p.y, 6) && orange(left, a, `kick${a.index}`)) return act('parry');
  for (const m of kj.minions) {
    if (m.state === 'aim' && touches(stabLane(m), p.x, p.y, 6) && orange(K.minion.aim - m.time, m, 'aim')) return act('parry');
  }
  for (const shot of kj.shots) {
    if (shot.state !== 'out') continue;
    const speed = Math.hypot(shot.vx, shot.vy);
    const far = distance(p, shot);
    const aside = Math.abs((p.x - shot.x) * shot.vy - (p.y - shot.y) * shot.vx) / speed;
    const closing = (p.x - shot.x) * shot.vx + (p.y - shot.y) * shot.vy;
    if (closing <= 0 || aside > shot.radius + 5) continue;
    if (orange((far - shot.radius - 4) / speed, shot, `${shot.bounces}`)) return act('parry');
  }

  if (a?.name === 'tackle' && a.locked && a.left) {
    const lane = tackleLane(b);
    const until = (a.phase === 'windup' ? left : 0) + (gap - A.tackle.halfWidth - 4) / (A.tackle.speed * bossSpeed(b));
    if (touches(lane, p.x, p.y, 5) && orange(Math.max(0, until), a, 'tackle')) return act('parry');
  }

  // Charges: aside, with a roll at the last moment
  const { shark } = kj;
  if (kj.keys.length && reacts(kj.keys[0], 'keys')) {
    const goal = quietKey(kj.keys, p);
    const mine = kj.keys.find((k) => touches(keyStrip(k), p.x, p.y, 5) && k.warning - k.time < 0.1);
    if (goal === null && mine && p.state !== 'roll') {
      const next = kj.keys.find((k) => k.index === mine.index + 1); // roll to where it has already struck
      go(next || p.x > arena.right - 60 ? Math.PI : 0);
      return act('roll');
    }
    if (goal) go(goal > 0 ? 0 : Math.PI);
    if (goal) return watching && !kj.keys.some((k) => k.warning - k.time < 0.5) ? { ...input, move: { x: 0, y: 0 } } : input;
  }
  const charge = a?.name === 'ride' && a.locked && a.left > 0 ? { lane: rideLane(b), speed: A.ride.speed * bossSpeed(b), wait: a.phase === 'windup' ? left : 0, key: `ride${a.index}` } :
    shark?.state === 'warn' && a?.name === 'shark' ? { lane: sharkLane(shark), speed: A.shark.speed, wait: left, key: `shark${a.index}` } :
      shark?.state === 'charge' && !shark.by ? { lane: { ...sharkLane(shark), x: shark.x, y: shark.y, length: shark.left }, speed: A.shark.speed, wait: 0, key: `shark${a?.index}` } : null;
  if (charge && touches(charge.lane, p.x, p.y, 8) && reacts(a ?? shark, charge.key)) {
    const arrives = charge.wait + (Math.hypot(p.x - charge.lane.x, p.y - charge.lane.y) - charge.lane.halfWidth) / charge.speed;
    go(sidestep(p, charge.lane, Math.PI / 2));
    if (arrives < 0.12 && once(a ?? shark, charge.key)) return act('roll');
    return input;
  }

  // Red: out of the marker on foot, or with a roll when it gets tight
  const reds = [];
  const red = (shape, until, threat, key) => { if (until > -0.05) reds.push({ shape, until, threat, key }); };
  if (a?.phase === 'windup' && a.name === 'stomp') red(stompSpot(b), left, a, `stomp${a.index}`);
  if (a?.phase === 'windup' && a.name === 'sweep') red(sweepArc(b), left, a, `sweep${a.index}`);
  for (const g of kj.grenades) red(blastSpot(g), g.air + g.fuse - g.time, g, 'blast');
  const ringSoon = gap < 40 && (a?.name === 'pushups' || a?.name === 'stomp') && left < 0.05;
  if (ringSoon && reacts(a, `up${a.index}`) && once(a, `up${a.index}`)) { go(angleTo(p, b)); return act('roll'); }
  for (const ring of world.rings) {
    const until = (distance(p, ring) - ring.radius) / RING_SPEED;
    if (until > 0 && until < 0.1 && reacts(ring)) { go(sidestep(p, ring, 0)); return act('roll'); }
  }
  const near = reds.filter((r) => touches(r.shape, p.x, p.y, REACH) && reacts(r.threat, r.key));
  if (near.length && !(watching && near.every((r) => r.until > 0.5))) {
    const out = wayOut(p, near.map((r) => r.shape), b);
    const soon = Math.min(...near.map((r) => r.until));
    if (out) {
      go(out.angle);
      return soon < 0.13 && soon > 0 ? act('roll') : input;
    }
  }
  if (watching) return input;

  if (!pacifist && ((p.item === 'pizza' && p.hp <= 70) || p.item === 'preworkout' || (p.item === 'airhorn' && (b.perched || a?.phase === 'windup'))) &&
    p.state === 'move' && reacts(a ?? b, 'item')) return act('item');

  const friend = world.players.filter((q) => q !== p && q.state === 'dead').sort((q, r) => distance(p, q) - distance(p, r))[0];
  if (friend && p.state === 'revive') return input;
  if (friend && !world.players.some((q) => q !== p && q.state === 'revive')) {
    if (distance(p, friend) < CONFIG.coop.revive.reach - 6) return act('bow');
    go(angleTo(p, friend));
    return input;
  }
  if (b.state === 'santa') return act('bow');
  if (pacifist) return input;
  if (p.counterTicks && !b.perched && !b.armored && gap < 150 && reacts(b.usedAt, `counter${b.attackCount}`)) return act('light');

  // Whatever is flying about, he can always shoot
  if (b.armored) {
    const stranded = shark && ['flop', 'gone'].includes(shark.state) && !shark.whacked && p.stamina > 30;
    const blaster = !p.gel && kj.blasters.slice().sort((x, y) => distance(p, x) - distance(p, y))[0];
    if (stranded && distance(p, shark) < 110 && !world.rings.length && b.state !== 'attack') {
      input.aim = { x: shark.x, y: shark.y };
      if (distance(p, shark) > 32) go(angleTo(p, shark));
      else if (free) return act('light');
      return input;
    }
    if (p.hp <= 50 && p.heals && p.state === 'move' && (b.state === 'recover' && b.wait - b.time > 1.05)) return act('heal');
    if (blaster) go(angleTo(p, blaster));
    else if (p.gel) {
      if (gap > 130) go(angleTo(p, b));
      else if (gap < 70) go(wayOut(p, [{ kind: 'circle', x: b.x, y: b.y, radius: 70 }], b)?.angle ?? 0);
      if (p.state === 'move' && !p.burst && reacts(b.usedAt, `shoot${b.attackCount}`)) return act('light');
      return input;
    }
    if (blaster) return input;
  }

  const quiet = !kj.shots.some((s) => s.state === 'out') && !kj.cannons.length && !world.rings.length;
  const down = b.state === 'kneel' || b.state === 'downed';
  const opening = b.state === 'recover' && !b.chained ? b.wait - b.time : 0;
  if (p.hp <= 50 && p.heals && p.state === 'move' && (opening > 1.05 || down && b.time > 0.6 || b.state === 'climb' || b.state === 'mount' || quiet && b.perched && kj.minions.every((m) => distance(m, p) > 80))) return act('heal');

  const calm = quiet && b.state !== 'attack' && !down;
  const treat = [...world.roses.filter(() => p.hp < 95), ...(world.item && !p.item ? [world.item] : [])]
    .filter((r) => r.life - r.time > distance(p, r) / 92).sort((r, s) => distance(p, r) - distance(p, s))[0];
  if (treat && calm && p.state === 'move') { go(angleTo(p, treat)); return input; }

  // Whoever is small and close gets it first
  const minion = kj.minions.filter((m) => m.state !== 'flee').sort((m, n) => distance(p, m) - distance(p, n))[0];
  if (minion && distance(p, minion) < 44 && !down && p.stamina >= 25 && p.state === 'move') {
    input.aim = { x: minion.x, y: minion.y };
    return act('light');
  }

  if (b.piano) { // the middle of the room is the best place to see everything coming
    const spot = { x: 240, y: 170 };
    if (distance(p, spot) > 30) go(angleTo(p, spot));
    return input;
  }
  if (b.perched) {
    const spot = { x: K.balcony.x, y: arena.top + 12 };
    input.aim = { x: p.x, y: arena.top - 10 };
    if (distance(p, spot) > 14) go(angleTo(p, spot));
    else if (p.stamina >= 45 && free) return act('light');
    return input;
  }

  const open = down || b.state === 'recover' && b.wait - b.time > 0.3;
  if (gap > 38) go(angleTo(p, b), open || gap > 80 ? 1 : 0);
  if (open && gap < 46 && p.state !== 'charge') {
    if (b.criticalReady && p.stamina >= 30) { holdHeavy(2); return act('heavy'); }
    if (p.stamina >= 40 && free) return act('light');
  }
  return input;
}
