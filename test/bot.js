// A simple player for full-fight tests. `skill` is the chance that it reacts to an attack.
import { CONFIG } from '../public/src/config.js';
import { bossSpeed } from '../public/src/sim/boss.js';
import { beamLane, digSpot, flexSpot, lagSpot, micArc, pounceSpot, teaStreams } from '../public/src/sim/attacks.js';
import { angleDiff, angleTo, distance, touches } from '../public/src/sim/geometry.js';
import { playCameron } from './cameron-bot.js';
import { playLark } from './kj-bot.js';
import { playMicah } from './micah-bot.js';

const A = CONFIG.boss.attacks;

// The direction whose spot 24 px away is furthest from every circle, every wall and him.
function escape(world, p) {
  const { left, right, top, bottom } = CONFIG.arena;
  let best = 0;
  let bestRoom = -Infinity;
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const spot = { x: p.x + Math.cos(angle) * 24, y: p.y + Math.sin(angle) * 24 };
    const room = Math.min(spot.x - left + 10, right - spot.x + 10, spot.y - top + 10, bottom - spot.y + 10,
      distance(spot, world.boss), ...world.sandbags.map((k) => distance(spot, k)));
    if (room > bestRoom) [best, bestRoom] = [angle, room];
  }
  return best;
}

// The shortest way out of all these shapes, as a direction. Null when he is clear of them.
function wayOut(p, shapes, boss, margin = 7) {
  const { left, right, top, bottom } = CONFIG.arena;
  const clear = (x, y) => shapes.every((s) => !touches(s, x, y, margin));
  if (clear(p.x, p.y)) return null;
  for (let far = 8; far <= 96; far += 8) {
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const x = p.x + Math.cos(angle) * far;
      const y = p.y + Math.sin(angle) * far;
      const free = x > left + 6 && x < right - 6 && y > top + 6 && y < bottom - 6 && Math.hypot(x - boss.x, y - boss.y) > 20;
      if (free && clear(x, y)) return { angle, far };
    }
  }
  return { angle: angleTo(boss, p), far: 96 };
}

// Which parryable circle is about to go off round him, and which swing of it
const swipe = (b) => ({ mic: micArc, lag: lagSpot, flex: flexSpot })[b.attack?.name]?.(b);

// Rolls off at `turn` from the direction of a threat, to whichever side has more floor.
function sidestep(p, threat, turn) {
  const { left, right, top, bottom } = CONFIG.arena;
  const room = (angle) => {
    const x = p.x + Math.cos(angle) * 60;
    const y = p.y + Math.sin(angle) * 60;
    return Math.min(0, x - left, right - x, y - top, bottom - y);
  };
  const toward = angleTo(p, threat);
  return room(toward + turn) >= room(toward - turn) ? toward + turn : toward - turn;
}

// A pacifist only defends itself, which shows whether an attack can be avoided at all.
export function createBot(skill, rand, { pacifist = false, id = 'p1' } = {}) {
  const decisions = new WeakMap(); // one decision per threat
  const reacts = (threat, key = '') => {
    if (!decisions.has(threat)) decisions.set(threat, {});
    return (decisions.get(threat)[key] ??= rand() < skill);
  };
  // True the first time only
  const once = (threat, key) => {
    if (!decisions.has(threat)) decisions.set(threat, {});
    const seen = decisions.get(threat);
    return !seen[`once ${key}`] && (seen[`once ${key}`] = true);
  };
  let holdHeavy = 0;

  return (world) => {
    const p = world.players.find((q) => q.id === id);
    if (!p) return null;
    const b = world.boss;
    const a = b.attack;
    const input = { move: { x: 0, y: 0 }, aim: { x: b.x, y: b.y }, press: [], hold: { heavy: holdHeavy-- > 0 } };
    const go = (angle, s = 1) => { input.move = { x: Math.cos(angle) * s, y: Math.sin(angle) * s }; };
    const act = (name) => { input.press.push(name); return input; };
    const gap = distance(p, b);
    const toBoss = angleTo(p, b);

    if (world.kj) return playLark(world, p, { input, go, act, reacts, once, wayOut, sidestep, pacifist, holdHeavy: (ticks) => { holdHeavy = ticks; } });
    if (world.mi) return playMicah(world, p, { input, go, act, reacts, once, wayOut, sidestep, pacifist, holdHeavy: (ticks) => { holdHeavy = ticks; } });
    if (world.cam) return playCameron(world, p, { input, go, act, reacts, once, wayOut, sidestep, pacifist, holdHeavy: (ticks) => { holdHeavy = ticks; } });

    // Bullet time: straight back in, one cut after the other
    if (!pacifist && world.slowTicks && p.rush && reacts(b.usedAt, `rush${b.attackCount}`)) return p.state === 'rush' && p.stateTicks < p.swing.cancelTicks || p.buffer ? input : act('light');
    let watching = false; // standing still for a swing that is about to land
    if (a?.phase === 'windup' && swipe(b) && touches(swipe(b), p.x, p.y, 6)) {
      const left = (a.windup - a.time) / bossSpeed(b);
      if (left < 0.07 && reacts(a, `swing${a.index}`) && once(a, `swing${a.index}`)) return act('parry');
      watching = left < 0.4;
    }
    for (const cat of world.cats) {
      if (cat.state === 'aim' && cat.time > CONFIG.cat.aim - 0.05 && distance(p, cat) < 40 && reacts(cat, cat.done)) return act('parry');
      if (cat.state === 'leap' && distance(p, cat) < 32 && distance(p, cat) > 18 && reacts(cat, 'leap')) return act('parry');
    }
    for (const fan of world.fans) {
      const closing = ((p.x - fan.x) * fan.vx + (p.y - fan.y) * fan.vy) / distance(p, fan);
      const until = (distance(p, fan) - A.fans.radius - 4) / Math.max(1, closing);
      if (fan.state === 'reflected' || closing < 80 || until > 0.35) continue;
      if (until < 0.07 && reacts(fan, fan.state)) return act('parry');
      watching = true;
    }
    if (watching) return input;
    const airhorn = p.item === 'airhorn' && a?.phase === 'windup' && ['slam', 'cans', 'moon', 'tea', 'note', 'photo', 'sandbags'].includes(a.name);
    const pizza = p.item === 'pizza' && p.hp <= 70;
    if (!pacifist && (airhorn || pizza || p.item === 'preworkout') && p.state === 'move' && reacts(a ?? b, 'item')) return act('item');
    for (const ring of world.rings) {
      const until = (Math.hypot(p.x - ring.x, p.y - ring.y) - ring.radius) / A.note.ringSpeed;
      if (until > 0 && until < 0.1 && reacts(ring)) { go(sidestep(p, ring, b.enraged ? Math.PI / 2 : 0)); return act('roll'); }
    }
    const bag = world.sandbags.find((k) => distance(p, k) < k.radius + 8);
    if (a?.name === 'entrance') {
      if (bag && !a.locked && reacts(bag)) { go(escape(world, p)); return input; }
      go(sidestep(p, b, Math.PI / 2));
      const arrives = (gap - A.entrance.halfWidth) / (A.entrance.speed * bossSpeed(b)) + (a.phase === 'windup' ? (a.windup - a.time) / bossSpeed(b) : 0);
      if (a.locked && arrives < 0.12 && reacts(a) && once(a, 'roll')) return act('roll');
      return input;
    }
    if (a?.name === 'pounce' && touches(pounceSpot(b), p.x, p.y, 8) && reacts(a, `leap${a.index}`)) {
      go(sidestep(p, b, Math.PI / 2));
      const left = a.phase === 'windup' ? (a.windup - a.time) / bossSpeed(b) + A.pounce.air : A.pounce.air - a.time;
      return left < 0.2 ? act('roll') : input;
    }
    // Out of a marker on foot, or with a roll when it gets tight
    const leave = (shapes, left, threat, key) => {
      const out = wayOut(p, shapes, b);
      if (!out || !reacts(threat, key)) return false;
      go(out.angle);
      if (left < 0.13) act('roll');
      return true;
    };
    // Cracks that have not reached him yet, the soonest fan first
    const arrival = (k) => k.warning - k.time + ((Math.hypot(p.x - k.x, p.y - k.y) + 12) / k.length) * k.travel;
    const cracks = world.cracks.filter((k) => arrival(k) > 0);
    const soonest = Math.min(...cracks.map((k) => k.warning - k.time));
    const wave = cracks.filter((k) => k.warning - k.time < soonest + 0.01);
    if (wave.length && leave(wave.map((k) => ({ kind: 'lane', ...k })), Math.min(...wave.map(arrival)) - 0.04, wave[0], 'wave')) return input;
    const cans = world.cans.filter((k) => k.air - k.time < 0.75);
    if (cans.length && leave(cans.map((k) => ({ kind: 'circle', ...k.to, radius: k.radius })), Math.min(...cans.filter((k) => distance(p, k.to) < k.radius + 8).map((k) => k.air - k.time)), cans[0])) return input;
    if (a?.name === 'dig') {
      if (a.phase === 'rise' && leave([digSpot(b)], a.left, a, `dig${a.index}`)) return input;
      if (b.under) return input;
    }
    let dangerIn = Infinity; // seconds until something sweeps over this spot
    if (world.beams.length) {
      dangerIn = Math.min(...world.beams.map((k) => ((p.x - k.x) * Math.sign(k.vx) - k.halfWidth - 6) / Math.abs(k.vx)).filter((t) => t > -0.6));
      const beam = world.beams.find((k) => (p.x - k.x) * k.vx > -8 && Math.abs(p.x - k.x) < k.halfWidth + 14);
      const ahead = Math.sign(world.beams[0].vx);
      const left = world.beams[0].warning - world.beams[0].time;
      if (left > 0 && reacts(world.beams[0], 'gap')) {
        // Into the middle of the nearest gap that has floor on both sides
        const { left: west, right: east } = CONFIG.arena;
        const middles = world.beams.map((k) => k.x + k.vx * left + A.moon.spacing / 2).filter((x) => x > west + 30 && x < east - 30);
        const goal = middles.sort((x, y) => Math.abs(x - p.x) - Math.abs(y - p.x))[0];
        if (Math.abs(goal - p.x) > 6) { go(goal > p.x ? 0 : Math.PI); return input; }
      }
      if (beam && reacts(beam)) {
        const wall = ahead > 0 ? CONFIG.arena.right - p.x : p.x - CONFIG.arena.left;
        const blocked = Math.abs(p.y - b.y) < 20 && (b.x - p.x) * ahead > 0 && (b.x - p.x) * ahead < 42;
        if (wall < 30) {
          if (beam.time > beam.warning && Math.abs(p.x - beam.x) < beam.halfWidth + 9) { go(ahead > 0 ? Math.PI : 0); act('roll'); }
          return input;
        }
        go(ahead > 0 ? 0 : Math.PI);
        if (blocked) go(b.y > (CONFIG.arena.top + CONFIG.arena.bottom) / 2 ? -Math.PI / 2 : Math.PI / 2);
        return input;
      }
      if (world.beams.some((k) => touches(beamLane(k), p.x, p.y, 10))) { go(ahead > 0 ? Math.PI : 0); return input; }
    }
    if (a?.name === 'tea' && a.phase === 'windup') {
      if (leave(teaStreams(b), a.windup - a.time, a, 'start')) return input;
    } else if (a?.name === 'tea' && gap < A.tea.length + 10) {
      const speed = A.tea.spinSpeed * bossSpeed(b);
      // How far each stream still has to turn to reach him
      const turns = teaStreams(b).map((s) => ((angleDiff(toBoss + Math.PI, s.angle) * a.spin) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
      const near = Math.min(...turns);
      dangerIn = near / speed - (A.tea.halfWidth + 6) / (gap * speed);
      const room = Math.sin(Math.min(near, 1.5)) * gap - A.tea.halfWidth - 4;
      if (room < 18 && reacts(a, `stream${Math.floor((a.time * A.tea.spinSpeed * a.streams) / (Math.PI * 2))}`)) {
        const along = toBoss + Math.PI + a.spin * (Math.PI / 2);
        const goal = { x: p.x + Math.cos(along) * 12, y: p.y + Math.sin(along) * 12 };
        const { left, right, top, bottom } = CONFIG.arena;
        const walkable = gap * speed < 80 && goal.x > left + 6 && goal.x < right - 6 && goal.y > top + 6 && goal.y < bottom - 6;
        go(walkable ? along : along + Math.PI, walkable ? Math.min(1, ((gap * speed) / 92) * (near < Math.PI / a.streams ? 1.3 : 0.8)) : 1);
        if (!walkable) return room < 6 ? act('roll') : { ...input, move: { x: 0, y: 0 } };
        return input;
      }
    }
    if (world.frame && reacts(world.frame)) {
      if (distance(p, world.frame) > 12) { go(angleTo(p, world.frame)); return input; }
      if (gap < 46 && p.stamina >= 40 && (p.state === 'move' || p.state === 'light')) return act('light');
      return input;
    }
    if (world.ball?.state === 'lying' && ['stalk', 'recover', 'approach'].includes(b.state) && p.state === 'move' && b.wait - b.time < 1) {
      go(angleTo(p, world.ball));
      return input;
    }
    const close = a?.name === 'note' && a.phase === 'windup' && (a.windup - a.time) / bossSpeed(b) < 0.06;
    if (close && gap < 40 && reacts(a) && once(a, 'roll')) { go(toBoss); return act('roll'); }
    if (bag && reacts(bag)) { go(escape(world, p)); return input; }

    if (world.rings.length && p.state === 'move') return input;

    const friend = world.players.filter((q) => q !== p && q.state === 'dead').sort((q, r) => distance(p, q) - distance(p, r))[0];
    if (friend && p.state === 'revive') return input;
    if (friend && !world.players.some((q) => q !== p && q.state === 'revive')) {
      if (distance(p, friend) < CONFIG.coop.revive.reach - 6) return act('bow');
      go(angleTo(p, friend));
      return input;
    }

    if (!pacifist && p.counterTicks && !b.under && gap < 150 && reacts(b.usedAt, `counter${b.attackCount}`)) return act('light');

    if (pacifist) { if (gap < 60) go(toBoss + Math.PI, 0.6); return input; }
    const opening = b.state === 'recover' && !b.chained ? b.wait - b.time : 0;
    const safe = opening > 1.05 || (b.state === 'kneel' || b.sitting && b.state === 'fetch') && b.time > 0.8 && b.time < 1.6;
    if (p.hp <= 60 && p.heals && safe && p.hp <= 45) return act('heal');

    const rose = world.roses.filter((r) => r.life - r.time > distance(p, r) / 92)
      .sort((r, s) => distance(p, r) - distance(p, s))[0];
    const calm = b.state === 'stalk' || b.state === 'recover' || a?.name === 'bingus';
    if (rose && calm && p.hp < 95 && p.state === 'move') { go(angleTo(p, rose)); return input; }
    const { item } = world;
    if (item && !p.item && calm && p.state === 'move' && item.life - item.time > distance(p, item) / 92 && reacts(item)) { go(angleTo(p, item)); return input; }

    // Take a bow in the longest openings, when he is there to see it.
    if (safe && !p.bowCooldown && gap < 80 && p.state === 'move' && reacts(b.usedAt, `bow${b.attackCount}`)) return act('bow');

    const open = b.state === 'kneel' || b.state === 'fetch' || a?.name === 'protein' || a?.name === 'bingus' || (b.state === 'recover' && b.wait - b.time > 0.3) ||
      (['sandbags', 'cans', 'moon', 'tea'].includes(a?.name) && a.phase === 'active' && dangerIn > 0.75);
    if (gap > 40) go(toBoss, open || gap > 75 ? 1 : 0);
    if (open && gap < 46 && p.state !== 'charge') {
      if (b.state === 'kneel' && b.criticalReady && p.stamina >= 30) { holdHeavy = 2; return act('heavy'); }
      if (p.stamina >= 40 && (p.state === 'move' || p.state === 'light')) return act('light');
    }
    return input;
  };
}
