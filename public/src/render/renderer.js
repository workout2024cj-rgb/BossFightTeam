import { CONFIG, TICK, toTicks } from '../config.js';
import { isInvincible } from '../sim/combat.js';
import { inPuddle } from '../sim/stages/chud.js';
import { drawCat } from './cat-view.js';
import { drawAmbience, drawAtmosphere } from './ambience.js';
import { drawDebug } from './debug.js';
import { drawText } from './font.js';
import { createEffects, isBonk } from './effects.js';
import { createHud } from './hud.js';
import { drawFloorItem } from './items.js';
import { createMarkers } from './markers.js';
import { drawAura, drawCounterTrail, drawFeetInGoo } from './player-extras.js';
import { drawProjectileShadows, drawProjectiles, drawShafts } from './projectiles.js';
import { createSpriteStage, makeCanvas, rect } from './pixels.js';
import { BONK_TIME } from './pose-kit.js';
import { drawNameTag, drawRollBall, drawShadow, drawWarrior } from './player-view.js';
import { buildBasement } from './basement.js';
import { createCamera } from './camera.js';
import { createChat } from './chat.js';
import { KJ_MOOD, airOf, drawKjBoss } from './kj-moves.js';
import { drawKjFloor, drawKjProjectiles } from './kj-projectiles.js';
import { drawMinion } from './kj-props.js';
import { createScenery, isGuest, isKj } from './kj-scenery.js';
import { drawShark } from './kj-shark.js';
import { AROUND, KJ_AROUND, buildBeach, buildBigTop, buildCastle } from './kj-stages.js';
import { MI_MOOD, drawGirlfriend, drawMiBoss, miAir } from './micah-moves.js';
import { drawMiBack, drawMiFloor, drawMiProjectiles, drawTether } from './micah-projectiles.js';
import { drawPost } from './micah-props.js';
import { drawBoy } from './cam-boys.js';
import { camTrail } from './cam-effects.js';
import { CAM_MOOD, camAir, drawCamBoss } from './cam-moves.js';
import { drawCamBack, drawCamFloor, drawCamProjectiles } from './cam-projectiles.js';
import { buildCoffeeShop, buildTemple, buildTempleFront } from './cam-stages.js';
import { buildDateNight, buildFarm, buildSkatePark, buildTheatre } from './micah-stages.js';
import { drawInterruption, drawMom, skipHint } from './mom.js';
import { FALLING, drawBall } from './christian-props.js';
import { drawChristian } from './christian-view.js';
import { sceneInFight } from '../scenes.js';
import { createCutscenes } from './cutscenes.js';
import { drainRoom, drawBeatLight, drawEdges, drawImpact, drawSpeedLines } from './drama.js';
import { drawFlyingRoses, drawLandedRoses } from './roses.js';
import { drawVotes } from './online-screens.js';
import { drawScreen } from './screens.js';
import { buildCafe, buildGym, buildWoods } from './stages.js';

const { width, height } = CONFIG.screen;
const MOST_WIDTH = 1920; // of the canvas
const SLOW = CONFIG.player.rush.slow;
const GUEST_SHADOW = { lord: 10, juggler: 13, seal: 14, donkey: 24, wheel: 18, couple: 11, recital: 13, liberal: 12, daddy: 16 };
const MOOD_AT = { ...KJ_MOOD, ...MI_MOOD, ...CAM_MOOD, score: 'score', canThrow: 'since', fanThrow: 'since', crackSlam: 'since', airhorn: 'horn', victory: 'fall' };

// Whole-number scaling keeps every pixel the same size. In small windows that
// would waste too much of the screen, so there it stretches to fit instead.
export function fitCanvas(canvas) {
  const dpr = devicePixelRatio || 1;
  const fit = Math.min((innerWidth * dpr) / width, (innerHeight * dpr) / height);
  const whole = Math.floor(fit);
  const scale = whole / fit >= 0.8 ? whole : fit;
  const w = Math.floor(width * scale);
  const h = Math.floor(height * scale);
  // Sharper than the game itself, so that the camera can move smoothly
  const dots = Math.min(1, MOST_WIDTH / w);
  canvas.width = Math.round(w * dots);
  canvas.height = Math.round(h * dots);
  canvas.style.width = `${w / dpr}px`;
  canvas.style.height = `${h / dpr}px`;
  canvas.style.left = `${Math.floor((innerWidth * dpr - w) / 2) / dpr}px`;
  canvas.style.top = `${Math.floor((innerHeight * dpr - h) / 2) / dpr}px`;
}

export function createRenderer(canvas, localId) {
  const output = canvas.getContext('2d', { alpha: false });
  const { canvas: page, ctx: screen } = makeCanvas(width, height); // menus, scenes and the HUD: everything the camera doesn't move
  const camera = createCamera();
  let drained = 0; // how much colour bullet time has taken
  const scene = makeCanvas(width, height + AROUND.y); // the room, which can shake under the HUD, and some air above it
  scene.ctx.translate(0, AROUND.y);
  const rooms = { chud: buildBasement(), alpha: buildGym(), wolf: buildWoods(), bestie: buildCafe(), lord: buildCastle(), juggler: buildBigTop(), seal: buildBeach(),
    donkey: buildFarm(), wheel: buildSkatePark(), couple: buildDateNight(), recital: buildTheatre(), liberal: buildCoffeeShop(), daddy: buildTemple() };
  const fronts = { daddy: buildTempleFront() }; // what stands in front of the weather
  const cutscenes = createCutscenes();
  let fight = CONFIG.story[0];
  const markers = createMarkers();
  const stage = createSpriteStage(192, 96, 120);
  const wideStage = createSpriteStage(236, 118, 140); // for whoever is on stilts
  let scenery; // his cannons and his wall
  let around; // what lies outside the room, where the camera can step back
  let views;
  let effects;
  let hud;
  let chat;
  let clock = 0; // animation time; stands still during hit-stop
  let bossFlash = 0;
  let herFlash = 0;
  let bonk = 0;
  let telegraph = 0; // time left of the coloured flash at the start of a wind-up
  let points = 0; // the last score from the box
  let told; // what Cameron's events said: which pose, which act
  let mood; // seconds since he last threw something, was honked at, and lost

  function reset(name = fight, id = localId) {
    if (!around || fight !== name) around = KJ_AROUND[name]?.() ?? null;
    fight = name;
    scenery = createScenery();
    localId = id;
    views = new Map();
    effects = createEffects(fight, camera.kick);
    hud = createHud(localId, fight);
    chat = createChat(fight);
    bossFlash = 0;
    bonk = 0;
    telegraph = 0;
    mood = Object.fromEntries(Object.values(MOOD_AT).map((name) => [name, Infinity]));
    told = {};
    camera.reset();
    drained = 0;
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
    ...(world.kj?.minions ?? []).map((m) => [`minion${m.id}`, m]),
    ...(world.mi?.gf ? [['gf', world.mi.gf]] : []),
    ...(world.cam?.boys ?? []).map((boy) => [`boy-${boy.id}`, boy]),
    ...(world.mi?.posts ?? []).map((post, i) => [`post${i}`, post]),
    ...(world.kj?.shark ? [['shark', world.kj.shark]] : []),
  ];

  function stepViews(world) {
    for (const p of world.players) {
      const view = viewOf(p.id, p);
      view.dash = p.state === 'counter' || p.state === 'rush' ? [...(view.dash ?? []), { x: p.x, y: p.y }].slice(-18) : (view.dash ?? []).slice(1);
      const speed = Math.hypot(p.vx, p.vy);
      const walking = p.state === 'move' || p.state === 'charge' || p.state === 'heal';
      view.walkCycle = walking && speed > 5 ? view.walkCycle + speed * TICK * 0.16 : 0;
      const hurrying = p.boost > 0 && walking && speed > 20 && world.tick % 4 === 0;
      if (hurrying || p.state === 'roll' && isInvincible(p) && p.stateTicks % 3 === 0) view.trail.push({ x: p.x, y: p.y, age: 0, running: hurrying });
      for (const ghost of view.trail) ghost.age++;
      view.trail = view.trail.filter((g) => g.age < 14).slice(-CONFIG.render.afterimages);
    }
    const { boss } = world;
    if (!boss || world.slowPhase) return;
    const view = viewOf('boss', boss);
    const moved = Math.hypot(boss.x - view.x, boss.y - view.y);
    view.walkCycle = moved > 0.1 ? view.walkCycle + moved * 0.2 : 0;
    trailEffects(boss);
    if (world.cam) camTrail(effects, world, clock);
    for (const boy of world.cam?.boys ?? []) { const own = viewOf(`boy-${boy.id}`, boy); const far = Math.hypot(boy.x - own.x, boy.y - own.y); own.walkCycle = far > 0.1 ? own.walkCycle + far * 0.2 : 0; }
    if (world.mi?.gf) { const own = viewOf('gf', world.mi.gf); const far = Math.hypot(world.mi.gf.x - own.x, world.mi.gf.y - own.y); own.walkCycle = far > 0.1 ? own.walkCycle + far * 0.2 : 0; }
    for (const m of world.kj?.minions ?? []) {
      const own = viewOf(`minion${m.id}`, m);
      own.walkCycle = ['run', 'flee'].includes(m.state) ? own.walkCycle + 0.34 : 0;
    }
    if (world.kj?.shark) sharkEffects(world.kj.shark);
  }

  // Whatever he gives off just by being himself
  function trailEffects(boss) {
    const { attack } = boss;
    if (['grind', 'glide', 'kickflip'].includes(attack?.name) && attack.phase === 'active') effects.burst(boss.x, boss.y + 1, 3, fight === 'recital' ? ['#ff9fd6', '#ffffff', '#ffe08a'] : ['#ffffff', '#ffd36b', '#ff9a28'], { angle: attack.angle + Math.PI, spread: 1.1, speed: 190, gravity: 160, life: 0.45, size: 2 });
    if (attack?.name === 'stampede' && attack.phase === 'active') effects.dust(boss.x, boss.y, 1, ['#a88a64', '#8a6a4c'], { speed: 60, size: 6 });
    if (fight === 'recital' && (boss.encore || attack?.name === 'pirouette') && Math.random() < 0.4) effects.glitter(boss.x, boss.y, 1);
    if (boss.divaTime > 0 && Math.random() < 0.3) effects.glitter(boss.x, boss.y, 1);
    if (boss.state === 'kneel' && !(fight === 'lord' && boss.time < 0.5)) {
      for (const side of [-1, 1]) {
        effects.burst(boss.x + side * 6, boss.y - 28, 1, ['#8fd8ff', '#e4f6ff', '#5cc8ff'], { angle: side > 0 ? -0.9 : Math.PI + 0.9, spread: 0.5, speed: 90, gravity: 260, life: 0.7 });
      }
    }
    if (attack?.name === 'entrance' && attack.phase === 'active') {
      effects.burst(boss.x, boss.y + 3, 2, ['#8a7a78', '#ffe08a'], { speed: 50, life: 0.4, size: 2 });
    }
    const digging = attack?.name === 'dig' && attack.phase !== 'active';
    if (digging && Math.random() < 0.6) effects.burst(boss.x + (Math.random() - 0.5) * 24, boss.y, 1, ['#6b4d38', '#8a6a4c', '#4f8a5c'], { angle: -Math.PI / 2, spread: 1.6, speed: 90, gravity: 300, life: 0.5, size: 2 });
  }

  // Sand and water wherever it goes
  function sharkEffects({ x, y, angle, state, time }) {
    const WET = ['#ffffff', '#bff2f0', '#5fc8d0'];
    const SAND = ['#c9a878', '#e6cb9a'];
    if (state === 'charge') {
      for (const side of [-1, 1]) effects.burst(x - Math.cos(angle) * 16 - Math.sin(angle) * side * 12, y + 2 - Math.sin(angle) * 16 + Math.cos(angle) * side * 12, 2, WET, { angle: angle + Math.PI + side * 0.8, spread: 0.7, speed: 190, gravity: 240, life: 0.5, size: 2 });
      effects.dust(x - Math.cos(angle) * 20, y, 1, SAND, { speed: 60, size: 5 });
    } else if (state === 'warn' && Math.random() < 0.6) effects.burst(x + (Math.random() - 0.5) * 40, y + 2, 1, [...WET, ...SAND], { angle: -Math.PI / 2, spread: 1.2, speed: 130, gravity: 320, life: 0.5, size: 2 });
    else if (state === 'flop' && time % 1.1 < 0.72 && Math.floor(time * 60) % 14 === 0) effects.dust(x, y, 6, SAND, { speed: 80, size: 4 });
  }

  function drawBossSprite(ctx, world, x, y, walkCycle) {
    const { boss } = world;
    const { attack } = boss;
    const color = attack && ((isKj(fight) ? CONFIG.kj : world.mi ? CONFIG.mi : world.cam ? CONFIG.cam : CONFIG.boss).attacks[attack.name]?.color ?? 'red');
    let glow = null;
    if (attack && attack.phase !== 'active' && !boss.under) glow = { orange: '#ff9a28', green: '#5fe07a' }[color] ?? '#ff3048';
    else if (boss.divaTime > 0) glow = Math.sin(clock * 14) > 0 ? '#d9a6ff' : '#8d5cff';
    const flash = bossFlash > 0 || mood.fall < 0.12 ? '#ffffff' : telegraph > 0 && Math.floor(telegraph * 30) % 2 === 0 ? glow : null;
    if (world.cam) return wideStage(ctx, x, y - Math.round(camAir(boss)), (art) => drawCamBoss(art, fight, { boss, cam: world.cam, walk: walkCycle, clock, bonk, mood, told }), { glow, flash });
    if (world.mi) return wideStage(ctx, x, y - Math.round(miAir(boss)), (art) => drawMiBoss(art, fight, { boss, mi: world.mi, walk: walkCycle, clock, bonk, mood }), { glow, flash });
    if (isKj(fight)) return wideStage(ctx, x, y - Math.round(airOf(boss)) - (boss.perched && !boss.piano ? 6 : 0), (art) => drawKjBoss(art, fight, { boss, kj: world.kj, walk: walkCycle, clock, bonk, mood, beat: camera.nod }), { glow, flash });
    const draw = (art) => drawChristian(art, fight, boss, walkCycle, clock, bonk, mood);
    const lagging = attack?.name === 'lag' && attack.phase === 'windup';
    if (lagging && attack.x !== undefined && Math.floor(clock * 20) % 3) { // he is loading in over there
      ctx.globalAlpha = 0.25 + 0.35 * Math.min(1, attack.time / attack.windup);
      stage(ctx, Math.round(attack.x), Math.round(attack.y), draw, { flash: Math.floor(clock * 10) % 2 ? '#5cc8ff' : '#ff9a28', glow: '#ffffff' });
      ctx.globalAlpha = 1;
    }
    stage(ctx, x, y, draw, { glow, flash, glitch: lagging && !flash && Math.floor(clock * 9) % 3 === 0 ? 7 : 0 });
  }

  const boyGlow = (boy) => (boy.state !== 'windup' ? null : CONFIG.cam.boyAttacks[boy.move]?.color === 'red' ? '#ff3048' : '#ff9a28');

  // In bullet time everything but the players takes several ticks for one step.
  const shareOf = (world, body, alpha) =>
    (world.slowTicks > 0 && !world.players.includes(body) ? ((world.slowPhase ?? 0) + alpha) / SLOW : alpha);

  function drawFight(ctx, world, alpha, names, impact) {
    if (impact) return drawImpactFrame(ctx, world, impact);
    ctx.clearRect(0, -AROUND.y, width, AROUND.y);
    ctx.drawImage(rooms[fight], 0, 0);
    drawAmbience(ctx, fight, clock);
    if (fronts[fight]) ctx.drawImage(fronts[fight], 0, 0);
    scenery.drawBack(ctx, world, clock);
    if (world.mi) drawMiBack(ctx, world, clock, mood, points);
    if (world.cam) drawCamBack(ctx, world, clock, mood);
    drawBeatLight(ctx, fight, camera.nod);
    drainRoom(ctx, drained);
    if (world.boss?.state === 'mom' && world.boss.time < CONFIG.mom.leaves + 0.3) drawMom(ctx, world.boss.time);
    if (mood.fall < 1.7) drawFinalLight(ctx, world.boss);
    markers.drawFloor(ctx, world, clock);
    drawProjectileShadows(ctx, world);
    if (world.kj) drawKjFloor(ctx, world, clock);
    if (world.mi) drawMiFloor(ctx, world);
    if (world.cam) drawCamFloor(ctx, world, clock);
    for (const p of world.players) {
      const view = viewOf(p.id, p);
      for (const ghost of view.trail) {
        ctx.globalAlpha = 0.4 * (1 - ghost.age / 14);
        if (ghost.running) stage(ctx, Math.round(ghost.x), Math.round(ghost.y), (art) => drawWarrior(art, 0, 0, p, view.walkCycle, clock), { flash: '#f2ff5a' });
        else drawRollBall(ctx, Math.round(ghost.x), Math.round(ghost.y), 0, true);
      }
      ctx.globalAlpha = 1;
      drawCounterTrail(ctx, view.dash);
    }
    ctx.globalAlpha = 1;
    drawLandedRoses(ctx, world, clock);
    if (world.ball) drawTennisBall(ctx, world.ball);
    if (world.item) drawFloorItem(ctx, world.item, clock);

    // Whatever stands lower on the screen is in front, but when KJ gives up his shark does not lie on top of him
    const depth = (body) => (body === world.kj?.shark && world.boss.state === 'dead' ? 0 : body.y);
    for (const [id, body] of bodies(world).sort(([, a], [, b]) => depth(a) - depth(b))) {
      const view = viewOf(id, body);
      const share = shareOf(world, body, alpha);
      const x = Math.round(view.x + (body.x - view.x) * share);
      const y = Math.round(view.y + (body.y - view.y) * share);
      if (body === world.boss) {
        if (!body.under && !body.perched) drawShadow(ctx, x, y, GUEST_SHADOW[fight] ?? (fight === 'alpha' || fight === 'wolf' ? 18 : 13));
        drawBossSprite(ctx, world, x, y, view.walkCycle);
        scenery.drawFront(ctx, world);
      } else if (id === 'gf') {
        drawShadow(ctx, x, y, 9);
        const { attack } = world.boss;
        const hers = attack?.name === 'shoes' && attack.thrown < attack.count ? '#ff9a28' : attack?.name === 'both' && !attack.did.includes('her') ? '#ff3048' : null;
        stage(ctx, x, y, (art) => drawGirlfriend(art, body, { boss: world.boss, clock, mood, walk: view.walkCycle, jealous: world.mi.jealous > 0 }), { glow: hers, flash: herFlash > 0 ? '#ffffff' : null });
      } else if (id.startsWith('boy-')) {
        drawShadow(ctx, x, y, 11);
        wideStage(ctx, x, y, (art) => drawBoy(art, body, { boss: world.boss, cam: world.cam, clock, walk: view.walkCycle, mood, told }), { glow: boyGlow(body) });
      } else if (id.startsWith('post')) {
        drawShadow(ctx, x, y + 1, 8);
        drawPost(ctx, x, y, body.bent, clock);
      } else if (world.cats.includes(body)) {
        drawShadow(ctx, x, y, 5);
        const flash = body.state === 'aim' && Math.floor(clock * 14) % 2 === 0;
        stage(ctx, x, y, (art) => drawCat(art, body, clock), { glow: flash ? '#ff9a28' : null });
      } else if (body === world.kj?.shark) {
        drawShadow(ctx, x, y + 1, 18);
        drawShark(ctx, { ...body, x, y }, clock);
      } else if (world.kj?.minions.includes(body)) drawGuard(ctx, body, x, y, view.walkCycle);
      else {
        drawPlayer(ctx, body, x, y, view, world.boss?.armored);
        if (body.state !== 'dead' && body.state !== 'roll' && world.puddles && inPuddle(world, body)) drawFeetInGoo(ctx, x, y, clock, view.walkCycle);
      }
    }
    if (world.mi) drawTether(ctx, world, clock);
    drawShafts(ctx, world, clock);
    drawProjectiles(ctx, world, clock);
    if (world.kj) drawKjProjectiles(ctx, world, clock);
    if (world.mi) drawMiProjectiles(ctx, world, clock);
    if (world.cam) drawCamProjectiles(ctx, world, clock);

    // He is tall enough to cover a player behind him, so they show through.
    const boss = world.boss;
    const harmless = boss.state === 'dead' || boss.under || boss.perched;
    for (const p of harmless ? [] : world.players) {
      if (p.state === 'dead' || boss.y <= p.y || boss.y - p.y > 56 || Math.abs(boss.x - p.x) > 26) continue;
      const view = viewOf(p.id, p);
      const x = Math.round(view.x + (p.x - view.x) * alpha);
      const y = Math.round(view.y + (p.y - view.y) * alpha);
      ctx.globalAlpha = 0.55;
      if (p.state === 'roll') drawRollBall(ctx, x, y, 0, isInvincible(p), p.slot);
      else stage(ctx, x, y, (art) => drawWarrior(art, 0, 0, p, view.walkCycle, clock, boss.armored), { glow: '#ffffff' });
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
      FALLING[fight](ctx, Math.round(bag.x), Math.round(bag.y - left * 170));
    }
    drawFlyingRoses(ctx, world);
    drawAtmosphere(ctx, fight, clock);
    if (!isGuest(fight)) chat.draw(ctx);
    effects.draw(ctx);
  }

  function drawImpactFrame(ctx, world, impact) {
    drawImpact(ctx, impact, () => {
      const { boss } = world;
      stage(ctx, Math.round(boss.x), Math.round(boss.y), (art) => (world.cam ? drawCamBoss(art, fight, { boss, cam: world.cam, walk: 0, clock, bonk: 0, mood, told }) : world.mi ? drawMiBoss(art, fight, { boss, mi: world.mi, walk: 0, clock, bonk: 0, mood }) : isKj(fight) ? drawKjBoss(art, fight, { boss, kj: world.kj, walk: 0, clock, bonk: 0, mood }) : drawChristian(art, fight, boss, 0, clock, 0, mood)), { flash: '#ffffff' });
      for (const p of world.players) if (p.state !== 'dead') stage(ctx, Math.round(p.x), Math.round(p.y), (art) => drawWarrior(art, 0, 0, p, 0, clock), { flash: '#ff2d62', glow: '#0b0712' });
    });
  }

  // The room steps back for his last moment, with rays turning slowly behind him.
  function drawFinalLight(ctx, boss) {
    const { fall } = mood;
    const fade = Math.min(1, fall * 5) * Math.min(1, (1.7 - fall) * 3);
    rect(ctx, 0, 0, width, height, `rgba(10,6,20,${0.66 * fade})`);
    ctx.fillStyle = `rgba(255,226,150,${0.2 * fade})`;
    ctx.beginPath();
    for (let ray = 0; ray < 12; ray++) {
      const a = (ray / 12) * Math.PI * 2 + fall * 0.5;
      ctx.moveTo(boss.x, boss.y - 20);
      for (const side of [-0.09, 0.09]) ctx.lineTo(boss.x + Math.cos(a + side) * 480, boss.y - 20 + Math.sin(a + side) * 480);
    }
    ctx.fill();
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

  function drawGuard(ctx, m, x, y, walkCycle) {
    drawShadow(ctx, x, y, 7);
    if (m.tripped) { // flat on his face; the helmet took it well
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.cos(m.facing) < 0 ? -Math.PI / 2 : Math.PI / 2);
      drawMinion(ctx, 0, 12, { scared: true, clock });
      return ctx.restore();
    }
    const { aim, stab } = CONFIG.kj.minion;
    stage(ctx, x, y, (art) => drawMinion(art, 0, 0, {
      step: Math.sin(walkCycle) * 3, angle: m.facing, clock, scared: m.state === 'flee',
      aim: m.state === 'aim' ? Math.min(1, m.time / aim) : 0, stab: m.state === 'stab' ? 1 : m.state === 'rest' && m.time < 0.15 && stab ? 0.5 : 0,
    }), { glow: m.state === 'aim' && Math.floor(clock * 14) % 2 === 0 ? '#ff9a28' : null });
  }

  // What is left in the blaster, right where you are looking
  function drawAmmo(ctx, x, y, gel) {
    const { shots } = CONFIG.kj.gel;
    rect(ctx, x - 10, y + 7, 21, 4, '#14101c');
    rect(ctx, x - 9, y + 8, Math.ceil((19 * gel) / shots), 2, gel <= 6 && Math.floor(clock * 8) % 2 ? '#ffffff' : '#35d07a');
  }

  function drawPlayer(ctx, p, x, y, { walkCycle }, armed) {
    if (p.state === 'dead') return drawWarrior(ctx, x, y, p, 0, clock);
    // Blinks while protected after a hit
    if (p.safeTicks > 0 && !p.rush && p.state === 'move' && Math.floor(p.safeTicks / 3) % 2) ctx.globalAlpha = 0.35;
    drawShadow(ctx, x, y);
    drawAura(ctx, p, x, y, clock, false);
    if (p.state === 'roll') {
      const turn = (p.stateTicks / toTicks(CONFIG.player.roll.duration)) * Math.PI * 4;
      drawRollBall(ctx, x, y, p.rollDir.x < 0 ? -turn : turn, isInvincible(p), p.slot);
    } else {
      stage(ctx, x, y, (art) => drawWarrior(art, 0, 0, p, walkCycle, clock, armed), {
        flash: p.state === 'hurt' && p.stateTicks < 5 ? '#ffffff' : null,
        glow: p.counterTicks > 0 || p.state === 'counter' || p.state === 'rush' ? '#8ff0ff' : p.boost > 0 && Math.floor(clock * 12) % 2 ? '#f2ff5a' : null,
      });
    }
    drawAura(ctx, p, x, y, clock, true);
    if (p.gel > 0) drawAmmo(ctx, x, y, p.gel);
    ctx.globalAlpha = 1;
  }

  return {
    reset,

    // Remembers where things were, so drawing can blend between two ticks.
    beforeStep(world) {
      const waiting = world.slowTicks > 1 && ((world.slowPhase ?? 0) + 1) % SLOW !== 0;
      for (const [id, body] of bodies(world)) {
        if (!waiting || world.players.includes(body)) Object.assign(viewOf(id, body), { x: body.x, y: body.y });
      }
    },

    afterStep(world, talking = false) {
      if (world.boss?.state === 'mom' && CONFIG.mom.yells.some((at) => world.boss.time >= at && world.boss.time - TICK < at)) camera.kick(5);
      for (const event of world.events) {
        effects.handle(event);
        camera.handle(event, localId);
        hud.handle(event, talking);
        chat.handle(event);
        scenery.handle(event);
        if (event.type === 'pianoNote') mood.keyIndex = event.index;
        if (event.type === 'score') points = event.points;
        if (event.type === 'bossHit' && event.girlfriend) herFlash = 0.09;
        else if (event.type === 'bossHit') bossFlash = 0.09;
        if (isBonk(event)) bonk = BONK_TIME;
        if (event.type === 'attack') telegraph = 0.25;
        const timer = MOOD_AT[event.type];
        if (timer) mood[timer] = 0;
        if (event.type === 'poseGo') told.step = event.step;
        if (event.type === 'actOver') told.over = event.act;
      }
      effects.step();
      hud.step(world);
      scenery.step();
      chat.step();
      bossFlash = Math.max(0, bossFlash - TICK);
      herFlash = Math.max(0, herFlash - TICK);
      bonk = Math.max(0, bonk - TICK);
      telegraph = Math.max(0, telegraph - TICK);
      const standing = mood.fall < 0.98;
      for (const key of Object.keys(mood)) mood[key] += TICK;
      if (standing && mood.fall >= 0.98 && world.boss) effects.handle({ type: 'thud', x: world.boss.x, y: world.boss.y });
      if (world.freezeTicks > 0) return;
      clock += world.slowTicks > 0 ? TICK * 0.4 : TICK;
      stepViews(world);
    },

    // Where in the room the mouse points
    aimAt: ({ x, y }) => camera.toWorld(x, y),

    // `seconds` since the last picture. `ui` is { mode, modeTime, scene, debug, fps, pointer, settings, stats, line, music, slowed, impact, holding }
    draw(world, alpha, ui, seconds) {
      const scale = canvas.width / width;
      const present = () => {
        output.setTransform(1, 0, 0, 1, 0, 0);
        output.imageSmoothingEnabled = false;
        output.drawImage(page, 0, 0, canvas.width, canvas.height);
      };
      if (ui.mode === 'scene') {
        cutscenes.draw(screen, ui.scene, ui.modeTime, ui.line);
        drawVotes(screen, ui.online);
        return present();
      }
      const playing = sceneInFight(world.boss);
      if (playing && ['fight', 'paused'].includes(ui.mode)) {
        cutscenes.draw(screen, playing.name, world.boss.time, ui.line, skipHint(world));
      } else if (['title', 'online', 'lobby'].includes(ui.mode)) {
        screen.drawImage(rooms[fight], 0, 0);
        drawAmbience(screen, fight, performance.now() / 1000);
        if (fronts[fight]) screen.drawImage(fronts[fight], 0, 0);
      } else {
        const me = world.players.find((p) => p.id === localId);
        const strength = ui.settings.shake / 10;
        const frozen = ui.mode === 'paused' && !ui.names;
        drained += ((ui.slowed ? 0.85 : 0) - drained) * (1 - Math.exp(-seconds * 12));
        if (!frozen) camera.update(seconds, world, me, { music: ui.music, slowed: ui.slowed, strength, still: ui.debug });
        if (!ui.holding) drawFight(scene.ctx, world, alpha, ui.names, strength > 0 ? ui.impact : null);
        output.imageSmoothingEnabled = false;
        if (camera.shaking) { // so a shake has no black edges
          camera.apply(output, scale, 1.12);
          output.drawImage(rooms[fight], 0, 0);
        }
        camera.apply(output, scale);
        if (around) output.drawImage(around, -AROUND.x, -AROUND.y);
        output.drawImage(scene.canvas, 0, -AROUND.y);
        screen.clearRect(0, 0, width, height);
        if (drained > 0.05 && !ui.impact) {
          const { x, y } = camera.toScreen(me?.x ?? width / 2, me?.y ?? height / 2);
          drawSpeedLines(screen, x, y, performance.now() / 1000, '#cfe9ff', drained * 0.22 * strength);
          drawEdges(screen, '#0a1030', 60, drained * 0.8);
        }
        if (isGuest(fight) && !ui.impact) chat.draw(screen); // the camera steps back too far for it to stay in the room
        if (world.boss?.state === 'mom') drawInterruption(screen, world, ui.line);
        else if (!ui.impact || !strength) hud.draw(screen, world, ui.line, ui.names, camera);
        if (ui.debug && world.players.some((p) => p.id === localId)) drawDebug(screen, world, world.players.find((p) => p.id === localId), ui.fps);
      }
      drawScreen(screen, { ...ui, fight });
      if (ui.reconnecting) drawText(screen, 'Connection lost. Trying to get back in', width / 2, 130, '#ffd36b', { align: 'center' });
      present();
    },
  };
}
