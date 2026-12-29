// The front row, seen from behind. They react to the show; nobody in it can be hurt.

import { CONFIG, TICK } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, rect } from './pixels.js';

const { width, height } = CONFIG.screen;
const COATS = ['#3a2a4a', '#2c3350', '#43293a', '#27403f', '#4a3a2c', '#352f45'];
const HAIR = ['#241a20', '#4a3024', '#6b4a2a', '#2b2433', '#7a6a5a', '#53303a'];
const RIM = '#c99a5a'; // stage light catching the tops of their heads
const SKIN = ['#b98468', '#8a5a44', '#c99a80', '#6b4434'];

// The health bars cover the left end, so everyone worth watching sits further right.
const SPECIAL = { 13: 'sleeper', 16: 'phone', 19: 'mum', 22: 'judge', 23: 'judge', 24: 'judge', 27: 'hat' };
const MOODS = {
  ovation: { hop: 5, time: 4, arms: true },
  victory: { hop: 5, time: 8, arms: true },
  encore: { hop: 4, time: 3, arms: true },
  critical: { hop: 4, time: 1, arms: true },
  bowPaid: { hop: 2, time: 1.2, arms: true },
  gasp: { hop: 2, time: 0.6 },
  parry: { hop: 1, time: 0.5 },
};
const MOOD_FOR = {
  ovation: 'ovation', victory: 'victory', encore: 'encore', bowPaid: 'bowPaid', parry: 'parry',
  staggered: 'critical', wallSlam: 'critical', monologueInterrupted: 'critical',
  fakeDeath: 'gasp', death: 'gasp', enraged: 'gasp',
};
const SCORES = {
  wallSlam: ['9', '10', '2'], fakeDeath: ['1', '0', '10'], ovation: ['10', '10', '10'], bowPaid: ['8', '9', '7'],
  monologueFinished: ['3', '2', '1'], death: ['6', '7', '4'], victory: ['10', '10', '9'], critical: ['10', '10', '8'],
};

export function createAudience() {
  const seats = Array.from({ length: Math.ceil(width / 14) + 1 }, (_, i) => ({
    x: i * 14 + ((i * 5) % 4), role: SPECIAL[i], low: (i * 7) % 3, beat: (i * 37) % 11,
    coat: COATS[(i * 5) % COATS.length], hair: HAIR[(i * 7) % HAIR.length], skin: SKIN[(i * 3) % SKIN.length], style: (i * 3) % 4,
  }));
  seats.sort((a, b) => Boolean(a.role) - Boolean(b.role)); // nobody sits in front of the good ones
  let mood = null;
  let left = 0;
  let scores = null;
  let scoresLeft = 0;

  function show(name, cards) {
    if (name) {
      mood = MOODS[name];
      left = mood.time;
    }
    if (cards) {
      scores = cards;
      scoresLeft = 2.2;
    }
  }

  function drawSeat(ctx, seat, clock, bored) {
    const { x, role, low, beat } = seat;
    const asleep = role === 'sleeper' && !(mood?.time >= 4);
    const hop = asleep || !mood ? 0 : Math.round(Math.abs(Math.sin(clock * 9 + beat)) * mood.hop);
    const bob = !mood && !asleep && Math.sin(clock * 2 + beat) > 0.7 ? 1 : 0;
    const y = 257 + low - hop + bob;
    const hx = x + (asleep || (bored && beat % 2) ? 3 : 0);
    const hy = y + (asleep ? 2 + Math.round(Math.sin(clock * 1.5)) : bored && beat % 3 === 0 ? 2 : 0);

    if (mood?.arms && !asleep && !role) {
      for (const side of [-1, 1]) {
        const clap = Math.sin(clock * 16 + beat) > 0 ? 2 : 0;
        rect(ctx, x + side * (7 - clap) - 1, y - 5, 3, 13, seat.coat);
        rect(ctx, x + side * (7 - clap) - 1, y - 8, 3, 3, seat.skin);
      }
    }
    rect(ctx, x - 7, y + 6, 15, height - y - 6, OUTLINE);
    rect(ctx, x - 6, y + 7, 13, height - y - 7, seat.coat);
    rect(ctx, hx - 1, y + 4, 3, 3, seat.skin);
    drawHair(ctx, hx, hy, seat);
    EXTRAS[role]?.(ctx, x, y, clock, seat);
  }

  function drawHair(ctx, x, y, { hair, style, role }) {
    disc(ctx, x, y, 5, OUTLINE);
    disc(ctx, x, y, 4, hair);
    rect(ctx, x - 2, y - 4, 5, 1, RIM);
    if (role === 'mum') { disc(ctx, x, y - 6, 3, OUTLINE); disc(ctx, x, y - 6, 2, hair); rect(ctx, x - 1, y - 8, 3, 1, RIM); }
    else if (style === 1) rect(ctx, x - 4, y + 2, 9, 5, hair);
    else if (style === 2) for (const side of [-6, 5]) rect(ctx, x + side, y - 1, 2, 5, hair);
  }

  const EXTRAS = {
    sleeper(ctx, x, y, clock) {
      for (let i = 0; i < 2; i++) {
        const rise = (clock * 0.5 + i * 0.5) % 1;
        ctx.globalAlpha = 1 - rise;
        drawText(ctx, 'z', x + 8 + Math.round(rise * 4), Math.round(y - 3 - rise * 9), '#cfd3ea');
      }
      ctx.globalAlpha = 1;
    },
    // Films the whole thing and will never watch it
    phone(ctx, x, y, clock, { coat, skin }) {
      rect(ctx, x + 5, y - 3, 3, 12, coat);
      rect(ctx, x + 2, y - 11, 9, 9, OUTLINE);
      rect(ctx, x + 3, y - 10, 7, 7, '#6b4a3a');
      rect(ctx, x + 5, y - 8, 3, 2, '#ecb99c');
      rect(ctx, x + 5, y - 9, 3, 1, '#2c1d18');
      rect(ctx, x + 5, y - 6, 3, 3, '#22212d');
      rect(ctx, x + 4, y - 2, 4, 2, skin);
    },
    // That's her boy up there
    mum(ctx, x, y, clock, { skin }) {
      const wave = Math.round(Math.sin(clock * 8) * 2);
      rect(ctx, x - 9 + wave, y - 7, 3, 3, skin);
      rect(ctx, x - 8, y - 4, 3, 11, '#7a3f6b');
      rect(ctx, x + 3, y - 6, 12, 8, OUTLINE);
      rect(ctx, x + 4, y - 5, 10, 6, '#8b8f9e');
      rect(ctx, x + 5, y - 4, 4, 3, '#5cc8ff');
      if (clock % 1 < 0.6) rect(ctx, x + 12, y - 4, 1, 1, '#ff5f5f');
      rect(ctx, x + 6, y + 2, 3, 3, skin);
    },
    judge(ctx, x, y, clock, seat) {
      if (scoresLeft <= 0) return;
      const up = Math.round(Math.min(1, (2.2 - scoresLeft) * 6, scoresLeft * 6) * 9);
      const card = seats.filter((s) => s.role === 'judge').indexOf(seat);
      rect(ctx, x - 1, y - up, 3, up, seat.skin);
      rect(ctx, x - 6, y - up - 9, 13, 10, OUTLINE);
      rect(ctx, x - 5, y - up - 8, 11, 8, '#f7f4ee');
      drawText(ctx, scores[card], x + 1, y - up - 6, '#3a2530', { align: 'center' });
    },
    // Blocks the view for the whole third row
    hat(ctx, x, y) {
      rect(ctx, x - 8, y - 5, 17, 3, OUTLINE);
      rect(ctx, x - 5, y - 13, 11, 9, OUTLINE);
      rect(ctx, x - 4, y - 12, 9, 7, '#3a3350');
      rect(ctx, x - 4, y - 7, 9, 2, '#b04a9c');
      rect(ctx, x - 4, y - 12, 9, 1, RIM);
    },
  };

  return {
    handle(event) {
      const critical = event.type === 'bossHit' && event.critical;
      const name = critical ? 'critical' : event.type;
      show(critical ? 'critical' : MOOD_FOR[event.type], SCORES[name]);
    },
    step() {
      scoresLeft = Math.max(0, scoresLeft - TICK);
      left -= TICK;
      if (left <= 0) mood = null;
    },
    // During a speech, half of them stop pretending to pay attention.
    draw(ctx, clock, world) {
      const bored = world?.boss?.attack?.name === 'monologue';
      for (const seat of seats) drawSeat(ctx, seat, clock, bored);
    },
  };
}
