// Small pieces every script is built from.
import { CONFIG } from './config.js';

const { clips, subtitle } = CONFIG.christian;
export const secondsOf = (line) => line.seconds ?? clips[line.clip];
export const mom = (clip, text) => ({ who: 'mom', clip, text });
export const boss = (clip, text) => ({ who: 'boss', clip, text });
// A line he still has to record: silent, with a subtitle, until its clip is listed in CONFIG.christian.clips.
export const later = (clip, text, seconds = Math.max(1.6, 0.9 + 0.055 * text.length)) =>
  (clips[clip] ? boss(clip, text) : { who: 'boss', text, seconds });
// The knight never speaks out loud: these are read, so longer ones stay up longer.
export const knight = (text) => ({
  who: 'knight', text, seconds: Math.max(subtitle.shortest, subtitle.base + subtitle.perLetter * text.length),
});
export const hit = (e) => e.type === 'bossHit';
export const below = ({ boss: b }, part) => b.hp / b.maxHp < part;

let last = null;
// Random, but never the same thing twice running.
export function pick(options) {
  const fresh = options.length > 1 ? options.filter((o) => o !== last) : options;
  last = fresh[Math.floor(Math.random() * fresh.length)];
  return last;
}
