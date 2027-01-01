// Whatever is being said out loud, in the strip below the arena where it hides nothing.

import { drawText, textWidth } from './font.js';
import { OUTLINE, rect } from './pixels.js';

const SPEAKER = {
  boss: { name: 'Christian', color: '#ff8ab0' },
  mom: { name: "Christian's mom", color: '#ffd36b' },
  kj: { name: 'KJ Lark', color: '#ffb347' },
  micah: { name: 'Mi-Cuh', color: '#ffcf7a' },
  girlfriend: { name: 'Girlfriend', color: '#ff8aa4' },
  cameron: { name: 'Cameron', color: '#ffe08a' },
  christian: { name: 'Christian', color: '#ff8ab0' },
  santa: { name: 'Santa', color: '#ff6b76' },
};

export function wrapText(text, max) {
  const rows = [''];
  for (const word of text.split(' ')) {
    const longer = rows.at(-1) ? `${rows.at(-1)} ${word}` : word;
    if (textWidth(longer) > max) rows.push(word);
    else rows[rows.length - 1] = longer;
  }
  return rows;
}

export function drawSubtitle(ctx, { who, text }, { x = 168, y = 246, w = 308 } = {}) {
  const { name, color } = SPEAKER[who];
  rect(ctx, x, y, w, 24, OUTLINE);
  rect(ctx, x, y, 2, 24, color);
  drawText(ctx, name, x + 6, y + 2, color);
  wrapText(text, w - 14).forEach((row, i) => drawText(ctx, row, x + 6, y + 10 + i * 7, '#ffffff'));
}
