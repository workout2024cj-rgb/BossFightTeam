import { CONFIG, TICK } from './config.js';
import { createWorld, step } from './sim/world.js';
import { createLocalInput } from './input/local-input.js';
import { createRenderer, fitCanvas } from './render/renderer.js';

const LOCAL_ID = 'p1';
const canvas = document.getElementById('game');
const world = createWorld([LOCAL_ID]);
const input = createLocalInput(canvas);
const renderer = createRenderer(canvas, LOCAL_ID);

let mode = 'ready'; // 'ready' | 'playing' | 'paused'
let debug = false;
let accumulator = 0;
let lastTime = performance.now();
let fps = 60;

fitCanvas(canvas);
addEventListener('resize', () => fitCanvas(canvas));

function setMode(next) {
  mode = next;
  input.clearPresses(); // keys pressed in a menu must not act in the fight
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Escape' && mode !== 'ready') setMode(mode === 'paused' ? 'playing' : 'paused');
  if (e.code === 'Backquote') debug = !debug;
});
addEventListener('pointerdown', () => { if (mode !== 'playing') setMode('playing'); });
addEventListener('blur', () => { if (mode === 'playing') setMode('paused'); });

function frame(now) {
  const elapsed = Math.max(0, (now - lastTime) / 1000);
  lastTime = now;
  if (elapsed > 0) fps += (1 / elapsed - fps) * 0.05;

  if (mode === 'playing') {
    accumulator += Math.min(elapsed, CONFIG.sim.maxCatchUp);
    while (accumulator >= TICK) {
      renderer.beforeStep(world);
      step(world, { [LOCAL_ID]: input.read() });
      renderer.afterStep(world);
      accumulator -= TICK;
    }
  }
  renderer.draw(world, { alpha: accumulator / TICK, mode, debug, fps });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
