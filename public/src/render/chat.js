// He is live, whoever he is. His chat scrolls along the bottom, clear of the floor, and has opinions.

import { TICK } from '../config.js';
import { CHAT_NAMES } from '../chud-lines.js';
import { pick } from '../script-parts.js';
import { SCRIPTS } from '../scripts.js';
import { drawText, textWidth } from './font.js';
import { rect } from './pixels.js';

const COLORS = ['#ff8ab0', '#8fe08a', '#ffd36b', '#8fd8ff', '#c8a2ff', '#ff9a5c'];
const VIEWERS = { chud: 14, alpha: 230, wolf: 1904, bestie: 52100, lord: 66, juggler: 812, seal: 7300, donkey: 3, wheel: 410, couple: 9400, recital: 88000, liberal: 214000, daddy: 1000000 }; // word gets around
const LEFT = 172;
const ROWS = 3;

export function createChat(fight) {
  const { CHAT } = SCRIPTS[fight];
  const messages = [];
  let queue = [];
  let next = 0.5;
  let viewers = VIEWERS[fight];

  function post(kind) {
    const name = pick(CHAT_NAMES);
    messages.push({ name, text: pick(CHAT[kind]), color: COLORS[CHAT_NAMES.indexOf(name) % COLORS.length], age: 0 });
    if (messages.length > ROWS) messages.shift();
  }

  return {
    handle(event) {
      const kind = event.type === 'bossHit' && event.critical ? 'critical' : event.type;
      if (!CHAT[kind]) return;
      queue = [kind, kind];
      next = Math.min(next, 0.25);
      viewers += kind === 'hurt' ? 1 : 9;
    },
    step() {
      next -= TICK;
      for (const m of messages) m.age += TICK;
      if (next > 0) return;
      const kind = queue.shift();
      post(kind ?? 'idle');
      next = kind ? 0.5 : 2.2 + Math.random() * 2.5;
    },
    draw(ctx) {
      rect(ctx, LEFT - 4, 247, 480 - LEFT + 4, 23, '#15141c');
      rect(ctx, LEFT - 4, 247, 1, 23, '#7289da');
      messages.forEach((m, i) => {
        const y = 249 + i * 7 + (i === messages.length - 1 && m.age < 0.05 ? 2 : 0);
        drawText(ctx, m.name, LEFT, y, m.color);
        drawText(ctx, m.text, LEFT + textWidth(m.name) + 5, y, '#d6d3e4');
      });
      const live = `Live ${viewers}`;
      rect(ctx, 468 - textWidth(live), 249, 3, 3, '#ff3d5e');
      drawText(ctx, live, 474, 248, '#ff8a9c', { align: 'right' });
    },
  };
}
