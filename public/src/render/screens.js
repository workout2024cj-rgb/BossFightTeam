// Everything that isn't the fight itself: title, intro, pause, death and victory.

import { CONFIG } from '../config.js';
import { drawChairBack, drawChairSeat, drawSitting } from './boss-view.js';
import { drawText } from './font.js';
import { drawField, drawOnlineScreen, onlineButtons } from './online-screens.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';
import { drawLost, drawWon, heading } from './result-screens.js';
import { drawStageCard, drawTitle } from './title-screen.js';

const { width, height } = CONFIG.screen;
const CENTER = { align: 'center' };

const STAGES = ['Chud', 'Alpha', 'Werewolf', 'Bestie'];

const intro = makeCanvas(80, 80);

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
      ...CONFIG.story.map((stage, i) => ({ id: `stage:${stage}`, stage, text: STAGES[i], x: 251 + i * 55, y: 212, w: 51, h: 51 })),
      { id: 'start', text: 'Enter the basement', x: 14, y: 80, w: 218, h: 18 },
      { id: 'online', text: 'Play with friends', x: 14, y: 102, w: 128, h: 18 },
      { id: 'cameron', text: "Cameron's show", x: 146, y: 102, w: 86, h: 18, quiet: true },
      ...settingRows(14, 230),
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
    case 'lost': return [{ id: 'restart', text: online?.room ? 'Back to stage 1' : 'Enter to retry', x: 190, y: 176, w: 100, h: 18 }];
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
    if (b.stage) {
      drawStageCard(ctx, b, hover);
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

const shade = (ctx, alpha) => rect(ctx, 0, 0, width, height, `rgba(11,9,18,${alpha})`);

export function drawScreen(ctx, { mode, modeTime, pointer, settings, stats, fight, online }) {
  if (mode === 'title') {
    drawTitle(ctx, modeTime);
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
    if (t >= 0) drawLost(ctx, t, { stats, fight });
  } else if (mode === 'won') {
    const t = modeTime - CONFIG.screens.victoryDelay;
    if (t >= 0) drawWon(ctx, t, { stats, fight });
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
