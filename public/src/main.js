import { CONFIG, TICK } from './config.js';
import { createAudio } from './audio/audio.js';
import { createLocalInput } from './input/local-input.js';
import { createRenderer, fitCanvas } from './render/renderer.js';
import { buttonsFor } from './render/screens.js';
import { loadSettings, saveSettings } from './settings.js';
import { createWorld, step } from './sim/world.js';

const LOCAL_ID = 'p1';
const ATTACK_NAMES = Object.keys(CONFIG.boss.attacks);

const canvas = document.getElementById('game');
const settings = loadSettings();
const audio = createAudio(settings);
const input = createLocalInput(canvas);
const renderer = createRenderer(canvas, LOCAL_ID);
const stats = { attempts: 0, time: 0, bossHealth: 1 };

let world = newWorld();
let mode = 'title'; // title | intro | fight | paused | lost | won
let modeTime = 0;
let nameCardShown = false;
let debug = false;
let accumulator = 0;
let lastTime = performance.now();
let fps = 60;

function newWorld() {
  return createWorld([LOCAL_ID], { boss: true, seed: Math.floor(Math.random() * 2 ** 31) });
}

function setMode(next) {
  mode = next;
  modeTime = 0;
  input.clearPresses(); // what was pressed in a menu must not act in the fight
}

function startIntro() {
  stats.attempts = 0;
  nameCardShown = false;
  audio.play([{ type: 'introSpin' }]);
  setMode('intro');
}

function startFight() {
  const { invincible } = world.cheats;
  world = newWorld();
  world.cheats.invincible = invincible;
  stats.attempts++;
  accumulator = 0;
  audio.stopVoice();
  audio.restartMusic();
  renderer.reset();
  setMode('fight');
}

const ACTIONS = {
  start: startIntro,
  resume: () => setMode('fight'),
  restart() {
    if (mode === 'won') stats.attempts = 0;
    startFight();
  },
  title() {
    audio.stopVoice();
    world = newWorld();
    setMode('title');
  },
};

// The death and victory screens fade in, and their buttons with them.
const buttonsReady = () => mode !== 'won' || modeTime > CONFIG.screens.victoryDelay;

addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.repeat) return;
  if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    if (mode === 'title') startIntro();
    else if (mode === 'intro') startFight();
    else if ((mode === 'lost' || mode === 'won') && buttonsReady()) ACTIONS.restart();
  }
  if (e.code === 'Escape') {
    if (mode === 'fight') setMode('paused');
    else if (mode === 'paused') setMode('fight');
  }
  if (e.code === 'Backquote') debug = !debug;
  if (!debug) return;
  if (e.code === 'KeyI') world.cheats.invincible = !world.cheats.invincible;
  const digit = /^Digit(\d)$/.exec(e.code)?.[1];
  if (ATTACK_NAMES[digit - 1]) world.cheats.nextAttack = ATTACK_NAMES[digit - 1];
  if (digit === '9') world.boss.hp = Math.min(world.boss.hp, CONFIG.boss.maxHp * CONFIG.boss.enragedBelow - 1);
});

addEventListener('mousedown', (e) => {
  audio.unlock();
  if (e.button !== 0) return;
  if (mode === 'intro') return startFight();
  const { x, y } = input.pointer;
  const button = buttonsReady() && buttonsFor(mode).find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  if (!button) return;
  if (button.setting) {
    settings[button.setting] = button.value;
    saveSettings(settings);
    audio.applyVolume();
  }
  audio.play([{ type: 'click' }]);
  ACTIONS[button.id]?.();
});

addEventListener('blur', () => { if (mode === 'fight') setMode('paused'); });
addEventListener('resize', () => fitCanvas(canvas));
fitCanvas(canvas);

function tick() {
  renderer.beforeStep(world);
  step(world, { [LOCAL_ID]: mode === 'fight' ? input.read() : null });
  renderer.afterStep(world);
  audio.play(world.events);
  if (mode === 'fight' && world.outcome) {
    stats.time = world.tick * TICK;
    stats.bossHealth = world.boss.hp / CONFIG.boss.maxHp;
    setMode(world.outcome === 'win' ? 'won' : 'lost');
  }
}

function musicMood() {
  const { state, attack } = world.boss;
  if (mode === 'title') return 'fight';
  if (mode !== 'fight' || state === 'fakeDeath' || state === 'encore') return 'silent';
  return attack?.name === 'monologue' ? 'speech' : 'fight';
}

function frame(now) {
  const elapsed = Math.max(0, (now - lastTime) / 1000);
  lastTime = now;
  modeTime += elapsed;
  if (elapsed > 0) fps += (1 / elapsed - fps) * 0.05;

  // The room keeps moving behind the death and victory screens.
  if (mode === 'fight' || mode === 'lost' || mode === 'won') {
    accumulator += Math.min(elapsed, CONFIG.sim.maxCatchUp);
    while (accumulator >= TICK) {
      tick();
      accumulator -= TICK;
    }
  }
  if (mode === 'intro') {
    if (!nameCardShown && modeTime > 1.7) {
      nameCardShown = true;
      audio.play([{ type: 'nameCard' }]);
    }
    if (modeTime > CONFIG.screens.intro) startFight();
  }
  audio.updateMusic(musicMood(), world.boss.encore ? 3 : world.boss.enraged ? 2 : 1);
  renderer.draw(world, accumulator / TICK, {
    mode, modeTime, debug, fps, pointer: input.pointer, settings, stats,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
