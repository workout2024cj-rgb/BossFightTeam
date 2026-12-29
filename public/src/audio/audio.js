// Sound: Cameron's recorded lines, and effects generated on the spot.

import { CONFIG } from '../config.js';

const VOICE_DIR = new URL('../../assets/voice/', import.meta.url);

export function createAudio(settings) {
  let ac = null;
  let master;
  let noise;
  let voicePlaying = null;
  const clips = {};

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
    applyVolume();
    for (const file of new Set(Object.values(CONFIG.voice))) loadClip(file);
  }

  async function loadClip(file) {
    try {
      const response = await fetch(new URL(file, VOICE_DIR));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      clips[file] = await ac.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
      console.warn(`Voice clip ${file} is unavailable, using a placeholder:`, error.message);
    }
  }

  function applyVolume() {
    if (ac) master.gain.value = (settings.volume / 10) ** 1.5;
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

  // One line at a time: a new one is skipped while another is still playing.
  function speak(attack) {
    if (voicePlaying) return;
    const clip = clips[CONFIG.voice[attack]];
    if (!clip) {
      [0, 0.11, 0.2].forEach((delay, i) => tone(150 - i * 14, 110, 0.1, 0.16, 'sawtooth', delay));
      return;
    }
    voicePlaying = ac.createBufferSource();
    voicePlaying.buffer = clip;
    const gain = ac.createGain();
    gain.gain.value = 1.5;
    voicePlaying.connect(gain).connect(master);
    voicePlaying.onended = () => { voicePlaying = null; };
    voicePlaying.start();
  }

  const SOUNDS = {
    attack(e) {
      speak(e.name);
      if (e.color === 'orange') tone(740, 990, 0.14, 0.1);
      else { tone(330, 220, 0.18, 0.13, 'sawtooth'); tone(330, 220, 0.18, 0.13, 'sawtooth', 0.2); }
      if (e.name === 'note') { hiss(5000, 2500, 0.4, 0.3, 'highpass', 0.25); tone(1800, 900, 0.04, 0.25, 'square', 0.22); }
    },
    swing: () => hiss(900, 2600, 0.13, 0.35),
    heavySwing: () => { hiss(500, 1900, 0.24, 0.6); tone(150, 70, 0.2, 0.2, 'triangle'); },
    fullyCharged: () => { tone(880, 1320, 0.16, 0.13, 'triangle'); },
    bossHit(e) {
      tone(e.heavy ? 150 : 210, 50, e.heavy ? 0.26 : 0.13, 0.5, 'triangle');
      hiss(e.heavy ? 1800 : 2600, 400, e.heavy ? 0.2 : 0.1, 0.5);
      if (e.critical) { tone(70, 32, 0.7, 0.8, 'sine'); hiss(4000, 300, 0.5, 0.5); }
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
    death: () => { tone(300, 40, 1.1, 0.5, 'sawtooth'); hiss(900, 100, 0.8, 0.6, 'lowpass'); tone(58, 30, 1.6, 0.7, 'sine', 0.1); },
    healStart: () => [0, 0.2, 0.4, 0.6].forEach((d) => tone(330, 520, 0.09, 0.14, 'sine', d)),
    healed: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.22, 0.14, 'triangle', i * 0.07)),
    bossSwing: () => hiss(700, 3200, 0.16, 0.7),
    entranceLaunch: () => { tone(90, 260, 0.5, 0.35, 'sawtooth'); hiss(300, 900, 0.5, 0.5); },
    wallSlam: () => { tone(95, 28, 0.6, 0.9, 'sine'); hiss(1400, 120, 0.45, 0.9, 'lowpass'); },
    ring: () => { hiss(3500, 700, 0.6, 0.6, 'highpass'); tone(140, 45, 0.4, 0.5, 'sine'); },
    sandbagDrop: () => [0, 0.03, 0.05].forEach((d) => hiss(2200, 1400, 0.05, 0.5, 'bandpass', d)),
    catSpawn: () => tone(620 + Math.random() * 200, 950, 0.2, 0.08, 'sawtooth'),
    catAim: () => tone(900, 1050, 0.1, 0.1),
    catLeap: () => tone(700, 1250, 0.18, 0.13, 'sawtooth'),
    catDeath: () => { tone(1100, 320, 0.25, 0.16, 'sawtooth'); hiss(2500, 700, 0.1, 0.3); },
    staggered: () => { tone(520, 65, 0.7, 0.5, 'triangle'); hiss(3000, 200, 0.5, 0.6); },
    divaMode: () => [220, 277, 330, 440].forEach((f, i) => tone(f, f * 1.01, 0.7, 0.13, 'sawtooth', i * 0.06)),
    enraged: () => { tone(60, 130, 0.9, 0.6, 'sawtooth'); hiss(200, 1500, 0.9, 0.4); },
    victory: () => { tone(70, 26, 1.4, 0.9, 'sine'); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.6, 0.18, 'triangle', 0.7 + i * 0.13)); },
    introSpin: () => hiss(250, 700, 1.6, 0.35),
    nameCard: () => { tone(80, 30, 0.9, 0.9, 'sine'); hiss(2000, 150, 0.5, 0.6, 'lowpass'); },
    click: () => tone(520, 700, 0.06, 0.12),
  };

  return {
    unlock,
    applyVolume,
    play(events) {
      if (!ac || settings.volume === 0) return;
      const played = new Set(); // nine keys landing at once are one sound, not nine
      for (const event of events) {
        if (event.type === 'sandbagLand' && !played.has('sandbagLand')) hiss(1700, 500, 0.09, 0.45);
        if (!played.has(event.type)) SOUNDS[event.type]?.(event);
        played.add(event.type);
      }
    },
    stopVoice() {
      voicePlaying?.stop();
      voicePlaying = null;
    },
  };
}
