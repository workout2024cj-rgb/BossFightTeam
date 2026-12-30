import { CONFIG, TICK, toTicks } from '../config.js';
import { isInvincible } from '../sim/combat.js';
import { distance } from '../sim/geometry.js';
import { createAudience } from './audience.js';
import { BONK_TIME, drawBoss, drawRope } from './boss-view.js';
import { drawCat } from './cat-view.js';
import { drawDebug } from './debug.js';
import { drawText } from './font.js';
import { createEffects, isBonk } from './effects.js';
import { createHud } from './hud.js';
import { createMarkers } from './markers.js';
import { createSpriteStage, makeCanvas, rect } from './pixels.js';
import { drawSandbag } from './props.js';
import { drawNameTag, drawRollBall, drawShadow, drawWarrior } from './player-view.js';
import { buildRoom } from './room.js';
import { buildBasement } from './basement.js';
import { createChat } from './chat.js';
import { FALLING, drawBall } from './christian-props.js';
import { drawChristian } from './christian-view.js';
import { createCutscenes } from './cutscenes.js';
import { drawFlyingRoses, drawLandedRoses } from './roses.js';
import { drawVotes } from './online-screens.js';
import { drawScreen } from './screens.js';
import { buildBrunch, buildGym, buildWoods } from './stages.js';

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
  const screen = canvas.getContext('2d', { alpha: false });
  screen.imageSmoothingEnabled = false;
  const scene = makeCanvas(width, height); // the theatre, which can shake under the HUD
  const rooms = { cameron: buildRoom(), chud: buildBasement(), alpha: buildGym(), wolf: buildWoods(), bestie: buildBrunch() };
  const cutscenes = createCutscenes(rooms);
  let fight = CONFIG.story[0];
  const markers = createMarkers();
  const stage = createSpriteStage(192, 96, 120);
  let views;
  let effects;
  let hud;
  let audience;
  let clock = 0; // animation time; stands still during hit-stop
  let bossFlash = 0;
  let bonk = 0;
  let telegraph = 0; // time left of the coloured flash at the start of a wind-up

  function reset(name = fight, id = localId) {
    fight = name;
    localId = id;
    views = new Map();
    effects = createEffects(fight);
    hud = createHud(localId, fight);
    audience = fight === 'cameron' ? createAudience() : createChat(fight);
    bossFlash = 0;
    bonk = 0;
    telegraph = 0;
  }
  reset();

  // Drawing-only state for anything that moves
  const viewOf = (id, body) => {
    if (!views.has(id)) views.set(id, { x: body.x, y: body.y, walkCycle: 0, trail: [] });
    return views.get(id);
  };
  const bodies = (world) => [
    ...world.players.map((p) => [p.id, p]),
    ...(world.boss ? [['boss', world.boss]] : []),
    ...world.cats.map((c) => [`cat${c.id}`, c]),
  ];

  function stepViews(world) {
    for (const p of world.players) {
      const view = viewOf(p.id, p);
      view.burn = Math.max(0, (view.burn ?? 0) - TICK);
      const speed = Math.hypot(p.vx, p.vy);
      const walking = p.state === 'move' || p.state === 'charge' || p.state === 'heal';
      view.walkCycle = walking && speed > 5 ? view.walkCycle + speed * TICK * 0.16 : 0;
      if (p.state === 'roll' && isInvincible(p) && p.stateTicks % 3 === 0) view.trail.push({ x: p.x, y: p.y, age: 0 });
      for (const ghost of view.trail) ghost.age++;
      view.trail = view.trail.filter((g) => g.age < 14).slice(-CONFIG.render.afterimages);
    }
    const { boss } = world;
    if (!boss) return;
    const view = viewOf('boss', boss);
    const moved = Math.hypot(boss.x - view.x, boss.y - view.y);
    view.walkCycle = moved > 0.1 ? view.walkCycle + moved * 0.2 : 0;
    trailEffects(boss);
  }

  // Whatever he gives off just by being himself
  function trailEffects(boss) {
    const { attack } = boss;
    if (boss.divaTime > 0 && Math.random() < 0.3) effects.glitter(boss.x, boss.y, 1);
    if (boss.state === 'kneel') {
      for (const side of [-1, 1]) {
        effects.burst(boss.x + side * 6, boss.y - 28, 1, ['#8fd8ff', '#e4f6ff', '#5cc8ff'], { angle: side > 0 ? -0.9 : Math.PI + 0.9, spread: 0.5, speed: 90, gravity: 260, life: 0.7 });
      }
    }
    const belting = attack?.name === 'note' && (attack.phase === 'second' || attack.time > attack.windup * 0.72);
    if (belting && Math.random() < 0.25) effects.singNotes(boss.x, boss.y - 38, 1);
    if (attack?.name === 'entrance' && attack.phase === 'active') {
      effects.burst(boss.x, boss.y + 3, 2, ['#8a7a78', '#ffe08a'], { speed: 50, life: 0.4, size: 2 });
    }
  }

  function drawBossSprite(ctx, boss, x, y, walkCycle) {
    const color = boss.attack && (CONFIG.boss.attacks[boss.attack.name]?.color ?? 'red');
    const windingUp = boss.attack && boss.attack.phase !== 'active';
    let glow = null;
    if (windingUp) glow = { orange: '#ff9a28', green: '#5fe07a' }[color] ?? '#ff3048';
    else if (boss.divaTime > 0) glow = Math.sin(clock * 14) > 0 ? '#d9a6ff' : '#8d5cff';
    const flash = bossFlash > 0 ? '#ffffff' : telegraph > 0 && Math.floor(telegraph * 30) % 2 === 0 ? glow : null;
    if (fight === 'cameron') drawRope(ctx, boss, x, y, clock);
    const draw = (art) => (fight === 'cameron' ? drawBoss(art, boss, walkCycle, clock, bonk) : drawChristian(art, fight, boss, walkCycle, clock, bonk));
    stage(ctx, x, y, draw, { glow, flash });
  }

  function drawFight(ctx, world, alpha, names) {
    ctx.drawImage(rooms[fight], 0, 0);
    markers.drawFloor(ctx, world, clock);
    for (const p of world.players) {
      for (const ghost of viewOf(p.id, p).trail) {
        ctx.globalAlpha = 0.4 * (1 - ghost.age / 14);
        drawRollBall(ctx, Math.round(ghost.x), Math.round(ghost.y), 0, true);
      }
    }
    ctx.globalAlpha = 1;
    if (world.boss?.state === 'fakeDeath') drawDeathLight(ctx, world.boss);
    drawLandedRoses(ctx, world, clock);
    if (world.ball) drawTennisBall(ctx, world.ball);

    // Whatever stands lower on the screen is in front
    for (const [id, body] of bodies(world).sort(([, a], [, b]) => a.y - b.y)) {
      const view = viewOf(id, body);
      const x = Math.round(view.x + (body.x - view.x) * alpha);
      const y = Math.round(view.y + (body.y - view.y) * alpha);
      if (body === world.boss) {
        drawShadow(ctx, x, y, fight === 'alpha' || fight === 'wolf' ? 18 : 13);
        drawBossSprite(ctx, body, x, y, view.walkCycle);
      } else if (world.cats.includes(body)) {
        drawShadow(ctx, x, y, 5);
        const flash = body.state === 'aim' && Math.floor(clock * 14) % 2 === 0;
        stage(ctx, x, y, (art) => drawCat(art, body, clock, fight === 'chud'), { glow: flash ? '#ff9a28' : null });
      } else {
        drawPlayer(ctx, body, x, y, view, inTheDark(world, body));
      }
    }

    // Cameron is tall enough to cover a player behind him, so they show through.
    // Not while he is performing his death: nobody can be hurt, and nobody upstages him.
    const boss = world.boss;
    const harmless = ['fakeDeath', 'encore', 'dead'].includes(boss.state);
    for (const p of harmless ? [] : world.players) {
      if (p.state === 'dead' || boss.y <= p.y || boss.y - p.y > 56 || Math.abs(boss.x - p.x) > 26) continue;
      const view = viewOf(p.id, p);
      const x = Math.round(view.x + (p.x - view.x) * alpha);
      const y = Math.round(view.y + (p.y - view.y) * alpha);
      ctx.globalAlpha = 0.55;
      if (p.state === 'roll') drawRollBall(ctx, x, y, 0, isInvincible(p), p.slot);
      else stage(ctx, x, y, (art) => drawWarrior(art, 0, 0, p, view.walkCycle, clock), { glow: '#ffffff' });
      ctx.globalAlpha = 1;
    }

    if (names) {
      for (const p of world.players) {
        if (p.id === localId && p.state !== 'dead') continue;
        const view = viewOf(p.id, p);
        const rescuer = world.players.find((q) => q.state === 'revive' && q.reviving === p.id);
        drawNameTag(ctx, Math.round(view.x + (p.x - view.x) * alpha), Math.round(view.y + (p.y - view.y) * alpha), p, p.id === localId ? 'You' : names[p.id] ?? '', rescuer, p.id === localId);
      }
    }

    for (const bag of world.sandbags) {
      const left = 1 - bag.time / CONFIG.boss.attacks.sandbags.warning;
      (FALLING[fight] ?? drawSandbag)(ctx, Math.round(bag.x), Math.round(bag.y - left * 170));
    }
    drawFlyingRoses(ctx, world);
    audience.draw(ctx, clock, world);
    effects.draw(ctx);
  }

  // Bounces where it lies, so it can't be missed. In his mouth it is drawn with him.
  function drawTennisBall(ctx, ball) {
    if (ball.state === 'gone') return;
    const x = Math.round(ball.x);
    const y = Math.round(ball.y);
    const hop = ball.state === 'flying' ? Math.sin(Math.min(1, ball.time / CONFIG.ball.air) * Math.PI) * 40
      : ball.state === 'lying' ? Math.abs(Math.sin(ball.time * 5)) * 7 : 0;
    if (ball.state === 'lying') {
      const reach = 9 + Math.round(Math.sin(clock * 6) * 2);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + clock * 2;
        rect(ctx, Math.round(x + Math.cos(a) * reach), Math.round(y + Math.sin(a) * reach * 0.6), 1, 1, '#eaff8a');
      }
    }
    drawShadow(ctx, x, y, 4);
    drawBall(ctx, x, y - 3 - Math.round(hop));
  }

  const inTheDark = ({ spotlight }, p) =>
    spotlight && spotlight.time >= spotlight.windup && distance(p, spotlight) > spotlight.radius;

  // He has asked for his own lighting. Cool and pale, so it never looks like a hazard.
  function drawDeathLight(ctx, boss) {
    const fade = Math.min(1, boss.time * 2);
    const cx = Math.round(boss.x);
    const cy = Math.round(boss.y) - 4;
    for (let y = 0; y < CONFIG.arena.bottom; y++) {
      const inside = 1 - ((y - cy) / 26) ** 2;
      const half = inside > 0 ? Math.round(Math.sqrt(inside) * 46) : 0;
      rect(ctx, 0, y, cx - half, 1, `rgba(8,6,26,${0.55 * fade})`);
      rect(ctx, cx + half, y, width - cx - half, 1, `rgba(8,6,26,${0.55 * fade})`);
      if (half) rect(ctx, cx - half, y, half * 2, 1, `rgba(214,232,255,${0.2 * fade})`);
    }
  }

  function drawPlayer(ctx, p, x, y, { walkCycle, burn }, dark) {
    if (p.state === 'dead') return drawWarrior(ctx, x, y, p, 0, clock);
    // Blinks while protected after a hit
    if (p.safeTicks > 0 && p.state === 'move' && Math.floor(p.safeTicks / 3) % 2) ctx.globalAlpha = 0.35;
    drawShadow(ctx, x, y);
    if (p.state === 'roll') {
      const turn = (p.stateTicks / toTicks(CONFIG.player.roll.duration)) * Math.PI * 4;
      drawRollBall(ctx, x, y, p.rollDir.x < 0 ? -turn : turn, isInvincible(p), p.slot);
    } else {
      stage(ctx, x, y, (art) => drawWarrior(art, 0, 0, p, walkCycle, clock), {
        flash: burn > 0 ? '#ff3048' : p.state === 'hurt' && p.stateTicks < 5 ? '#ffffff' : null,
        glow: dark && Math.floor(clock * 10) % 2 ? '#ff8a8a' : null,
      });
    }
    ctx.globalAlpha = 1;
  }

  return {
    reset,

    // Remembers where things were, so drawing can blend between two ticks.
    beforeStep(world) {
      for (const [id, body] of bodies(world)) Object.assign(viewOf(id, body), { x: body.x, y: body.y });
    },

    afterStep(world, talking = false) {
      for (const event of world.events) {
        effects.handle(event);
        hud.handle(event, talking);
        audience.handle(event);
        if (event.type === 'bossHit') bossFlash = 0.09;
        if (isBonk(event)) bonk = BONK_TIME;
        if (event.type === 'outOfLight' && views.has(event.player)) views.get(event.player).burn = 0.12;
        if (event.type === 'attack') telegraph = 0.25;
      }
      effects.step();
      hud.step(world);
      audience.step();
      bossFlash = Math.max(0, bossFlash - TICK);
      bonk = Math.max(0, bonk - TICK);
      telegraph = Math.max(0, telegraph - TICK);
      if (world.freezeTicks > 0) return;
      clock += TICK;
      stepViews(world);
    },

    // `ui` is { mode, modeTime, scene, debug, fps, pointer, settings, stats, line }
    draw(world, alpha, ui) {
      if (ui.mode === 'scene') {
        cutscenes.draw(screen, ui.scene, ui.modeTime, ui.line);
        drawVotes(screen, ui.online);
        return;
      }
      if (['title', 'online', 'lobby', 'intro'].includes(ui.mode)) {
        screen.drawImage(rooms[fight], 0, 0);
        if (fight === 'cameron') audience.draw(screen, performance.now() / 1000);
      } else {
        drawFight(scene.ctx, world, alpha, ui.names);
        const [dx, dy] = ui.mode === 'paused' ? [0, 0] : effects.shakeOffset(ui.settings.shake / 10);
        rect(screen, 0, 0, width, height, '#110e1a');
        screen.drawImage(scene.canvas, dx, dy);
        hud.draw(screen, world, ui.line, ui.names);
        if (ui.debug && world.players.some((p) => p.id === localId)) drawDebug(screen, world, world.players.find((p) => p.id === localId), ui.fps);
      }
      drawScreen(screen, { ...ui, fight });
      if (ui.mode === 'intro') drawVotes(screen, ui.online);
      if (ui.reconnecting) drawText(screen, 'Connection lost. Trying to get back in', width / 2, 130, '#ffd36b', { align: 'center' });
    },
  };
}
