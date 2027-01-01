// The face of whoever a stage belongs to, 36 by 36. `bare`: only the head, without a picture behind it.

import { CONFIG } from '../config.js';
import { drawPortraitArt } from './christian-head.js';
import { drawCamPortrait } from './cam-head.js';
import { drawKjPortrait } from './kj-head.js';
import { drawMicahPortrait } from './micah-head.js';

const KJ_FACE = { normal: 'grin', taunting: 'happy', singing: 'shout', staggered: 'dizzy', crying: 'gasp', happy: 'happy' };

const MI_FACE = { normal: 'smirk', taunting: 'happy', singing: 'shout', staggered: 'dizzy', crying: 'gasp', happy: 'happy', hers: 'mad' };

export function drawFace(ctx, x, y, mood, act, form, bare) {
  if (mood === 'hers') drawMicahPortrait(ctx, x, y, 'mad', 'gf');
  else if (CONFIG.fights[form].cam) drawCamPortrait(ctx, x, y, mood, form, act, bare);
  else if (CONFIG.fights[form].mi) drawMicahPortrait(ctx, x, y, MI_FACE[mood] ?? 'pout', form);
  else if (CONFIG.fights[form].kj) drawKjPortrait(ctx, x, y, KJ_FACE[mood] ?? 'grin', form);
  else drawPortraitArt(ctx, x, y, mood, act, form);
}
