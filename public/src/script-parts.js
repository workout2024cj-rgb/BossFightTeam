// Small pieces every script is built from.
import { CONFIG } from './config.js';

const { clips } = CONFIG.christian;
export const secondsOf = (line) => line.seconds ?? clips[line.clip];
export const mom = (clip, text) => ({ who: 'mom', clip, text });
export const boss = (clip, text) => ({ who: 'boss', clip, text });
export const micah = (clip, text) => ({ who: 'micah', clip: `micah/${clip}`, text });
// These haven't been recorded yet, so they are only written, for as long as they would take to say
const unspoken = (who) => (text, seconds = 0.8 + text.length * 0.05) => ({ who, text, seconds });
export const kj = unspoken('kj');
export const santa = unspoken('santa');
export const girlfriend = unspoken('girlfriend');
export const cameron = unspoken('cameron');
export const christian = unspoken('christian');
export const micahToo = unspoken('micah'); // what Micah has not recorded yet
// Nobody says anything, and it is awkward
export const silence = (seconds) => ({ seconds });
export const hit = (e) => e.type === 'bossHit';
export const below = ({ boss: b }, part) => b.hp / b.maxHp < part;

let last = null;
// Random, but never the same thing twice running.
export function pick(options) {
  const fresh = options.length > 1 ? options.filter((o) => o !== last) : options;
  last = fresh[Math.floor(Math.random() * fresh.length)];
  return last;
}
