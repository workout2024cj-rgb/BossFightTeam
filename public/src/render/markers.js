// Floor markers. Each pixel is tested with the same geometry the hits use.

import { CONFIG } from '../config.js';
import { entranceLane, micArc } from '../sim/attacks.js';
import { pounceLane } from '../sim/cats.js';
import { angleDiff, depth } from '../sim/geometry.js';
import { swingShape } from '../sim/player.js';
import { swingProgress, swingSide } from './player-view.js';
import { makeCanvas } from './pixels.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const A = CONFIG.boss.attacks;
const ORANGE = [255, 154, 40];
const RED = [255, 48, 72];
const WHITE = [255, 255, 255];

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
        eachPixel(ring, (x, y) => {
          const off = Math.abs(Math.hypot(x + 0.5 - ring.x, y + 0.5 - ring.y) - ring.radius) / (ring.thickness / 2);
          const foam = off > 0.7 || ((x * 7 + y * 13) % 11 === 0);
          put(x, y, foam ? [255, 190, 190] : RED, foam ? 0.95 : 0.7);
        });
      }
      for (const p of world.players) if (p.state === 'light' || p.state === 'heavy') slash(p);
      if (used) {
        ctx.putImageData(image, 0, 0);
        target.drawImage(canvas, 0, 0);
      }
    },
  };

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
