// The two screens before an online game, and the skip votes during its scenes.
// `online` is { form: { name, code, focus, message }, room, me, code, ping, isHost }.

import { CONFIG } from '../config.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';
import { drawWarrior, playerColor } from './player-view.js';

const { width, height } = CONFIG.screen;
const CENTER = { align: 'center' };
const STORIES = [['chud', 'Fight Christian'], ['lord', 'Fight KJ Lark'], ['donkey', 'Fight Mi-Cuh'], ['liberal', 'Fight Cameron']];
const LATER = [['alpha', 'Alpha'], ['wolf', 'Werewolf'], ['bestie', 'Maid'], ['juggler', 'Juggler'], ['seal', 'SEAL'], ['wheel', 'Wheel'], ['couple', 'Couple'], ['recital', 'Recital'], ['daddy', 'Daddy']];
const knight = makeCanvas(72, 72);

export function onlineButtons(mode, online) {
  if (mode === 'online') {
    return [
      { id: 'field:name', field: 'name', x: 165, y: 86, w: 150, h: 18 },
      { id: 'create', text: 'Make a new game', x: 165, y: 116, w: 150, h: 20 },
      { id: 'field:code', field: 'code', x: 165, y: 166, w: 70, h: 18 },
      { id: 'join', text: 'Join', x: 241, y: 166, w: 74, h: 18 },
      { id: 'title', text: 'Back', x: 205, y: 222, w: 70, h: 18, quiet: true },
    ];
  }
  const start = !online?.isHost ? [] : [
    ...STORIES.map(([stage, text], i) => ({ id: `go:${stage}`, text, x: 36 + i * 103, y: 186, w: 99, h: 20 })),
    ...LATER.map(([stage, text], i) => ({ id: `go:${stage}`, text, x: 31 + i * 46 + (i > 2 ? 2 : 0) + (i > 4 ? 2 : 0) + (i > 7 ? 2 : 0), y: 212, w: 44, h: 18, quiet: true })),
  ];
  return [
    { id: 'copy', text: online?.form.copied ? 'Copied!' : 'Copy the invite link', x: 175, y: 68, w: 130, h: 18 },
    ...start,
    { id: 'leave', text: 'Leave', x: 205, y: 240, w: 70, h: 18, quiet: true },
  ];
}

export function drawField(ctx, b, form, hover) {
  const focused = form.focus === b.field;
  rect(ctx, b.x, b.y, b.w, b.h, focused ? '#ffd36b' : hover ? '#a99fd0' : '#6b6390');
  rect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, '#17131f');
  const text = form[b.field];
  drawText(ctx, text, b.x + 6, b.y + 5, '#ffffff', { scale: 2 });
  if (focused && Math.floor(performance.now() / 450) % 2) {
    rect(ctx, b.x + 7 + (text ? textWidth(text, 2) + 1 : 0), b.y + 4, 1, 11, '#ffd36b');
  }
}

const title = (ctx, text, y, scale, color = '#ffffff') => {
  drawText(ctx, text, width / 2 + scale, y + scale, OUTLINE, { scale, align: 'center' });
  drawText(ctx, text, width / 2, y, color, { scale, align: 'center' });
};

export function drawOnlineScreen(ctx, mode, online) {
  if (mode === 'lobby') return drawLobby(ctx, online);
  title(ctx, 'Play with friends', 30, 4);
  drawText(ctx, 'Your name', 165, 77, '#cfc8e6');
  drawText(ctx, 'Or join a friend. Type the 4 letters of their game', width / 2, 153, '#cfc8e6', CENTER);
  drawText(ctx, online.form.message, width / 2, 198, '#ff8a94', CENTER);
}

function drawLobby(ctx, { room, me, code, isHost }) {
  drawText(ctx, 'Game code', width / 2, 14, '#cfc8e6', CENTER);
  title(ctx, code, 26, 6, '#ffd36b');
  for (let slot = 0; slot < CONFIG.coop.maxPlayers; slot++) {
    const x = 60 + slot * 92;
    const member = room.members.find((m) => m.slot === slot);
    rect(ctx, x, 98, 84, 78, OUTLINE);
    rect(ctx, x + 1, 99, 82, 76, member ? '#2c2540' : '#1b1726');
    if (!member) {
      drawText(ctx, 'Empty', x + 42, 134, '#77708c', CENTER);
      continue;
    }
    const { canvas, ctx: art } = knight;
    art.clearRect(0, 0, 72, 72);
    drawWarrior(art, 30, 40, { state: 'move', facing: -0.3, slot, stateTicks: 0 }, 0, performance.now() / 1000 + slot);
    ctx.globalAlpha = member.away ? 0.35 : 1;
    ctx.drawImage(canvas, 8, 8, 56, 40, x - 14, 96, 112, 80);
    ctx.globalAlpha = 1;
    rect(ctx, x + 1, 153, 82, 22, '#1b1726');
    drawText(ctx, member.name, x + 42, 157, playerColor(slot), CENTER);
    const role = [member.id === me && 'You', member.id === room.host && 'Host', member.away && 'Reconnecting'].filter(Boolean).join(', ');
    drawText(ctx, role, x + 42, 166, '#9a93b4', CENTER);
  }
  if (!isHost) drawText(ctx, 'Waiting for the host to start', width / 2, 194, '#ffffff', CENTER);
}

// A scene ends early only when everyone wants it to.
export function drawVotes(ctx, online) {
  if (!online?.room) return;
  const here = online.room.members.filter((m) => !m.away);
  const votes = here.filter((m) => m.skip).length;
  if (!votes || here.length < 2) return;
  const text = `${votes} of ${here.length} want to skip`;
  rect(ctx, width - textWidth(text) - 14, height - 24, textWidth(text) + 10, 11, 'rgba(11,9,18,0.8)');
  drawText(ctx, text, width - 9, height - 21, '#ffd36b', { align: 'right' });
}
