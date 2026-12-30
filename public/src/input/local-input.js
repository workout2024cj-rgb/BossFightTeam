// Turns this computer's keyboard and mouse into input messages.

import { CONFIG } from '../config.js';

const MOVE_KEYS = { KeyW: ['y', -1], KeyS: ['y', 1], KeyA: ['x', -1], KeyD: ['x', 1] };
const PRESS_KEYS = { Space: 'roll', ShiftLeft: 'parry', ShiftRight: 'parry', KeyF: 'parry', KeyR: 'heal', KeyE: 'bow', KeyQ: 'item' };
const PRESS_BUTTONS = { 0: 'light', 2: 'heavy' };

export function createLocalInput(canvas) {
  const held = []; // movement keys, oldest first
  let press = [];
  let heavyHeld = false;
  const pointer = { x: CONFIG.screen.width / 2, y: CONFIG.screen.height / 2 };

  function track(e) {
    const box = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - box.left) / box.width) * CONFIG.screen.width;
    pointer.y = ((e.clientY - box.top) / box.height) * CONFIG.screen.height;
  }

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
  // Mouse events, not pointer events: those stay silent when a second button goes down.
  addEventListener('mousedown', (e) => {
    track(e);
    if (e.button in PRESS_BUTTONS) press.push(PRESS_BUTTONS[e.button]);
    if (e.button === 2) heavyHeld = true;
  });
  addEventListener('mouseup', (e) => { if (e.button === 2) heavyHeld = false; });
  addEventListener('mousemove', track);
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => { held.length = 0; heavyHeld = false; });

  return {
    pointer, // on the 480x270 screen

    // One message per tick. A press is handed over exactly once.
    read() {
      const move = { x: 0, y: 0 };
      // With both A and D (or W and S) held, the newest key wins.
      for (const code of held) {
        const [axis, sign] = MOVE_KEYS[code];
        move[axis] = sign;
      }
      const message = { move, aim: { x: pointer.x, y: pointer.y }, press, hold: { heavy: heavyHeld } };
      press = [];
      return message;
    },
    clearPresses() { press = []; },
  };
}
