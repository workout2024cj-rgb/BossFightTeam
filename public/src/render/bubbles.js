// Cameron's speech bubble. It stays above or beside him, clear of the floor markers.

import { CONFIG, TICK } from '../config.js';
import { MONOLOGUES, pick } from '../lines.js';
import { SCRIPTS } from '../scripts.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, rect } from './pixels.js';
import { wrapText } from './subtitles.js';

const MAX_WIDTH = 124;
const LINE_HEIGHT = 7;
const HUD_BOTTOM = 42;

// How often he comments, so frequent things don't become noise. Unlisted means always.
const CHANCE = { parry: 0.45, hurt: 0.6, catDeath: 0.6, healed: 0.7 };
const URGENT = new Set(['enraged', 'monologueInterrupted', 'fakeDeath', 'encore', 'victory', 'death', 'staggered', 'critical']);

export function createBubbles(fight = 'cameron') {
  const tall = fight === 'alpha' || fight === 'wolf';
  const script = SCRIPTS[fight].LINES;
  let bubble = null; // { rows, length, time, life, urgent }
  let speech = null; // the Monologue being performed
  let spoken = -1;

  function say(text, life = 1.6 + text.length * 0.025, urgent = false) {
    if (bubble?.urgent && !urgent && bubble.time < 1.2) return;
    bubble = { rows: wrapText(text, MAX_WIDTH), length: text.length, time: 0, life, urgent };
  }

  function perform(world) {
    if (world.boss.attack?.name !== 'monologue') {
      speech = null;
      return;
    }
    if (!speech) {
      speech = pick(MONOLOGUES);
      spoken = -1;
    }
    const { spotlight } = world;
    const length = (spotlight?.windup ?? 1.2) + (spotlight?.duration ?? 5);
    const now = Math.min(speech.length - 1, Math.floor(((spotlight?.time ?? 0) / length) * speech.length));
    if (now <= spoken) return;
    spoken = now;
    say(speech[now], length / speech.length + 0.2, true);
  }

  return {
    hush() { bubble = null; },
    // While someone is talking out loud, nothing written competes with it.
    handle(event, talking) {
      if (talking) return;
      const type = event.type === 'bossHit' && event.critical ? 'critical' : event.type;
      const lines = type === 'attack' ? script.attack?.[event.name] : script[type];
      if (!lines || Math.random() > (CHANCE[type] ?? 1)) return;
      say(pick(lines), type === 'fakeDeath' ? 3.6 : undefined, URGENT.has(type));
    },

    step(world) {
      if (!world.boss) return;
      perform(world);
      if (bubble && (bubble.time += TICK) > bubble.life) bubble = null;
    },

    draw(ctx, world) {
      if (!bubble || !world.boss) return;
      const { boss } = world;
      const w = Math.max(...bubble.rows.map((row) => textWidth(row))) + 8;
      const h = bubble.rows.length * LINE_HEIGHT + 5;
      // He spends the first half of his fake death on his feet, and sits up again for a moment
      const upright = boss.time < 2.9 || (boss.time > 3.4 && boss.time < 3.95);
      const lying = boss.state === 'dead' || (boss.state === 'fakeDeath' && !upright);
      let x = Math.round(boss.x - w / 2);
      let y = Math.round(boss.y - (boss.state === 'dead' ? 60 : lying ? 30 : tall ? 68 : 56) - h);
      const beside = y < HUD_BOTTOM;
      if (beside) {
        y = Math.max(HUD_BOTTOM, Math.round(boss.y - 50));
        x = Math.round(boss.x > CONFIG.screen.width / 2 ? boss.x - 24 - w : boss.x + 24);
      }
      x = Math.max(4, Math.min(CONFIG.screen.width - 4 - w, x));

      rect(ctx, x, y - 1, w, h + 2, OUTLINE);
      rect(ctx, x - 1, y, w + 2, h, OUTLINE);
      rect(ctx, x, y, w, h, '#fdf6e3');
      if (!beside) {
        const tail = Math.max(x + 4, Math.min(x + w - 8, Math.round(boss.x)));
        rect(ctx, tail - 1, y + h, 6, 3, OUTLINE);
        rect(ctx, tail, y + h - 1, 4, 3, '#fdf6e3');
        rect(ctx, tail + 1, y + h + 2, 2, 2, OUTLINE);
      }
      let left = Math.floor(bubble.time * 45); // typed out as he speaks
      bubble.rows.forEach((row, i) => {
        drawText(ctx, row.slice(0, Math.max(0, left)), x + 4, y + 3 + i * LINE_HEIGHT, '#3a1420');
        left -= row.length;
      });
    },
  };
}
