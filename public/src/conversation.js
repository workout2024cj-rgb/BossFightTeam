// Runs the spoken back-and-forth of a fight: one line at a time, each conversation once.
// Knows nothing about sound or drawing; `step` returns the line that starts on this tick.

import { CONFIG, TICK } from './config.js';
import { secondsOf } from './script-parts.js';

const { talk } = CONFIG.christian;

export function createConversation(script) {
  const played = new Set();
  let waiting = []; // { talk, left }
  let current = null; // { lines, index, time }
  let quiet = talk.gap;

  function begin(item) {
    played.add(item.id);
    waiting = waiting.filter((w) => w.talk !== item);
    current = { lines: item.lines, index: 0, time: 0 };
    return current.lines[0];
  }

  return {
    // The line being said, as { who, text }, or null
    get line() {
      if (!current || current.time > secondsOf(current.lines[current.index])) return null;
      const line = current.lines[current.index];
      if (!line.text) return null; // a silence
      const text = (line.then ?? []).filter(([at]) => current.time >= at).at(-1)?.[1] ?? line.text;
      return { who: line.who, text };
    },
    get busy() { return current !== null; },

    step(world) {
      quiet += TICK;
      for (const w of waiting) w.left -= TICK;
      waiting = waiting.filter((w) => w.left > 0);
      for (const event of world.events) {
        for (const item of script) {
          if (played.has(item.id) || waiting.some((w) => w.talk === item) || !item.when(event, world)) continue;
          waiting.push({ talk: item, left: item.within });
        }
        if (event.type === 'momOver' && event.skipped) current = null;
        // Dying ends whatever was being said.
        if (event.type === 'death' || event.type === 'victory') current = null;
        if (event.type === 'victory') { for (const item of script) played.add(item.id); waiting = []; }
      }

      const rude = waiting.find((w) => w.talk.interrupts);
      if (rude) return begin(rude.talk);

      if (current) {
        current.time += TICK;
        if (current.time < secondsOf(current.lines[current.index]) + talk.pause) return null;
        current.index++;
        current.time = 0;
        if (current.index < current.lines.length) return current.lines[current.index];
        current = null;
        quiet = 0;
      }
      const next = waiting.find((w) => w.talk.urgent) ?? (quiet >= talk.gap ? waiting[0] : null);
      return next ? begin(next.talk) : null;
    },
  };
}
