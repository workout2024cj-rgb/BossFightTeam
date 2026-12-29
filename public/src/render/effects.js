// Particles, damage numbers, shockwaves and screen shake. Purely visual.

import { CONFIG, TICK } from '../config.js';
import { drawText } from './font.js';
import { rect } from './pixels.js';

const S = CONFIG.shake;

export function createEffects() {
  let particles = [];
  let numbers = [];
  let waves = [];
  let shake = 0;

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
  const kick = (amount) => { shake = Math.max(shake, amount); };

  const HANDLERS = {
    bossHit(e) {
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
      burst(e.x, e.y - 8, 34, ['#cfc8e6', '#8a82a8', '#574b78', '#ffd36b'], { speed: 190, life: 0.6, size: 2 });
      wave(e.x, e.y, 46, '#ffffff', 0.3);
      kick(S.wall);
    },
    sandbagLand(e) {
      burst(e.x, e.y, 7, ['#ff5c8a', '#ffb45c', '#8fe08a', '#5cc8ff', '#e8e6f0'], { speed: 90, angle: -Math.PI / 2, spread: 2.6, gravity: 260, life: 0.45, size: 2 });
      kick(S.key);
    },
    ring(e) { burst(e.x, e.y - 20, 30, ['#2fd07a', '#d8ffe9', '#ffffff'], { speed: 160, gravity: 200, life: 0.5 }); kick(S.heavy); },
    catSpawn(e) { burst(e.x, e.y - 4, 10, ['#eeb2a2', '#ffffff'], { speed: 70 }); },
    catDeath(e) { burst(e.x, e.y - 4, 18, ['#eeb2a2', '#cf8b80', '#ffffff'], { speed: 140, size: 2 }); kick(S.light); },
    healed(e) { burst(e.x, e.y - 6, 18, ['#ff9b3d', '#ffd36b'], { angle: -Math.PI / 2, spread: 1.4, speed: 80, life: 0.7 }); number(e.x, e.y - 26, `+${CONFIG.player.heal.amount}`, '#8fe08a'); },
    fullyCharged(e) { wave(e.x, e.y - 6, 18, '#ffd36b'); burst(e.x, e.y - 8, 8, ['#ffd36b'], { speed: 60 }); },
    roll(e) { burst(e.x, e.y + 3, 5, ['#8a7a78', '#6d5e5e'], { speed: 40 }); },
    staggered(e) { wave(e.x, e.y - 20, 70, '#ffd36b', 0.4); kick(S.critical); },
    victory(e) { burst(e.x, e.y - 20, 80, ['#ffd36b', '#ffffff', '#a978ff', '#ff5c8a'], { speed: 260, life: 1.2, size: 2 }); kick(10); },
    divaMode() { kick(S.heavy); },
  };

  return {
    handle(event) { HANDLERS[event.type]?.(event); },
    burst,
    step() {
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
      for (const p of particles) rect(ctx, Math.round(p.x), Math.round(p.y), p.size, p.size, p.color);
      for (const n of numbers) {
        const y = Math.round(n.y - 16 * Math.sqrt(n.age));
        drawText(ctx, n.text, n.x + n.scale, y + n.scale, '#14101c', { align: 'center', scale: n.scale });
        drawText(ctx, n.text, n.x, y, n.color, { align: 'center', scale: n.scale });
      }
    },
  };
}
