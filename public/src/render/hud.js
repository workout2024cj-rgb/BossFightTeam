import { CONFIG, TICK } from '../config.js';
import { drawPortrait } from './boss-view.js';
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

export function createHud(localId) {
  let staminaFlash = 0;
  let playerTrail = 1; // recent damage drains out of the bars slowly
  let bossTrail = 1;
  let tauntTime = 0;
  let critGlow = 0;

  return {
    handle(event) {
      if (event.type === 'noStamina' && event.player === localId) staminaFlash = CONFIG.render.staminaFlash;
      if (event.type === 'hurt' || event.type === 'death') tauntTime = 1.4;
    },

    step(world) {
      staminaFlash = Math.max(0, staminaFlash - TICK);
      tauntTime = Math.max(0, tauntTime - TICK);
      critGlow += TICK;
      const player = world.players.find((p) => p.id === localId);
      const ease = (trail, now) => Math.max(now, trail - 0.35 * TICK);
      playerTrail = ease(playerTrail, player.hp / CONFIG.player.maxHp);
      if (world.boss) bossTrail = ease(bossTrail, world.boss.hp / CONFIG.boss.maxHp);
    },

    draw(ctx, world) {
      const player = world.players.find((p) => p.id === localId);
      const C = CONFIG.player;
      bar(ctx, 8, 252, 110, 6, player.hp / C.maxHp, '#c2374a', '#ee6f78', { trail: playerTrail });
      const flashing = staminaFlash > 0 && Math.floor(staminaFlash * 20) % 2 === 0;
      bar(ctx, 8, 261, 110, 4, player.stamina / C.stamina.max, '#4fae5a', '#8fe08a', { back: flashing ? '#e8e2f5' : undefined });
      for (let i = 0; i < C.heal.charges; i++) {
        const x = 125 + i * 10;
        rect(ctx, x + 2, 250, 4, 3, '#0b0a12');
        rect(ctx, x, 253, 8, 12, '#0b0a12');
        rect(ctx, x + 1, 254, 6, 10, i < player.heals ? '#ff9b3d' : '#2a2438');
        if (i < player.heals) rect(ctx, x + 2, 255, 1, 6, '#ffdca8');
      }
      if (world.boss) drawBossBars(ctx, world.boss);
    },
  };

  function drawBossBars(ctx, boss) {
    const B = CONFIG.boss;
    const farming = boss.divaTime > 0;
    const down = boss.state === 'kneel' || boss.stunned || boss.state === 'dead';
    drawPortrait(ctx, 114, 4, down ? 'staggered' : tauntTime > 0 || farming || boss.state === 'taunt' ? 'taunting' : 'normal');

    const x = 158;
    const w = 220;
    drawText(ctx, B.name, x + 1, 4, OUTLINE);
    drawText(ctx, B.name, x, 3, '#ffffff');
    if (boss.enraged && boss.state !== 'dead') drawText(ctx, 'Enraged', x + w, 3, '#ff6b76', { align: 'right' });
    bar(ctx, x, 12, w, 8, boss.hp / B.maxHp, '#c2374a', '#ee6f78', { trail: bossTrail });
    const critical = boss.state === 'kneel' && boss.criticalReady;
    const blink = critical && Math.floor(critGlow * 8) % 2 === 0;
    bar(ctx, x, 24, w - 46, 4, critical ? 1 : boss.stagger / B.stagger.max, blink ? '#ffffff' : '#e0a92e', '#ffe08a');
    drawText(ctx, critical ? 'Heavy now!' : 'Stagger', x + w - 42, 23, critical ? '#ffffff' : '#e0a92e');
    bar(ctx, x, 33, w - 46, 4, boss.drama / B.drama.max, farming ? '#d9a6ff' : '#8d5cff', '#e3c9ff');
    drawText(ctx, farming ? 'Diva mode' : 'Drama', x + w - 42, 32, '#b58cff');
  }
}
