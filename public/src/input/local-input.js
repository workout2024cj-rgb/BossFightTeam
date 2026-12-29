// Turns this computer's keyboard and mouse into input messages.

import { CONFIG } from '../config.js';

const MOVE_KEYS = { KeyW: ['y', -1], KeyS: ['y', 1], KeyA: ['x', -1], KeyD: ['x', 1] };
const PRESS_KEYS = { Space: 'roll' };

export function createLocalInput(canvas) {
  const held = []; // movement keys, oldest first
  let press = [];
  const aim = { x: CONFIG.screen.width / 2, y: CONFIG.screen.height / 2 };

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!(e.code in MOVE_KEYS) && !(e.code in PRESS_KEYS)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.code in PRESS_KEYS) press.push(PRESS_KEYS[e.code]);
    else if (!held.includes(e.code)) held.push(e.code);
  });
  addEventListener('keyup', (e) => {
    const i = held.indexOf(e.code);
    if (i >= 0) held.splice(i, 1);
  });
  addEventListener('blur', () => { held.length = 0; });
  addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect();
    aim.x = ((e.clientX - box.left) / box.width) * CONFIG.screen.width;
    aim.y = ((e.clientY - box.top) / box.height) * CONFIG.screen.height;
  });
  addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    // One message per tick. A press is handed over exactly once.
    read() {
      const move = { x: 0, y: 0 };
      // With both A and D (or W and S) held, the newest key wins.
      for (const code of held) {
        const [axis, sign] = MOVE_KEYS[code];
        move[axis] = sign;
      }
      const message = { move, aim: { ...aim }, press };
      press = [];
      return message;
    },
    clearPresses() { press = []; },
  };
}
