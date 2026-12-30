import { CONFIG, TICK } from '../config.js';
import { drawPortrait } from './boss-view.js';
import { SCRIPTS } from '../scripts.js';
import { drawChristianPortrait } from './christian-head.js';
import { drawSubtitle } from './subtitles.js';
import { createBubbles } from './bubbles.js';
import { drawText } from './font.js';
import { drawPocket } from './items.js';
import { drawLowHealth } from './low-health.js';
import { playerColor } from './player-view.js';
import { OUTLINE, rect } from './pixels.js';

function bar(ctx, x, y, w, h, fraction, color, shine, { back = '#2a2438', trail = 0 } = {}) {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, '#0b0a12');
  rect(ctx, x, y, w, h, back);
  rect(ctx, x, y, Math.round(w * trail), h, '#f3e3b0');
  const filled = fraction > 0 ? Math.max(1, Math.round(w * fraction)) : 0;
  rect(ctx, x, y, filled, h, color);
  rect(ctx, x, y, filled, 1, shine);
}

const BANNERS = {
  revived: { text: 'Back up!', color: '#8fe08a', life: 1 },
  encore: { text: 'Encore!', color: '#ff4f9a', life: 1.7, big: true },
  ovation: { text: 'Ovation!', color: '#ff9fcb', life: 1.1 },
  enraged: { text: 'Act II', color: '#ff6b76', life: 1.2 },
};

// What was just lost stays pale for a moment, then drains away
function createTrail() {
  let value = 1;
  let hold = 0;
  let last = 1;
  return {
    step(now) {
      if (now < last) hold = 0.35;
      last = now;
      hold = Math.max(0, hold - TICK);
      if (!hold) value += (now - value) * 0.09;
      value = Math.max(now, value);
    },
    get value() { return value; },
  };
}

export function createHud(localId, fight = 'cameron') {
  const words = { crowd: 'Chat', ...SCRIPTS[fight].WORDS };
  let staminaFlash = 0;
  const playerTrail = createTrail();
  const bossTrail = createTrail();
  let ouch = 0; // his portrait flinches
  let hurt = 0; // and so do your bars
  let tauntTime = 0;
  let critGlow = 0;
  let banner = null; // { text, time, life, color }
  const bubbles = createBubbles(fight);

  return {
    handle(event, talking) {
      if (event.type === 'noStamina' && event.player === localId) staminaFlash = CONFIG.render.staminaFlash;
      if (event.type === 'hurt' || event.type === 'death') tauntTime = 1.4;
      if (event.type === 'hurt' && event.player === localId) hurt = 0.25;
      if (event.type === 'bossHit') ouch = event.critical || event.heavy ? 0.3 : 0.14;
      if (BANNERS[event.type]) banner = { ...BANNERS[event.type], time: 0 };
      if (event.type === 'ovation') banner.text = words.ovation;
      if (event.type === 'enraged') banner.text = words.acts[1];
      bubbles.handle(event, talking);
    },

    step(world) {
      staminaFlash = Math.max(0, staminaFlash - TICK);
      tauntTime = Math.max(0, tauntTime - TICK);
      critGlow += TICK;
      ouch = Math.max(0, ouch - TICK);
      hurt = Math.max(0, hurt - TICK);
      if (banner && (banner.time += TICK) > banner.life) banner = null;
      bubbles.step(world);
      const player = world.players.find((p) => p.id === localId);
      if (player) playerTrail.step(player.hp / CONFIG.player.maxHp);
      if (world.boss) bossTrail.step(world.boss.hp / world.boss.maxHp);
    },

    draw(ctx, world, line, names) {
      const player = world.players.find((p) => p.id === localId);
      if (player) drawLowHealth(ctx, player, critGlow);
      if (player) drawMine(ctx, player);
      else drawText(ctx, 'You join in the next fight', 8, 254, '#ffd36b');
      if (names) drawFriends(ctx, world, names);
      if (world.boss) drawBossBars(ctx, world.boss);
      if (line) {
        bubbles.hush();
        drawSubtitle(ctx, line);
      }
      bubbles.draw(ctx, world);
      drawBanner(ctx, world);
    },
  };

  function drawMine(ctx, player) {
    const C = CONFIG.player;
    const cheering = player.hype >= CONFIG.crowd.max * 0.8 && Math.floor(critGlow * 6) % 2 === 0;
    const shake = hurt > 0 ? (Math.floor(hurt * 40) % 2) * 2 - 1 : 0;
    rect(ctx, 0, 244, 165, 26, '#120a14'); // keeps the bars readable over the front row
    bar(ctx, 8, 246, 96, 3, player.hype / CONFIG.crowd.max, cheering ? '#ffffff' : '#ff7ab8', '#ffc2de');
    drawText(ctx, words.crowd, 110, 246, '#ff9fcb');
    bar(ctx, 8 + shake, 253, 96, 6, player.hp / C.maxHp, '#c2374a', '#ee6f78', { trail: playerTrail.value });
    const flashing = staminaFlash > 0 && Math.floor(staminaFlash * 20) % 2 === 0;
    bar(ctx, 8, 263, 96, 4, player.stamina / C.stamina.max, '#4fae5a', '#8fe08a', { back: flashing ? '#e8e2f5' : undefined });
    for (let i = 0; i < C.heal.charges; i++) {
      const x = 110 + i * 10;
      rect(ctx, x + 2, 252, 4, 2, '#0b0a12');
      rect(ctx, x, 254, 8, 13, '#0b0a12');
      rect(ctx, x + 1, 255, 6, 11, i < player.heals ? '#ff9b3d' : '#2a2438');
      if (i < player.heals) rect(ctx, x + 2, 256, 1, 7, '#ffdca8');
    }
    drawPocket(ctx, 142, 247, player, critGlow);
  }

  // The others' health, top left
  function drawFriends(ctx, world, names) {
    const friends = world.players.filter((p) => p.id !== localId);
    friends.forEach((p, i) => {
      const y = 5 + i * 13;
      rect(ctx, 2, y - 2, 74, 12, 'rgba(18,10,20,0.75)');
      drawText(ctx, names[p.id] ?? '', 5, y, playerColor(p.slot));
      if (p.state === 'dead') drawText(ctx, 'Down', 73, y, Math.floor(critGlow * 4) % 2 ? '#ffffff' : '#ff6b76', { align: 'right' });
      bar(ctx, 5, y + 7, 68, 1, p.hp / CONFIG.player.maxHp, playerColor(p.slot), playerColor(p.slot));
    });
  }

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
    if (boss.state === 'fetch') return 'happy';
    if (['kneel', 'fakeDeath', 'dead'].includes(boss.state)) return 'crying';
    if (boss.stunned || ouch > 0.06) return 'staggered';
    if (boss.attack?.name === 'note' || boss.attack?.name === 'monologue') return 'singing';
    if (tauntTime > 0 || boss.divaTime > 0 || boss.state === 'taunt' || boss.state === 'encore') return 'taunting';
    return 'normal';
  }

  function drawBossBars(ctx, boss) {
    const B = CONFIG.boss;
    const diva = boss.divaTime > 0;
    const act = boss.encore ? 3 : boss.enraged ? 2 : 1;
    const px = 114 + (ouch > 0 ? (Math.floor(ouch * 40) % 2) * 4 - 2 : 0);
    if (fight === 'cameron') drawPortrait(ctx, px, 4, portraitFace(boss), act);
    else drawChristianPortrait(ctx, px, 4, portraitFace(boss), act, fight);
    if (ouch > 0.1) rect(ctx, px, 4, 36, 36, 'rgba(255,255,255,0.35)');

    const x = 158;
    const w = 220;
    if (fight === 'bestie') rect(ctx, 152, 0, w + 10, 41, 'rgba(32,18,44,0.82)'); // his sky is too pretty to read on
    const { name } = CONFIG.fights[fight];
    drawText(ctx, name, x + 1, 4, OUTLINE);
    drawText(ctx, name, x, 3, '#ffffff');
    drawText(ctx, words.acts[act - 1], x + w, 3, '#ff6b76', { align: 'right' });
    bar(ctx, x, 12, w, 8, boss.hp / boss.maxHp, '#c2374a', '#ee6f78', { trail: bossTrail.value });
    const critical = boss.state === 'kneel' && boss.criticalReady;
    const blink = critical && Math.floor(critGlow * 8) % 2 === 0;
    bar(ctx, x, 24, w - 46, 4, critical ? 1 : boss.stagger / B.stagger.max, blink ? '#ffffff' : '#e0a92e', '#ffe08a');
    drawText(ctx, critical ? 'Heavy now!' : 'Stagger', x + w - 42, 23, critical ? '#ffffff' : '#e0a92e');
    bar(ctx, x, 33, w - 46, 4, boss.drama / B.drama.max, diva ? '#d9a6ff' : '#8d5cff', '#e3c9ff');
    drawText(ctx, diva ? words.diva : words.drama, x + w - 42, 32, '#b58cff');
  }
}
