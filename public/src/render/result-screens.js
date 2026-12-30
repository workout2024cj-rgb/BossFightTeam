// How a fight ends: cooked, or finally some peace and quiet.

import { CONFIG } from '../config.js';
import { SCRIPTS } from '../scripts.js';
import { drawPortrait } from './boss-view.js';
import { drawPortraitArt } from './christian-head.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';

const { width, height } = CONFIG.screen;
const CENTER = { align: 'center' };
const TEAM = ['#ff6b76', '#ffd36b', '#8fe08a', '#5cc8ff', '#ff9fcb', '#a978ff'];
const face = makeCanvas(40, 40);
const time = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;
const settle = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

export function heading(ctx, text, y, color, scale, x = width / 2) {
  drawText(ctx, text, x + scale, y + scale, OUTLINE, { scale, align: 'center' });
  drawText(ctx, text, x, y, color, { scale, align: 'center' });
}

function framed(ctx, x, y, size, mood, form, act = 1) {
  face.ctx.clearRect(0, 0, 40, 40);
  if (form === 'cameron') drawPortrait(face.ctx, 2, 2, mood, act);
  else drawPortraitArt(face.ctx, 2, 2, mood, act, form);
  rect(ctx, x - 2, y - 2, size + 4, size + 4, OUTLINE);
  rect(ctx, x - 1, y - 1, size + 2, size + 2, '#6a5a94');
  rect(ctx, x, y, size, size, '#2b2140');
  ctx.drawImage(face.canvas, 2, 2, 36, 36, x, y, size, size);
}

export function drawLost(ctx, t, { stats, fight }) {
  const { REVIEWS, TIPS } = SCRIPTS[fight];
  const who = fight === 'cameron' ? 'Cameron' : 'Christian';
  rect(ctx, 0, 0, width, height, `rgba(14,6,14,${Math.min(0.78, t * 2)})`);
  const drop = Math.round((1 - settle(t * 3)) * -70);
  heading(ctx, 'You got cooked', 34 + drop, '#ff4f5e', 6);
  if (t < 0.35) return;

  // He is very happy with himself, and how much of him was left
  const inX = Math.round((1 - settle((t - 0.35) * 3)) * -200);
  rect(ctx, 0, 76, width, 86, 'rgba(26,16,34,0.85)');
  rect(ctx, 0, 76, width, 1, '#6b2438'); rect(ctx, 0, 161, width, 1, '#6b2438');
  framed(ctx, 62 + inX, 83 + (Math.floor(t * 3) % 2), 72, 'taunting', fight);
  const left = Math.max(1, Math.ceil(stats.bossHealth * 100));
  const shown = 1 - (1 - left / 100) * settle((t - 0.5) * 1.2);
  drawText(ctx, `Attempt ${stats.attempts}`, 150, 83, '#ffffff', { scale: 2 });
  drawText(ctx, `${who} had ${left}% left`, 150, 101, '#cfc8e6');
  rect(ctx, 149, 109, 272, 10, OUTLINE);
  rect(ctx, 150, 110, 270, 8, '#2a2438');
  rect(ctx, 150, 110, Math.max(1, Math.round(270 * shown)), 8, '#c2374a'); rect(ctx, 150, 110, Math.max(1, Math.round(270 * shown)), 1, '#ee6f78');
  const [quote, critic] = REVIEWS[stats.attempts % REVIEWS.length];
  drawText(ctx, `"${quote}"`, 150, 130, '#ffd36b');
  drawText(ctx, `- ${critic}`, 150, 141, '#a99a6a');
  drawText(ctx, `Tip: ${TIPS[stats.attempts % TIPS.length]}`, width / 2, 208, '#cfc8e6', CENTER);
}

export function drawWon(ctx, t, { stats, fight }) {
  const story = fight !== 'cameron';
  rect(ctx, 0, 0, width, height, `rgba(20,12,30,${Math.min(0.8, t * 2)})`);
  confetti(ctx, t);
  heading(ctx, `${story ? 'Christian' : 'Cameron'} defeated`, 24 + Math.round((1 - settle(t * 3)) * -60), '#ffd36b', 5);

  // Everyone who had to be talked down, one after another
  const cast = story ? CONFIG.story : ['cameron'];
  cast.forEach((form, i) => {
    const age = t - 0.4 - i * 0.22;
    if (age < 0) return;
    const x = Math.round(width / 2 - cast.length * 28 + i * 56 + 6);
    framed(ctx, x, 64 + Math.round((1 - settle(age * 4)) * -16 + Math.sin(t * 3 + i) * 1.5), 44, 'happy', form);
  });
  const attempts = `${stats.attempts} ${stats.attempts === 1 ? 'attempt' : 'attempts'}`;
  heading(ctx, `Time ${time(stats.time)}`, 120, '#ffffff', 2, 164);
  heading(ctx, attempts, 120, '#ffffff', 2, 316);
  const verdict = story ? 'Four Christians. One knight. Zero healthy coping mechanisms.' : 'You received a standing ovation. Cameron is telling people it was for him.';
  drawText(ctx, verdict, width / 2, 142, '#cfc8e6', CENTER);
  const teaser = story ? 'See you Sunday.' : "He's hitting the gym...";
  const typed = Math.floor((t - CONFIG.screens.teaserDelay) * 14);
  if (typed > 0) drawText(ctx, teaser.slice(0, typed), (width - textWidth(teaser, 3)) / 2, 164, '#ff6b76', { scale: 3 });
}

function confetti(ctx, t) {
  for (let i = 0; i < 70; i++) {
    const y = ((i * 47 + t * (26 + (i % 5) * 7)) % (height + 60)) - 30;
    if (y > t * 130) continue; // the first ones start at the top
    const x = (i * 71) % width + Math.sin(t * 2 + i) * 6;
    const flat = Math.sin(t * 6 + i) > 0;
    rect(ctx, Math.round(x), Math.round(y), flat ? 3 : 1, flat ? 2 : 3, TEAM[i % TEAM.length]);
  }
}
