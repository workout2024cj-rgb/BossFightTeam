// Every tunable number lives here. Times are in seconds, distances in pixels
// of the 480x270 internal screen, angles in radians, speeds in pixels per second.

export const CONFIG = {
  sim: {
    tickRate: 60,
    maxCatchUp: 0.1, // after a long stall, simulate at most this much at once
  },

  screen: { width: 480, height: 270 },

  // The walkable floor. Everything outside it is wall.
  arena: { left: 16, top: 64, right: 464, bottom: 244 },

  input: {
    buffer: 0.15, // a press made during an animation is remembered this long
  },

  player: {
    maxHp: 100,
    bodyRadius: 6, // collides with walls
    hurtRadius: 4, // what attacks have to touch

    walkSpeed: 92,
    acceleration: 1400,
    deceleration: 1800,

    stamina: { max: 100, regenPerSecond: 35, regenDelay: 0.6 },

    roll: {
      cost: 25,
      duration: 0.45,
      invincible: 0.3, // from the start of the roll
      lastMoment: 0.15, // dodging a hit this soon after pressing roll drains his drama
      distance: 78,
      startSpeedFactor: 1.5, // 1.5 = begins 50% above the average speed, ends 50% below
      neutralDirection: 'away', // roll with no movement keys: 'away' from or 'toward' the cursor
    },

    // cancelAfter: how far into the recovery a roll, a parry or the next combo hit may start
    light: {
      cost: 15,
      comboMemory: 0.35, // time after a hit in which the next click continues the combo
      hits: [
        { damage: 25, windup: 0.1, active: 0.07, recovery: 0.24, cancelAfter: 0.08, range: 36, halfAngle: 1.15, lunge: 60 },
        { damage: 25, windup: 0.09, active: 0.07, recovery: 0.26, cancelAfter: 0.08, range: 36, halfAngle: 1.15, lunge: 60 },
        { damage: 40, windup: 0.17, active: 0.08, recovery: 0.42, cancelAfter: 0.2, range: 42, halfAngle: 1.4, lunge: 110 },
      ],
    },
    heavy: {
      cost: 30,
      damage: 60,
      chargedDamage: 100,
      chargeTime: 0.85,
      maxHold: 1.6, // swings by itself after this
      windup: 0.16,
      active: 0.09,
      recovery: 0.46,
      cancelAfter: 0.24,
      range: 44,
      halfAngle: 1.25,
      lunge: 130,
      chargeWalk: 0.35, // walking speed while charging, as a fraction
    },

    parry: {
      cost: 10,
      window: 0.15,
      missRecovery: 0.4,
      safeAfter: 0.2, // invincible after a success, so two things can't punish one parry
    },

    heal: { charges: 3, amount: 40, duration: 1.0, walk: 0.35 },

    hurt: { flinch: 0.25, invincible: 0.5, knockback: 190 },

    // Bowing at Cameron: helpless while it lasts, adored if it works.
    bow: { duration: 0.9, reach: 90, drama: 15, cooldown: 8 },
  },

  // What the audience thinks of a player. Hype never fades by itself.
  crowd: {
    max: 100,
    parry: 8,
    lastMomentDodge: 8,
    critical: 25,
    interrupt: 25,
    knockout: 30, // the blow that starts his fake death
    catDeath: 5,
    comboFinisher: 4, // the third hit of a combo
    bow: 35,
    hurt: -15,
    outOfLight: -4,
    roses: {
      count: 3,
      reach: [34, 56], // how far from the player they land
      wallGap: 12,
      bossGap: 42,
      land: 0.5,
      life: 7,
      pickup: 13,
      heal: 8,
      stamina: 20,
    },
  },

  boss: {
    name: 'Drama King Cameron',
    maxHp: 1500,
    bodyRadius: 11, // the player can't walk through this, but can roll through
    hurtRadius: 14, // what the sword has to touch
    walkSpeed: 54,
    approachSpeed: 84,
    approachTime: 1.6,
    pause: [0.3, 0.8], // random wait between attacks
    healPunishChance: 0.65,
    bowPunishChance: 0.4,

    enragedBelow: 0.4, // fraction of health
    enragedSpeed: 1.15,
    chainPause: 0.3, // gap between two chained attacks when enraged

    encore: {
      deathTime: 5, // how long he spends dying the first time
      bowTime: 1.8,
      health: 0.25, // fraction he comes back with
      weights: { monologue: 1.4, entrance: 1.3, bingus: 0.7 }, // multiplies the ones below
    },

    stagger: {
      max: 100,
      light: 4,
      heavy: 12,
      parry: 35,
      catParry: 12,
      drainDelay: 2,
      drainPerSecond: 4,
      duration: 3,
      criticalDamage: 150,
    },

    drama: {
      max: 100,
      onHit: 15,
      onParry: -10,
      onLastMomentDodge: -10,
      onOutOfLight: 4,
      onInterrupt: -20,
      divaTime: 8,
      divaSpeed: 1.2,
    },

    // How likely each attack is by distance to the player.
    closeRange: 85,
    weights: {
      close: { mic: 6, note: 2, sandbags: 1.5, bingus: 1.2, entrance: 1.2, monologue: 1.5 },
      far: { mic: 2, note: 2, sandbags: 2, bingus: 3, entrance: 4, monologue: 2 },
    },
    // An attack grows likelier the longer he hasn't used it.
    freshness: { perAttack: 0.4, max: 1.6 },

    attacks: {
      mic: {
        label: 'Mic Swing', color: 'orange',
        windup: 0.5, nextWindup: 0.42, delayedWindup: 0.9, delayChance: 0.5, threeHitChance: 0.6,
        active: 0.08, damage: 20, range: 64, halfAngle: 1.2,
        lock: 0.14, // stops turning this long before the hit
        turnSpeed: 7, stepSpeed: 70, startRange: 60, punish: 0.8,
      },
      bingus: {
        label: 'Bingus', color: 'orange',
        windup: 1.0, cats: 3, punish: 0.5, // together the 1.5 s summoning window
      },
      note: {
        label: 'The High Note', color: 'red',
        windup: 1.2, dramaticWindup: 1.75, pauseChance: 0.3, damage: 30, ringSpeed: 165, thickness: 10, startRadius: 12,
        secondRingGap: [0.55, 0.95], punish: 1.0,
      },
      entrance: {
        label: 'Grand Entrance', color: 'red',
        windup: 0.9, dramaticWindup: 1.45, pauseChance: 0.3, lock: 0.3, damage: 35, speed: 330, halfWidth: 14,
        minLength: 170, overshoot: 50, // how far past the player he rolls
        wallStun: 2.5, punish: 0.6,
      },
      sandbags: {
        label: 'Sandbags', color: 'red',
        windup: 1.0, duration: 3, waveEvery: 0.5, perWave: 9, damage: 14,
        radius: 15, warning: 0.85, gap: 14, // clear floor between two circles
        bonkDamage: 10, bonkStagger: 6, // they fall on him too
        punish: 1.2,
      },
      monologue: {
        label: 'The Monologue', color: 'red',
        windup: 1.2, duration: 5, damage: 8, damageEvery: 0.6,
        stageDistance: 84, strideSpeed: 130, // he strides this near to the light first
        interruptDamage: 120,
        bowOffence: 60, // upstaging him with a bow counts as this much damage
        interruptStun: 2.2, punish: 1.2,
        minGap: 3, // other attacks between two speeches
        light: {
          radius: 34, speed: 32, smoothing: 4,
          lead: 40, near: 46, spread: 1.6, reaction: 0.35, // where it first appears
          orbit: 66, sway: 24, swaySpeed: 1.5, ahead: 0.7, turnBackChance: 0.4, // how it wanders
        },
      },
    },
  },

  cat: {
    damage: 15,
    maxAlive: 3,
    hurtRadius: 9,
    orbit: 62,
    speed: 82,
    spawnGrace: 0.6,
    pounceEvery: [0.7, 1.4],
    aim: 0.6,
    lock: 0.2,
    leapSpeed: 290,
    leapLength: 82,
    halfWidth: 7,
    rest: 0.8,
  },

  hitStop: { light: 0.06, heavy: 0.12, parry: 0.12, hurt: 0.08 },

  shake: { light: 1.5, heavy: 4, parry: 4, hurt: 5, wall: 7, critical: 8, key: 1, decayPerSecond: 16 },

  render: {
    staminaFlash: 0.3, // bar flash when there isn't enough stamina
    afterimages: 5,
  },

  screens: {
    intro: 3.4,
    deathDelay: 0.7,
    victoryDelay: 1.6,
    teaserDelay: 2.4, // after the victory screen appears
  },

  // Voice clip for each attack. It starts with the wind-up.
  voice: {
    mic: 'chud_clip_1.mp3',
    bingus: 'chud_clip_2.mp3',
    note: 'chud_clip_3.mp3',
    entrance: 'chud_clip_4.mp3',
    sandbags: 'chud_clip_5.mp3',
  },

  // Who you can fight. Both share the combat numbers above.
  fights: {
    cameron: { name: 'Drama King Cameron', encore: true, without: [] },
    christian: { name: 'Christian the Chud', encore: false, without: ['monologue'] },
  },

  // Christian's clips, in public/assets/voice/. `seconds` is how long each one lasts.
  christian: {
    grunts: ['chud/grunt_1.mp3', 'chud/grunt_3.mp3', 'chud/grunt_5.mp3', 'chud/grunt_6.mp3', 'chud/grunt_7.mp3', 'chud/grunt_9.mp3'],
    attacks: { mic: 'chud/grunt_8.mp3', entrance: 'chud/cry_1.mp3', sandbags: 'chud/grunt_2.mp3', note: 'chud/grunt_4.mp3' },
    hitGruntChance: 0.35,
    clips: {
      lit: { file: 'chud/lit.mp3', seconds: 4.4 },
      subway: { file: 'chud/subway.mp3', seconds: 4.4 },
      longsword: { file: 'chud/longsword.mp3', seconds: 2.8 },
      banned: { file: 'chud/banned.mp3', seconds: 4.3 },
      kittens: { file: 'chud/kittens.mp3', seconds: 8.1 },
      howl: { file: 'chud/cry_2.mp3', seconds: 1.2 },
      transform: { file: 'chud/cry_3.mp3', seconds: 3.9 },
      loneWolf: { file: 'alpha/lone_wolf.mp3', seconds: 6.4 },
      smell: { file: 'knight/smell.mp3', seconds: 1.9 },
      greatsword: { file: 'knight/greatsword.mp3', seconds: 1.3 },
      wait: { file: 'knight/wait.mp3', seconds: 2.3 },
      typed: { file: 'knight/typed.mp3', seconds: 2.1 },
      twelve: { file: 'knight/twelve.mp3', seconds: 2.3 },
      pizza: { file: 'knight/pizza.mp3', seconds: 2.4 },
      mother: { file: 'knight/mother.mp3', seconds: 1.9 },
      socks: { file: 'knight/socks.mp3', seconds: 3.4 },
      bill: { file: 'knight/bill.mp3', seconds: 2.2 },
      glowing: { file: 'knight/glowing.mp3', seconds: 1.6 },
    },
    music: { file: 'phonk.mp3', drop: 12.58, loopStart: 17.78, loopEnd: 88.18, volume: 0.6, underVoice: 0.4, ragedRate: 1.05 },
    talk: { pause: 0.25, gap: 3 }, // between two lines, and between two conversations
    beaten: 1.7, // seconds in the room before the ending scene
  },

  settings: { volume: 7, music: 5, shake: 10 }, // defaults, 0 to 10
};

export const TICK = 1 / CONFIG.sim.tickRate;
export const toTicks = (seconds) => Math.round(seconds * CONFIG.sim.tickRate);
