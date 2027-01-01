// The first thing anyone sees: his name, his faces, and how to survive them. `story` is the boss being shown.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { drawFace } from './portrait.js';

const EACH = 3.5; // seconds per face
const CONTROLS = [
  ['WASD', 'Move'], ['Mouse', 'Aim'], ['Left click', 'Light attack, 3 hit combo'],
  ['Right click', 'Heavy attack, hold to charge'], ['Shift or F', 'Parry orange attacks'],
  ['Space', 'Dodge roll, right through red ones'], ['> Light', 'Slow-mo rush, after a perfect dodge'],
  ['Q', 'Use what you picked up'], ['R', 'Heal'], ['E', 'Bow, revive, or high five a friend'], ['Esc', 'Pause'],
];
const MOOD = {
  chud: ['#3a1730', '#ff2d62'], alpha: ['#3b2a12', '#ffb52e'], wolf: ['#1a2450', '#9db4ff'], bestie: ['#5a2c50', '#ff9fcb'],
  lord: ['#4a1c26', '#ffc24a'], juggler: ['#5a1a2a', '#ff6b5e'], seal: ['#1d4a4a', '#8fe0c0'],
  donkey: ['#5a3a20', '#ffcf7a'], wheel: ['#5a2456', '#ff9a62'], couple: ['#3a1a48', '#ff6f8a'], recital: ['#5a1430', '#ff9fd6'],
  liberal: ['#1f4a70', '#8fe0ff'], daddy: ['#6a4a10', '#ffe08a'],
};
const portrait = makeCanvas(36, 36);
const card = makeCanvas(36, 36);

export function drawTitle(ctx, t, story) {
  rect(ctx, 0, 0, 480, 270, 'rgba(11,9,18,0.72)');
  const form = story[Math.floor(t / EACH) % story.length];
  const into = t % EACH;
  const [glow, light] = MOOD[form];

  // His face, large, in the colours of the place
  disc(ctx, 359, 100, 98, OUTLINE);
  disc(ctx, 359, 100, 95, glow);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2 + t * 0.15;
    rect(ctx, Math.round(359 + Math.cos(a) * 91), Math.round(100 + Math.sin(a) * 91), 2, 2, i % 4 ? glow : light);
  }
  portrait.ctx.clearRect(0, 0, 36, 36);
  drawFace(portrait.ctx, 0, 0, into > EACH - 0.9 ? 'taunting' : 'normal', 1, form, true);
  const late = into < 0.16 ? Math.round((0.16 - into) * 90) : 0; // slides in with a little glitch
  for (let row = 0; row < 36; row++) ctx.drawImage(portrait.canvas, 0, row, 36, 1, 287 + (late ? (row % 3 - 1) * late : 0), 16 + row * 4 + Math.round(Math.sin(t * 1.6) * 1.5), 144, 4);

  for (const [text, y, color] of [['Fight', 14, '#ffffff'], [CONFIG.fights[form].cam ? 'Cameron' : CONFIG.fights[form].mi ? 'Mi-Cuh' : CONFIG.fights[form].kj ? 'KJ Lark' : 'Christian', 42, light]]) {
    const scale = text === 'Fight' ? 4 : 6;
    drawText(ctx, text, 14 + scale - 1, y + scale - 1, OUTLINE, { scale });
    drawText(ctx, text, 14, y, color, { scale });
  }
  rect(ctx, 8, 136, 230, 91, 'rgba(12,9,20,0.6)');
  CONTROLS.forEach(([key, action], i) => {
    drawText(ctx, key, 14, 138 + i * 8, '#ffd36b');
    drawText(ctx, action, 68, 138 + i * 8, '#e6e0f5');
  });
}

// One stage: his face, a number and a name
export function drawStageCard(ctx, b, hover) {
  const [glow, light] = MOOD[b.stage];
  const y = b.y - (hover ? 2 : 0);
  rect(ctx, b.x, y, b.w, b.h, OUTLINE);
  rect(ctx, b.x + 1, y + 1, b.w - 2, b.h - 2, hover ? '#ffffff' : light);
  rect(ctx, b.x + 2, y + 2, b.w - 4, b.h - 4, glow);
  card.ctx.clearRect(0, 0, 36, 36);
  drawFace(card.ctx, 0, 0, hover ? 'taunting' : 'normal', 1, b.stage, true);
  ctx.drawImage(card.canvas, b.x + Math.floor((b.w - 36) / 2), y + 2);
  rect(ctx, b.x + 2, y + 38, b.w - 4, b.h - 40, OUTLINE);
  drawText(ctx, b.text, b.x + b.w / 2, y + 41, hover ? '#ffffff' : light, { align: 'center' });
}
