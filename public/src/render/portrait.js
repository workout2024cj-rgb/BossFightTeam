// The face of whoever a stage belongs to, 36 by 36.

import { CONFIG } from '../config.js';
import { drawPortraitArt } from './christian-head.js';
import { drawKjPortrait } from './kj-head.js';

const KJ_FACE = { normal: 'grin', taunting: 'happy', singing: 'shout', staggered: 'dizzy', crying: 'gasp', happy: 'happy' };

export function drawFace(ctx, x, y, mood, act, form) {
  if (CONFIG.fights[form].kj) drawKjPortrait(ctx, x, y, KJ_FACE[mood] ?? 'grin', form);
  else drawPortraitArt(ctx, x, y, mood, act, form);
}
