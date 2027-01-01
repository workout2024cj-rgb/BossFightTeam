// The coffee shop and the temple, painted once. Stub.
import { CONFIG } from '../config.js';
import { makeCanvas, rect } from './pixels.js';

const room = (color) => { const { canvas, ctx } = makeCanvas(CONFIG.screen.width, CONFIG.screen.height); rect(ctx, 0, 0, 480, 270, color); return canvas; };
export const buildCoffeeShop = () => room('#5a4438');
export const buildTemple = () => room('#b9b4d6');
