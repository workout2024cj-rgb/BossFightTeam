// What only Cameron's fights show on the glass: his three acts, his boys' health, what is cancelled,
// the order of things to remember, and what to do about him.

import { CONFIG, TICK } from '../config.js';
import { bigArrow, crossOut, drawMetal, glowing, momentOf, moveIcon, stepTile } from './cam-fx.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, drawTwinkle, rect } from './pixels.js';
import { chance, clamp01, ease } from './scene-kit.js';

const NAMES = ['The Legend', 'The Boys', 'Final Form'];
const BARS = [['#c2374a', '#ee6f78'], ['#d9642a', '#ffb06a'], ['#e0a32e', '#fff0a8']]; // his health turns to gold
const TAGS = { christian: '#ffb52e', kj: '#ff7a80', micah: '#8fe08a' };
const MOVES = { light: 'Light', heavy: 'Heavy', heal: 'Heal' };

// Short enough for the strip under the floor, and in the letters of the pixel font
export function camHint(fight, boss, cam, clanged, learned) {
  if (fight === 'liberal') {
    if (boss.attack?.name === 'left' && boss.attack.phase === 'show') return 'Remember the arrows!';
    if (boss.attack?.name === 'hottake') return 'Stand in the gap!';
    return null;
  }
  if (boss.state === 'bow') return 'Heavy attack. End it!';
  if (cam.poses || boss.attack?.name === 'photo') return 'Remember the poses! Orange is parry, red is dodge.';
  if (boss.attack?.name === 'fullflex') return 'Hide behind one of the boys!';
  if (cam.act === 2 && !learned && !(cam.guardBroken > 0) && boss.state !== 'ascend' && !boss.stunned) return 'Knock one of the boys into him!';
  if (clanged) return cam.act === 2 ? 'Knock one of the boys into him!' : 'His abs block the front. Get behind him, or send a plate back!';
  return null;
}

export function createCamBars(fight) {
  let shown = 1; // his health as the bar tells it: it drops at once, but it fills slowly
  let filling = 0;
  let fresh = true;
  let act = 1;
  let learned = false; // knocked somebody into him already, so he knows
  let lost = 0; // a pip that has just gone out
  const acts = fight === 'daddy';

  return {
    acts,
    get share() { return shown; },
    get learned() { return learned; },
    handle(event) { if (event.type === 'actOver') lost = 0.9; if (event.type === 'boyCrash') learned = true; },
    step(world) {
      const { boss, cam } = world;
      act = cam?.act ?? 1;
      lost = Math.max(0, lost - TICK);
      if (!boss) return;
      const real = clamp01(boss.hp / boss.maxHp);
      const before = shown;
      if (fresh || real <= shown) shown = real;
      else shown = Math.min(real, shown + TICK * 0.75);
      fresh = false;
      filling = shown > before ? 0.3 : Math.max(0, filling - TICK);
    },

    // Three small bars, one for each act. What is over is over.
    drawActs(ctx, x, w, clock) {
      const label = NAMES[act - 1] ?? '';
      const gold = act === 3 ? (Math.sin(clock * 5) > 0 ? '#fff3b8' : '#ffd24a') : act === 2 ? '#ffb06a' : '#ee9aa4';
      drawText(ctx, label, x + w + 1, 4, OUTLINE, { align: 'right' });
      drawText(ctx, label, x + w, 3, gold, { align: 'right' });
      const x0 = x + w - textWidth(label) - 62;
      for (let i = 0; i < 3; i++) {
        const px = x0 + i * 19;
        const over = i < act - 1;
        const current = i === act - 1;
        rect(ctx, px - 1, 2, 18, 7, current ? '#ffffff' : '#0b0a12'); rect(ctx, px, 3, 16, 5, '#2a2438');
        if (over) { const dying = i === act - 2 && lost > 0 && Math.floor(lost * 12) % 2; if (dying) rect(ctx, px, 3, 16, 5, '#ffffff'); else for (let k = 0; k < 5; k++) rect(ctx, px + 5 + k, 3 + k, 2, 1, '#5a4c72'); continue; }
        const full = current ? Math.max(shown > 0 ? 1 : 0, Math.round(16 * shown)) : 16;
        rect(ctx, px, 3, full, 5, BARS[i][0]); rect(ctx, px, 3, full, 1, BARS[i][1]);
      }
    },

    // Returns whether it drew the big bar
    drawHealth(ctx, x, y, w, h, trail, clock) {
      if (!acts) return false;
      const [color, shine] = BARS[act - 1] ?? BARS[0];
      const full = shown > 0 ? Math.max(1, Math.round(w * shown)) : 0;
      rect(ctx, x - 1, y - 1, w + 2, h + 2, act === 3 ? '#8a5a1a' : '#0b0a12'); rect(ctx, x, y, w, h, '#2a2438');
      rect(ctx, x, y, Math.round(w * trail), h, '#f3e3b0');
      rect(ctx, x, y, full, h, color); rect(ctx, x, y, full, 1, shine); rect(ctx, x, y + h - 1, full, 1, 'rgba(20,10,30,0.3)');
      const gleam = Math.round((clock * 90) % 420); // polished
      for (let k = 0; k < h; k++) { const gx = gleam - k; if (gx >= 0 && gx + 3 <= full) rect(ctx, x + gx, y + k, 3, 1, 'rgba(255,255,255,0.35)'); }
      if (filling > 0 && full > 2) { rect(ctx, x + full - 3, y - 2, 4, h + 4, '#ffffff'); rect(ctx, x + Math.max(0, full - 26), y, Math.min(24, full), h, 'rgba(255,255,255,0.4)'); }
      return true;
    },

    // Your own bad news, next to your health
    drawMine(ctx, world, player, clock) {
      const lostMove = world.cam?.cancelled?.[player.id];
      if (!lostMove || lostMove.left <= 0) return;
      const last = lostMove.left < 1.5 && Math.floor(lostMove.left * 8) % 2;
      const x = 8;
      rect(ctx, x - 1, 222, 76, 19, OUTLINE); rect(ctx, x, 223, 74, 17, last ? '#ffffff' : '#e5263c'); rect(ctx, x + 1, 224, 72, 15, '#2a1220');
      ctx.drawImage(moveIcon(lostMove.move), x + 2, 225);
      crossOut(ctx, x + 3, 226, 11);
      drawText(ctx, MOVES[lostMove.move] ?? '', x + 19, 226, '#ffffff');
      drawText(ctx, 'Cancelled', x + 19, 233, '#ff8a98');
      drawText(ctx, String(Math.ceil(lostMove.left)), x + 71, 226, Math.floor(clock * 4) % 2 ? '#ffffff' : '#ffd36b', { scale: 2, align: 'right' });
    },

    draw(ctx, world, camera, clock) {
      const { boss, cam } = world;
      if (!cam || !boss) return;
      for (const boy of cam.boys ?? []) {
        if (['thrown', 'launched', 'down', 'arrive', 'cheer'].includes(boy.state) || boy.hp === undefined || boss.state === 'dead') continue;
        const at = camera.toScreen(boy.x, boy.y);
        const [x, y] = [Math.round(at.x), Math.max(44, Math.round(at.y) - 58)];
        rect(ctx, x - 12, y, 25, 4, OUTLINE); rect(ctx, x - 11, y + 1, 23, 2, '#3a3050'); rect(ctx, x - 11, y + 1, Math.round(23 * clamp01(boy.hp / (boy.maxHp || 1))), 2, TAGS[boy.id] ?? '#ffffff');
      }
      title(ctx, clock);
      // At the bottom, so that he and his friends stay in view. Somebody who stands behind it shines through.
      const strip = (make) => {
        const hidden = world.players.some((p) => { const at = camera.toScreen(p.x, p.y); return p.state !== 'dead' && Math.abs(at.x - 240) < 90 && at.y > 184; });
        ctx.save(); ctx.globalAlpha = hidden ? 0.5 : 1; ctx.translate(0, 144); make(); ctx.restore();
      };
      if (cam.poses) strip(() => poses(ctx, cam.poses, boss.attack, clock));
      if (boss.attack?.name === 'left' && boss.attack.arrows) strip(() => arrows(ctx, boss.attack));
      if (boss.state === 'bow') drawMetal(ctx, 'Finish it!', 240, 62 + Math.sin(clock * 8) * 2, 3, { metal: Math.floor(clock * 6) % 2 ? 'gold' : 'red' });
    },
  };
}

// He shows them once, on the beat. After that you have to know: a tile turns round when it is too late to look.
function poses(ctx, { steps, index, phase }, attack, clock) {
  const n = steps.length;
  const x0 = Math.round(240 - n * 15 + 2);
  rect(ctx, x0 - 5, 45, n * 30 + 6, 34, 'rgba(18,10,20,0.72)');
  steps.forEach((step, i) => {
    const show = phase === 'show';
    const state = show ? (i === index ? 'lit' : i < index ? 'dim' : 'hidden') : i < index ? 'done' : i === index && attack?.phase !== 'ready' ? 'lit' : 'hidden';
    const jump = i === index && state === 'lit' ? Math.round(Math.abs(Math.sin(clock * 7.2)) * 3) : 0;
    ctx.drawImage(stepTile(step, state), x0 + i * 30, 49 - jump);
  });
}

function arrows(ctx, { arrows: list, phase, shown, index }) {
  const n = list.length;
  const x0 = Math.round(240 - n * 13 + 1);
  rect(ctx, x0 - 4, 43, n * 26 + 6, 30, 'rgba(18,10,20,0.72)');
  list.forEach((side, i) => {
    const x = x0 + i * 26;
    const known = phase === 'show' && i <= shown;
    const over = phase !== 'show' && i < index;
    rect(ctx, x, 46, 24, 24, OUTLINE); rect(ctx, x + 1, 47, 22, 22, over ? '#241a30' : known && i === shown ? '#ffe3e8' : '#3a3050');
    if (known) ctx.drawImage(bigArrow(side, i === shown), x + 1, 47, 22, 22);
    else if (!over) drawText(ctx, '?', x + 13, 52, phase !== 'show' && i === index ? '#ffffff' : '#8a80ac', { scale: 3, align: 'center' });
    if (phase !== 'show' && i === index) for (const [a, b, c, d] of [[0, 0, 24, 1], [0, 23, 24, 1], [0, 0, 1, 24], [23, 0, 1, 24]]) rect(ctx, x + a, 46 + b, c, d, '#ffffff');
  });
}

// The title of an act, as large as it deserves. Low in the picture, where he is not.
function title(ctx, clock) {
  const act = momentOf('act');
  if (!act) return;
  const t = act.time / act.life;
  const pop = act.time < 0.1 ? 2.2 - act.time * 12 : 1;
  const alpha = t > 0.85 ? (1 - t) / 0.15 : 1;
  const y = act.number ? 196 : 158; // the photo has its poses down there
  const art = act.text.length > 10 ? 3 : 4;
  // A bar of light behind them
  glowing(ctx, () => { const wide = ease(act.time / 0.25) * 240 * alpha; for (const [h, a] of [[30, 0.18], [18, 0.22], [2, 0.5]]) { ctx.globalAlpha = a * alpha; rect(ctx, Math.round(240 - wide), y - (h >> 1) + (h === 2 ? 15 : 0), Math.round(wide * 2), h, '#c98a30'); } ctx.globalAlpha = 1; });
  drawMetal(ctx, act.text, 240, y, art, { grow: pop, alpha });
  if (act.number && act.time > 0.15) drawMetal(ctx, `Act ${'I'.repeat(act.number)}`, 240, y - 24, 2, { metal: 'blue', alpha });
  for (let i = 0; i < 6; i++) { const p = (clock * 0.9 + i / 6) % 1; if (p < 0.5) drawTwinkle(ctx, Math.round(240 + (chance(i, 7) - 0.5) * 190), Math.round(y - 8 + chance(i, 8) * 18), p < 0.15 || p > 0.35 ? 1 : 3, '#ffffff'); }
}

