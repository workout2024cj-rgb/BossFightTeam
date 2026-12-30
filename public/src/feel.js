// How big moments feel: time slowing down, frozen and black impact frames.
// Pure presentation. Alone, it also decides how fast the simulation runs; online the server
// keeps the time, so there only the picture holds its breath.

import { CONFIG } from './config.js';

const F = CONFIG.feel;

export function createFeel() {
  let moment = null; // { scale, hold, ease, time }
  let impact = null; // { time, life, x, y, angle }
  let hold = 0; // online: seconds the picture stands still
  let slow = false;

  const kindOf = (e) => (e.type === 'bossHit' ? { critical: 'critical', rushFinish: 'rushFinish' }[e.kind] : e.type);

  return {
    reset() { moment = null; impact = null; hold = 0; slow = false; },

    handle(events, { me, online }) {
      for (const event of events) {
        const kind = kindOf(event);
        const mine = event.player === undefined || event.player === me;
        const next = F.moments[kind];
        // A small moment never cuts a bigger one short.
        if (next && mine && !(moment && moment.scale < next.scale && moment.time < moment.hold)) moment = { ...next, time: 0 };
        if (F.impacts[kind] && mine) impact = { time: 0, life: F.impacts[kind], x: event.x, y: event.y, angle: event.angle ?? 0 };
        if (online && mine) hold = Math.max(hold, F.holds[kind] ?? 0);
      }
    },

    // `seconds` are real ones
    step(seconds, world) {
      if (moment && (moment.time += seconds) > moment.hold + moment.ease) moment = null;
      if (impact && (impact.time += seconds) > impact.life) impact = null;
      hold = Math.max(0, hold - seconds);
      slow = world.slowTicks > 0;
    },

    get timeScale() {
      const base = slow ? F.slowScale : 1;
      if (!moment) return base;
      const back = Math.max(0, moment.time - moment.hold) / moment.ease;
      return Math.min(base, moment.scale + (1 - moment.scale) * back * back);
    },
    // Is time slow enough for the music to go under water?
    get slowed() { return slow || Boolean(moment?.deep && moment.time < moment.hold); },
    get holding() { return hold > 0; },
    get impact() { return impact; },
  };
}
