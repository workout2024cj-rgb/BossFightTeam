import { CONFIG, TICK, toTicks } from '../config.js';
import { isInvincible } from '../sim/player.js';
import { buildRoom } from './room.js';
import { drawRollBall, drawShadow, drawWarrior } from './player-view.js';
import { drawHud, drawOverlay } from './hud.js';
import { drawDebug } from './debug.js';

const { width, height } = CONFIG.screen;

// Whole-number scaling keeps every pixel the same size. In small windows that
// would waste too much of the screen, so there it stretches to fit instead.
export function fitCanvas(canvas) {
  const dpr = devicePixelRatio || 1;
  const fit = Math.min((innerWidth * dpr) / width, (innerHeight * dpr) / height);
  const whole = Math.floor(fit);
  const scale = whole / fit >= 0.8 ? whole : fit;
  const w = Math.floor(width * scale);
  const h = Math.floor(height * scale);
  canvas.style.width = `${w / dpr}px`;
  canvas.style.height = `${h / dpr}px`;
  canvas.style.left = `${Math.floor((innerWidth * dpr - w) / 2) / dpr}px`;
  canvas.style.top = `${Math.floor((innerHeight * dpr - h) / 2) / dpr}px`;
}

export function createRenderer(canvas, localId) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const room = buildRoom();
  const views = new Map(); // drawing-only state per player
  let staminaFlash = 0;

  const viewOf = (p) => {
    if (!views.has(p.id)) views.set(p.id, { x: p.x, y: p.y, walkCycle: 0, trail: [] });
    return views.get(p.id);
  };

  return {
    // Remembers where things were, so drawing can blend between two ticks.
    beforeStep(world) {
      for (const p of world.players) Object.assign(viewOf(p), { x: p.x, y: p.y });
    },

    afterStep(world) {
      staminaFlash = Math.max(0, staminaFlash - TICK);
      for (const event of world.events) {
        if (event.type === 'noStamina' && event.player === localId) staminaFlash = CONFIG.render.staminaFlash;
      }
      for (const p of world.players) {
        const view = viewOf(p);
        const speed = Math.hypot(p.vx, p.vy);
        view.walkCycle = p.state === 'move' && speed > 5 ? view.walkCycle + speed * TICK * 0.16 : 0;
        if (isInvincible(p) && p.stateTicks % 3 === 0) view.trail.push({ x: p.x, y: p.y, age: 0 });
        for (const ghost of view.trail) ghost.age++;
        view.trail = view.trail.filter((g) => g.age < 14).slice(-CONFIG.render.afterimages);
      }
    },

    draw(world, { alpha, mode, debug, fps }) {
      ctx.drawImage(room, 0, 0);

      for (const p of world.players) {
        for (const ghost of viewOf(p).trail) {
          ctx.globalAlpha = 0.4 * (1 - ghost.age / 14);
          drawRollBall(ctx, Math.round(ghost.x), Math.round(ghost.y), 0, true);
        }
      }
      ctx.globalAlpha = 1;

      for (const p of [...world.players].sort((a, b) => a.y - b.y)) {
        const view = viewOf(p);
        const x = Math.round(view.x + (p.x - view.x) * alpha);
        const y = Math.round(view.y + (p.y - view.y) * alpha);
        drawShadow(ctx, x, y);
        if (p.state === 'roll') {
          const turn = (p.stateTicks / toTicks(CONFIG.player.roll.duration)) * Math.PI * 4;
          drawRollBall(ctx, x, y, p.rollDir.x < 0 ? -turn : turn, isInvincible(p));
        } else {
          drawWarrior(ctx, x, y, p.facing, view.walkCycle);
        }
      }

      const local = world.players.find((p) => p.id === localId);
      drawHud(ctx, local, staminaFlash);
      if (debug) drawDebug(ctx, world, local, fps);
      if (mode !== 'playing') drawOverlay(ctx, mode);
    },
  };
}
