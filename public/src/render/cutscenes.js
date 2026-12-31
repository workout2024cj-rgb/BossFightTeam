// Draws the cutscenes in scenes.js. Each scene-*.js paints one of them from nothing but the
// time and the line being said, so skipping or a slow computer can't leave anything half
// finished. A scene may return how the camera moves, { shift: [x, y], zoom, at: [x, y] },
// and `over`, which draws what the camera doesn't move.

import { CONFIG } from '../config.js';
import { SCENES } from '../scenes.js';
import { drawText, textWidth } from './font.js';
import { makeCanvas, rect } from './pixels.js';
import { toAlpha } from './scene-alpha.js';
import { toBestie } from './scene-bestie.js';
import { chudIntro } from './scene-chud.js';
import { toCouple } from './scene-couple.js';
import { donkeyIntro } from './scene-donkey.js';
import { miEncore } from './scene-encore.js';
import { ending } from './scene-ending.js';
import { bars } from './scene-fx.js';
import { kjSanta } from './scene-gift.js';
import { miEnding } from './scene-goodboy.js';
import { toJuggler } from './scene-juggler.js';
import { lordIntro } from './scene-lord.js';
import { toRecital } from './scene-recital.js';
import { toSeal } from './scene-seal.js';
import { kjEnding } from './scene-truce.js';
import { toWheel } from './scene-wheel.js';
import { toWolf } from './scene-wolf.js';
import { drawSubtitle } from './subtitles.js';

const { width, height } = CONFIG.screen;
const PAINT = { chudIntro, toAlpha, toWolf, toBestie, ending, lordIntro, toJuggler, kjSanta, toSeal, kjEnding, donkeyIntro, toWheel, toCouple, toRecital, miEncore, miEnding };

// The big art is built when it is first drawn, which would stutter at every cut. So while
// the browser is idle, look at a few moments of each scene ahead of time.
function warmUp() {
  const { ctx } = makeCanvas(width, height);
  const moments = Object.entries(SCENES).flatMap(([name, { seconds, shots }]) => {
    const times = Object.values(shots).flatMap((at) => [Math.max(0, at - 0.1), at + 0.02, at + 0.15]);
    for (let t = 0; t < seconds; t += 0.25) times.push(t);
    return times.map((t) => [name, t]);
  });
  const later = (work) => (window.requestIdleCallback ? requestIdleCallback(work) : setTimeout(() => work(), 30));
  const step = (idle) => {
    do {
      const [name, t] = moments.shift();
      PAINT[name](ctx, t, SCENES[name], null);
    } while (moments.length && idle?.timeRemaining() > 8);
    if (moments.length) later(step);
  };
  later(step);
}

export function createCutscenes() {
  const frame = makeCanvas(width, height);
  warmUp();

  function through(screen, { shift: [dx, dy] = [0, 0], zoom = 1, at: [x, y] = [width / 2, height / 2] } = {}) {
    if (zoom === 1) {
      if (dx || dy) screen.drawImage(frame.canvas, 0, 0); // so the edges are never bare
      return screen.drawImage(frame.canvas, dx, dy);
    }
    const w = width / zoom;
    const h = height / zoom;
    const left = Math.max(0, Math.min(width - w, x - x / zoom - dx));
    const top = Math.max(0, Math.min(height - h, y - y / zoom - dy));
    screen.drawImage(frame.canvas, left, top, w, h, 0, 0, width, height);
  }

  return {
    draw(screen, name, t, line, skip = 'Click or Enter to skip') {
      const { ctx } = frame;
      ctx.globalAlpha = 1;
      rect(ctx, 0, 0, width, height, '#000000');
      const scene = SCENES[name];
      const camera = PAINT[name](ctx, t, scene, line);
      through(screen, camera);
      camera?.over?.(screen);
      const { card, cardEnd = Infinity } = scene.shots;
      if (!(t >= card && t < cardEnd)) bars(screen);
      if (line) {
        const w = Math.min(420, textWidth(line.text) + 20);
        drawSubtitle(screen, line, { x: Math.round(240 - w / 2), y: height - 27, w });
      }
      rect(screen, width - 94, 3, 92, 11, '#00000088');
      drawText(screen, skip, width - 6, 6, '#8f88a6', { align: 'right' });
    },
  };
}
