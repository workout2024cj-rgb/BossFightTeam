// His speech bubble. It stays above or beside him, clear of the floor markers.

import { CONFIG, TICK } from '../config.js';
import { pick } from '../script-parts.js';
import { SCRIPTS } from '../scripts.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, rect } from './pixels.js';
import { wrapText } from './subtitles.js';

const MAX_WIDTH = 124;
const LINE_HEIGHT = 7;
const HUD_BOTTOM = 42;

// How often he comments, so frequent things don't become noise. Unlisted means always.
const CHANCE = { parry: 0.45, hurt: 0.6, catDeath: 0.6, healed: 0.7 };
const URGENT = new Set(['enraged', 'victory', 'death', 'staggered', 'critical']);

export function createBubbles(fight) {
  const above = { alpha: 68, wolf: 68, juggler: 66, seal: 66, donkey: 74, wheel: 66, couple: 66, recital: 68, liberal: 66, daddy: 76 }[fight] ?? 56; // his height, and a little air
  const script = SCRIPTS[fight].LINES;
  const hers = SCRIPTS[fight].HERS ?? {}; // what his girlfriend says about it
  const others = SCRIPTS[fight].OTHERS ?? {}; // what each of Cameron's boys says, when it happens to him
  let bubble = null; // { rows, length, time, life, urgent }

  let cheerIn = 6; // seconds until whoever is resting shouts something

  function say(text, urgent, her = false) {
    if (bubble?.urgent && !urgent && bubble.time < 1.2) return;
    bubble = { rows: wrapText(text, MAX_WIDTH), length: text.length, time: 0, life: 1.6 + text.length * 0.025, urgent, her };
  }

  return {
    hush() { bubble = null; },
    // While someone is talking out loud, nothing written competes with it.
    handle(event, talking) {
      if (talking) return;
      const his = others[event.boy]?.[event.type];
      if (his && Math.random() < 0.6) return say(pick(his), false, event.boy);
      const type = event.type === 'bossHit' && event.critical ? 'critical' : event.type;
      const from = (book) => (type === 'attack' ? book.attack?.[event.name] : book[type]);
      const her = from(hers) && (!from(script) || Math.random() < 0.6);
      const lines = from(her ? hers : script);
      if (!lines || Math.random() > (CHANCE[type] ?? 1)) return;
      say(pick(lines), URGENT.has(type), Boolean(her));
    },

    step(world) {
      if (!world.boss) return;
      if (bubble && (bubble.time += TICK) > bubble.life) bubble = null;
      const fan = world.cam?.boys.find((boy) => boy.state === 'cheer');
      if (fan && !bubble && (cheerIn -= TICK) < 0) {
        cheerIn = 7;
        say(pick(others[fan.id].cheer), false, fan.id);
      }
    },

    // `his` is where he stands in the picture, `herSpot` where she does, and `spotOf` finds the boys
    draw(ctx, boss, his, herSpot, spotOf) {
      if (!bubble) return;
      const friend = typeof bubble.her === 'string' && spotOf?.(bubble.her);
      const spot = friend || bubble.her && herSpot || his;
      const w = Math.max(...bubble.rows.map((row) => textWidth(row))) + 8;
      const h = bubble.rows.length * LINE_HEIGHT + 5;
      let x = Math.round(spot.x - w / 2);
      let y = Math.round(spot.y - (boss.state === 'dead' ? 60 : boss.stilts ? 84 : boss.attack?.name === 'ride' ? 100 : friend ? 46 : above) - h);
      const beside = y < HUD_BOTTOM;
      if (beside) {
        y = Math.max(HUD_BOTTOM, Math.round(spot.y - 50));
        x = Math.round(spot.x > CONFIG.screen.width / 2 ? spot.x - 24 - w : spot.x + 24);
      }
      x = Math.max(4, Math.min(CONFIG.screen.width - 4 - w, x));

      rect(ctx, x, y - 1, w, h + 2, OUTLINE);
      rect(ctx, x - 1, y, w + 2, h, OUTLINE);
      rect(ctx, x, y, w, h, '#fdf6e3');
      if (!beside) {
        const tail = Math.max(x + 4, Math.min(x + w - 8, Math.round(spot.x)));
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
