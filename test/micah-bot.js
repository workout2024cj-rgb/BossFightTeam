// The bot's knowledge of Mi-Cuh's fights. `kit` is what bot.js shares, as in kj-bot.js.
import { CONFIG } from '../public/src/config.js';
import { bossSpeed } from '../public/src/sim/boss.js';
import { angleDiff, angleTo, distance, touches } from '../public/src/sim/geometry.js';
import { dueOf } from '../public/src/sim/micah/couple.js';
import { dashLane, kickArc, landing, purseSpot, roseSpot, sparkLane, spinSpot, stepSpot, swipeArc } from '../public/src/sim/micah/shapes.js';

const M = CONFIG.mi;
const A = M.attacks;
const RING_SPEED = CONFIG.boss.attacks.note.ringSpeed;
const REACH = 7;
const TURN = Math.PI * 2;

// Off to one side of a line, without ending up in the sparks of an earlier one
function offLine(p, lane, sparks) {
  const { left, right, top, bottom } = CONFIG.arena;
  let best = null;
  let bestCost = Infinity;
  for (const turn of [90, -90, 60, -60, 120, -120]) {
    const angle = lane.angle + (turn * Math.PI) / 180;
    let cost = Math.abs(Math.abs(turn) - 90) / 10;
    for (const far of [22, 34, 46, 58]) {
      const [x, y] = [p.x + Math.cos(angle) * far, p.y + Math.sin(angle) * far];
      if (x < left + 5 || x > right - 5 || y < top + 5 || y > bottom - 5) cost += 8;
      if (touches(lane, x, y, 5)) cost += far > 30 ? 20 : 3;
      if (sparks.some((s) => touches(sparkLane(s), x, y, 6))) cost += 12;
    }
    if (cost < bestCost) [best, bestCost] = [angle, cost];
  }
  return best;
}

export function playMicah(world, p, kit) {
  const { input, go, act, reacts, once, wayOut, sidestep, pacifist, holdHeavy } = kit;
  const { boss: b, mi } = world;
  if (b.state === 'wake') return act('bow');
  const a = b.attack;
  const { gf } = mi;
  const gap = distance(p, b);
  const free = p.state === 'move' || p.state === 'light';
  const speed = bossSpeed(b);
  const left = a?.windup ? (a.windup - a.time) / speed : Infinity;

  if (!pacifist && world.slowTicks && p.rush && !b.air && !b.encore?.length && a?.name !== 'sit' && reacts(b.usedAt, `rush${b.attackCount}`)) {
    return p.state === 'rush' && p.stateTicks < p.swing.cancelTicks || p.buffer ? input : act('light');
  }

  // Orange: wait for it, then parry
  let watching = false;
  const orange = (until, threat, key) => {
    if (until < -0.02 || until > 0.35) return false;
    if (until < 0.07 && reacts(threat, key) && once(threat, `parry ${key}`)) return true;
    watching = true;
    return false;
  };
  // Seconds until something that comes along a line gets here
  const arrival = (pace, halfWidth, wait) => Math.max(0, wait + (gap - halfWidth - 4) / (pace * speed));
  const windup = a?.phase === 'windup';
  if (windup && a.name === 'backkick' && touches(kickArc(b), p.x, p.y, 6) && orange(left, a, `kick${a.index}`)) return act('parry');
  if (windup && a.name === 'phrase' && a.steps[a.index] === 'parry' && touches(stepSpot(b), p.x, p.y, 8) && orange(left, a, `step${a.index}`)) return act('parry');
  if (a?.name === 'kickflip' && a.locked && a.left > 0 && touches(dashLane(b), p.x, p.y, 5) && orange(arrival(A.kickflip.speed, A.kickflip.halfWidth, windup ? left : 0), a, `flip${a.index}`)) return act('parry');
  if (a?.name === 'fetch') {
    const { lock, wait, halfWidth, back } = A.fetch;
    if ((windup && left < lock || a.way === 'out') && touches(dashLane(b), p.x, p.y, 5) && orange(arrival(A.fetch.speed, halfWidth, windup ? left : 0), a, `out${a.index}`)) return act('parry');
    if (['hang', 'back'].includes(a.way)) {
      const lane = { kind: 'lane', x: b.x, y: b.y, angle: angleTo(b, gf), length: Math.max(0, distance(b, gf) - 20), halfWidth };
      if (touches(lane, p.x, p.y, 5) && orange(arrival(back, halfWidth, a.way === 'hang' ? (wait - a.time) / speed : 0), a, `back${a.index}`)) return act('parry');
    }
  }
  if (a?.name === 'both' && !a.did.includes('him') && touches(swipeArc(b), p.x, p.y, 6) && orange((dueOf(a).him - a.time) / speed, a, `him${a.index}`)) return act('parry');
  if (a?.name === 'beam') {
    // How far the light still has to turn to reach him
    const turn = ((angleTo(b, p) - a.angle) * a.spin % TURN + TURN) % TURN - Math.asin(Math.min(1, (A.beam.halfWidth + 5) / Math.max(gap, 12)));
    const until = (windup ? left : 0) + turn / (A.beam.spin * speed);
    if (turn > -0.1 && turn < A.beam.sweep - (a.turned || 0) && orange(until, a, `beam${a.index}`)) return act('parry');
  }
  for (const shot of mi.shots) {
    if (shot.state !== 'out') continue;
    const pace = Math.hypot(shot.vx, shot.vy);
    const aside = Math.abs((p.x - shot.x) * shot.vy - (p.y - shot.y) * shot.vx) / pace;
    if ((p.x - shot.x) * shot.vx + (p.y - shot.y) * shot.vy <= 0 || aside > shot.radius + 5) continue;
    const until = (distance(p, shot) - shot.radius - 4) / pace;
    if (M.shots[shot.kind].parryable) { if (orange(until, shot, 'shot')) return act('parry'); } else if (until < 0.4 && reacts(shot)) { go(sidestep(p, shot, Math.PI / 2)); return until < 0.08 ? act('roll') : input; }
  }

  // Red lines: aside, with a roll at the last moment
  if (['stampede', 'grind', 'glide'].includes(a?.name) && a.locked && a.left > 0) {
    const lane = dashLane(b);
    if (touches(lane, p.x, p.y, 8) && reacts(a, `dash${a.index}`)) {
      go(offLine(p, lane, mi.sparks) ?? sidestep(p, lane, Math.PI / 2));
      if (arrival(A[a.name].speed, lane.halfWidth, windup ? left : 0) < 0.12 && once(a, `dash${a.index}`)) return act('roll');
      return input;
    }
  }
  // The leash comes round. Roll into it.
  if (a?.name === 'leash') {
    const away = distance(p, gf);
    const turn = ((angleTo(gf, p) - a.at) * a.spin % TURN + TURN) % TURN;
    const until = (windup ? left : 0) + (turn - 10 / Math.max(away, 10)) / (A.leash.spin * speed);
    const round = Math.floor((a.turned + turn) / TURN);
    if (away < M.leashLength + 22 && until < 0.1 && a.turned + turn < a.turns * TURN && reacts(a, `leash${round}`)) {
      go(angleTo(gf, p) - a.spin * Math.PI / 2);
      if (once(a, `leash${round}`)) return act('roll');
      return input;
    }
  }

  const reds = [];
  const red = (shape, until, threat, key) => { if (until > -0.05) reds.push({ shape, until, threat, key }); };
  if (windup && a.name === 'ollie') red(landing(b), left, a, `ollie${a.index}`);
  if (windup && a.name === 'phrase' && a.steps[a.index] === 'dodge') red(stepSpot(b), left, a, `step${a.index}`);
  if (a?.name === 'both' && !a.did.includes('her')) red(purseSpot(b), (dueOf(a).her - a.time) / speed, a, `purse${a.index}`);
  if (a?.name === 'pirouette') red({ ...spinSpot(b), radius: A.pirouette.radius + 26 }, 0.3, a, 'spin');
  for (const rose of mi.roses) if (rose.bomb) red(roseSpot(rose), M.roses.air + M.roses.fuse - rose.time, rose, 'rose');
  for (const spark of mi.sparks) if (spark.time < M.spark.life - 0.15) red(sparkLane(spark), 0.2, spark, 'spark');

  if (a?.call === 'haw' && gap < 40 && left < 0.05 && reacts(a, `haw${a.index}`) && once(a, `haw${a.index}`)) { go(angleTo(p, b)); return act('roll'); }
  for (const ring of world.rings) {
    const until = (distance(p, ring) - ring.radius) / RING_SPEED;
    if (until > 0 && until < 0.1 && reacts(ring)) { go(sidestep(p, ring, 0)); return act('roll'); }
  }
  const near = reds.filter((r) => touches(r.shape, p.x, p.y, REACH) && reacts(r.threat, r.key));
  if (near.length && !(watching && near.every((r) => r.until > 0.5))) {
    const out = wayOut(p, near.map((r) => r.shape), b);
    const timed = near.filter((r) => r.key !== 'spark' && r.key !== 'spin').map((r) => r.until);
    const soon = Math.min(9, ...timed);
    if (out) { go(out.angle); return soon < 0.13 && soon > 0 ? act('roll') : input; }
  }
  if (watching) return input;

  if (!pacifist && ((p.item === 'pizza' && p.hp <= 70) || p.item === 'preworkout' || (p.item === 'airhorn' && windup)) && p.state === 'move' && reacts(a ?? b, 'item')) return act('item');

  const friend = world.players.filter((q) => q !== p && q.state === 'dead').sort((q, r) => distance(p, q) - distance(p, r))[0];
  if (friend && p.state === 'revive') return input;
  if (friend && !world.players.some((q) => q !== p && q.state === 'revive')) {
    if (distance(p, friend) < CONFIG.coop.revive.reach - 6) return act('bow');
    go(angleTo(p, friend));
    return input;
  }
  if (pacifist) return input;
  if (p.counterTicks && !b.air && !b.encore?.length && gap < 150 && a?.name !== 'sit' && reacts(b.usedAt, `counter${b.attackCount}`)) return act('light');

  if (a?.name === 'sit' && mi.carrot?.state === 'lying') { go(angleTo(p, mi.carrot)); return input; }

  const quiet = !mi.shots.some((s) => s.state === 'out') && !world.rings.length;
  const down = ['kneel', 'downed', 'crashed', 'tangled', 'eat', 'bow'].includes(b.state) || b.stunned;
  const opening = b.state === 'recover' && !b.chained ? b.wait - b.time : 0;
  if (p.hp <= 50 && p.heals && p.state === 'move' && (opening > 1.05 || b.state === 'argue' || down && b.state !== 'recover' && b.state !== 'bow' || a?.phase === 'show' && a.time < 0.5)) return act('heal');

  const treat = [...world.roses.filter(() => p.hp < 95), ...(world.item && !p.item ? [world.item] : [])]
    .filter((r) => r.life - r.time > distance(p, r) / 92).sort((r, s) => distance(p, r) - distance(p, s))[0];
  if (treat && quiet && b.state !== 'attack' && !down && p.state === 'move') { go(angleTo(p, treat)); return input; }

  if (b.air || b.encore?.length) { if (gap < 60) go(wayOut(p, [{ kind: 'circle', x: b.x, y: b.y, radius: 60 }], b)?.angle ?? 0); return input; }
  // The one who is about to get jealous, or simply the nearer one
  const her = gf && !b.criticalReady && (mi.ignored.her > mi.ignored.him + 60 || distance(p, gf) < gap - 20 && mi.ignored.him < 120);
  const prey = her ? gf : b;
  const far = distance(p, prey);
  input.aim = { x: prey.x, y: prey.y };
  const open = down || b.state === 'argue' || opening > 0.3;
  if (far > 38) go(angleTo(p, prey), open || far > 80 ? 1 : 0);
  // The donkey guards his front only
  if (a?.name === 'sit' && Math.abs(angleDiff(angleTo(b, p), a.angle)) < A.sit.guard) return input;
  if (open && far < 46 && p.state !== 'charge') {
    if (b.criticalReady && p.stamina >= 30) { holdHeavy(2); return act('heavy'); }
    if (p.stamina >= 40 && free) return act('light');
  }
  return input;
}
