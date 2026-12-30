// Particles, damage numbers, shockwaves, things thrown by the crowd and screen shake.
// Purely visual. What happens at which event is in event-effects.js.

import { CONFIG, TICK } from '../config.js';
import { createHandlers } from './event-effects.js';
import { drawText, textWidth } from './font.js';
import { drawSillyStar } from './silly-star.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { drawCup, drawNote, drawTomato, drawTwinkle } from './props.js';

export { isBonk } from './event-effects.js';

const S = CONFIG.shake;
const { width, height } = CONFIG.screen;
const CONFETTI = ['#ff5fa8', '#ffd36b', '#5cc8ff', '#8fe08a', '#d9a6ff', '#ffffff'];
const GLITTER = ['#ffe08a', '#ffffff', '#d9a6ff', '#ff9dcf'];
const NOTE_COLORS = ['#ffe9c9', '#ff9dcf', '#ffd36b'];
const PIT = 256; // the height the crowd throws from
const THROWN = { tomato: drawTomato, cup: drawCup };
const MOST = 420; // particles at once; the oldest make room
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// How each kind of particle is painted. `t` runs from 0 to 1 over its life.
const KINDS = {
  dot(ctx, p, x, y, t) { const size = t > 0.7 && p.size > 1 ? p.size - 1 : p.size; rect(ctx, x, y, size, size, p.color); },
  // A spark with a tail
  streak(ctx, p, x, y, t) {
    ctx.fillStyle = p.color;
    const tail = 0.034 * (1 - t);
    for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(p.x - p.vx * tail * i * 0.33), Math.round(p.y - p.vy * tail * i * 0.33), i < 2 && t < 0.5 ? 2 : 1, i < 2 && t < 0.5 ? 2 : 1);
  },
  puff(ctx, p, x, y, t) {
    const r = Math.max(1, Math.round(p.size * (t < 0.25 ? 0.6 + t * 1.6 : 1 - (t - 0.25))));
    ctx.globalAlpha = 0.85 - t * 0.5;
    disc(ctx, x, y, r, p.color);
    ctx.globalAlpha = 1;
  },
  chunk(ctx, p, x, y) { rect(ctx, x - 1, y - 1, p.size + 2, p.size + 2, OUTLINE); rect(ctx, x, y, p.size, p.size, p.color); },
  block(ctx, p, x, y) { rect(ctx, x, y, p.size * 3, p.size, p.color); },
};

export function createEffects(fight = 'cameron') {
  const theatre = fight === 'cameron';
  let particles = [];
  let numbers = [];
  let waves = [];
  let stars = [];
  let whirls = [];
  let shouts = [];
  let smiles = [];
  let confetti = [];
  let notes = [];
  let thrown = [];
  let shake = 0;
  let flash = 0; // the camera, or a hit worth remembering

  const spray = (kind, x, y, count, colors, { speed = 90, angle = 0, spread = Math.PI * 2, life = 0.35, gravity = 0, size = 1, drag = 0.95, floor } = {}) => {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.35 + Math.random() * 0.65);
      particles.push({
        kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gravity, drag, floor: floor && floor + Math.random() * 14 - 6, life: life * (0.6 + Math.random() * 0.4), age: 0,
        color: pick(colors), size: size + (Math.random() < 0.3 ? 1 : 0),
      });
    }
    if (particles.length > MOST) particles.splice(0, particles.length - MOST);
  };
  const burst = (x, y, count, colors, options) => spray('dot', x, y, count, colors, options);
  const wave = (x, y, reach, color, life = 0.25) => waves.push({ x, y, reach, color, life, age: 0 });

  const fx = {
    burst,
    wave,
    streaks: (x, y, count, colors, options) => spray('streak', x, y, count, colors, { life: 0.3, drag: 0.9, ...options }),
    // Low clouds that spread along the floor
    dust(x, y, count, colors, { speed = 60, size = 4 } = {}) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random();
        const v = speed * (0.5 + Math.random() * 0.5);
        particles.push({ kind: 'puff', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - 8, gravity: -14, drag: 0.9, life: 0.4 + Math.random() * 0.3, age: 0, color: pick(colors), size: size * (0.6 + Math.random() * 0.6) });
      }
    },
    // Bits that fly up, bounce once and lie still for a moment
    chunks: (x, y, count, colors, options) => spray('chunk', x, y, count, colors, { angle: -Math.PI / 2, spread: 2.6, gravity: 520, life: 0.9, size: 1, drag: 0.985, floor: y + 4, ...options }),
    blocks(x, y, count, color) {
      for (let i = 0; i < count; i++) particles.push({ kind: 'block', x: x + (Math.random() - 0.5) * 26, y: y + (Math.random() - 0.5) * 44, vx: (Math.random() - 0.5) * 120, vy: 0, gravity: 0, drag: 0.9, life: 0.15 + Math.random() * 0.2, age: 0, color, size: 1 + (i % 3) });
    },
    star: (x, y, reach, color, life = 0.14) => stars.push({ x, y, reach, color, life, age: 0, turn: Math.random() * 0.8 }),
    whirl: (x, y, reach, color, edge) => whirls.push({ x, y, reach, color, edge, life: 0.22, age: 0 }),
    number: (x, y, text, color, scale = 1) => numbers.push({ x, y, text, color, scale, age: 0 }),
    shout: (x, y, text, color, back, life = 0.8) => shouts.push({ x, y, text, color, back, life, age: 0 }),
    smile: (x, y, life = 1.1) => smiles.push({ x, y, life, age: 0 }),
    twinkle: (x, y, size, color) => notes.push({ x, y, vx: 0, vy: 0, age: 0, life: 0.45, phase: 0, color, twinkle: true, big: size }),
    kick(amount) { shake = Math.max(shake, amount); },
    flash(amount) { flash = Math.max(flash, amount); },
    // From both wings, so the middle of the stage stays visible
    celebrate(count) {
      if (!theatre) count /= 2;
      popper(6, 190, count, -0.75);
      popper(width - 6, 190, count, -Math.PI + 0.75);
    },
    // To both sides, so they never cover his open mouth
    singNotes(x, y, count) {
      if (!theatre) return;
      const first = Math.random() < 0.5 ? 0 : 1;
      for (let i = first; i < count + first; i++) {
        const side = i % 2 ? 1 : -1;
        notes.push({ x: x + side * 14, y, vx: side * (10 + Math.random() * 30), vy: -25 - Math.random() * 40, age: 0, life: 0.8 + Math.random() * 0.6, phase: i, color: NOTE_COLORS[i % 3] });
      }
    },
    glitter(x, y, count) {
      for (let i = 0; i < count; i++) {
        notes.push({ x: x + (Math.random() - 0.5) * 34, y: y - Math.random() * 44, vx: 0, vy: -14, age: -Math.random() * 0.3, life: 0.5 + Math.random() * 0.4, phase: i, color: GLITTER[i % 4], twinkle: true });
      }
    },
    // The crowd has opinions. Everything lands on Cameron.
    heckle(x, y, count) {
      if (!theatre) return;
      for (let i = 0; i < count; i++) {
        const toX = x + (Math.random() - 0.5) * 22;
        thrown.push({
          kind: i % 3 === 2 ? 'cup' : 'tomato', fromX: Math.min(width - 10, Math.max(170, x + (Math.random() - 0.5) * 220)),
          toX, toY: y - 10 - Math.random() * 26, age: -i * 0.13, life: 0.5 + Math.random() * 0.15,
        });
      }
    },
  };
  function popper(x, y, count, angle) {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * 1.1;
      const v = 120 + Math.random() * 210;
      confetti.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.6 + Math.random() * 1.6,
        phase: Math.random() * 6, color: CONFETTI[i % CONFETTI.length],
      });
    }
  }
  const splat = (item) => {
    if (item.kind === 'tomato') burst(item.toX, item.toY, 12, ['#d8432f', '#a62f24', '#ff9d80', '#ffd9a0'], { speed: 85, gravity: 220, life: 0.6 });
    else burst(item.toX, item.toY, 6, ['#f4efe9', '#5c9bd6'], { speed: 70, gravity: 220, life: 0.5 });
  };
  const handlers = createHandlers(fx, fight);
  const alive = (list) => list.filter((it) => it.age < it.life);

  function moveParticle(p) {
    p.age += TICK;
    p.vy += p.gravity * TICK;
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.x += p.vx * TICK;
    p.y += p.vy * TICK;
    if (p.floor === undefined || p.y < p.floor || p.vy <= 0) return;
    p.y = p.floor;
    p.vy *= -0.35;
    p.vx *= 0.6;
  }

  function drawWaves(ctx) {
    for (const w of waves) {
      const t = w.age / w.life;
      const radius = w.reach * Math.sqrt(t);
      const steps = Math.min(260, Math.ceil(radius * 3));
      const size = t < 0.5 ? 2 : 1;
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = w.color;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        ctx.fillRect(Math.round(w.x + Math.cos(a) * radius), Math.round(w.y + Math.sin(a) * radius), size, size);
      }
    }
    // One full turn of something on a string
    for (const w of whirls) {
      const t = w.age / w.life;
      for (let i = 0; i < 110; i++) {
        const along = i / 110;
        ctx.globalAlpha = Math.max(0, along - t * 0.6) * (1 - t * 0.5);
        const a = along * Math.PI * 2 + t * 5;
        const size = 1 + Math.round(along * 4);
        ctx.fillStyle = along > 0.6 ? w.color : w.edge;
        ctx.fillRect(Math.round(w.x + Math.cos(a) * w.reach - size / 2), Math.round(w.y + Math.sin(a) * w.reach - size / 2), size, size);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Four long points and four short ones, for about eight frames
  function drawStars(ctx) {
    for (const s of stars) {
      const t = s.age / s.life;
      ctx.fillStyle = s.color;
      for (let k = 0; k < 8; k++) {
        const a = s.turn + (k / 8) * Math.PI * 2;
        const reach = s.reach * (k % 2 ? 0.45 : 1) * (0.55 + t * 0.45);
        for (let d = reach * t * 0.8; d < reach; d += 1) {
          const size = Math.max(1, Math.round((1 - d / reach) * s.reach * 0.22));
          ctx.fillRect(Math.round(s.x + Math.cos(a) * d - size / 2), Math.round(s.y + Math.sin(a) * d - size / 2), size, size);
        }
      }
    }
  }

  return {
    handle(event) {
      handlers[event.type]?.(event);
    },
    burst,
    glitter: fx.glitter,
    singNotes: fx.singNotes,
    dust: fx.dust,
    step() {
      flash = Math.max(0, flash - TICK * 4);
      shake = Math.max(0, shake - S.decayPerSecond * TICK);
      for (const p of particles) moveParticle(p);
      for (const list of [numbers, waves, stars, whirls, shouts, smiles]) for (const thing of list) thing.age += TICK;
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
        n.x += (n.vx + Math.sin(n.age * 6 + n.phase) * (n.big ? 0 : 16)) * TICK;
        n.y += n.vy * TICK;
      }
      for (const t of thrown) {
        t.age += TICK;
        if (t.age >= t.life) splat(t);
      }
      confetti = confetti.filter((c) => c.age < c.life && c.y < height);
      numbers = numbers.filter((n) => n.age < 0.8);
      particles = alive(particles);
      notes = alive(notes);
      thrown = alive(thrown);
      waves = alive(waves);
      stars = alive(stars);
      whirls = alive(whirls);
      shouts = alive(shouts);
      smiles = alive(smiles);
    },
    shakeOffset(strength) {
      const amount = shake * strength;
      return [Math.round((Math.random() * 2 - 1) * amount), Math.round((Math.random() * 2 - 1) * amount)];
    },
    draw(ctx) {
      drawWaves(ctx);
      if (flash > 0) rect(ctx, 0, 0, width, height, `rgba(255,255,255,${flash * 0.45})`);
      for (const p of particles) KINDS[p.kind](ctx, p, Math.round(p.x), Math.round(p.y), p.age / p.life);
      drawStars(ctx);
      for (const s of smiles) drawSillyStar(ctx, s.x, s.y, s.age / s.life);
      for (const c of confetti) {
        const edgeOn = Math.sin(c.age * 11 + c.phase) > 0.3;
        rect(ctx, Math.round(c.x), Math.round(c.y), 2, edgeOn ? 1 : 2, c.color);
      }
      for (const n of notes) {
        if (n.age < 0) continue;
        const t = n.age / n.life;
        ctx.globalAlpha = Math.min(1, (1 - t) * 2);
        if (n.twinkle) drawTwinkle(ctx, Math.round(n.x), Math.round(n.y), n.big ? Math.round(Math.sin(t * Math.PI) * n.big) : Math.sin(t * Math.PI) > 0.7 ? 2 : 1, n.color);
        else drawNote(ctx, Math.round(n.x), Math.round(n.y), n.color);
      }
      ctx.globalAlpha = 1;
      for (const t of thrown) {
        if (t.age < 0) continue;
        const p = t.age / t.life;
        const y = PIT + (t.toY - PIT) * p - Math.sin(p * Math.PI) * 40;
        THROWN[t.kind](ctx, Math.round(t.fromX + (t.toX - t.fromX) * p), Math.round(y));
      }
      for (const n of numbers) drawNumber(ctx, n);
      for (const s of shouts) drawShout(ctx, s);
    },
  };
}

// Pops up a size too large, then rises. The dark edge keeps it readable on every floor.
function drawNumber(ctx, n) {
  const scale = n.age < 0.05 ? n.scale + 1 : n.scale;
  const half = textWidth(n.text, scale) / 2;
  const x = Math.max(half + 3, Math.min(width - half - 3, n.x));
  const y = Math.round(n.y - 16 * Math.sqrt(n.age));
  if (n.age > 0.65 && Math.floor(n.age * 40) % 2) return;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [n.scale, n.scale]]) drawText(ctx, n.text, x + dx, y + dy, '#14101c', { align: 'center', scale });
  drawText(ctx, n.text, x, y, n.color, { align: 'center', scale });
}

// A comic book explosion with a word in it, painted once per word
const pictures = new Map();
function shoutPicture({ text, color, back }) {
  if (pictures.has(text)) return pictures.get(text);
  const w = (Math.ceil(textWidth(text, 2) / 2) + 26) * 2;
  const { canvas, ctx } = makeCanvas(w, 56);
  const points = (grow) => Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const spike = (i % 2 ? 0 : i % 4 ? 9 : 6) + grow;
    return [w / 2 + Math.cos(a) * (w / 2 - 14 + spike), 28 + Math.sin(a) * (15 + spike)];
  });
  for (const [grow, paint] of [[3, OUTLINE], [1, color], [-3, back]]) {
    const edge = points(grow);
    ctx.fillStyle = paint;
    for (let y = 0; y < 56; y++) {
      const cuts = edge.map(([x1, y1], i) => {
        const [x2, y2] = edge[(i + 1) % edge.length];
        return (y1 <= y) === (y2 <= y) ? null : x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
      }).filter((x) => x !== null).sort((a, b) => a - b).map(Math.round);
      for (let i = 1; i < cuts.length; i += 2) ctx.fillRect(cuts[i - 1], y, cuts[i] - cuts[i - 1], 1);
    }
  }
  drawText(ctx, text, w / 2 + 1, 24, OUTLINE, { align: 'center', scale: 2 });
  drawText(ctx, text, w / 2, 23, color, { align: 'center', scale: 2 });
  pictures.set(text, canvas);
  return canvas;
}

function drawShout(ctx, s) {
  if (s.age > s.life - 0.15 && Math.floor(s.age * 40) % 2) return;
  const art = shoutPicture(s);
  const pop = s.age < 0.06 ? 1.4 : s.age < 0.1 ? 0.9 : 1;
  const w = Math.round(art.width * pop);
  const h = Math.round(art.height * pop);
  const x = Math.max(w / 2 + 2, Math.min(width - w / 2 - 2, s.x));
  const y = Math.max(h / 2 + 42, s.y - 10 * Math.min(1, s.age * 5));
  ctx.drawImage(art, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
}
