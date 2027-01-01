// What each event of the fight looks like. `fx` are the tools from effects.js.

import { CONFIG } from '../config.js';
import { createKjHandlers } from './kj-effects.js';
import { createCamHandlers } from './cam-effects.js';
import { createMiHandlers } from './micah-effects.js';

const S = CONFIG.shake;
const A = CONFIG.boss.attacks;
const UP = -Math.PI / 2;
const GLITTER = ['#ffe08a', '#ffffff', '#d9a6ff', '#ff9dcf'];
const SPLASH = {
  chud: ['#2fd07a', '#b6ffd6', '#8fe08a'], alpha: ['#8a8069', '#c4c9d6', '#ffd36b'],
  wolf: ['#cfe0ff', '#9db7ff', '#ffffff'], bestie: ['#ffb3d4', '#e8c9a0', '#ffffff'],
};
const BUBBLES = ['#ffb347', '#fff0c9', '#ffffff'];
const SOIL = ['#6b4d38', '#8a6a4c', '#3e2c23', '#4f8a5c'];
const DUST = { chud: ['#6f6d7c', '#57556a'], alpha: ['#6f6e78', '#8a8892'], wolf: ['#5f7a6c', '#4a6258'], bestie: ['#c9a6c4', '#a685a8'], lord: ['#8d919b', '#6f747f'], juggler: ['#a88467', '#8d6b52'], seal: ['#c9a878', '#a08560'], donkey: ['#c2a276', '#9b7a52'], wheel: ['#b0a8c4', '#8a829c'], couple: ['#8d84b4', '#6e6692'], recital: ['#e8c8a0', '#cb9158'], liberal: ['#b08a6a', '#8a6a50'], daddy: ['#f4f0ff', '#cfc8ea'] };
const STEEL = ['#ffffff', '#fff2b8', '#ffd36b'];

// His own weight landed on him. No sword hits this softly.
export const isBonk = (e) => e.type === 'bossHit' && e.player === undefined && e.damage === A.sandbags.bonkDamage;

export function createHandlers(fx, fight) {
  const { burst, streaks, dust, chunks, star, number, wave, shout, smile, kick, flash, celebrate, glitter } = fx;
  const smoke = DUST[fight];

  const H = {
    bossHit(e) {
      const angle = e.angle ?? UP;
      if (isBonk(e)) {
        burst(e.x, e.y - 26, 14, ['#ffd36b', '#ffffff', '#e6d6b0'], { speed: 130, life: 0.5, size: 2 });
        number(e.x, e.y - 54, 'Bonk!', '#ffd36b', 2);
        kick(S.heavy);
        return;
      }
      star(e.x, e.y - 8, e.critical ? 26 : e.heavy ? 17 : 10, e.critical ? '#ffd36b' : '#ffffff');
      streaks(e.x, e.y - 8, e.critical ? 22 : e.heavy ? 12 : 6, STEEL, { angle, spread: 1.5, speed: e.critical ? 340 : e.heavy ? 260 : 190 });
      burst(e.x, e.y - 6, e.critical ? 26 : e.heavy ? 12 : 5, ['#ffffff', '#ffd36b', '#ff9a28', '#e5484d'],
        { angle, spread: 2.2, speed: e.critical ? 240 : e.heavy ? 180 : 120, size: e.heavy ? 2 : 1 });
      if (e.onBeat) { number(e.x + (Math.random() < 0.5 ? -34 : 34), e.y - 34, 'On beat!', '#ff9fcb'); wave(e.x, e.y - 8, 30, '#ff9fcb', 0.2); }
      number(e.x, e.y - 24, e.damage, e.critical ? '#ffd36b' : e.heavy ? '#ffe9b0' : '#ffffff', e.critical ? 3 : e.heavy ? 2 : 1);
      if (e.critical) { wave(e.x, e.y, 60, '#ffd36b', 0.35); wave(e.x, e.y, 40, '#ffffff', 0.25); flash(0.35); }
      kick(e.critical ? S.critical : e.heavy ? S.heavy : S.light);
    },
    parry(e) {
      const angle = e.angle ?? UP;
      const x = e.x + Math.cos(angle) * 10;
      const y = e.y - 8 + Math.sin(angle) * 10;
      star(x, y, 22, '#ffffff');
      streaks(x, y, 16, ['#ffffff', '#8fd8ff', '#fff2b8'], { speed: 300 });
      burst(x, y, 16, ['#ffffff', '#fff2b8', '#ffd36b', '#5cc8ff'], { speed: 200, life: 0.45, gravity: 160 });
      wave(x, y, 34, '#ffffff');
      wave(x, y, 22, '#ffd36b', 0.18);
      kick(S.parry);
    },
    lastMomentDodge(e) { wave(e.x, e.y, 26, '#8fd8ff'); streaks(e.x, e.y - 6, 8, ['#8ff0ff', '#ffffff'], { speed: 160 }); number(e.x, e.y - 26, 'Close!', '#8fd8ff'); },
    slowStart(e) {
      wave(e.x, e.y - 6, 150, '#8ff0ff', 0.5);
      wave(e.x, e.y - 6, 90, '#ffffff', 0.35);
      streaks(e.x, e.y - 6, 18, ['#8ff0ff', '#ffffff'], { speed: 260 });
    },
    cut(e) { dust(e.x, e.y + 3, 3, smoke, { speed: 50, size: 3 }); },
    rushFinish(e) {
      star(e.x, e.y - 14, 60, '#ffffff', 0.25);
      streaks(e.x, e.y - 14, 40, ['#8ff0ff', '#ffffff', '#ff2d62'], { speed: 460, life: 0.5 });
      wave(e.x, e.y - 8, 130, '#8ff0ff', 0.45);
      wave(e.x, e.y - 8, 80, '#ffffff', 0.3);
      chunks(e.x, e.y, 14, smoke, { speed: 210 });
      dust(e.x, e.y, 16, smoke, { speed: 150, size: 6 });
      shout(e.x, e.y - 62, 'Cooked', '#ff2d62', '#ffe08a', 1);
      kick(S.critical + 3);
    },
    rankUp(e) { if (e.rank > 2) { wave(e.x, e.y - 6, 30, e.rank > 3 ? '#ff4f7e' : '#ffb52e', 0.35); glitter(e.x, e.y + 8, 10); } },
    counter(e) {
      wave(e.x, e.y - 4, 24, '#8ff0ff', 0.2);
      dust(e.x, e.y + 3, 6, smoke, { speed: 60 });
      if (!e.rush) number(e.x, e.y - 32, 'Counter!', '#8ff0ff', 2);
    },
    hurt(e) {
      star(e.x, e.y - 8, 12, '#ff6b76');
      burst(e.x, e.y - 8, 16, ['#e5484d', '#ff8a8a', '#8f2c3b'], { speed: 130 });
      if (e.damage) number(e.x, e.y - 26, e.damage, '#ff6b76');
      kick(S.hurt);
    },
    death(e) {
      H.hurt(e);
      wave(e.x, e.y - 4, 60, '#ff6b76', 0.5);
      chunks(e.x, e.y - 8, 16, ['#8390b0', '#c3cde4', '#5b6785'], { speed: 150 });
      burst(e.x, e.y - 6, 26, ['#e5484d', '#8f2c3b'], { speed: 170, life: 0.8 });
      kick(S.critical);
    },
    wallSlam(e) {
      chunks(e.x, e.y - 8, 16, ['#b08a5c', '#a8283c', '#d9a441'], { speed: 190 });
      dust(e.x, e.y, 14, smoke, { speed: 110, size: 6 });
      star(e.x, e.y - 12, 24, '#ffffff');
      wave(e.x, e.y, 46, '#ffffff', 0.3);
      kick(S.wall);
    },
    sandbagLand(e) {
      burst(e.x, e.y, 5, fight === 'bestie' ? BUBBLES : ['#e6d6b0', '#c4ad80', '#8a6840'], { speed: 90, angle: UP, spread: 2.6, gravity: 260, life: 0.45, size: 2 });
      dust(e.x, e.y, 3, smoke, { speed: 50 });
      kick(S.key);
    },
    ring(e) { burst(e.x, e.y - 34, 14, SPLASH[fight] ?? ['#ffffff', '#fff2b8', '#ffd36b'], { speed: 150, life: 0.4 }); dust(e.x, e.y, 10, smoke, { speed: 120 }); kick(S.heavy); },
    entranceLaunch(e) { if (e.x !== undefined) dust(e.x, e.y, 10, smoke, { speed: 90 }); },
    catSpawn(e) { burst(e.x, e.y - 4, 10, ['#eeb2a2', '#ffffff'], { speed: 70 }); dust(e.x, e.y, 4, smoke, { speed: 40 }); },
    catDeath(e) { burst(e.x, e.y - 4, 18, ['#eeb2a2', '#cf8b80', '#ffffff'], { speed: 140, size: 2 }); kick(S.light); },
    revived(e) { wave(e.x, e.y, 30, '#8fe08a', 0.4); burst(e.x, e.y - 6, 22, ['#8fe08a', '#ffffff'], { angle: UP, spread: 1.6, speed: 90, life: 0.7 }); number(e.x, e.y - 26, `+${CONFIG.coop.revive.health}`, '#8fe08a'); },
    healed(e) { burst(e.x, e.y - 6, 18, ['#ff9b3d', '#ffd36b'], { angle: UP, spread: 1.4, speed: 80, life: 0.7 }); number(e.x, e.y - 26, `+${CONFIG.player.heal.amount}`, '#8fe08a'); },
    fullyCharged(e) { wave(e.x, e.y - 6, 18, '#ffd36b'); burst(e.x, e.y - 8, 8, ['#ffd36b'], { speed: 60 }); },
    roll(e) { dust(e.x, e.y + 3, 4, smoke, { speed: 45, size: 3 }); },
    staggered(e) { wave(e.x, e.y - 20, 70, '#ffd36b', 0.4); star(e.x, e.y - 24, 30, '#ffd36b'); kick(S.critical); },
    victory(e) {
      flash(0.8);
      star(e.x, e.y - 24, 46, '#ffffff', 0.4);
      streaks(e.x, e.y - 24, 34, STEEL, { speed: 420, life: 0.6 });
      for (let i = 0; i < 3; i++) wave(e.x, e.y - 14, 70 + i * 60, i ? '#ffd36b' : '#ffffff', 0.5 + i * 0.25);
      burst(e.x, e.y - 20, 60, GLITTER, { speed: 200, life: 1.8, size: 2 });
      celebrate(45);
      kick(10);
    },
    thud(e) { dust(e.x - 6, e.y, 16, smoke, { speed: 100, size: 6 }); wave(e.x, e.y, 34, '#ffffff', 0.25); kick(S.heavy); }, // his own, from renderer.js
    proteinSpilled(e) { burst(e.x, e.y - 40, 40, ['#e9dcc0', '#ffffff', '#c9b58e'], { speed: 190, gravity: 260, life: 0.8, size: 2 }); number(e.x, e.y - 66, 'Spilled!', '#8fe08a', 2); kick(S.heavy); },
    proteinDrunk(e) { wave(e.x, e.y - 20, 50, '#8fe08a', 0.4); burst(e.x, e.y - 30, 20, ['#8fe08a', '#ffffff'], { angle: UP, spread: 1.6, speed: 90, life: 0.8 }); number(e.x, e.y - 66, `+${e.heal}`, '#8fe08a', 2); },
    pounceLeap(e) { dust(e.x, e.y + 2, 8, smoke, { speed: 90 }); },
    pounceLand(e) { wave(e.x, e.y, A.pounce.radius, '#ffffff', 0.25); chunks(e.x, e.y, 10, SOIL, { speed: 120 }); dust(e.x, e.y, 10, smoke, { speed: 90, size: 5 }); kick(S.heavy); },
    photoFlash(e) { flash(1); wave(e.x, e.y, 40, '#ffffff', 0.3); },
    ballAppears(e) { wave(e.x, e.y, 26, '#eaff8a', 0.5); number(e.x, e.y - 18, 'Ball!', '#eaff8a'); },
    ballFetched(e) { burst(e.x, e.y - 40, 14, ['#ff8ab0', '#ffc2de'], { angle: UP, spread: 2, speed: 80, life: 0.9, size: 2 }); number(e.x, e.y - 66, 'Hit him!', '#eaff8a', 2); },
    divaMode(e) { if (e.x !== undefined) glitter(e.x, e.y, 26); kick(S.heavy); },
    ovation() { celebrate(30); },
    bow(e) { burst(e.x, e.y - 4, 6, ['#ffe08a', '#ffffff'], { angle: UP, spread: 2.6, speed: 50, life: 0.5 }); },
    bowPaid(e) { glitter(e.x, e.y, 12); wave(e.x, e.y - 6, 24, '#ffe08a'); },
    roseLand(e) { burst(e.x, e.y, 5, ['#ff5fa8', '#ffc1dd'], { angle: UP, spread: 2, speed: 45, gravity: 120, life: 0.45 }); },
    rosePickup(e) {
      burst(e.x, e.y - 6, 14, ['#ff5fa8', '#ffc1dd', '#ffffff'], { angle: UP, spread: 1.8, speed: 80, life: 0.7 });
      if (e.heal) number(e.x, e.y - 26, `+${e.heal}`, '#8fe08a');
    },

    // The two attacks of each stage
    lagBlink(e) { for (const [dx, color] of [[-4, '#ff2d62'], [4, '#5cc8ff'], [0, '#ffffff']]) fx.blocks(e.x + dx, e.y - 22, 9, color); wave(e.x, e.y - 4, 22, '#c9d2ff', 0.2); },
    lagSwipe(e) { fx.whirl(e.x, e.y - 4, A.lag.radius - 4, '#ffffff', '#ffc27a'); dust(e.x, e.y, 8, smoke, { speed: 120 }); kick(S.light); },
    canThrow(e) { burst(e.x + 14, e.y - 42, 6, SPLASH.chud, { speed: 80, life: 0.3 }); },
    canBurst(e) {
      const r = A.cans.radius;
      star(e.x, e.y - 3, 14, '#d6ffe6');
      wave(e.x, e.y, r, '#b6ffd6', 0.25);
      burst(e.x, e.y - 2, 20, ['#2fd07a', '#b6ffd6', '#8fe08a', '#ffffff'], { angle: UP, spread: 2.8, speed: 170, gravity: 340, life: 0.6, size: 2 });
      chunks(e.x, e.y - 4, 3, ['#dfe6ee', '#2a9a5e'], { speed: 110 });
      kick(S.light);
    },
    crackSlam(e) {
      star(e.x, e.y - 4, 30, '#ffffff');
      wave(e.x, e.y, 44, '#ffd36b', 0.3);
      chunks(e.x, e.y - 2, 16, ['#6b6f80', '#c4c9d6', '#3a3b4a'], { speed: 170 });
      dust(e.x, e.y, 14, smoke, { speed: 130, size: 6 });
      kick(S.wall);
    },
    crackRun(e) { if (e.x !== undefined) dust(e.x, e.y, 6, smoke, { speed: 90 }); kick(S.heavy); },
    flexPulse(e) {
      const { radius } = A.flex;
      wave(e.x, e.y, radius, '#ffd36b', 0.3);
      wave(e.x, e.y, radius * 0.8, '#ffffff', 0.22);
      for (const side of [-1, 1]) fx.twinkle(e.x + side * 24, e.y - 50, 5, '#ffffff');
      streaks(e.x, e.y - 30, 12, ['#ffe08a', '#ffffff'], { speed: 230 });
      kick(S.heavy);
    },
    flexHurt(e) { number(e.x, e.y - 72, 'My feelings!', '#8fd8ff', 2); burst(e.x, e.y - 48, 18, ['#8fd8ff', '#e4f6ff'], { angle: UP, spread: 2.4, speed: 110, gravity: 260, life: 0.8, size: 2 }); },
    digDown(e) { chunks(e.x, e.y, 16, SOIL, { speed: 130 }); dust(e.x, e.y, 10, smoke, { speed: 80, size: 5 }); },
    digErupt(e) {
      const { radius } = A.dig;
      wave(e.x, e.y, radius, '#ffffff', 0.25);
      wave(e.x, e.y, radius * 0.7, '#d9b48a', 0.3);
      chunks(e.x, e.y - 2, 30, SOIL, { speed: 230 });
      burst(e.x, e.y - 4, 24, SOIL, { angle: UP, spread: 0.9, speed: 260, gravity: 420, life: 0.8, size: 3 });
      dust(e.x, e.y, 16, smoke, { speed: 110, size: 7 });
      kick(S.wall);
    },
    moonRise(e) { wave(e.x, e.y - 50, 60, '#cfe0ff', 0.6); wave(e.x, e.y - 50, 36, '#ffffff', 0.4); burst(e.x, e.y - 50, 18, SPLASH.wolf, { speed: 90, life: 0.9 }); },
    beamPass(e) { if (e.x !== undefined) burst(e.x, e.y, 6, SPLASH.wolf, { angle: UP, spread: 1, speed: 100, life: 0.5 }); },
    fanThrow(e) { streaks(e.x, e.y - 24, 8, ['#ffd24a', '#ffffff', '#ff5fa0'], { speed: 200 }); burst(e.x, e.y - 24, 6, ['#ffc2de', '#ffffff'], { speed: 70, life: 0.5, gravity: 60 }); },
    fanReflect(e) { star(e.x, e.y - 6, 24, '#8ff0ff'); streaks(e.x, e.y - 6, 14, ['#8ff0ff', '#ffffff'], { speed: 280 }); number(e.x, e.y - 34, 'Return to sender!', '#8ff0ff'); kick(S.parry); },
    fanHit(e) { star(e.x, e.y - 24, 24, '#ffc2de'); burst(e.x, e.y - 24, 26, ['#ffd24a', '#e5263c', '#ffffff'], { speed: 170, gravity: 120, life: 0.9, size: 2 }); kick(S.heavy); },
    teaPour(e) { burst(e.x, e.y - 34, 16, SPLASH.bestie, { speed: 120, gravity: 200, life: 0.5, size: 2 }); wave(e.x, e.y, 30, '#e8d2b8', 0.3); },

    itemAppears(e) { wave(e.x, e.y, 24, '#bff2ff', 0.5); glitter(e.x, e.y + 14, 8); },
    itemTaken(e) { wave(e.x, e.y - 6, 18, '#bff2ff'); burst(e.x, e.y - 8, 10, ['#bff2ff', '#ffffff'], { angle: UP, spread: 1.8, speed: 80, life: 0.5 }); number(e.x, e.y - 28, { pizza: 'Pizza!', preworkout: 'Preworkout!', airhorn: 'Airhorn!' }[e.kind] ?? '', '#bff2ff'); },
    itemUsed(e) {
      if (e.kind === 'pizza') {
        burst(e.x, e.y - 10, 20, ['#ffc23d', '#d8432f', '#ffe08a'], { angle: UP, spread: 2.2, speed: 100, gravity: 140, life: 0.7, size: 2 });
        number(e.x, e.y - 28, `+${CONFIG.items.pizza.heal}`, '#8fe08a', 2);
      } else if (e.kind === 'preworkout') {
        wave(e.x, e.y - 6, 34, '#f2ff5a', 0.35);
        streaks(e.x, e.y - 8, 18, ['#f2ff5a', '#ffffff', '#9c7bff'], { speed: 240 });
        number(e.x, e.y - 30, 'I can hear colors', '#f2ff5a');
      }
    },
    airhorn(e) {
      for (let i = 0; i < 4; i++) wave(e.x, e.y - 10, 50 + i * 55, i % 2 ? '#ffffff' : '#ffd36b', 0.35 + i * 0.12);
      streaks(e.x, e.y - 10, 24, ['#ffd36b', '#ffffff', '#e8394f'], { speed: 380 });
      shout(e.x, e.y - 40, 'Honk', '#e8394f', '#ffd36b');
      kick(S.wall);
    },
    highFive(e) {
      star(e.x, e.y - 48, 58, '#fff2b8', 0.25);
      smile(e.x, e.y - 48);
      number(e.x, e.y - 84, 'High five!', '#ffd36b', 2);
      wave(e.x, e.y - 20, 46, '#ffffff', 0.35);
      streaks(e.x, e.y - 20, 20, STEEL, { speed: 300 });
      burst(e.x, e.y - 20, 26, ['#ff5fa8', '#ffd36b', '#5cc8ff', '#8fe08a'], { speed: 170, gravity: 120, life: 1, size: 2 });
      kick(S.heavy);
    },
  };
  if (CONFIG.fights[fight].cam) return { ...H, ...createCamHandlers(fx, smoke) };
  if (CONFIG.fights[fight].mi) return { ...H, ...createMiHandlers(fx, smoke) };
  return CONFIG.fights[fight].kj ? { ...H, ...createKjHandlers(fx, smoke) } : H;
}
