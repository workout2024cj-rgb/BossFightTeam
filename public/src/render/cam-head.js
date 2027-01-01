// Cameron's face. Stub.
import { rect } from './pixels.js';

export function drawCamPortrait(ctx, x, y, mood, form) { rect(ctx, x, y, 36, 36, form === 'liberal' ? '#5aa7e8' : '#4a3020'); }
