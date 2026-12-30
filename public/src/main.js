import { CONFIG, TICK } from './config.js';
import { createAudio } from './audio/audio.js';
import { createConversation } from './conversation.js';
import { createLocalInput } from './input/local-input.js';
import { createRenderer, fitCanvas } from './render/renderer.js';
import { buttonsFor } from './render/screens.js';
import { ENDING, INTO, SCENES } from './scenes.js';
import { secondsOf } from './script-parts.js';
import { SCRIPTS } from './scripts.js';
import { loadSettings, saveSettings } from './settings.js';
import { createWorld, step } from './sim/world.js';

const LOCAL_ID = 'p1';
const attackNames = () => {
  const { close, far } = CONFIG.fights[fight].weights ?? CONFIG.boss.weights;
  return Object.keys(CONFIG.boss.attacks).filter((name) => name in close || name in far);
};
const inStory = () => CONFIG.story.includes(fight);

const canvas = document.getElementById('game');
const settings = loadSettings();
const audio = createAudio(settings);
const input = createLocalInput(canvas);
const renderer = createRenderer(canvas, LOCAL_ID);
const stats = { attempts: 0, time: 0, bossHealth: 1 };

let fight = CONFIG.story[0]; // a name from CONFIG.fights
let world = newWorld();
let conversation = null;
let scene = null; // the cutscene being shown: { ...SCENES[name], name, next, line }
let mode = 'title'; // title | intro (Cameron's) | scene | fight | paused | lost | beaten | won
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
  scene = { ...SCENES[name], name, next: 0, line: null };
  setMode('scene');
}

// The scene before a stage ends in that stage; the last one ends the story.
function finishScene() {
  const { into, music } = scene;
  const playing = into && modeTime >= music;
  audio.stopVoice();
  scene = null;
  if (into) {
    choose(into);
    return startFight(playing);
  }
  setMode('won');
  modeTime = CONFIG.screens.victoryDelay; // no wait: the scene was the wait
}

function stepScene() {
  while (scene.next < scene.cues.length && modeTime >= scene.cues[scene.next].at) {
    const cue = scene.cues[scene.next++];
    if (cue.sound) audio.play([{ type: cue.sound }]);
    if (cue.track) audio.playTrack(cue.track, CONFIG.music[cue.track].start - (cue.early ?? 0));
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
  if (time > secondsOf(scene.line)) return null;
  return { who, clip, text: then.filter(([when]) => time >= when).at(-1)?.[1] ?? text };
}

function choose(name) {
  fight = name;
  world = newWorld();
  audio.setFight(fight);
  renderer.reset(fight);
}

// Begins the story at one of its stages, with the scene that leads there
function startStory(stage = CONFIG.story[0]) {
  Object.assign(stats, { attempts: 1, time: 0 });
  choose(stage);
  audio.stopTrack();
  startScene(INTO[stage]);
}

function startCameron() {
  Object.assign(stats, { attempts: 1, time: 0 });
  choose('cameron');
  audio.stopTrack();
  nameCardShown = false;
  audio.play([{ type: 'introSpin' }]);
  setMode('intro');
}

function startFight(musicPlaying = false) {
  conversation = inStory() ? createConversation(SCRIPTS[fight].CONVERSATIONS) : null;
  if (inStory() && !musicPlaying) audio.playTrack(fight, CONFIG.music[fight].start);
  const { invincible } = world.cheats;
  world = newWorld();
  world.cheats.invincible = invincible;
  accumulator = 0;
  audio.stopVoice();
  audio.restartMusic();
  renderer.reset();
  setMode('fight');
}

const ACTIONS = {
  start: () => startStory(),
  cameron: startCameron,
  resume: () => setMode('fight'),
  restart() {
    if (mode === 'won') return inStory() ? startStory() : startCameron();
    stats.attempts++;
    startFight();
  },
  title() {
    audio.stopVoice();
    audio.stopTrack();
    scene = null;
    conversation = null;
    choose(CONFIG.story[0]);
    setMode('title');
  },
};
for (const stage of CONFIG.story) ACTIONS[`stage:${stage}`] = () => startStory(stage);

// The death and victory screens fade in, and their buttons with them.
const buttonsReady = () => mode !== 'won' || modeTime > CONFIG.screens.victoryDelay;

addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.repeat) return;
  if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    if (mode === 'title') startStory();
    else if (mode === 'intro') startFight();
    else if (mode === 'scene') finishScene();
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
  if (digit === '9') world.boss.hp = Math.min(world.boss.hp, world.boss.maxHp * CONFIG.boss.enragedBelow - 1);
});

addEventListener('mousedown', (e) => {
  audio.unlock();
  if (e.button !== 0) return;
  if (mode === 'intro') return startFight();
  if (mode === 'scene') return finishScene();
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
    if (world.outcome === 'win') stats.time += world.tick * TICK; // all stages together
    stats.bossHealth = world.boss.hp / world.boss.maxHp;
    setMode(world.outcome === 'lose' ? 'lost' : inStory() ? 'beaten' : 'won');
    if (mode === 'beaten' && fight !== CONFIG.story.at(-1)) audio.stopTrack(); // he has earned his disco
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
    const next = CONFIG.story[CONFIG.story.indexOf(fight) + 1];
    startScene(next ? INTO[next] : ENDING);
  }
  if (scene) {
    stepScene();
    if (modeTime > scene.seconds) finishScene();
  } else if (mode === 'intro') {
    if (!nameCardShown && modeTime > 1.7) {
      nameCardShown = true;
      audio.play([{ type: 'nameCard' }]);
    }
    if (modeTime > CONFIG.screens.intro) startFight();
  }
  const line = mode === 'paused' ? null : sceneLine() ?? conversation?.line;
  audio.updateMusic(scene ? 'fight' : musicMood(), world.boss.encore ? 3 : world.boss.enraged ? 2 : 1, line?.who === 'boss');
  renderer.draw(world, accumulator / TICK, {
    mode, modeTime, scene: scene?.name, debug, fps, pointer: input.pointer, settings, stats, line,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
