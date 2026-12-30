import { CONFIG, TICK } from '../config.js';
import { drawPortrait } from './boss-view.js';
import { drawChudPortrait } from './chud-head.js';
import { drawSubtitle } from './subtitles.js';
import { createBubbles } from './bubbles.js';
import { drawText } from './font.js';
import { OUTLINE, rect } from './pixels.js';

function bar(ctx, x, y, w, h, fraction, color, shine, { back = '#2a2438', trail = 0 } = {}) {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, '#0b0a12');
  rect(ctx, x, y, w, h, back);
  rect(ctx, x, y, Math.round(w * trail), h, '#f3e3b0');
  const filled = fraction > 0 ? Math.max(1, Math.round(w * fraction)) : 0;
  rect(ctx, x, y, filled, h, color);
  rect(ctx, x, y, filled, 1, shine);
}

// What the same meters are called in each fight
const WORDS = {
  cameron: { crowd: 'Crowd', drama: 'Drama', diva: 'Diva mode', acts: ['Act I', 'Act II', 'Act III'], ovation: 'Ovation!' },
  christian: { crowd: 'Chat', drama: 'Aura', diva: 'Aura farming', acts: ['Casual', 'Ranked', ''], ovation: 'Pizza rolls!' },
};
const BANNERS = {
  encore: { text: 'Encore!', color: '#ff4f9a', life: 1.7, big: true },
  ovation: { text: 'Ovation!', color: '#ff9fcb', life: 1.1 },
  enraged: { text: 'Act II', color: '#ff6b76', life: 1.2 },
};

export function createHud(localId, fight = 'cameron') {
  const words = WORDS[fight];
  let staminaFlash = 0;
  let playerTrail = 1; // recent damage drains out of the bars slowly
  let bossTrail = 1;
  let tauntTime = 0;
  let critGlow = 0;
  let banner = null; // { text, time, life, color }
  const bubbles = createBubbles(fight);

  return {
    handle(event, talking) {
      if (event.type === 'noStamina' && event.player === localId) staminaFlash = CONFIG.render.staminaFlash;
      if (event.type === 'hurt' || event.type === 'death') tauntTime = 1.4;
      if (BANNERS[event.type]) banner = { ...BANNERS[event.type], time: 0 };
      if (event.type === 'ovation') banner.text = words.ovation;
      if (event.type === 'enraged') banner.text = words.acts[1];
      bubbles.handle(event, talking);
    },

    step(world) {
      staminaFlash = Math.max(0, staminaFlash - TICK);
      tauntTime = Math.max(0, tauntTime - TICK);
      critGlow += TICK;
      if (banner && (banner.time += TICK) > banner.life) banner = null;
      bubbles.step(world);
      const player = world.players.find((p) => p.id === localId);
      const ease = (trail, now) => Math.max(now, trail - 0.35 * TICK);
      playerTrail = ease(playerTrail, player.hp / CONFIG.player.maxHp);
      if (world.boss) bossTrail = ease(bossTrail, world.boss.hp / CONFIG.boss.maxHp);
    },

    draw(ctx, world, line) {
      const player = world.players.find((p) => p.id === localId);
      const C = CONFIG.player;
      const cheering = player.hype >= CONFIG.crowd.max * 0.8 && Math.floor(critGlow * 6) % 2 === 0;
      rect(ctx, 0, 244, 165, 26, '#120a14'); // keeps the bars readable over the front row
      bar(ctx, 8, 246, 110, 3, player.hype / CONFIG.crowd.max, cheering ? '#ffffff' : '#ff7ab8', '#ffc2de');
      drawText(ctx, words.crowd, 125, 246, '#ff9fcb');
      bar(ctx, 8, 253, 110, 6, player.hp / C.maxHp, '#c2374a', '#ee6f78', { trail: playerTrail });
      const flashing = staminaFlash > 0 && Math.floor(staminaFlash * 20) % 2 === 0;
      bar(ctx, 8, 263, 110, 4, player.stamina / C.stamina.max, '#4fae5a', '#8fe08a', { back: flashing ? '#e8e2f5' : undefined });
      for (let i = 0; i < C.heal.charges; i++) {
        const x = 125 + i * 10;
        rect(ctx, x + 2, 252, 4, 2, '#0b0a12');
        rect(ctx, x, 254, 8, 13, '#0b0a12');
        rect(ctx, x + 1, 255, 6, 11, i < player.heals ? '#ff9b3d' : '#2a2438');
        if (i < player.heals) rect(ctx, x + 2, 256, 1, 7, '#ffdca8');
      }
      if (world.boss) drawBossBars(ctx, world.boss);
      if (line) {
        bubbles.hush();
        drawSubtitle(ctx, line);
      }
      bubbles.draw(ctx, world);
      drawBanner(ctx, world);
    },
  };

  // His fake death gets a fake victory message.
  function drawBanner(ctx, { boss }) {
    const fooled = boss?.state === 'fakeDeath' && boss.time > 2.4;
    const show = fooled ? { text: 'Cameron defeated', time: boss.time - 2.4, color: '#ffd36b', big: true } : banner;
    if (!show) return;
    // Only big while nobody can be hurt; during the fight it must not hide an attack.
    const size = show.big ? 5 : 2;
    const scale = show.time < 0.06 ? size + 1 : size;
    const y = !show.big ? 44 : boss.y > 175 ? 54 : 200; // clear of his performance and his speech bubble
    const x = CONFIG.screen.width / 2;
    drawText(ctx, show.text, x + Math.ceil(size / 2), y + Math.ceil(size / 2), OUTLINE, { scale, align: 'center' });
    drawText(ctx, show.text, x, y, show.color, { scale, align: 'center' });
  }

  function portraitFace(boss) {
    if (['kneel', 'fakeDeath', 'dead'].includes(boss.state)) return 'crying';
    if (boss.stunned) return 'staggered';
    if (boss.attack?.name === 'note' || boss.attack?.name === 'monologue') return 'singing';
    if (tauntTime > 0 || boss.divaTime > 0 || boss.state === 'taunt' || boss.state === 'encore') return 'taunting';
    return 'normal';
  }

  function drawBossBars(ctx, boss) {
    const B = CONFIG.boss;
    const diva = boss.divaTime > 0;
    (fight === 'christian' ? drawChudPortrait : drawPortrait)(ctx, 114, 4, portraitFace(boss), boss.encore ? 3 : boss.enraged ? 2 : 1);

    const x = 158;
    const w = 220;
    const { name } = CONFIG.fights[fight];
    drawText(ctx, name, x + 1, 4, OUTLINE);
    drawText(ctx, name, x, 3, '#ffffff');
    const act = words.acts[boss.encore ? 2 : boss.enraged ? 1 : 0];
    drawText(ctx, act, x + w, 3, '#ff6b76', { align: 'right' });
    bar(ctx, x, 12, w, 8, boss.hp / B.maxHp, '#c2374a', '#ee6f78', { trail: bossTrail });
    const critical = boss.state === 'kneel' && boss.criticalReady;
    const blink = critical && Math.floor(critGlow * 8) % 2 === 0;
    bar(ctx, x, 24, w - 46, 4, critical ? 1 : boss.stagger / B.stagger.max, blink ? '#ffffff' : '#e0a92e', '#ffe08a');
    drawText(ctx, critical ? 'Heavy now!' : 'Stagger', x + w - 42, 23, critical ? '#ffffff' : '#e0a92e');
    bar(ctx, x, 33, w - 46, 4, boss.drama / B.drama.max, diva ? '#d9a6ff' : '#8d5cff', '#e3c9ff');
    drawText(ctx, diva ? words.diva : words.drama, x + w - 42, 32, '#b58cff');
  }
}
