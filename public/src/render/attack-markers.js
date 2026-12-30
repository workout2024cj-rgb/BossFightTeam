// What Christian's own attacks leave on the floor: markers, puddles, cracks, moonlight and tea.

import { CONFIG } from '../config.js';
import { flexSpot } from '../sim/stages/alpha.js';
import { fanLanes, teaStreams } from '../sim/stages/bestie.js';
import { lagSpot } from '../sim/stages/chud.js';
import { digSpot } from '../sim/stages/wolf.js';
import { ORANGE, RED, tint } from './floor-paint.js';

const TWO_PI = Math.PI * 2;
const GOO = [47, 208, 122];
const MOON = [214, 228, 255];
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

// Energy drink. Sticky, but it never hurts, so it is neither orange nor red.
export function paintPuddles({ fill, dot, ring }, world, clock) {
  for (const q of world.puddles ?? []) {
    const left = (q.life ?? 5) - (q.time ?? 0);
    const grown = Math.min(1, 0.45 + (q.time ?? 1) * 4);
    const fade = Math.min(1, left / 0.8);
    if (fade <= 0) continue;
    const r = q.radius * grown;
    const body = { kind: 'circle', x: q.x, y: q.y, radius: r };
    fill(body, tint([10, 50, 34], 0.75 * fade), 1);
    for (let i = 0; i < 5; i++) { // splashed over the edge here and there
      const a = noise(q.id + i * 3.1) * TWO_PI;
      fill({ kind: 'circle', x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r, radius: 2 + noise(q.id * 2 + i) * 2 }, tint([28, 130, 82], 0.7 * fade));
    }
    fill(body, tint([28, 130, 82], 0.8 * fade));
    fill({ ...body, y: q.y - 1, radius: r - 2 }, tint(GOO, 0.62 * fade));
    ring(q.x - r * 0.12, q.y - r * 0.14, r * 0.62, 1.4, tint([182, 255, 214], 0.5 * fade));
    for (let i = 0; i < 4; i++) {
      const pop = (clock * 0.9 + noise(q.id + i)) % 1;
      const a = i * 1.9 + q.id;
      if (pop < 0.8) dot(q.x + Math.cos(a) * r * 0.5, q.y + Math.sin(a) * r * 0.5, pop < 0.5 ? 1 : 2, tint([214, 255, 230], 0.9 * fade));
    }
  }
}

// Vertical moonlight: only edges on the grass while it is a warning, burning once it counts
function paintBeams({ fill, stripes }, world, clock) {
  for (const beam of world.beams ?? []) {
    const warning = beam.time < beam.warning;
    const column = { kind: 'column', x: beam.x, halfWidth: beam.halfWidth };
    if (warning) {
      const share = beam.time / beam.warning;
      fill(column, tint(RED, 0.35 + share * 0.35));
      fill(column, tint(MOON, 0.08 + share * 0.1), -1);
      stripes(column, tint(RED, 0.2 + share * 0.25), { grow: -1, drift: -Math.sign(beam.vx ?? 1) * Math.floor(clock * 24) });
      continue;
    }
    fill(column, tint([14, 8, 20], 0.6), 1);
    fill(column, tint(RED, 1));
    fill(column, tint([255, 96, 128], 0.5), -2);
    fill({ ...column, halfWidth: beam.halfWidth * 0.55 }, tint(MOON, 0.55));
    stripes(column, tint([255, 255, 255], 0.85), { grow: -2, every: 18, wide: 3, drift: -Math.floor(clock * 60) });
  }
}

const crackLane = ({ x, y, angle, length, halfWidth }) => ({ kind: 'lane', x, y, angle, length, halfWidth });
const SCAR = 0.9; // seconds a finished crack takes to close

function paintCracks({ area, dot, scars }, world, clock) {
  const cracks = world.cracks ?? [];
  const waiting = cracks.filter((c) => c.time < c.warning);
  if (waiting.length) {
    const [{ time, warning }] = waiting;
    area(waiting.map(crackLane), RED, time / warning, { clock, left: warning - time });
  }
  // Only the tip hurts, so what it has passed is no longer marked.
  const running = cracks.filter((c) => c.time >= c.warning).map((c) => ({ ...crackLane(c), share: Math.min(1, (c.time - c.warning) / c.travel) }));
  for (const c of running) scars.set(`${c.x} ${c.angle}`, { ...c, seen: clock });
  const ahead = running.map((c) => ({ ...c, x: c.x + Math.cos(c.angle) * c.length * c.share, y: c.y + Math.sin(c.angle) * c.length * c.share, length: c.length * (1 - c.share) }));
  if (ahead.length) area(ahead, RED, 1, { clock }); // filled: these are the ones that are coming
  for (const [key, scar] of scars) {
    const age = (clock - scar.seen) / SCAR;
    if (age > 1) scars.delete(key);
    else tear(dot, scar, scar.share, 1 - age);
  }
}

// The floor splits along a crooked line, hot inside, with rubble thrown up at the front.
function tear(dot, crack, share, fresh) {
  const cos = Math.cos(crack.angle);
  const sin = Math.sin(crack.angle);
  const reach = crack.length * share;
  const seed = crack.angle * 7;
  const bend = (d) => {
    const i = Math.floor(d / 9);
    const t = d / 9 - i;
    return ((noise(seed + i) * (1 - t) + noise(seed + i + 1) * t) - 0.5) * crack.halfWidth * 1.1;
  };
  const at = (d, off) => [crack.x + cos * d - sin * off, crack.y + sin * d + cos * off];
  const wide = (d) => Math.max(2, Math.min(5, (reach - d) * 0.25 + 2));
  for (const [grow, color] of [[2, tint([14, 8, 12], Math.min(1, fresh * 2))], [0, tint([255, 122, 60], fresh)], [-2, tint([255, 226, 150], fresh)]]) {
    for (let d = 6; d < reach; d += 1.5) {
      const size = wide(d) + grow;
      if (size < 1) continue;
      const [x, y] = at(d, bend(d));
      dot(x - size / 2, y - size / 2, size, color);
    }
  }
  if (fresh < 1) return;
  for (let i = 0; i < 14; i++) {
    const [x, y] = at(reach - noise(i + seed) * 14, (noise(i * 3 + seed) - 0.5) * crack.halfWidth * 2);
    dot(x, y - noise(i + reach) * 9, 2 + (i % 2), tint(i % 3 ? [196, 201, 214] : [90, 90, 106], 1));
  }
}

// Brown gold running outward in the middle of each lane, edged with red
function paintTea({ area, fill, dot }, boss, clock) {
  const { attack } = boss;
  const lanes = teaStreams(boss);
  if (attack.phase === 'windup') {
    const share = Math.min(1, attack.time / attack.windup);
    area(lanes, RED, share, { clock, faint: 0.45 + share * 0.35 });
    const spin = attack.spin ?? 1;
    for (const lane of lanes) for (const d of [0.45, 0.7, 0.95]) turnSign(dot, lane, d * lane.length, spin, clock);
    return;
  }
  area(lanes, RED, 0, { clock });
  for (const lane of lanes) {
    fill({ ...lane, halfWidth: lane.halfWidth * 0.62 }, tint([122, 62, 24], 0.92));
    fill({ ...lane, halfWidth: lane.halfWidth * 0.36 }, tint([196, 116, 44], 1));
    const cos = Math.cos(lane.angle);
    const sin = Math.sin(lane.angle);
    for (let i = 0; i < lane.length / 6; i++) {
      const d = (i * 6 + clock * 190) % lane.length;
      const off = (noise(i) - 0.5) * lane.halfWidth * 0.9;
      for (let k = 0; k < 5; k++) dot(lane.x + cos * (d + k) - sin * off, lane.y + sin * (d + k) + cos * off, 1, tint(i % 3 ? [255, 206, 122] : [255, 244, 214], 0.95));
    }
  }
}

// An arrowhead beside the lane that says which way it is about to turn
function turnSign(dot, lane, d, spin, clock) {
  const side = spin * (lane.halfWidth + 6 + Math.floor((clock * 8) % 4));
  const cos = Math.cos(lane.angle);
  const sin = Math.sin(lane.angle);
  for (let i = -5; i <= 5; i++) {
    const out = side + spin * (5 - Math.abs(i));
    dot(lane.x + cos * (d + i) - sin * out - 1, lane.y + sin * (d + i) + cos * out - 1, 3, tint([255, 236, 240], 0.95));
  }
}

export function paintNewAttacks(tools, world, clock) {
  const { area } = tools;
  paintBeams(tools, world, clock);
  paintCracks(tools, world, clock);
  for (const can of world.cans ?? []) {
    area({ kind: 'circle', ...can.to, radius: can.radius }, RED, can.time / can.air, { clock, left: can.air - can.time });
  }
  const fans = (world.fans ?? []).filter((fan) => fan.state !== 'reflected');
  if (fans.length) area(fans.map(({ x, y }) => ({ kind: 'circle', x, y, radius: CONFIG.boss.attacks.fans.radius })), ORANGE, 0);
  const { boss } = world;
  const a = boss?.attack;
  if (!a) return;
  const progress = a.phase === 'active' ? 1 : Math.min(1, a.time / (a.windup || 1));
  const left = a.phase === 'active' ? 0 : (a.windup || 1) - a.time;
  if (a.name === 'lag') area(lagSpot(boss), ORANGE, progress, { left });
  if (a.name === 'flex') area(flexSpot(boss), ORANGE, progress, { left });
  if (a.name === 'dig' && a.phase === 'rise') area(digSpot(boss), RED, progress, { clock, left });
  if (a.name === 'dig' && a.phase === 'active') area(digSpot(boss), RED, 1, { clock });
  if (a.name === 'fans' && a.thrown < CONFIG.boss.attacks.fans.count) area(fanLanes(boss), ORANGE, a.phase === 'windup' ? progress : 1, { left, faint: 0.75 });
  if (a.name === 'tea') paintTea(tools, boss, clock);
}
