// The pictures for the cutscenes in scenes.js. Everything is drawn from the scene's time
// alone, so skipping or a slow computer can't leave anything half finished.

import { CONFIG } from '../config.js';
import { SCENES } from '../scenes.js';
import { createPlayer } from '../sim/player.js';
import { drawChud, drawChudSitting } from './chud-view.js';
import { drawGamerChairBack, drawGamerChairSeat } from './chud-props.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, disc, limb, makeCanvas, rect } from './pixels.js';
import { drawWarrior } from './player-view.js';
import { drawSubtitle } from './subtitles.js';

const { width, height } = CONFIG.screen;
const BEAT = 0.4; // the phonk runs at 150 beats a minute
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => 1 - (1 - clamp01(v)) ** 3;
const CENTER = { align: 'center' };

export function createCutscenes(basement) {
  const sprite = makeCanvas(160, 160);
  const tint = makeCanvas(160, 160);
  const frame = makeCanvas(width, height);
  const knight = createPlayer('scene', 0, 0);

  // Paints a sprite with its feet at (x, y), enlarged by a whole number
  function actor(ctx, x, y, scale, paint, { squash = 1, color, alpha = 1 } = {}) {
    sprite.ctx.setTransform(1, 0, 0, 1, 0, 0);
    sprite.ctx.clearRect(0, 0, 160, 160);
    sprite.ctx.translate(80, 130);
    paint(sprite.ctx);
    let image = sprite.canvas;
    if (color) {
      tint.ctx.globalCompositeOperation = 'copy';
      tint.ctx.drawImage(sprite.canvas, 0, 0);
      tint.ctx.globalCompositeOperation = 'source-in';
      rect(tint.ctx, 0, 0, 160, 160, color);
      image = tint.canvas;
    }
    const w = Math.max(2, Math.round(160 * squash)) * scale;
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, Math.round(x - w / 2), Math.round(y - 130 * scale), w, 160 * scale);
    ctx.globalAlpha = 1;
  }

  const drawKnight = (facing, walk = 0, clock = 0) => (art) => drawWarrior(art, 0, 0, { ...knight, facing }, walk, clock);
  const vignette = (ctx, x, y, radius, dark, squash = 1) => {
    for (let row = 0; row < height; row += 2) {
      const inside = 1 - ((row - y) / (radius * squash)) ** 2;
      const half = inside > 0 ? Math.round(Math.sqrt(inside) * radius / 2) * 2 : 0;
      rect(ctx, 0, row, Math.max(0, x - half), 2, dark);
      rect(ctx, x + half, row, Math.max(0, width - x - half), 2, dark);
    }
  };
  const bars = (ctx) => { rect(ctx, 0, 0, width, 24, '#000000'); rect(ctx, 0, height - 30, width, 30, '#000000'); };
  const flash = (ctx, t, length = 0.35, color = '255,255,255') => {
    if (t >= 0 && t < length) rect(ctx, 0, 0, width, height, `rgba(${color},${1 - t / length})`);
  };

  function sky(ctx, t, colors) {
    colors.forEach((color, i) => rect(ctx, 0, Math.floor((i * height) / colors.length), width, Math.ceil(height / colors.length), color));
    for (let i = 0; i < 60; i++) {
      const twinkle = Math.sin(t * 2 + i * 1.7) > -0.4;
      if (twinkle) rect(ctx, (i * 83) % width, 26 + ((i * 47) % 110), 1, 1, i % 4 ? '#8f8cc0' : '#ffffff');
    }
  }

  // A perfectly normal house, apart from one window at ground level
  function house(ctx, t) {
    sky(ctx, t, ['#0b0b20', '#10112c', '#171839', '#1f2047', '#272850']);
    disc(ctx, 396, 62, 17, '#f4eed2');
    disc(ctx, 389, 58, 15, '#10112c');
    const push = ease(t / 2.6) * 10;
    rect(ctx, 0, 196, width, 74, '#101a18');
    for (let i = 0; i < 90; i++) rect(ctx, (i * 41) % width, 194 + (i % 3), 1, 3, '#1c2f28');
    const x = 150;
    const y = Math.round(86 - push);
    for (let i = 0; i < 44; i++) rect(ctx, x + 90 - i * 2.4, y + i, 5 + i * 4.8, 1, i % 4 ? '#2a2036' : '#352a44');
    rect(ctx, x, y + 44, 184, 72, '#3b3450');
    for (let i = 0; i < 9; i++) rect(ctx, x, y + 52 + i * 8, 184, 1, '#332c46');
    for (const wx of [18, 134]) { rect(ctx, x + wx, y + 58, 32, 26, OUTLINE); rect(ctx, x + wx + 2, y + 60, 28, 22, '#191630'); rect(ctx, x + wx + 15, y + 60, 2, 22, OUTLINE); }
    rect(ctx, x + 78, y + 66, 28, 50, OUTLINE);
    rect(ctx, x + 80, y + 68, 24, 48, '#5a2f36');
    rect(ctx, x + 99, y + 92, 2, 2, '#ffd36b');
    // The basement window, and what it does to the lawn
    const glow = Math.floor(t * 7) % 5 === 0 ? 0.65 : 1;
    ctx.globalAlpha = 0.22 * glow;
    for (let i = 0; i < 30; i++) rect(ctx, x + 126 - i * 1.4, y + 116 + i, 46 + i * 2.8, 1, '#ff2d62');
    ctx.globalAlpha = 1;
    rect(ctx, x + 126, y + 104, 46, 12, OUTLINE);
    rect(ctx, x + 128, y + 106, 42, 9, glow === 1 ? '#ff4f7c' : '#a978ff');
    if (t > 0.7) drawText(ctx, '3:47 AM.'.slice(0, Math.floor((t - 0.7) * 16)), 24, 34, '#ffffff', { scale: 2 });
    if (t > 1.3) drawText(ctx, 'A quiet street. One basement is not quiet.'.slice(0, Math.floor((t - 1.3) * 45)), 24, 50, '#b9b4d8');
    rect(ctx, 0, 0, width, height, `rgba(0,0,0,${1 - clamp01(t / 0.6)})`);
  }

  // Light from the open door falls down the stairs, and so does your shadow
  function stairs(ctx, t) {
    rect(ctx, 0, 0, width, height, '#0b0a12');
    for (let i = 0; i < 9; i++) {
      const w = 84 + i * 26;
      const y = 78 + i * 18;
      rect(ctx, 240 - w / 2, y, w, 18, i % 2 ? '#2a2130' : '#30263a');
      rect(ctx, 240 - w / 2, y, w, 3, '#6b5a4a');
      ctx.globalAlpha = 0.4 * (1 - i / 9);
      rect(ctx, 240 - 34 - i * 5, y, 68 + i * 10, 18, '#ffdf9a');
      ctx.globalAlpha = 1;
    }
    const open = ease(t / 0.6);
    rect(ctx, 204, 24, 72, 54, OUTLINE);
    rect(ctx, 240 - 32 * open, 26, 64 * open, 52, '#ffe9b8');
    const step = Math.min(3, Math.floor(Math.max(0, t - 0.7) / 0.55));
    const bob = Math.abs(Math.sin(t * 6)) * (step < 3 ? 2 : 0);
    actor(ctx, 240, 118 + step * 26 - bob, 3 + (step > 1 ? 1 : 0), drawKnight(Math.PI / 2, step < 3 ? t * 9 : 0, t));
  }

  function lair(ctx, zoom, focusX, focusY) {
    const w = width / zoom;
    const h = height / zoom;
    const sx = Math.max(0, Math.min(width - w, focusX - w / 2));
    const sy = Math.max(0, Math.min(height - h, focusY - h / 2));
    ctx.drawImage(basement, sx, sy, w, h, 0, 0, width, height);
  }

  function chair(ctx, t, turn, zoom) {
    lair(ctx, 3, 358, 62);
    vignette(ctx, 240, 150, 190 + Math.round(Math.sin(t * 9) * 3), 'rgba(6,4,14,0.75)', 0.75);
    const facing = Math.cos(turn);
    const talk = Math.floor(t * 9) % 2 ? 'shout' : 'smirk';
    actor(ctx, 240, zoom > 4 ? 292 : 238, zoom, (art) => {
      if (facing > 0) return drawChudSitting(art, { left: [-13, -14], right: [13, -14], look: 0, face: t > 0.6 ? talk : 'smirk' });
      drawGamerChairSeat(art, 0, 0);
      drawGamerChairBack(art, 0, 0, true);
    }, { squash: Math.max(0.12, Math.abs(facing)) });
  }

  // Name card: everything jumps on the beat
  function nameCard(ctx, t, { top, big, small, color, paint, shape = {} }) {
    const beat = t % BEAT;
    const kick = Math.max(0, 1 - beat / 0.16);
    rect(ctx, 0, 0, width, height, '#0d0914');
    for (let i = 0; i < 14; i++) {
      const y = ((i * 41 + t * 260) % (height + 60)) - 30;
      rect(ctx, 0, Math.round(y), width, 6 + (i % 3) * 5, i % 2 ? '#1d0d24' : '#2a0f2c');
    }
    const shift = Math.round(kick * 5);
    const size = shape.color ? 2 : 4;
    for (const [dx, tone] of [[-shift - 3, '#ff2d62'], [shift + 3, '#5cc8ff']]) actor(ctx, 118 + dx, 236, size, paint, { color: tone, alpha: 0.6 });
    actor(ctx, 118, 236, kick > 0.5 ? size + 1 : size, paint, shape);
    const x = 336 + Math.round((1 - ease(t / 0.22)) * 320);
    rect(ctx, x - 130, 96, 300, 66, '#000000');
    rect(ctx, x - 130, 96, 300, 2, color);
    rect(ctx, x - 130, 160, 300, 2, color);
    drawText(ctx, top, x, 104, '#ffffff', { align: 'center', scale: 2 });
    drawText(ctx, big, x + 3, 121, color, { align: 'center', scale: 6 });
    drawText(ctx, big, x, 118, '#ffffff', { align: 'center', scale: 6 });
    if (t > 0.8) drawText(ctx, small, x, 170, '#cfc8e6', CENTER);
    flash(ctx, t);
  }

  const chudBoss = (more) => ({ state: 'stalk', facing: Math.PI / 2, time: 0, enraged: false, attack: null, ...more });

  function chudIntro(ctx, t, { shots }) {
    if (t < shots.stairs) house(ctx, t);
    else if (t < shots.chair) stairs(ctx, t - shots.stairs);
    else if (t < shots.card) {
      const p = clamp01((t - shots.spin) / 0.9);
      const turn = Math.PI + ease(p) * Math.PI * 3;
      // Creeps closer as the beat builds
      const zoom = t < shots.spin ? 3 : t < shots.card - 1.9 ? 4 : 5;
      chair(ctx, t - shots.spin, turn, zoom);
    } else {
      nameCard(ctx, t - shots.card, {
        top: 'Christian', big: 'The Chud', small: 'Top Discord mod. Undefeated in his own basement.', color: '#ff2d62',
        paint: (art) => drawChud(art, chudBoss({ state: 'taunt', enraged: true }), 0, t),
      });
    }
  }

  // The Alpha as a shape only: his face is still to come
  function drawAlphaShape(ctx, clock) {
    const breathe = Math.round(Math.sin(clock * 2.4));
    const c = OUTLINE;
    for (const side of [-1, 1]) {
      limb(ctx, side * 7, -26, side * 10, -2, 11, c);
      rect(ctx, side * 10 - 6, -3, 13, 5, c);
      limb(ctx, side * 19, -60 - breathe, side * 27, -44, 13, c);
      limb(ctx, side * 27, -44, side * 25, -26, 10, c);
      disc(ctx, side * 25, -24, 5, c);
    }
    for (let i = 0; i < 36; i++) { const half = 22 - Math.round(i * 0.33); rect(ctx, -half, -64 - breathe + i, half * 2 + 1, 1, c); }
    rect(ctx, -8, -72 - breathe, 17, 9, c);
    disc(ctx, 0, -78 - breathe, 9, c);
  }

  function changing(ctx, t, { shots }) {
    const shake = t > shots.glow ? Math.round(Math.sin(t * 70) * Math.min(4, (t - shots.glow) * 0.7)) : 0;
    lair(ctx, 2, 200, 150);
    rect(ctx, 0, 0, width, height, 'rgba(6,4,14,0.45)');
    const power = clamp01((t - shots.glow) / 6);
    const cx = 300 + shake;
    if (power > 0) {
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2 + t * 0.7;
        ctx.globalAlpha = 0.1 + power * 0.25;
        limb(ctx, cx, 160, cx + Math.cos(angle) * 330 * power, 160 + Math.sin(angle) * 330 * power, 4, '#ffd36b');
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 26; i++) {
        const rise = (t * (0.5 + (i % 5) * 0.12) + i * 0.13) % 1;
        if (i / 26 < power + 0.1) rect(ctx, cx - 60 + ((i * 47) % 120), 236 - rise * 170, 2, 5, i % 3 ? '#ffd36b' : '#ffffff');
      }
    }
    actor(ctx, 100, 232, 3, drawKnight(0, 0, t));
    if (t < shots.grow) {
      const hop = t > shots.glow ? Math.round(ease((t - shots.glow) / 4) * 26) : 0; // he floats. Sure.
      const boss = chudBoss({ state: hop > 4 ? 'taunt' : 'kneel' });
      if (power > 0) for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) actor(ctx, cx + dx, 228 - hop + dy, 3, (art) => drawChud(art, boss, 0, t), { color: '#ffd36b' });
      actor(ctx, cx, 228 - hop, 3, (art) => drawChud(art, boss, 0, t));
      if (power > 0) actor(ctx, cx, 228 - hop, 3, (art) => drawChud(art, boss, 0, t), { color: '#ffffff', alpha: power * power });
    } else {
      // Three pulses, and each one is bigger and flickers between who he was and who he will be
      const since = t - shots.grow;
      const pulse = Math.min(3, Math.floor(since / 0.7));
      const becoming = pulse === 3 || since % 0.7 < 0.12 * (pulse + 1);
      const shape = becoming ? (art) => drawAlphaShape(art, t) : (art) => drawChud(art, chudBoss({ state: 'taunt' }), 0, t);
      actor(ctx, cx, 234, becoming ? 2 : 3, shape, { color: '#ffffff' });
      flash(ctx, since % 0.7, pulse < 3 ? 0.2 : 0, '255,240,190');
    }
    rect(ctx, 0, 0, width, height, `rgba(255,255,255,${clamp01((t - shots.moon + 0.5) / 0.5)})`);
    if (t < 0.5) rect(ctx, 0, 0, width, height, `rgba(0,0,0,${1 - t / 0.5})`);
  }

  function moon(ctx, t) {
    sky(ctx, t, ['#08091c', '#0d1029', '#141838', '#1d2350', '#293066']);
    disc(ctx, 240, 118, 80, '#cfd6f2');
    disc(ctx, 240, 118, 76, '#f4f6ff');
    for (const [x, y, r] of [[210, 90, 9], [268, 134, 13], [252, 78, 5], [204, 142, 7]]) disc(ctx, x, y, r, '#dde2f6');
    for (let i = 0; i < 7; i++) rect(ctx, ((i * 97 + t * 14) % (width + 120)) - 120, 70 + i * 17, 110, 3, 'rgba(20,24,56,0.55)');
    // Barbells on the skyline: this is a gym roof
    rect(ctx, 0, 214, width, 56, '#05060f');
    for (const x of [44, 372]) { rect(ctx, x, 206, 66, 3, '#05060f'); for (const dx of [2, 8, 54, 60]) rect(ctx, x + dx, 197, 5, 21, '#05060f'); }
    const rise = Math.round((1 - ease(t / 1.2)) * 70);
    actor(ctx, 240, 218 + rise, 2, (art) => drawAlphaShape(art, t));
    if (t > 1.4 && t % 3 < 2.85) for (const x of [232, 244]) rect(ctx, x, 62 + rise, 5, 2, '#ffd36b'); // his eyes
    flash(ctx, t, 0.5);
  }

  function chudEnd(ctx, t, scene) {
    const { shots } = scene;
    if (t < shots.moon) changing(ctx, t, scene);
    else if (t < shots.card) moon(ctx, t - shots.moon);
    else {
      nameCard(ctx, t - shots.card, {
        top: 'Stage 2', big: 'The Alpha', small: 'He wakes up at 3 AM. Nobody asked. Coming soon.', color: '#ffb52e', shape: { color: '#ffb52e' },
        paint: (art) => drawAlphaShape(art, t),
      });
    }
  }

  return {
    draw(screen, name, t, line) {
      const { ctx } = frame;
      ({ chudIntro, chudEnd })[name](ctx, t, SCENES[name]);
      const card = t >= SCENES[name].shots.card;
      if (!card) bars(ctx);
      if (line) {
        const w = Math.min(420, textWidth(line.text) + 20);
        drawSubtitle(ctx, line, { x: Math.round(240 - w / 2), y: height - 27, w });
      }
      drawText(ctx, 'Click or Enter to skip', width - 6, 6, '#77708c', { align: 'right' });
      screen.drawImage(frame.canvas, 0, 0);
    },
  };
}
