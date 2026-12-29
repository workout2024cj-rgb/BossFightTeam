// Every tunable number lives here. Times are in seconds, distances in pixels
// of the 480x270 internal screen, angles in radians.

export const CONFIG = {
  sim: {
    tickRate: 60,
    maxCatchUp: 0.1, // after a long stall, simulate at most this much at once
  },

  screen: {
    width: 480,
    height: 270,
  },

  // The walkable floor. Everything outside it is wall.
  arena: {
    left: 16,
    top: 48,
    right: 464,
    bottom: 244,
  },

  input: {
    buffer: 0.15, // a press made during an animation is remembered this long
  },

  player: {
    maxHp: 100,
    bodyRadius: 6, // collides with walls
    hurtRadius: 5, // what attacks have to touch

    walkSpeed: 92,
    acceleration: 1400,
    deceleration: 1800,

    stamina: {
      max: 100,
      regenPerSecond: 35,
      regenDelay: 0.6, // time without spending before it regenerates
    },

    roll: {
      cost: 25,
      duration: 0.45,
      invincible: 0.3, // from the start of the roll
      distance: 78,
      startSpeedFactor: 1.5, // 1.5 = begins 50% above the average speed, ends 50% below
      neutralDirection: 'away', // roll with no movement keys: 'away' from or 'toward' the cursor
    },
  },

  render: {
    staminaFlash: 0.3, // bar flash when there isn't enough stamina
    afterimages: 5,
  },
};

export const TICK = 1 / CONFIG.sim.tickRate;
export const toTicks = (seconds) => Math.round(seconds * CONFIG.sim.tickRate);
