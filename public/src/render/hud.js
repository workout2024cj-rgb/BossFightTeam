import { CONFIG, TICK } from '../config.js';
import { camHint, createCamBars } from './cam-hud.js';
import { SCRIPTS } from '../scripts.js';
import { isGuest } from './kj-scenery.js';
import { drawChristianPortrait } from './christian-head.js';
import { drawFace } from './portrait.js';
import { drawSubtitle } from './subtitles.js';
import { createBubbles } from './bubbles.js';
import { drawText, textWidth } from './font.js';
import { drawPocket } from './items.js';
import { drawLowHealth } from './low-health.js';
import { playerColor } from './player-view.js';
import { OUTLINE, rect } from './pixels.js';
import { createRankBadge } from './rank-badge.js';

export function bar(ctx, x, y, w, h, fraction, color, shine, { back = '#2a2438', trail = 0 } = {}) {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, '#0b0a12');
  rect(ctx, x, y, w, h, back);
  rect(ctx, x, y, Math.round(w * trail), h, '#f3e3b0');
  const filled = fraction > 0 ? Math.max(1, Math.round(w * fraction)) : 0;
  rect(ctx, x, y, filled, h, color);
  rect(ctx, x, y, filled, 1, shine);
}

const HINT_FOR = 7; // seconds, then he is on his own

const BANNERS = {
  revived: { text: 'Back up!', color: '#8fe08a', life: 1 },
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

export function createHud(localId, fight) {
  const words = { crowd: 'Chat', ...SCRIPTS[fight].WORDS };
  let staminaFlash = 0;
  const playerTrail = createTrail();
  const bossTrail = createTrail();
  let ouch = 0; // his portrait flinches
  let hurt = 0; // and so do your bars
  let tauntTime = 0;
  let critGlow = 0;
  let hintTime = 0; // how long this hint has been up
  let hinting = null;
  let hinted = 0; // his armour just stopped a sword
  let banner = null; // { text, time, life, color }
  const bubbles = createBubbles(fight);
  const badge = createRankBadge(localId);
  const his = CONFIG.fights[fight].cam ? createCamBars(fight) : null; // Cameron brings his own

  return {
    handle(event, talking) {
      if (event.type === 'noStamina' && event.player === localId) staminaFlash = CONFIG.render.staminaFlash;
      if (event.type === 'hurt' || event.type === 'death') tauntTime = 1.4;
      if (event.type === 'hurt' && event.player === localId) hurt = 0.25;
      if (event.type === 'bossHit') ouch = event.critical || event.heavy ? 0.3 : 0.14;
      if (event.type === 'swordBounces' && event.player === localId) hinted = 1.2;
      if (event.type === 'wallHit') ouch = 0.2;
      if (event.type === 'absBlock' && event.player === localId) hinted = 1.2;
      his?.handle(event);
      if (BANNERS[event.type]) banner = { ...BANNERS[event.type], time: 0 };
      if (event.type === 'ovation') banner.text = words.ovation;
      if (event.type === 'enraged') banner.text = words.acts[1];
      bubbles.handle(event, talking);
      badge.handle(event);
    },

    step(world) {
      staminaFlash = Math.max(0, staminaFlash - TICK);
      tauntTime = Math.max(0, tauntTime - TICK);
      critGlow += TICK;
      ouch = Math.max(0, ouch - TICK);
      hinted = Math.max(0, hinted - TICK);
      hintTime += TICK;
      hurt = Math.max(0, hurt - TICK);
      if (banner && (banner.time += TICK) > banner.life) banner = null;
      bubbles.step(world);
      badge.step();
      const player = world.players.find((p) => p.id === localId);
      if (player) playerTrail.step(player.hp / CONFIG.player.maxHp);
      his?.step(world);
      if (world.boss) bossTrail.step(his ? his.share : world.boss.hp / world.boss.maxHp);
    },

    // `camera` says where in the picture he is
    draw(ctx, world, line, names, camera) {
      const player = world.players.find((p) => p.id === localId);
      if (player) drawLowHealth(ctx, player, critGlow);
      if (player) badge.draw(ctx, player, critGlow, camera.nod);
      if (player && world.slowTicks > 0 && player.rush === CONFIG.player.rush.hits && player.state !== 'counter') drawPrompt(ctx, camera.toScreen(player.x, player.y));
      if (player) drawMine(ctx, player);
      else drawText(ctx, 'You join in the next fight', 8, 254, '#ffd36b');
      if (names) drawFriends(ctx, world, names);
      if (world.boss) drawBossBars(ctx, world.boss, world);
      if (his && player) his.drawMine(ctx, world, player, critGlow);
      if (his) his.draw(ctx, world, camera, critGlow);
      if (world.kj || world.mi || world.cam) drawHint(ctx, world, player);
      if (line) {
        bubbles.hush();
        drawSubtitle(ctx, line);
      }
      if (world.boss) bubbles.draw(ctx, world.boss, camera.toScreen(world.boss.x, world.boss.y), fight === 'recital' ? { x: 84, y: 54 } : world.mi?.gf && camera.toScreen(world.mi.gf.x, world.mi.gf.y), (id) => {
        const boy = world.cam?.boys.find((one) => one.id === id);
        return boy && camera.toScreen(boy.x, boy.y);
      });
      drawBanner(ctx);
    },
  };

  // Time stands still for you, but not for long
  function drawPrompt(ctx, { x, y }) {
    const below = Math.min(222, Math.round(y) + 14);
    const color = Math.floor(critGlow * 10) % 2 ? '#ffffff' : '#8ff0ff';
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 2]]) drawText(ctx, 'Click!', Math.round(x) + dx, below + dy, OUTLINE, { scale: 2, align: 'center' });
    drawText(ctx, 'Click!', Math.round(x), below, color, { scale: 2, align: 'center' });
  }

  function drawMine(ctx, player) {
    const C = CONFIG.player;
    const cheering = player.hype >= CONFIG.crowd.max * 0.8 && Math.floor(critGlow * 6) % 2 === 0;
    const shake = hurt > 0 ? (Math.floor(hurt * 40) % 2) * 2 - 1 : 0;
    rect(ctx, 0, 244, 165, 26, '#120a14'); // keeps the bars readable over the chat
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

  function drawBanner(ctx) {
    if (!banner) return;
    // Small, because it must not hide an attack
    const scale = banner.time < 0.06 ? 3 : 2;
    const x = CONFIG.screen.width / 2;
    drawText(ctx, banner.text, x + 1, 45, OUTLINE, { scale, align: 'center' });
    drawText(ctx, banner.text, x, 44, banner.color, { scale, align: 'center' });
  }

  function portraitFace(boss) {
    if (fight === 'couple' && ['shoes', 'leash'].includes(boss.attack?.name)) return 'hers';
    if (['tangled', 'crashed', 'downed', 'slide', 'bow'].includes(boss.state)) return 'staggered';
    if (boss.state === 'fetch' || boss.state === 'eat') return 'happy';
    if (boss.state === 'mom') return 'crying';
    if (['kneel', 'dead', 'fall'].includes(boss.state)) return 'crying';
    if (boss.stunned || ouch > 0.06) return 'staggered';
    if (boss.attack?.name === 'note') return 'singing';
    if (tauntTime > 0 || boss.divaTime > 0 || boss.state === 'taunt') return 'taunting';
    return 'normal';
  }

  // What to do while a sword can't reach him
  function hintFor({ boss, kj, mi, cam }, player) {
    if (cam) return camHint(fight, boss, cam, hinted > 0, his?.learned);
    if (boss.attack?.name === 'sit' && mi.carrot) return 'He blocks the front. Get behind him, or walk over the carrot!';
    if (boss.attack?.name === 'phrase' && boss.attack.phase === 'show') return 'Remember the steps. Orange is parry, red is dodge!';
    if (boss.state === 'argue') return 'They are busy. Free hits!';
    if (mi && boss.encore) return 'He can not be hurt. Survive the encore!';
    if (boss.piano) return 'Only his own balls can hurt him. Send them back!';
    if (boss.perched) return 'Send the cannonballs back, or break the wall!';
    if (boss.armored) return player?.gel ? 'Click to shoot. Fill his gel bar!' : kj.blasters.length ? 'Swords bounce off. Grab the blaster!' : hinted > 0 ? 'Swords bounce off. Use gel!' : null;
    return null;
  }
  function drawHint(ctx, world, player) {
    const text = hintFor(world, player);
    if (text !== hinting) { hinting = text; hintTime = 0; }
    if (!text || banner || hintTime > HINT_FOR && !hinted) return;
    const x = CONFIG.screen.width / 2;
    const w = textWidth(text) + 10;
    rect(ctx, Math.round(x - w / 2), 228, w, 11, 'rgba(18,10,20,0.78)');
    drawText(ctx, text, x, 231, Math.floor(critGlow * 3) % 2 ? '#ffffff' : '#ffd36b', { align: 'center' });
  }

  function drawBossBars(ctx, boss, { kj, cam }) {
    const B = CONFIG.boss;
    const diva = boss.divaTime > 0;
    const act = boss.enraged ? 2 : 1;
    const px = 114 + (ouch > 0 ? (Math.floor(ouch * 40) % 2) * 4 - 2 : 0);
    (isGuest(fight) ? drawFace : drawChristianPortrait)(ctx, px, 4, portraitFace(boss), cam?.act ?? act, fight);
    if (ouch > 0.1) rect(ctx, px, 4, 36, 36, 'rgba(255,255,255,0.35)');

    const x = 158;
    const w = 220;
    rect(ctx, 152, 0, w + 10, 41, fight === 'bestie' || isGuest(fight) ? 'rgba(32,18,44,0.82)' : 'rgba(12,8,18,0.6)'); // the room moves behind it
    const { name } = CONFIG.fights[fight];
    drawText(ctx, name, x + 1, 4, OUTLINE);
    drawText(ctx, name, x, 3, '#ffffff');
    if (his?.acts) his.drawActs(ctx, x, w, critGlow);
    else drawText(ctx, words.acts[act - 1], x + w, 3, '#ff6b76', { align: 'right' });
    if (!his?.drawHealth(ctx, x, 12, w, 8, bossTrail.value, critGlow)) bar(ctx, x, 12, w, 8, boss.hp / boss.maxHp, '#c2374a', '#ee6f78', { trail: bossTrail.value });
    const critical = boss.criticalReady;
    const blink = critical && Math.floor(critGlow * 8) % 2 === 0;
    const wall = boss.perched && kj?.wall;
    const [label, share, color, shine] = wall ? ['Wall', wall.hp / wall.maxHp, '#8d95b0', '#d8deee']
      : boss.armored ? ['Gel', boss.stagger / B.stagger.max, '#35d07a', '#b6ffd6'] : ['Stagger', boss.stagger / B.stagger.max, '#e0a92e', '#ffe08a'];
    bar(ctx, x, 24, w - 46, 4, critical ? 1 : share, blink ? '#ffffff' : color, shine);
    drawText(ctx, critical ? 'Heavy now!' : label, x + w - 42, 23, critical ? '#ffffff' : color);
    bar(ctx, x, 33, w - 46, 4, boss.drama / B.drama.max, diva ? '#d9a6ff' : '#8d5cff', '#e3c9ff');
    drawText(ctx, diva ? words.diva : words.drama, x + w - 42, 32, '#b58cff');
  }
}
