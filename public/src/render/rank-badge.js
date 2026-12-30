// The style rank, top right. It jumps when it goes up and nods with the music.

import { CONFIG, TICK } from '../config.js';
import { rankOf } from '../sim/style.js';
import { drawText } from './font.js';
import { OUTLINE, rect } from './pixels.js';

const S = CONFIG.style;
const COLORS = ['#9a93b0', '#5cc8ff', '#8fe08a', '#ffb52e', '#ff4f7e'];
const X = 430;

export function createRankBadge(localId) {
  let pop = 0;
  return {
    handle(event) { if (event.type === 'rankUp' && event.player === localId) pop = 0.35; },
    step() { pop = Math.max(0, pop - TICK); },
    draw(ctx, p, clock, nod) {
      if (p.style < 1 || p.state === 'dead') return;
      const rank = rankOf(p);
      const { letter, name, from } = S.ranks[rank];
      const next = S.ranks[rank + 1]?.from ?? S.max;
      const color = COLORS[rank];
      const top = rank === S.ranks.length - 1;
      const scale = (pop > 0.25 ? 7 : pop > 0.12 ? 6 : 5) + (top && nod > 0.75 ? 1 : 0);
      const shake = top ? Math.round(Math.sin(clock * 50)) : 0;
      const y = 17 - Math.round(scale * 2.5) + 2;
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 3]]) drawText(ctx, letter, X + shake + dx, y + dy, OUTLINE, { scale, align: 'center' });
      drawText(ctx, letter, X + shake, y, pop > 0.25 ? '#ffffff' : color, { scale, align: 'center' });
      drawText(ctx, name, X + 1, 40, OUTLINE, { align: 'center' });
      drawText(ctx, name, X, 39, color, { align: 'center' });
      rect(ctx, X - 21, 47, 42, 4, '#0b0a12');
      rect(ctx, X - 20, 48, Math.round(40 * Math.min(1, (p.style - from) / (next - from))), 2, color);
    },
  };
}
