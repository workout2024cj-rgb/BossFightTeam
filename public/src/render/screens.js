// Everything that isn't the fight itself: title, intro, pause, death and victory.

import { CONFIG } from '../config.js';
import { SCRIPTS } from '../scripts.js';
import { drawPortraitArt } from './christian-head.js';
import { drawChairBack, drawChairSeat, drawSitting } from './boss-view.js';
import { drawText, textWidth } from './font.js';
import { drawField, drawOnlineScreen, onlineButtons } from './online-screens.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';

const { width, height } = CONFIG.screen;
const CENTER = { align: 'center' };
const CONTROLS = [
  ['WASD', 'Move'], ['Mouse', 'Aim'], ['Left click', 'Light attack, 3 hit combo'],
  ['Right click', 'Heavy attack, hold to charge'], ['Shift or F', 'Parry orange attacks'],
  ['Space', 'Dodge roll'], ['R', 'Heal'], ['E', 'Bow at him, or revive a friend'], ['Esc', 'Pause'],
];

const STAGES = ['1. Chud', '2. Alpha', '3. Werewolf', '4. Best friend'];

const intro = makeCanvas(80, 80);
const portrait = makeCanvas(36, 36);

function settingRows(x, y) {
  return [['volume', 'Volume'], ['music', 'Music'], ['shake', 'Shake']].flatMap(([key, label], row) =>
    Array.from({ length: 11 }, (_, value) => ({
      id: `${key}:${value}`, setting: key, value, label, x: x + 40 + value * 8, y: y + row * 13, w: 8, h: 11,
    })));
}

// What can be clicked on each screen
export function buttonsFor(mode, online) {
  switch (mode) {
    case 'title': return [
      ...CONFIG.story.map((stage, i) => ({ id: `stage:${stage}`, text: STAGES[i], x: 14 + (i % 2) * 90, y: 34 + Math.floor(i / 2) * 22, w: 86, h: 18, quiet: true })),
      { id: 'start', text: 'Enter the basement', x: 222, y: 102, w: 100, h: 18 },
      { id: 'online', text: 'Play with friends', x: 14, y: 80, w: 176, h: 18 },
      { id: 'cameron', text: "Cameron's show", x: 332, y: 102, w: 80, h: 18, quiet: true },
      ...settingRows(222, 226),
    ];
    case 'online':
    case 'lobby': return onlineButtons(mode, online);
    case 'paused': return online?.room ? [
      { id: 'resume', text: 'Resume', x: 195, y: 100, w: 90, h: 18 },
      { id: 'leave', text: 'Leave the game', x: 195, y: 124, w: 90, h: 18 },
      ...settingRows(178, 166),
    ] : [
      { id: 'resume', text: 'Resume', x: 195, y: 88, w: 90, h: 18 },
      { id: 'restart', text: 'Restart fight', x: 195, y: 112, w: 90, h: 18 },
      { id: 'title', text: 'Quit to title', x: 195, y: 136, w: 90, h: 18 },
      ...settingRows(178, 166),
    ];
    case 'lost': return [{ id: 'restart', text: online?.room ? 'Back to stage 1' : 'Enter to retry', x: 190, y: 172, w: 100, h: 18 }];
    case 'won': return [{ id: 'restart', text: online?.room ? 'To the lobby' : 'Play again', x: 190, y: 206, w: 100, h: 18 }];
    default: return [];
  }
}

function drawButtons(ctx, mode, pointer, settings, online) {
  for (const b of buttonsFor(mode, online)) {
    const hover = pointer.x >= b.x && pointer.x < b.x + b.w && pointer.y >= b.y && pointer.y < b.y + b.h;
    if (b.field) {
      drawField(ctx, b, online.form, hover);
      continue;
    }
    if (b.text) {
      rect(ctx, b.x, b.y, b.w, b.h, OUTLINE);
      rect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, hover ? '#ee6f78' : b.quiet ? '#4a4168' : '#c2374a');
      rect(ctx, b.x + 1, b.y + b.h - 3, b.w - 2, 2, b.quiet ? '#332c4c' : '#8f2c3b');
      drawText(ctx, b.text, b.x + b.w / 2, b.y + 6, '#ffffff', CENTER);
      continue;
    }
    const on = settings[b.setting] >= b.value;
    if (b.value === 0) {
      drawText(ctx, b.label, b.x - 40, b.y + 3, '#cfc8e6');
      drawText(ctx, '0', b.x + 2, b.y + 3, settings[b.setting] === 0 ? '#ffffff' : hover ? '#ffd36b' : '#77708c');
    } else {
      rect(ctx, b.x + 1, b.y + 2, 6, 7, hover ? '#ffd36b' : on ? '#a978ff' : '#2a2438');
    }
  }
}

function heading(ctx, text, y, color, scale) {
  drawText(ctx, text, width / 2 + scale, y + scale, OUTLINE, { scale, align: 'center' });
  drawText(ctx, text, width / 2, y, color, { scale, align: 'center' });
}

const shade = (ctx, alpha) => rect(ctx, 0, 0, width, height, `rgba(11,9,18,${alpha})`);
const clock = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;

export function drawScreen(ctx, { mode, modeTime, pointer, settings, stats, fight, online }) {
  const { REVIEWS, TIPS } = SCRIPTS[fight];
  const story = fight !== 'cameron';
  const who = story ? 'Christian' : 'Cameron';
  if (mode === 'title') {
    shade(ctx, 0.62);
    portrait.ctx.clearRect(0, 0, 36, 36);
    const form = CONFIG.story[Math.floor(modeTime / 3.5) % CONFIG.story.length]; // all four, in turn
    drawPortraitArt(portrait.ctx, 0, 0, modeTime % 3.5 > 2.6 ? 'taunting' : 'normal', 1, form);
    drawText(ctx, 'Jump to a stage', 14, 24, '#cfc8e6');
    ctx.drawImage(portrait.canvas, 12, height - 180, 180, 180);
    for (const [text, y, color] of [['Fight', 24, '#ffffff'], ['Christian', 58, '#ff6b76']]) {
      drawText(ctx, text, 226, y + 4, OUTLINE, { scale: 6 });
      drawText(ctx, text, 222, y, color, { scale: 6 });
    }
    CONTROLS.forEach(([key, action], i) => {
      drawText(ctx, key, 222, 128 + i * 10, '#ffd36b');
      drawText(ctx, action, 276, 128 + i * 10, '#e6e0f5');
    });
  } else if (mode === 'online' || mode === 'lobby') {
    shade(ctx, 0.8);
    drawOnlineScreen(ctx, mode, online);
  } else if (mode === 'intro') {
    drawIntro(ctx, modeTime);
  } else if (mode === 'paused') {
    shade(ctx, 0.75);
    heading(ctx, online?.room ? 'Menu' : 'Paused', 46, '#ffffff', 5);
    if (online?.room) drawText(ctx, `The fight goes on without you! Ping ${online.ping}`, width / 2, 84, '#ffd36b', CENTER);
  } else if (mode === 'lost') {
    const t = modeTime - CONFIG.screens.deathDelay;
    if (t < 0) return;
    shade(ctx, Math.min(0.75, t * 3));
    heading(ctx, 'You got cooked', 62, '#ff4f5e', 6);
    heading(ctx, `Attempt ${stats.attempts}`, 104, '#ffffff', 2);
    heading(ctx, `${who} had ${Math.max(1, Math.ceil(stats.bossHealth * 100))}% health left`, 120, '#cfc8e6', 2);
    const [quote, critic] = REVIEWS[stats.attempts % REVIEWS.length];
    drawText(ctx, `"${quote}"`, width / 2, 144, '#ffd36b', CENTER);
    drawText(ctx, `- ${critic}`, width / 2, 153, '#a99a6a', CENTER);
    drawText(ctx, `Tip: ${TIPS[stats.attempts % TIPS.length]}`, width / 2, 202, '#cfc8e6', CENTER);
  } else if (mode === 'won') {
    const t = modeTime - CONFIG.screens.victoryDelay;
    if (t < 0) return;
    shade(ctx, Math.min(0.78, t * 2));
    heading(ctx, `${who} defeated`, 62, '#ffd36b', 5);
    heading(ctx, `Time ${clock(stats.time)}`, 106, '#ffffff', 2);
    heading(ctx, `${stats.attempts} ${stats.attempts === 1 ? 'attempt' : 'attempts'}`, 124, '#ffffff', 2);
    const verdict = story ? 'Four Christians. One knight. Zero healthy coping mechanisms.' : 'You received a standing ovation. Cameron is telling people it was for him.';
    drawText(ctx, verdict, width / 2, 144, '#cfc8e6', CENTER);
    const teaser = story ? 'See you Sunday.' : "He's hitting the gym...";
    const typed = Math.floor((t - CONFIG.screens.teaserDelay) * 14);
    if (typed > 0) {
      const x = (width - textWidth(teaser, 3)) / 2;
      drawText(ctx, teaser.slice(0, typed), x, 164, '#ff6b76', { scale: 3 });
    }
  }
  const ready = mode === 'lost' ? modeTime > CONFIG.screens.deathDelay : mode === 'won' ? modeTime > CONFIG.screens.victoryDelay : true;
  if (ready) drawButtons(ctx, mode, pointer, settings, online);
}

// Cameron spins round on his throne to face you, then his name card slides in.
function drawIntro(ctx, t) {
  shade(ctx, 0.7);
  const spinTime = 1.7;
  const p = Math.min(1, t / spinTime);
  const turn = Math.PI + (1 - (1 - p) ** 2) * Math.PI * 5; // starts with his back to you
  const facing = Math.cos(turn);
  const { canvas, ctx: art } = intro;
  art.setTransform(1, 0, 0, 1, 0, 0);
  art.clearRect(0, 0, 80, 80);
  art.translate(40, 70);
  if (facing > 0) {
    drawChairBack(art, 0, 0, false);
    drawSitting(art, { left: [-13, -14], right: [13, -14] });
  } else {
    drawChairSeat(art, 0, 0);
    drawChairBack(art, 0, 0, true);
  }
  const scale = 3;
  const w = Math.max(24, Math.round(80 * Math.abs(facing))) * scale;
  ctx.drawImage(canvas, Math.round(width / 2 - w / 2), -6, w, 80 * scale);

  const slide = Math.min(1, Math.max(0, (t - spinTime) / 0.25));
  if (slide > 0) {
    const x = Math.round((1 - slide) * -width);
    rect(ctx, x, 192, width, 46, '#0b0912');
    rect(ctx, x, 192, width, 2, '#c2374a');
    rect(ctx, x, 236, width, 2, '#c2374a');
    drawText(ctx, CONFIG.boss.name, x + width / 2, 200, '#ffffff', { scale: 5, align: 'center' });
    drawText(ctx, 'Stage 1: a one man show. You are the problem.', x + width / 2, 228, '#ff6b76', CENTER);
  }
  drawText(ctx, 'Click or Enter to skip', width - 8, height - 9, '#77708c', { align: 'right' });
}
