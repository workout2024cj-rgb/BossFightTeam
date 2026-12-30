import { CONFIG, TICK } from './config.js';
import { createAudio } from './audio/audio.js';
import { CONVERSATIONS } from './chud-lines.js';
import { createConversation } from './conversation.js';
import { createLocalInput } from './input/local-input.js';
import { createRenderer, fitCanvas } from './render/renderer.js';
import { buttonsFor } from './render/screens.js';
import { SCENES } from './scenes.js';
import { loadSettings, saveSettings } from './settings.js';
import { createWorld, step } from './sim/world.js';

const LOCAL_ID = 'p1';
const attackNames = () => Object.keys(CONFIG.boss.attacks).filter((name) => !CONFIG.fights[fight].without.includes(name));

const canvas = document.getElementById('game');
const settings = loadSettings();
const audio = createAudio(settings);
const input = createLocalInput(canvas);
const renderer = createRenderer(canvas, LOCAL_ID);
const stats = { attempts: 0, time: 0, bossHealth: 1 };

let fight = 'christian'; // a name from CONFIG.fights
let world = newWorld();
let conversation = null;
let scene = null; // the cutscene being shown: { ...SCENES[name], next, line }
let mode = 'title'; // title | intro | fight | paused | lost | beaten | outro | won
let modeTime = 0;
let nameCardShown = false;
let debug = false;
let accumulator = 0;
let lastTime = performance.now();
let fps = 60;

function newWorld() {
  return createWorld([LOCAL_ID], { boss: true, fight, seed: Math.floor(Math.random() * 2 ** 31) });
}

function setMode(next) {
  mode = next;
  modeTime = 0;
  input.clearPresses(); // what was pressed in a menu must not act in the fight
}

// Plays the sounds and lines of a cutscene when their time comes.
function startScene(name) {
  scene = { ...SCENES[name], next: 0, line: null };
}

function stepScene() {
  while (scene.next < scene.cues.length && modeTime >= scene.cues[scene.next].at) {
    const cue = scene.cues[scene.next++];
    if (cue.sound) audio.play([{ type: cue.sound }]);
    if (cue.say) {
      scene.line = { ...cue.say, at: cue.at };
      audio.say(cue.say);
    }
  }
}

function sceneLine() {
  if (!scene?.line) return null;
  const { who, clip, text, then = [], at } = scene.line;
  const time = modeTime - at;
  if (time > CONFIG.christian.clips[clip].seconds) return null;
  return { who, text: then.filter(([when]) => time >= when).at(-1)?.[1] ?? text };
}

function choose(name) {
  fight = name;
  world = newWorld();
  audio.setFight(fight);
  renderer.reset(fight);
}

function startIntro(name = 'christian') {
  choose(name);
  stats.attempts = 0;
  if (fight === 'christian') {
    setMode('intro');
    startScene('chudIntro');
    audio.playTrack(CONFIG.christian.music.drop - scene.drop); // so the drop lands on his name
    return;
  }
  nameCardShown = false;
  audio.play([{ type: 'introSpin' }]);
  setMode('intro');
}

function finishOutro() {
  audio.stopVoice();
  scene = null;
  setMode('won');
  modeTime = CONFIG.screens.victoryDelay; // no wait: the scene was the wait
}

function startFight() {
  const afterIntro = scene && modeTime >= scene.drop;
  scene = null;
  conversation = fight === 'christian' ? createConversation(CONVERSATIONS) : null;
  if (fight === 'christian' && !afterIntro) audio.playTrack(CONFIG.christian.music.drop);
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
  start: () => startIntro('christian'),
  cameron: () => startIntro('cameron'),
  resume: () => setMode('fight'),
  restart() {
    if (mode === 'won') stats.attempts = 0;
    startFight();
  },
  title() {
    audio.stopVoice();
    audio.stopTrack();
    scene = null;
    choose('christian');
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
    else if (mode === 'outro') finishOutro();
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
  if (attackNames()[digit - 1]) world.cheats.nextAttack = attackNames()[digit - 1];
  if (digit === '9') world.boss.hp = Math.min(world.boss.hp, CONFIG.boss.maxHp * CONFIG.boss.enragedBelow - 1);
});

addEventListener('mousedown', (e) => {
  audio.unlock();
  if (e.button !== 0) return;
  if (mode === 'intro') return startFight();
  if (mode === 'outro') return finishOutro();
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
  const line = conversation?.step(world);
  renderer.afterStep(world, conversation?.busy);
  audio.play(world.events);
  if (line) audio.say(line);
  if (mode === 'fight' && world.outcome) {
    stats.time = world.tick * TICK;
    stats.bossHealth = world.boss.hp / CONFIG.boss.maxHp;
    const beaten = fight === 'christian' ? 'beaten' : 'won';
    setMode(world.outcome === 'win' ? beaten : 'lost');
    if (mode === 'beaten') audio.stopTrack();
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
  if (mode === 'fight' || mode === 'lost' || mode === 'beaten' || mode === 'won') {
    accumulator += Math.min(elapsed, CONFIG.sim.maxCatchUp);
    while (accumulator >= TICK) {
      tick();
      accumulator -= TICK;
    }
  }
  if (mode === 'beaten' && modeTime > CONFIG.christian.beaten) {
    setMode('outro');
    startScene('chudEnd');
  }
  if (scene) {
    stepScene();
    if (modeTime > scene.seconds) (mode === 'intro' ? startFight : finishOutro)();
  } else if (mode === 'intro') {
    if (!nameCardShown && modeTime > 1.7) {
      nameCardShown = true;
      audio.play([{ type: 'nameCard' }]);
    }
    if (modeTime > CONFIG.screens.intro) startFight();
  }
  const line = mode === 'paused' ? null : sceneLine() ?? conversation?.line;
  audio.updateMusic(scene ? 'fight' : musicMood(), world.boss.encore ? 3 : world.boss.enraged ? 2 : 1, Boolean(line));
  renderer.draw(world, accumulator / TICK, {
    mode, modeTime, debug, fps, pointer: input.pointer, settings, stats, line,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
