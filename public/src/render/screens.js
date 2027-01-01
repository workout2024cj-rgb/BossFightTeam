// Everything that isn't the fight itself: title, pause, death and victory.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { drawField, drawOnlineScreen, onlineButtons } from './online-screens.js';
import { OUTLINE, rect } from './pixels.js';
import { drawLost, drawWon, heading } from './result-screens.js';
import { drawStageCard, drawTitle } from './title-screen.js';

const { width, height } = CONFIG.screen;
const CENTER = { align: 'center' };

const NAMES = { chud: 'Chud', alpha: 'Alpha', wolf: 'Werewolf', bestie: 'Maid', lord: 'Lord', juggler: 'Juggler', seal: 'SEAL', donkey: 'Donkey', wheel: 'Onewheel', couple: 'Couple', recital: 'Recital', liberal: 'Open mic', daddy: 'Daddy' };

// Which boss the title screen shows
const storyTabs = (story) => [['christian', 'Christian', CONFIG.story], ['kj', 'KJ Lark', CONFIG.kjStory], ['mi', 'Mi-Cuh', CONFIG.miStory], ['cam', 'Cameron', CONFIG.camStory]].map(([id, text, stages], i) => ({
  id: `story:${id}`, text, x: 251 + i * 55, y: 194, w: 52, h: 15, quiet: story !== stages,
}));

function settingRows(x, y) {
  return [['volume', 'Volume'], ['music', 'Music'], ['shake', 'Camera']].flatMap(([key, label], row) =>
    Array.from({ length: 11 }, (_, value) => ({
      id: `${key}:${value}`, setting: key, value, label, x: x + 40 + value * 8, y: y + row * 13, w: 8, h: 11,
    })));
}

// What can be clicked on each screen
export function buttonsFor(mode, online, story = CONFIG.story) {
  switch (mode) {
    case 'title': return [
      ...storyTabs(story),
      ...story.map((stage, i) => ({ id: `stage:${stage}`, stage, text: NAMES[stage], x: 251 + Math.round((4 - story.length) * 27.5) + i * 55, y: 212, w: 51, h: 51 })),
      { id: 'stage:chud', text: 'Fight Christian', x: 14, y: 75, w: 218, h: 11 },
      { id: 'stage:lord', text: 'Fight KJ Lark', x: 14, y: 87, w: 218, h: 11 },
      { id: 'stage:donkey', text: 'Fight Mi-Cuh', x: 14, y: 99, w: 218, h: 11 },
      { id: 'stage:liberal', text: 'Fight Cameron', x: 14, y: 111, w: 218, h: 11 },
      { id: 'online', text: 'Play with friends', x: 14, y: 123, w: 218, h: 11 },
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
    case 'lost': return [{ id: 'restart', text: online?.room ? 'Try again' : 'Enter to retry', x: 190, y: 176, w: 100, h: 18 }];
    case 'won': return [{ id: 'restart', text: online?.room ? 'To the lobby' : 'Play again', x: 190, y: 206, w: 100, h: 18 }];
    default: return [];
  }
}

function drawButtons(ctx, mode, pointer, settings, online, story) {
  for (const b of buttonsFor(mode, online, story)) {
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
      drawText(ctx, b.text, b.x + b.w / 2, b.y + Math.floor((b.h - 5) / 2), '#ffffff', CENTER);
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

export function drawScreen(ctx, { mode, modeTime, pointer, settings, stats, fight, online, story }) {
  if (mode === 'title') {
    drawTitle(ctx, modeTime, story);
  } else if (mode === 'online' || mode === 'lobby') {
    shade(ctx, 0.8);
    drawOnlineScreen(ctx, mode, online);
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
  if (ready) drawButtons(ctx, mode, pointer, settings, online, story);
}
