// The camera. It leans towards the fight, breathes and nods with the music, and gets knocked
// about by hits. It only ever moves the picture; the room itself stays where it is.

import { CONFIG } from '../config.js';
import { clamp } from '../sim/geometry.js';
import { AROUND } from './kj-stages.js';

const { width, height } = CONFIG.screen;
const C = CONFIG.camera;
const TURN = Math.PI * 2;
const BACK = { zoom: 0.85, y: 108 }; // steps back while he is up on the wall, so that he stays clear of his own health bar

// Attacks of Cameron's that fill the room: all of it has to be in the picture
const WIDE = ['left', 'hottake', 'comments', 'aura', 'flexline', 'fullflex', 'photo'];
const CAM_HITS = {
  absBlock: { punch: 0.02, tilt: 0.008, shove: -5 }, guardBreak: { punch: 0.12, tilt: 0.03, shove: 0 }, boyCrash: { punch: 0.13, tilt: 0.03, shove: 0 }, boyLaunched: { punch: 0.05, tilt: 0.014, shove: 4 },
  cancelStamp: { punch: 0.05, tilt: 0.014, shove: 0 }, heCancelled: { punch: 0.08, tilt: 0.02, shove: 0 }, halfBoom: { punch: 0.04, tilt: 0.014, shove: 0 }, deadliftSlam: { punch: 0.04, tilt: 0.008, shove: 0 },
  eightPack: { punch: 0.03, tilt: 0.006, shove: 0 }, fullFlex: { punch: 0.17, tilt: 0.025, shove: 0 }, actOver: { punch: 0.16, tilt: 0.03, shove: 0 }, actStart: { punch: 0.14, tilt: 0.02, shove: 0 }, poseGo: { punch: 0.035, tilt: 0.006, shove: 0 },
};

export function createCamera() {
  let x, y, zoom, trauma, punch, tilt, shove, clock, view;

  function reset() {
    [x, y, zoom] = [width / 2, height / 2, 1];
    trauma = 0; // pixels of shake
    punch = 0; // extra zoom from a hit
    tilt = 0; // radians
    shove = { x: 0, y: 0 }; // pushed along with a blow
    clock = 0;
    view = { x, y, zoom, angle: 0, dx: 0, dy: 0 };
  }
  reset();

  // What to look at, and from how near
  function wish(world, me, slowed) {
    const { boss } = world;
    const mid = (share) => ({ x: me.x + (boss.x - me.x) * share, y: me.y - 8 + (boss.y - 14 - me.y) * share });
    if (boss.state === 'dead') return { x: boss.x, y: boss.y - 24, zoom: C.zoom.victory };
    if (boss.state === 'mom' && boss.time > CONFIG.mom.leaves + 0.6) return { x: boss.x, y: boss.y - 12, zoom: C.zoom.mom };
    if (boss.state === 'mom') return boss.time < 1.7 ? { x: 165, y: 60, zoom: C.zoom.mom } : { x: width / 2, y: height / 2, zoom: 1 };
    if (boss.perched || ['fall', 'climb'].includes(boss.state)) return { x: width / 2 + ((me?.x ?? 240) - 240) * 0.08, y: BACK.y, zoom: BACK.zoom };
    if (!me) return { x: width / 2, y: height / 2, zoom: 1 };
    if (me.state === 'dead') return { x: me.x, y: me.y, zoom: world.players.length > 1 ? 1 : C.zoom.death };
    if (me.state === 'rush' || me.state === 'counter') return { ...mid(0.5), zoom: C.zoom.rush };
    if (slowed) return { ...mid(0.4), zoom: C.zoom.slow };
    if (world.cam && boss.state === 'ascend') return { x: boss.x, y: boss.y - 24, zoom: C.zoom.kneel };
    if (world.cam && boss.state === 'attack' && WIDE.includes(boss.attack?.name)) return { x: width / 2, y: height / 2, zoom: 1 };
    const gap = Math.hypot(me.x - boss.x, me.y - boss.y);
    if (['kneel', ...(world.cam ? ['bow'] : [])].includes(boss.state) && gap < 90) return { ...mid(0.6), zoom: me.state === 'charge' ? C.zoom.execute : C.zoom.kneel };
    // Far apart, everything has to be in the picture.
    return { ...mid(0.45), zoom: 1 + (C.zoom.close - 1) * clamp((C.far - gap) / (C.far - C.near), 0, 1) };
  }

  return {
    reset,
    kick(amount) { trauma = Math.max(trauma, amount); },

    handle(event, localId) {
      const hit = C.hits[event.type === 'bossHit' ? event.kind : event.type] ?? CAM_HITS[event.type];
      if (!hit || event.player !== undefined && event.player !== localId) return;
      punch = Math.max(punch, hit.punch);
      tilt = (Math.random() < 0.5 ? -1 : 1) * hit.tilt;
      if (event.angle === undefined) return;
      shove.x += Math.cos(event.angle) * hit.shove;
      shove.y += Math.sin(event.angle) * hit.shove;
    },

    // `music` is { beats, bass }. `strength` is the setting, 0 to 1.
    update(seconds, world, me, { music, slowed, strength, still }) {
      const dt = Math.min(seconds, 0.05);
      clock += dt;
      const goal = still ? { x: width / 2, y: height / 2, zoom: 1 } : wish(world, me, slowed);
      const near = goal.zoom > zoom;
      const settle = (rate) => 1 - Math.exp(-rate * dt);
      zoom += (goal.zoom - zoom) * settle(near ? C.zoomIn : C.zoomOut);
      x += (goal.x - x) * settle(C.follow);
      y += (goal.y - y) * settle(C.follow);
      trauma *= Math.exp(-C.shakeFade * dt);
      if (trauma < 0.2) trauma = 0;
      punch *= Math.exp(-9 * dt);
      tilt *= Math.exp(-8 * dt);
      shove.x *= Math.exp(-11 * dt);
      shove.y *= Math.exp(-11 * dt);

      // One nod a beat, the first of every four deeper, and a slow lean from side to side
      const { beats, bass } = still ? { beats: 0, bass: 0 } : music;
      const energy = 1 + ((me?.style ?? 0) / CONFIG.style.max) * C.beat.styled;
      const since = beats - Math.floor(beats);
      const nod = Math.exp(-since * 4.5) * (Math.floor(beats) % 4 === 0 ? 1.5 : 1) * (beats > 0 ? 1 : 0) * (0.4 + bass * 0.9);
      const sway = Math.sin((beats / 8) * TURN);
      const calm = strength * (slowed ? 0.25 : 1) * energy;
      const wobble = (speed, phase) => Math.sin(clock * speed + phase) * 0.6 + Math.sin(clock * speed * 2.3 + phase * 1.7) * 0.4;

      const full = Math.max(BACK.zoom, zoom + strength * punch + calm * (C.beat.base + nod * C.beat.zoom));
      const angle = strength * tilt + calm * sway * C.beat.lean;
      // Never past the edge of the room, a turned picture included. Further back there is more to see than the room.
      const more = clamp((1 - full) / (1 - BACK.zoom), 0, 1);
      const halfW = width / 2 / full + Math.abs(angle) * height * 0.5;
      const halfH = height / 2 / full + Math.abs(angle) * width * 0.5;
      const keep = (value, half, size, around) => (half * 2 >= size + around * 2 ? size / 2 : clamp(value, half - around, size + around - half));
      view = {
        x: keep(x + calm * sway * C.beat.sway, halfW, width, AROUND.x * more),
        y: keep(y + calm * nod * C.beat.drop, halfH, height, AROUND.y * more),
        zoom: full,
        angle: halfW * 2 >= width || halfH * 2 >= height ? angle * 0.5 : angle,
        dx: strength * (wobble(71, 0) * trauma + shove.x),
        dy: strength * (wobble(83, 2) * trauma + shove.y),
        nod: nod * energy,
      };
      return view;
    },

    // Sets up `ctx`, whose canvas is `scale` times the size of the game's screen.
    apply(ctx, scale, extra = 1) {
      const cos = Math.cos(view.angle) * view.zoom * scale * extra;
      const sin = Math.sin(view.angle) * view.zoom * scale * extra;
      const cx = (width / 2 + view.dx) * scale;
      const cy = (height / 2 + view.dy) * scale;
      ctx.setTransform(cos, sin, -sin, cos, cx - cos * view.x + sin * view.y, cy - sin * view.x - cos * view.y);
    },
    // The camera without its shaking, so that aiming stays steady
    toWorld(px, py) {
      const a = (px - width / 2) / view.zoom;
      const b = (py - height / 2) / view.zoom;
      const [cos, sin] = [Math.cos(view.angle), Math.sin(view.angle)];
      return { x: view.x + a * cos + b * sin, y: view.y - a * sin + b * cos };
    },
    toScreen(wx, wy) {
      const a = (wx - view.x) * view.zoom;
      const b = (wy - view.y) * view.zoom;
      const [cos, sin] = [Math.cos(view.angle), Math.sin(view.angle)];
      return { x: width / 2 + a * cos - b * sin, y: height / 2 + a * sin + b * cos };
    },
    get nod() { return view.nod ?? 0; },
    get shaking() { return Math.hypot(view.dx, view.dy) > 0.5; },
  };
}
