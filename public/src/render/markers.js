// Floor markers. Each pixel is tested with the same geometry the hits use.

import { CONFIG } from '../config.js';
import { entranceLane, micArc, pounceSpot } from '../sim/attacks.js';
import { pounceLane } from '../sim/cats.js';
import { angleDiff, depth } from '../sim/geometry.js';
import { swingShape } from '../sim/player.js';
import { swingProgress, swingSide } from './player-view.js';
import { makeCanvas, rect } from './pixels.js';
import { drawNote } from './props.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const A = CONFIG.boss.attacks;
const ORANGE = [255, 154, 40];
const RED = [255, 48, 72];
const WHITE = [255, 255, 255];
const LIGHT = [255, 246, 214];
const NIGHT = [12, 6, 30];
const BLOOD = [96, 4, 22];

export function createMarkers() {
  const { canvas, ctx } = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  let used = false;

  const put = (x, y, [r, g, b], alpha) => {
    pixels[y * width + x] = ((alpha * 255) << 24) | (b << 16) | (g << 8) | r;
  };

  function bounds(s) {
    const reach = s.range ?? s.radius + (s.thickness ?? 0) / 2;
    if (s.kind !== 'lane') return [s.x - reach, s.y - reach, s.x + reach, s.y + reach];
    const ex = s.x + Math.cos(s.angle) * s.length;
    const ey = s.y + Math.sin(s.angle) * s.length;
    const r = s.halfWidth;
    return [Math.min(s.x, ex) - r, Math.min(s.y, ey) - r, Math.max(s.x, ex) + r, Math.max(s.y, ey) + r];
  }

  function eachPixel(s, visit) {
    const [x1, y1, x2, y2] = bounds(s);
    for (let y = Math.max(top, Math.floor(y1)); y < Math.min(bottom, y2 + 1); y++) {
      for (let x = Math.max(left, Math.floor(x1)); x < Math.min(right, x2 + 1); x++) {
        const d = depth(s, x + 0.5, y + 0.5);
        if (d >= 0) visit(x, y, d);
      }
    }
    used = true;
  }

  // Only pixels near the edge need the exact test; the rest of the stage is plainly outside.
  function eachPixelOutside(s, visit) {
    const [x1, y1, x2, y2] = bounds(s);
    for (let y = top; y < bottom; y++) {
      const rowNear = y >= y1 - 1 && y <= y2 + 1;
      for (let x = left; x < right; x++) {
        if (rowNear && x >= x1 - 1 && x <= x2 + 1 && depth(s, x + 0.5, y + 0.5) >= 0) continue;
        visit(x, y);
      }
    }
    used = true;
  }

  // The Monologue: inside the light is safe, everywhere else is the attack.
  function spotlight({ x, y, radius, time, windup }, clock) {
    const pool = { kind: 'circle', x, y, radius };
    const active = time >= windup;
    const fade = Math.min(1, time / 0.3);
    const drift = Math.floor(clock * 14);
    eachPixelOutside(pool, (px, py) => {
      if (!active) return put(px, py, NIGHT, 0.58 * fade);
      const stripe = (px + py + drift) % 16 < 3;
      put(px, py, stripe ? RED : BLOOD, stripe ? 0.5 : 0.68);
    });
    if (active) eachPixel({ kind: 'ring', x, y, radius: radius + 1.5, thickness: 3 }, (px, py) => put(px, py, RED, 0.95));
    else {
      // Closes in on the pool; when it arrives, the dark starts to hurt.
      const closing = { kind: 'ring', x, y, radius: radius + 2 + (1 - time / windup) * 80, thickness: 3 };
      eachPixel(closing, (px, py) => put(px, py, RED, 0.85 * fade));
    }
    eachPixel(pool, (px, py, d) => put(px, py, LIGHT, d * radius > radius - 2 ? 0.95 : 0.3 - d * 0.1));
  }

  // Group Photo: the frame is safe, the rest of the room is the attack.
  function photo({ x, y, progress }, flashing, clock) {
    const { halfWidth, halfHeight } = A.photo;
    const drift = Math.floor(clock * 18);
    for (let py = top; py < bottom; py++) {
      for (let px = left; px < right; px++) {
        const dx = Math.abs(px + 0.5 - x);
        const dy = Math.abs(py + 0.5 - y);
        if (dx <= halfWidth && dy <= halfHeight) {
          const corner = dx > halfWidth - 14 && dy > halfHeight - 12;
          const edge = dx > halfWidth - 2 || dy > halfHeight - 2;
          put(px, py, edge ? WHITE : LIGHT, edge ? (corner ? 1 : 0.55) : 0.16);
        } else if (flashing) put(px, py, RED, 0.62);
        else {
          // Red closes in on the frame; when it arrives, the camera goes off.
          const away = Math.max(dx - halfWidth, dy - halfHeight);
          const reached = away >= (1 - progress) * 170;
          const stripe = (px + py + drift) % 14 < 3;
          put(px, py, RED, reached ? (stripe ? 0.5 : 0.36) : stripe ? 0.2 : 0.1);
        }
      }
    }
    used = true;
  }

  // Outline plus a fill that grows from the attacker. When it reaches the edge, it hits.
  function area(s, color, progress) {
    eachPixel(s, (x, y, d) => {
      const edge = depth(s, x - 0.5, y + 0.5) < 0 || depth(s, x + 1.5, y + 0.5) < 0 ||
        depth(s, x + 0.5, y - 0.5) < 0 || depth(s, x + 0.5, y + 1.5) < 0;
      if (edge) put(x, y, color, 0.95);
      else put(x, y, color, d <= progress ? 0.48 : 0.17);
    });
  }

  return {
    // Everything that lies flat on the floor
    drawFloor(target, world, clock) {
      if (used) pixels.fill(0);
      used = false;
      const { boss } = world;
      const a = boss?.attack;
      if (world.spotlight) spotlight(world.spotlight, clock);
      if (world.frame && a?.name === 'photo') photo(world.frame, a.phase === 'active', clock);
      if (a?.name === 'pounce') area(pounceSpot(boss), RED, a.phase === 'active' ? 1 : a.time / a.windup);
      if (a?.name === 'mic') area(micArc(boss), ORANGE, a.phase === 'active' ? 1 : a.time / a.windup);
      if (a?.name === 'entrance') area(entranceLane(boss), RED, a.phase === 'active' ? 1 : a.time / a.windup);
      if (a?.name === 'note') {
        // Ripples across the whole room: nowhere is out of reach.
        for (let i = 0; i < 4; i++) {
          const radius = ((clock * 90 + i * 60) % 240) + A.note.startRadius;
          eachPixel({ kind: 'ring', x: boss.x, y: boss.y, radius, thickness: 2 }, (x, y) => put(x, y, RED, 0.4 * (1 - radius / 260)));
        }
        const progress = a.phase === 'second' ? a.time / a.gap : a.time / a.windup;
        area({ kind: 'circle', x: boss.x, y: boss.y, radius: A.note.startRadius + A.note.thickness / 2 }, RED, progress);
      }
      for (const bag of world.sandbags) area(bag, RED, bag.time / A.sandbags.warning);
      for (const cat of world.cats) {
        if (cat.state === 'aim' && cat.length) area(pounceLane(cat), ORANGE, cat.time / CONFIG.cat.aim);
      }
      for (const ring of world.rings) {
        // A sound wave: bright edges with a wobbling line between them
        eachPixel(ring, (x, y) => {
          const dx = x + 0.5 - ring.x;
          const dy = y + 0.5 - ring.y;
          const off = (Math.hypot(dx, dy) - ring.radius) / (ring.thickness / 2);
          const wobble = Math.sin(Math.atan2(dy, dx) * 24 + clock * 20) * 0.5;
          const bright = Math.abs(off) > 0.72 || Math.abs(off - wobble) < 0.16;
          put(x, y, bright ? [255, 190, 190] : RED, bright ? 0.95 : 0.7);
        });
      }
      for (const p of world.players) if (p.state === 'light' || p.state === 'heavy') slash(p);
      if (used) {
        ctx.putImageData(image, 0, 0);
        target.drawImage(canvas, 0, 0);
      }
      if (world.fight === 'cameron') for (const ring of world.rings) rideNotes(target, ring);
      if (world.spotlight) dimHouse(target, world.spotlight);
    },
  };

  // Notes surf along the middle of the wave and fit inside its thickness.
  function rideNotes(target, ring) {
    const count = Math.max(4, Math.round(ring.radius / 9));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.3;
      const x = Math.round(ring.x + Math.cos(angle) * ring.radius);
      const y = Math.round(ring.y + Math.sin(angle) * ring.radius);
      if (x > left + 4 && x < right - 4 && y > top + 4 && y < bottom - 4) drawNote(target, x, y, '#ffffff', '#7a0f22');
    }
  }

  // House lights down, with the beam showing against the backdrop
  function dimHouse(target, light) {
    const fade = Math.min(1, light.time / 0.3);
    const dark = `rgba(8,4,20,${0.6 * fade})`;
    rect(target, 0, 0, width, top, dark);
    rect(target, 0, top, left, height - top, dark);
    rect(target, right, top, width - right, height - top, dark);
    const lampX = 240 + (light.x - 240) * 0.3;
    for (let y = 0; y < top; y++) {
      const t = y / light.y;
      const half = Math.round(4 + (light.radius - 4) * t);
      rect(target, Math.round(lampX + (light.x - lampX) * t) - half, y, half * 2, 1, `rgba(255,240,196,${0.2 * fade})`);
    }
  }

  // The trail behind the player's sword
  function slash(p) {
    const progress = swingProgress(p);
    const fade = 1 - Math.max(0, p.stateTicks - p.swing.activeEnd) / 7;
    if (progress <= 0 || fade <= 0) return;
    const side = swingSide(p);
    const { halfAngle } = p.swing;
    const color = p.swing.damage >= 90 ? [255, 220, 120] : p.swing.heavy ? [255, 236, 200] : WHITE;
    eachPixel(swingShape(p), (x, y, d) => {
      const along = (angleDiff(Math.atan2(y + 0.5 - p.y, x + 0.5 - p.x), p.facing) * side + halfAngle) / (halfAngle * 2);
      if (d < 0.5 || along > progress) return;
      put(x, y, color, Math.max(0, fade * (0.15 + 0.7 * along) * (d > 0.88 ? 1.15 : 0.7)));
    });
  }
}
