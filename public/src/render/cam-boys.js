// Christian, KJ and Mi-Cuh when they fight for Cameron. Stub.
import { rect } from './pixels.js';

const COLOR = { christian: '#ffb52e', kj: '#c2374a', micah: '#5fa85a' };
export function drawBoy(ctx, boy) { rect(ctx, -6, -34, 12, 34, COLOR[boy.id]); }
