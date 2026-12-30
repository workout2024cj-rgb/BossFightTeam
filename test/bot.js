// A simple player for full-fight tests. `skill` is the chance that it reacts to an attack.
import { CONFIG } from '../public/src/config.js';
import { bossSpeed } from '../public/src/sim/boss.js';
import { micArc, pounceSpot } from '../public/src/sim/attacks.js';
import { angleTo, distance, touches } from '../public/src/sim/geometry.js';

const A = CONFIG.boss.attacks;

// The direction whose spot 24 px away is furthest from every circle, wall and Cameron.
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

    let watching = false; // standing still for a swing that is about to land
    if (a?.name === 'mic' && a.phase === 'windup' && touches(micArc(b), p.x, p.y, 6)) {
      const left = (a.windup - a.time) / bossSpeed(b);
      if (left < 0.07 && a[`parried${id}`] !== a.index && reacts(a, `swing${a.index}`)) { a[`parried${id}`] = a.index; return act('parry'); }
      watching = left < 0.4;
    }
    for (const cat of world.cats) {
      if (cat.state === 'aim' && cat.time > CONFIG.cat.aim - 0.05 && distance(p, cat) < 40 && reacts(cat, cat.done)) return act('parry');
      if (cat.state === 'leap' && distance(p, cat) < 32 && distance(p, cat) > 18 && reacts(cat, 'leap')) return act('parry');
    }
    if (watching) return input;
    for (const ring of world.rings) {
      const until = (Math.hypot(p.x - ring.x, p.y - ring.y) - ring.radius) / A.note.ringSpeed;
      if (until > 0 && until < 0.1 && reacts(ring)) { go(sidestep(p, ring, b.enraged ? Math.PI / 2 : 0)); return act('roll'); }
    }
    const bag = world.sandbags.find((k) => distance(p, k) < k.radius + 8);
    if (a?.name === 'entrance') {
      if (bag && !a.locked && reacts(bag)) { go(escape(world, p)); return input; }
      go(sidestep(p, b, Math.PI / 2));
      const arrives = (gap - A.entrance.halfWidth) / (A.entrance.speed * bossSpeed(b)) + (a.phase === 'windup' ? (a.windup - a.time) / bossSpeed(b) : 0);
      if (a.locked && arrives < 0.12 && !a[`rolled${id}`] && reacts(a)) { a[`rolled${id}`] = true; return act('roll'); }
      return input;
    }
    if (a?.name === 'pounce' && touches(pounceSpot(b), p.x, p.y, 8) && reacts(a, `leap${a.index}`)) {
      go(sidestep(p, b, Math.PI / 2));
      const left = a.phase === 'windup' ? (a.windup - a.time) / bossSpeed(b) + A.pounce.air : A.pounce.air - a.time;
      return left < 0.2 ? act('roll') : input;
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
    if (close && gap < 40 && !a[`rolled${id}`] && reacts(a)) { a[`rolled${id}`] = true; go(toBoss); return act('roll'); }
    if (bag && reacts(bag)) { go(escape(world, p)); return input; }

    // Stay lit. Each second or so is a new chance to stop paying attention.
    const light = world.spotlight;
    if (light) {
      const second = Math.floor(light.time / 1.2);
      const margin = distance(p, light) - light.radius;
      if (margin > -14 && reacts(light, second)) { go(angleTo(p, light)); return input; }
      const heckles = !pacifist && reacts(light, 'heckle') && a?.phase === 'active' && margin < -8 && p.stamina >= 20;
      if (heckles && gap < 46 && (p.state === 'move' || p.state === 'light')) return act('light');
      return input;
    }
    if (world.rings.length && p.state === 'move') return input;

    const friend = world.players.filter((q) => q !== p && q.state === 'dead').sort((q, r) => distance(p, q) - distance(p, r))[0];
    if (friend && p.state === 'revive') return input;
    if (friend && !world.players.some((q) => q !== p && q.state === 'revive')) {
      if (distance(p, friend) < CONFIG.coop.revive.reach - 6) return act('bow');
      go(angleTo(p, friend));
      return input;
    }

    if (pacifist) { if (gap < 60) go(toBoss + Math.PI, 0.6); return input; }
    const offstage = b.state === 'fakeDeath' || b.state === 'encore';
    const opening = b.state === 'recover' && !b.chained ? b.wait - b.time : 0;
    const safe = opening > 1.05 || (b.state === 'kneel' || b.sitting && b.state === 'fetch') && b.time > 0.8 && b.time < 1.6;
    if (p.hp <= 60 && p.heals && (safe && p.hp <= 45 || offstage && b.time < 4)) return act('heal');

    const rose = world.roses.filter((r) => r.life - r.time > distance(p, r) / 92)
      .sort((r, s) => distance(p, r) - distance(p, s))[0];
    const calm = offstage || b.state === 'stalk' || b.state === 'recover' || a?.name === 'bingus';
    if (rose && calm && p.hp < 95 && p.state === 'move') { go(angleTo(p, rose)); return input; }
    if (offstage) return input;

    // Take a bow in the longest openings, when he is there to see it.
    if (safe && !p.bowCooldown && gap < 80 && p.state === 'move' && reacts(b.usedAt, `bow${b.attackCount}`)) return act('bow');

    const open = b.state === 'kneel' || b.state === 'fetch' || a?.name === 'protein' || a?.name === 'bingus' || (b.state === 'recover' && b.wait - b.time > 0.3) ||
      (a?.name === 'sandbags' && a.phase === 'active');
    if (gap > 40) go(toBoss, open || gap > 75 ? 1 : 0);
    if (open && gap < 46 && p.state !== 'charge') {
      if (b.state === 'kneel' && b.criticalReady && p.stamina >= 30) { holdHeavy = 2; return act('heavy'); }
      if (p.stamina >= 40 && (p.state === 'move' || p.state === 'light')) return act('light');
    }
    return input;
  };
}
