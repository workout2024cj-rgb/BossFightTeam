// Particles, damage numbers, shockwaves, things thrown by the crowd and screen shake.
// Purely visual.

import { CONFIG, TICK } from '../config.js';
import { drawText } from './font.js';
import { rect } from './pixels.js';
import { drawCup, drawNote, drawTomato, drawTwinkle } from './props.js';

const S = CONFIG.shake;
const { width, height } = CONFIG.screen;
const CONFETTI = ['#ff5fa8', '#ffd36b', '#5cc8ff', '#8fe08a', '#d9a6ff', '#ffffff'];
const GLITTER = ['#ffe08a', '#ffffff', '#d9a6ff', '#ff9dcf'];
const NOTE_COLORS = ['#ffe9c9', '#ff9dcf', '#ffd36b'];
const PIT = 256; // the height the crowd throws from
const THROWN = { tomato: drawTomato, cup: drawCup };

// His own sandbag landed on him. No sword hits this softly.
export const isBonk = (e) => e.type === 'bossHit' && e.damage === CONFIG.boss.attacks.sandbags.bonkDamage;

const SPLASH = {
  chud: ['#2fd07a', '#b6ffd6', '#8fe08a'], alpha: ['#8a8069', '#c4c9d6', '#ffd36b'],
  wolf: ['#cfe0ff', '#9db7ff', '#ffffff'], bestie: ['#a8703f', '#e8d2b8', '#ffffff'],
};
const BUBBLES = ['#ffb347', '#fff0c9', '#ffffff'];

export function createEffects(fight = 'cameron') {
  const theatre = fight === 'cameron';
  let particles = [];
  let numbers = [];
  let waves = [];
  let confetti = [];
  let notes = [];
  let thrown = [];
  let shake = 0;
  let flash = 0; // the camera

  const burst = (x, y, count, colors, { speed = 90, angle = 0, spread = Math.PI * 2, life = 0.35, gravity = 0, size = 1 } = {}) => {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.35 + Math.random() * 0.65);
      particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gravity, life: life * (0.6 + Math.random() * 0.4), age: 0,
        color: colors[Math.floor(Math.random() * colors.length)], size: size + (Math.random() < 0.3 ? 1 : 0),
      });
    }
  };
  const number = (x, y, text, color, scale = 1) => numbers.push({ x, y, text, color, scale, age: 0 });
  const wave = (x, y, reach, color, life = 0.25) => waves.push({ x, y, reach, color, life, age: 0 });
  const popper = (x, y, count, angle) => {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * 1.1;
      const v = 120 + Math.random() * 210;
      confetti.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.6 + Math.random() * 1.6,
        phase: Math.random() * 6, color: CONFETTI[i % CONFETTI.length],
      });
    }
  };
  // From both wings, so the middle of the stage stays visible
  const celebrate = (count) => {
    if (!theatre) return;
    popper(6, 190, count, -0.75);
    popper(width - 6, 190, count, -Math.PI + 0.75);
  };
  // To both sides, so they never cover his open mouth
  const singNotes = (x, y, count) => {
    if (!theatre) return;
    const first = Math.random() < 0.5 ? 0 : 1;
    for (let i = first; i < count + first; i++) {
      const side = i % 2 ? 1 : -1;
      notes.push({ x: x + side * 14, y, vx: side * (10 + Math.random() * 30), vy: -25 - Math.random() * 40, age: 0, life: 0.8 + Math.random() * 0.6, phase: i, color: NOTE_COLORS[i % 3] });
    }
  };
  const glitter = (x, y, count) => {
    for (let i = 0; i < count; i++) {
      notes.push({ x: x + (Math.random() - 0.5) * 34, y: y - Math.random() * 44, vx: 0, vy: -14, age: -Math.random() * 0.3, life: 0.5 + Math.random() * 0.4, phase: i, color: GLITTER[i % 4], twinkle: true });
    }
  };
  // The crowd has opinions. Everything lands on Cameron.
  const heckle = (x, y, count) => {
    if (!theatre) return;
    for (let i = 0; i < count; i++) {
      const toX = x + (Math.random() - 0.5) * 22;
      thrown.push({
        kind: i % 3 === 2 ? 'cup' : 'tomato', fromX: Math.min(width - 10, Math.max(170, x + (Math.random() - 0.5) * 220)),
        toX, toY: y - 10 - Math.random() * 26, age: -i * 0.13, life: 0.5 + Math.random() * 0.15,
      });
    }
  };
  const splat = (item) => {
    if (item.kind === 'tomato') burst(item.toX, item.toY, 12, ['#d8432f', '#a62f24', '#ff9d80', '#ffd9a0'], { speed: 85, gravity: 220, life: 0.6 });
    else burst(item.toX, item.toY, 6, ['#f4efe9', '#5c9bd6'], { speed: 70, gravity: 220, life: 0.5 });
  };
  const kick = (amount) => { shake = Math.max(shake, amount); };

  const HANDLERS = {
    bossHit(e) {
      if (isBonk(e)) {
        burst(e.x, e.y - 26, 14, ['#ffd36b', '#ffffff', '#e6d6b0'], { speed: 130, life: 0.5, size: 2 });
        number(e.x, e.y - 54, 'Bonk!', '#ffd36b', 2);
        kick(S.heavy);
        return;
      }
      burst(e.x, e.y, e.critical ? 40 : e.heavy ? 20 : 9, ['#ffffff', '#ffd36b', '#ff9a28', '#e5484d'],
        { angle: e.angle, spread: 1.8, speed: e.critical ? 240 : e.heavy ? 180 : 130, size: e.heavy ? 2 : 1 });
      number(e.x, e.y - 22, e.damage, e.critical ? '#ffd36b' : '#ffffff', e.heavy ? 2 : 1);
      if (e.critical) wave(e.x, e.y, 60, '#ffd36b', 0.35);
      kick(e.critical ? S.critical : e.heavy ? S.heavy : S.light);
    },
    parry(e) {
      const x = e.x + Math.cos(e.angle) * 10;
      const y = e.y - 8 + Math.sin(e.angle) * 10;
      burst(x, y, 30, ['#ffffff', '#fff2b8', '#ffd36b', '#5cc8ff'], { speed: 230, life: 0.4 });
      burst(x, y, 10, ['#ffffff'], { angle: e.angle, spread: 0.7, speed: 320, life: 0.25, size: 2 });
      wave(x, y, 34, '#ffffff');
      wave(x, y, 22, '#ffd36b', 0.18);
      kick(S.parry);
    },
    lastMomentDodge(e) { wave(e.x, e.y, 26, '#8fd8ff'); number(e.x, e.y - 26, 'Close!', '#8fd8ff'); },
    hurt(e) {
      burst(e.x, e.y - 8, 16, ['#e5484d', '#ff8a8a', '#8f2c3b'], { speed: 130 });
      number(e.x, e.y - 26, e.damage, '#ff6b76');
      kick(S.hurt);
    },
    death(e) { HANDLERS.hurt(e); burst(e.x, e.y - 6, 40, ['#e5484d', '#8f2c3b', '#8390b0'], { speed: 170, life: 0.8 }); kick(S.critical); },
    wallSlam(e) {
      burst(e.x, e.y - 8, 34, ['#ffe08a', '#d9a441', '#a8283c', '#b08a5c', '#ffffff'], { speed: 190, life: 0.6, size: 2 });
      wave(e.x, e.y, 46, '#ffffff', 0.3);
      heckle(e.x, e.y, 6);
      kick(S.wall);
    },
    sandbagLand(e) {
      burst(e.x, e.y, 7, fight === 'bestie' ? BUBBLES : ['#e6d6b0', '#c4ad80', '#8a6840'], { speed: 90, angle: -Math.PI / 2, spread: 2.6, gravity: 260, life: 0.45, size: 2 });
      kick(S.key);
    },
    ring(e) { singNotes(e.x, e.y - 34, 9); burst(e.x, e.y - 34, 14, SPLASH[fight] ?? NOTE_COLORS, { speed: 150, life: 0.4 }); kick(S.heavy); },
    catSpawn(e) { burst(e.x, e.y - 4, 10, ['#eeb2a2', '#ffffff'], { speed: 70 }); },
    catDeath(e) { burst(e.x, e.y - 4, 18, ['#eeb2a2', '#cf8b80', '#ffffff'], { speed: 140, size: 2 }); kick(S.light); },
    revived(e) { burst(e.x, e.y - 6, 22, ['#8fe08a', '#ffffff'], { angle: -Math.PI / 2, spread: 1.6, speed: 90, life: 0.7 }); number(e.x, e.y - 26, `+${CONFIG.coop.revive.health}`, '#8fe08a'); },
    healed(e) { burst(e.x, e.y - 6, 18, ['#ff9b3d', '#ffd36b'], { angle: -Math.PI / 2, spread: 1.4, speed: 80, life: 0.7 }); number(e.x, e.y - 26, `+${CONFIG.player.heal.amount}`, '#8fe08a'); },
    fullyCharged(e) { wave(e.x, e.y - 6, 18, '#ffd36b'); burst(e.x, e.y - 8, 8, ['#ffd36b'], { speed: 60 }); },
    roll(e) { burst(e.x, e.y + 3, 5, ['#8a7a78', '#6d5e5e'], { speed: 40 }); },
    staggered(e) { wave(e.x, e.y - 20, 70, '#ffd36b', 0.4); heckle(e.x, e.y, 5); kick(S.critical); },
    monologueInterrupted(e) { wave(e.x, e.y - 20, 50, '#ffffff', 0.3); heckle(e.x, e.y, 9); kick(S.heavy); },
    monologueFinished() { number(210, 236, 'clap', '#cfd3ea'); }, // one person. Out of pity.
    outOfLight(e) {
      burst(e.x, e.y - 8, 6, ['#ff3048', '#ff8a8a'], { speed: 70 });
      number(e.x, e.y - 26, e.damage ?? '', '#ff6b76');
    },
    fakeDeath(e) { burst(e.x, e.y - 24, 24, ['#ff5fa8', '#ffc1dd'], { angle: -Math.PI / 2, spread: 2.4, speed: 120, gravity: 120, life: 1.1, size: 2 }); kick(S.heavy); },
    encore(e) { wave(e.x, e.y - 20, 80, '#ffe08a', 0.5); burst(e.x, e.y - 20, 40, GLITTER, { speed: 220, life: 0.8, size: 2 }); celebrate(45); kick(S.critical); },
    victory(e) { burst(e.x, e.y - 20, 60, GLITTER, { speed: 260, life: 1.2, size: 2 }); celebrate(90); kick(10); },
    proteinSpilled(e) { burst(e.x, e.y - 40, 40, ['#e9dcc0', '#ffffff', '#c9b58e'], { speed: 190, gravity: 260, life: 0.8, size: 2 }); number(e.x, e.y - 66, 'Spilled!', '#8fe08a', 2); kick(S.heavy); },
    proteinDrunk(e) { wave(e.x, e.y - 20, 50, '#8fe08a', 0.4); burst(e.x, e.y - 30, 20, ['#8fe08a', '#ffffff'], { angle: -Math.PI / 2, spread: 1.6, speed: 90, life: 0.8 }); number(e.x, e.y - 66, `+${e.heal}`, '#8fe08a', 2); },
    pounceLeap(e) { burst(e.x, e.y + 2, 12, ['#5f7a6c', '#31524a', '#8a7a78'], { speed: 110, life: 0.4, size: 2 }); },
    pounceLand(e) { wave(e.x, e.y, CONFIG.boss.attacks.pounce.radius, '#ffffff', 0.25); burst(e.x, e.y, 22, ['#5f7a6c', '#31524a', '#cfe0ff'], { speed: 150, gravity: 200, life: 0.5, size: 2 }); kick(S.heavy); },
    photoFlash(e) { flash = 1; wave(e.x, e.y, 40, '#ffffff', 0.3); },
    ballAppears(e) { wave(e.x, e.y, 26, '#eaff8a', 0.5); number(e.x, e.y - 18, 'Ball!', '#eaff8a'); },
    ballFetched(e) { burst(e.x, e.y - 40, 14, ['#ff8ab0', '#ffc2de'], { angle: -Math.PI / 2, spread: 2, speed: 80, life: 0.9, size: 2 }); number(e.x, e.y - 66, 'Hit him!', '#eaff8a', 2); },
    divaMode(e) { if (e.x !== undefined) glitter(e.x, e.y, 26); kick(S.heavy); },
    ovation() { celebrate(60); },
    bow(e) { burst(e.x, e.y - 4, 6, ['#ffe08a', '#ffffff'], { angle: -Math.PI / 2, spread: 2.6, speed: 50, life: 0.5 }); },
    bowPaid(e) { glitter(e.x, e.y, 12); singNotes(e.x, e.y - 14, 3); wave(e.x, e.y - 6, 24, '#ffe08a'); },
    roseLand(e) { burst(e.x, e.y, 5, ['#ff5fa8', '#ffc1dd'], { angle: -Math.PI / 2, spread: 2, speed: 45, gravity: 120, life: 0.45 }); },
    rosePickup(e) {
      burst(e.x, e.y - 6, 14, ['#ff5fa8', '#ffc1dd', '#ffffff'], { angle: -Math.PI / 2, spread: 1.8, speed: 80, life: 0.7 });
      if (e.heal) number(e.x, e.y - 26, `+${e.heal}`, '#8fe08a');
    },
  };

  return {
    handle(event) { HANDLERS[event.type]?.(event); },
    burst,
    glitter,
    singNotes,
    step() {
      flash = Math.max(0, flash - TICK * 4);
      shake = Math.max(0, shake - S.decayPerSecond * TICK);
      for (const p of particles) {
        p.age += TICK;
        p.vy += p.gravity * TICK;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.x += p.vx * TICK;
        p.y += p.vy * TICK;
      }
      for (const thing of [...numbers, ...waves]) thing.age += TICK;
      for (const c of confetti) {
        c.age += TICK;
        c.vx *= 0.97;
        c.vy = c.vy * 0.97 + 3.2; // settles into a slow fall
        c.x += (c.vx + Math.sin(c.age * 5 + c.phase) * 18) * TICK;
        c.y += Math.min(c.vy, 60) * TICK;
      }
      for (const n of notes) {
        n.age += TICK;
        if (n.age < 0) continue;
        n.x += (n.vx + Math.sin(n.age * 6 + n.phase) * 16) * TICK;
        n.y += n.vy * TICK;
      }
      for (const t of thrown) {
        t.age += TICK;
        if (t.age >= t.life) splat(t);
      }
      confetti = confetti.filter((c) => c.age < c.life && c.y < height);
      notes = notes.filter((n) => n.age < n.life);
      thrown = thrown.filter((t) => t.age < t.life);
      particles = particles.filter((p) => p.age < p.life);
      numbers = numbers.filter((n) => n.age < 0.8);
      waves = waves.filter((w) => w.age < w.life);
    },
    shakeOffset(strength) {
      const amount = shake * strength;
      return [Math.round((Math.random() * 2 - 1) * amount), Math.round((Math.random() * 2 - 1) * amount)];
    },
    draw(ctx) {
      for (const w of waves) {
        const radius = w.reach * Math.sqrt(w.age / w.life);
        const steps = Math.ceil(radius * 3);
        ctx.globalAlpha = 1 - w.age / w.life;
        ctx.fillStyle = w.color;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          ctx.fillRect(Math.round(w.x + Math.cos(a) * radius), Math.round(w.y + Math.sin(a) * radius), 2, 2);
        }
      }
      ctx.globalAlpha = 1;
      if (flash > 0) rect(ctx, 0, 0, width, height, `rgba(255,255,255,${flash * 0.45})`);
      for (const p of particles) rect(ctx, Math.round(p.x), Math.round(p.y), p.size, p.size, p.color);
      for (const c of confetti) {
        const edgeOn = Math.sin(c.age * 11 + c.phase) > 0.3;
        rect(ctx, Math.round(c.x), Math.round(c.y), 2, edgeOn ? 1 : 2, c.color);
      }
      for (const n of notes) {
        if (n.age < 0) continue;
        ctx.globalAlpha = Math.min(1, (1 - n.age / n.life) * 2);
        if (n.twinkle) drawTwinkle(ctx, Math.round(n.x), Math.round(n.y), Math.sin((n.age / n.life) * Math.PI) > 0.7 ? 2 : 1, n.color);
        else drawNote(ctx, Math.round(n.x), Math.round(n.y), n.color);
      }
      ctx.globalAlpha = 1;
      for (const t of thrown) {
        if (t.age < 0) continue;
        const p = t.age / t.life;
        const y = PIT + (t.toY - PIT) * p - Math.sin(p * Math.PI) * 40;
        THROWN[t.kind](ctx, Math.round(t.fromX + (t.toX - t.fromX) * p), Math.round(y));
      }
      for (const n of numbers) {
        const y = Math.round(n.y - 16 * Math.sqrt(n.age));
        drawText(ctx, n.text, n.x + n.scale, y + n.scale, '#14101c', { align: 'center', scale: n.scale });
        drawText(ctx, n.text, n.x, y, n.color, { align: 'center', scale: n.scale });
      }
    },
  };
}
