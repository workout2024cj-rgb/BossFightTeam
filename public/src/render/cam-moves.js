// Cameron in every state of his fights. Stub.
import { rect } from './pixels.js';

export const CAM_MOOD = {}; // like MI_MOOD: event type -> name of the seconds since it happened
export const camAir = (boss) => boss.air ?? 0;
export function drawCamBoss(ctx, fight) { rect(ctx, -9, -52, 18, 52, fight === 'liberal' ? '#5aa7e8' : '#e0a878'); }
