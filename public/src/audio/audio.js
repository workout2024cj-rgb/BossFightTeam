// Sound: recorded lines, music, and effects generated on the spot.

import { CONFIG } from '../config.js';
import { createMusic } from './music.js';
import { createTrack } from './track.js';

const VOICE_DIR = new URL('../../assets/voice/', import.meta.url);
const MUSIC_DIR = new URL('../../assets/music/', import.meta.url);
const CHUD = CONFIG.christian;
const STORY_CLIPS = new Set([...CHUD.grunts, ...Object.values(CHUD.attacks).flatMap((lists) => Object.values(lists).flat()), ...Object.keys(CHUD.clips)]);
const STORY_FILES = [...STORY_CLIPS].map((clip) => `${clip}.mp3`);
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

// Fetched as soon as the page opens, so the opening scene has its sound ready.
async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.arrayBuffer();
}

export function createAudio(settings) {
  let ac = null;
  let master;
  let band; // volume of the music alone
  let music;
  let noise;
  let voicePlaying = null;
  const clips = {};
  const tracks = {}; // songs by the name of their stage
  let wantedTrack = null; // { name, from, asked } while a song should be playing
  let fightName = CONFIG.story[0];
  const downloads = new Map();
  const fetchEarly = (url) => {
    const promise = download(url);
    promise.catch(() => {}); // reported where it is used
    downloads.set(url.href, promise);
  };
  for (const file of STORY_FILES) fetchEarly(new URL(file, VOICE_DIR));
  for (const name of CONFIG.story) fetchEarly(new URL(CONFIG.music[name].file, MUSIC_DIR));

  // Browsers only allow sound after a click or key press.
  function unlock() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) return;
    ac = new Context();
    master = ac.createGain();
    const limiter = ac.createDynamicsCompressor();
    master.connect(limiter).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    band = ac.createGain();
    band.connect(master);
    music = createMusic(ac, band);
    applyVolume();
    for (const file of new Set([...Object.values(CONFIG.voice), ...STORY_FILES])) loadClip(file);
    for (const name of CONFIG.story) loadTrack(name);
  }

  async function loadClip(file) {
    try {
      const url = new URL(file, VOICE_DIR);
      clips[file] = await ac.decodeAudioData(await (downloads.get(url.href) ?? download(url)));
    } catch (error) {
      console.warn(`Voice clip ${file} is unavailable, using a placeholder:`, error.message);
    }
  }

  async function loadTrack(name) {
    try {
      const url = new URL(CONFIG.music[name].file, MUSIC_DIR);
      tracks[name] = createTrack(ac, band, await ac.decodeAudioData(await downloads.get(url.href)), { ...CONFIG.music, ...CONFIG.music[name] });
      if (wantedTrack?.name === name) tracks[name].play(wantedTrack.from + ac.currentTime - wantedTrack.asked);
    } catch (error) {
      console.warn(`The music for ${name} is unavailable:`, error.message);
    }
  }

  function applyVolume() {
    if (!ac) return;
    master.gain.value = (settings.volume / 10) ** 1.5;
    band.gain.value = (settings.music / 10) ** 1.5 * 1.6;
  }

  function envelope(gain, at, length) {
    const node = ac.createGain();
    node.gain.setValueAtTime(gain, at);
    node.gain.exponentialRampToValueAtTime(0.0001, at + length);
    node.connect(master);
    return node;
  }

  function tone(from, to, length, gain, type = 'square', delay = 0) {
    const at = ac.currentTime + delay;
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(envelope(gain, at, length));
    osc.start(at);
    osc.stop(at + length);
  }

  function hiss(from, to, length, gain, type = 'bandpass', delay = 0) {
    const at = ac.currentTime + delay;
    const source = ac.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(filter).connect(envelope(gain, at, length));
    source.start(at, Math.random() * 0.5);
    source.stop(at + length);
  }

  // A crowd is many short claps at once
  function applause(length, gain) {
    if (fightName !== 'cameron') return; // nobody is watching in the basement
    for (let t = 0; t < length; t += 0.035) {
      hiss(1100 + Math.random() * 1500, 900, 0.03, gain * (0.4 + Math.random() * 0.6) * (1 - t / length / 1.4), 'bandpass', t + Math.random() * 0.03);
    }
  }
  const voices = (from, to, length, gain, count = 6, delay = 0) => {
    if (fightName !== 'cameron') return;
    for (let i = 0; i < count; i++) {
      const k = 0.7 + Math.random() * 0.8;
      tone(from * k, to * k, length * (0.8 + Math.random() * 0.4), gain / count, 'sawtooth', delay + Math.random() * 0.08);
    }
  };
  const gasp = () => { hiss(900, 2600, 0.35, 0.35); voices(260, 420, 0.3, 0.25); };
  const boo = () => voices(190, 130, 0.9, 0.5, 8);
  const laugh = () => [0, 0.13, 0.26, 0.39, 0.52].forEach((d) => voices(330, 250, 0.09, 0.4, 6, d));
  const sadTrombone = () => [233, 220, 208, 196].forEach((f, i) => tone(f, i === 3 ? f * 0.9 : f * 0.99, i === 3 ? 0.9 : 0.26, 0.2, 'sawtooth', i * 0.28));
  const sting = () => [[196, 0], [185, 0.22], [147, 0.44]].forEach(([f, d], i) => {
    for (const k of [1, 1.19, 0.5]) tone(f * k, f * k * 0.99, i === 2 ? 1.1 : 0.2, 0.14, 'sawtooth', d);
  });

  // One line at a time: a new one is skipped while another is still playing.
  function speak(attack) {
    if (voicePlaying) return;
    if (fightName !== 'cameron') {
      const options = CHUD.attacks[fightName][attack];
      if (options) playClip(`${pickOne(options)}.mp3`, 1.3);
      return;
    }
    const clip = clips[CONFIG.voice[attack]];
    if (!clip) {
      [0, 0.11, 0.2].forEach((delay, i) => tone(150 - i * 14, 110, 0.1, 0.16, 'sawtooth', delay));
      return;
    }
    playClip(CONFIG.voice[attack], 1.5);
  }

  function playClip(file, volume) {
    if (!clips[file]) return;
    const source = ac.createBufferSource();
    source.buffer = clips[file];
    const gain = ac.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    source.onended = () => { if (voicePlaying === source) voicePlaying = null; };
    source.start();
    voicePlaying = source;
  }

  const SOUNDS = {
    attack(e) {
      if (e.name === 'monologue') { gasp(); sting(); return; }
      speak(e.name);
      if (e.color === 'orange') tone(740, 990, 0.14, 0.1);
      else { tone(330, 220, 0.18, 0.13, 'sawtooth'); tone(330, 220, 0.18, 0.13, 'sawtooth', 0.2); }
      if (e.name === 'entrance') [392, 392, 523].forEach((f, i) => tone(f, f, 0.16, 0.12, 'sawtooth', 0.3 + i * 0.14));
    },
    swing: () => hiss(900, 2600, 0.13, 0.35),
    heavySwing: () => { hiss(500, 1900, 0.24, 0.6); tone(150, 70, 0.2, 0.2, 'triangle'); },
    fullyCharged: () => { tone(880, 1320, 0.16, 0.13, 'triangle'); },
    bossHit(e) {
      tone(e.heavy ? 150 : 210, 50, e.heavy ? 0.26 : 0.13, 0.5, 'triangle');
      hiss(e.heavy ? 1800 : 2600, 400, e.heavy ? 0.2 : 0.1, 0.5);
      if (fightName !== 'cameron' && !voicePlaying && Math.random() < (e.heavy ? 1 : CHUD.hitGruntChance)) {
        playClip(`${pickOne(CHUD.grunts)}.mp3`, 1.2);
      }
      if (e.critical) { tone(70, 32, 0.7, 0.8, 'sine'); hiss(4000, 300, 0.5, 0.5); gasp(); }
    },
    parryStart: () => hiss(3000, 5000, 0.05, 0.12),
    parry() {
      for (const [f, g, l] of [[1480, 0.3, 0.55], [2217, 0.24, 0.7], [3322, 0.16, 0.5], [5274, 0.1, 0.35]]) tone(f, f * 0.985, l, g, 'triangle');
      hiss(6000, 2500, 0.09, 0.8, 'highpass');
      tone(190, 60, 0.18, 0.5, 'triangle');
    },
    lastMomentDodge: () => tone(900, 1700, 0.16, 0.1, 'sine'),
    roll: () => hiss(420, 180, 0.24, 0.45, 'lowpass'),
    noStamina: () => tone(130, 95, 0.12, 0.14),
    hurt: () => { tone(230, 60, 0.24, 0.45, 'sawtooth'); hiss(1000, 250, 0.16, 0.6); },
    death: () => { tone(300, 40, 1.1, 0.5, 'sawtooth'); hiss(900, 100, 0.8, 0.6, 'lowpass'); tone(58, 30, 1.6, 0.7, 'sine', 0.1); sadTrombone(); },
    healStart: () => [0, 0.2, 0.4, 0.6].forEach((d) => tone(330, 520, 0.09, 0.14, 'sine', d)),
    healed: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.22, 0.14, 'triangle', i * 0.07)),
    bossSwing: () => hiss(700, 3200, 0.16, 0.7),
    entranceLaunch: () => { tone(90, 260, 0.5, 0.35, 'sawtooth'); hiss(300, 900, 0.5, 0.5); },
    wallSlam: () => { tone(95, 28, 0.6, 0.9, 'sine'); hiss(1400, 120, 0.45, 0.9, 'lowpass'); laugh(); },
    // The note itself, wobbling, and slightly flat
    ring: () => {
      if (fightName !== 'cameron' && fightName !== 'chud') {
        tone(110, 30, 0.7, 0.9, 'sine');
        if (fightName === 'bestie') { hiss(5000, 900, 0.5, 0.6); for (let i = 0; i < 5; i++) tone(2200 + i * 260, 2600, 0.06, 0.07, 'sine', i * 0.05); } else hiss(700, 120, 0.5, 0.9, 'lowpass');
        return;
      }
      if (fightName === 'chud') { // a burp you can feel
        for (let i = 0; i < 14; i++) tone(95 + Math.random() * 45, 60, 0.07, 0.3, 'sawtooth', i * 0.045);
        tone(140, 45, 0.4, 0.5, 'sine');
        return;
      }
      for (let i = 0; i < 8; i++) tone(i % 2 ? 1010 : 1075, i % 2 ? 1075 : 1010, 0.13, 0.13, 'sawtooth', i * 0.09); tone(140, 45, 0.4, 0.5, 'sine'); },
    sandbagDrop: () => { hiss(1800, 900, 0.12, 0.35); tone(900, 420, 0.35, 0.06, 'sine'); },
    catSpawn: () => tone(620 + Math.random() * 200, 950, 0.2, 0.08, 'sawtooth'),
    catAim: () => tone(900, 1050, 0.1, 0.1),
    catLeap: () => tone(700, 1250, 0.18, 0.13, 'sawtooth'),
    catDeath: () => { tone(1100, 320, 0.25, 0.16, 'sawtooth'); hiss(2500, 700, 0.1, 0.3); },
    staggered: () => { tone(520, 65, 0.7, 0.5, 'triangle'); hiss(3000, 200, 0.5, 0.6); laugh(); },
    divaMode: () => [220, 277, 330, 440].forEach((f, i) => tone(f, f * 1.01, 0.7, 0.13, 'sawtooth', i * 0.06)),
    enraged: () => { tone(60, 130, 0.9, 0.6, 'sawtooth'); hiss(200, 1500, 0.9, 0.4); },
    victory: () => { tone(70, 26, 1.4, 0.9, 'sine'); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.6, 0.18, 'triangle', 0.7 + i * 0.13)); applause(2.8, 0.5); },
    monologueInterrupted: () => { tone(420, 90, 0.35, 0.35, 'sawtooth'); hiss(4000, 300, 0.3, 0.5); laugh(); },
    monologueFinished: () => applause(0.8, 0.2),
    outOfLight: boo,
    fakeDeath: () => { gasp(); sadTrombone(); },
    encore: () => { sting(); applause(1.6, 0.4); },
    bow: () => tone(520, 390, 0.4, 0.1, 'triangle'),
    bowPaid: () => { applause(1, 0.45); laugh(); },
    ovation: () => { applause(2, 0.6); [523, 659, 784].forEach((f, i) => tone(f, f, 0.4, 0.14, 'triangle', i * 0.08)); },
    roseLand: () => tone(700, 500, 0.06, 0.08, 'sine'),
    rosePickup: () => [784, 1047].forEach((f, i) => tone(f, f, 0.14, 0.14, 'triangle', i * 0.06)),
    introSpin: () => hiss(250, 700, 1.6, 0.35),
    nameCard: () => { tone(80, 30, 0.9, 0.9, 'sine'); hiss(2000, 150, 0.5, 0.6, 'lowpass'); },
    crickets: () => { for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) tone(4300, 4200, 0.03, 0.035, 'sine', i * 0.42 + k * 0.05); },
    door: () => { tone(180, 320, 0.5, 0.06, 'sawtooth'); tone(90, 50, 0.2, 0.5, 'sine', 0.55); },
    rumble: () => { tone(38, 62, 8, 0.6, 'sine'); hiss(80, 900, 8.5, 0.35, 'lowpass'); tone(110, 440, 8.5, 0.06, 'sawtooth'); },
    growPulse: () => { tone(120, 36, 0.5, 0.9, 'sine'); hiss(2200, 200, 0.35, 0.5); },
    proteinSpilled: () => { hiss(3200, 500, 0.5, 0.7); tone(700, 120, 0.4, 0.3, 'triangle'); sadTrombone(); },
    proteinDrunk: () => { for (let i = 0; i < 4; i++) tone(170, 260, 0.09, 0.3, 'sine', i * 0.13); [262, 330, 392, 523].forEach((f, i) => tone(f, f, 0.3, 0.13, 'sawtooth', 0.5 + i * 0.07)); },
    pounceLeap: () => hiss(400, 2600, 0.24, 0.6),
    pounceLand: () => { tone(120, 32, 0.4, 0.9, 'sine'); hiss(900, 120, 0.25, 0.8, 'lowpass'); },
    photoFlash: () => { hiss(6000, 4000, 0.05, 0.8, 'highpass'); tone(2400, 3600, 0.3, 0.08, 'sine'); hiss(2500, 1200, 0.06, 0.6, 'bandpass', 0.07); },
    ballAppears: () => [0, 0.16].forEach((d) => tone(900, 1500, 0.1, 0.18, 'triangle', d)), // squeaky
    ballThrown: () => { hiss(500, 2400, 0.3, 0.5); tone(700, 1600, 0.4, 0.1, 'sine'); },
    ballFetched: () => [0, 0.14, 0.28].forEach((d) => tone(1000, 1700, 0.09, 0.2, 'triangle', d)),
    clink: () => [2637, 3951].forEach((f) => tone(f, f, 0.8, 0.14, 'sine')),
    click: () => tone(520, 700, 0.06, 0.12),
  };

  return {
    unlock,
    applyVolume,
    play(events) {
      if (!ac || settings.volume === 0) return;
      const played = new Set(); // nine sandbags landing at once are one sound, not nine
      for (const event of events) {
        if (event.type === 'sandbagLand' && !played.has('sandbagLand')) { hiss(500, 120, 0.12, 0.6, 'lowpass'); tone(110, 50, 0.1, 0.35, 'sine'); }
        if (!played.has(event.type)) SOUNDS[event.type]?.(event);
        played.add(event.type);
      }
    },
    setFight(name) { fightName = name; },
    // One line of a conversation or cutscene. It ends any grunt that is still going.
    say(line) {
      if (!ac || !line.clip) return;
      this.stopVoice();
      playClip(`${line.clip}.mp3`, 1.6);
    },
    updateMusic(mood, act, talking) {
      if (!ac) return;
      if (fightName === 'cameron') {
        if (settings.volume > 0 && settings.music > 0) music.update(mood, act);
      } else tracks[wantedTrack?.name]?.mix({ talking, muffled: mood === 'silent', rate: act > 1 ? CONFIG.music.ragedRate : 1 });
    },
    // `from` is the second of the song to start at.
    playTrack(name, from) {
      if (!ac) return;
      this.stopTrack();
      wantedTrack = { name, from, asked: ac.currentTime };
      tracks[name]?.play(from);
    },
    stopTrack() {
      tracks[wantedTrack?.name]?.stop();
      wantedTrack = null;
    },
    restartMusic() { music?.restart(); },
    stopVoice() {
      voicePlaying?.stop();
      voicePlaying = null;
    },
  };
}
