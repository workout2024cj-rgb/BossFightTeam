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

    // The reward for a last-moment dodge: the next light attack flies at him.
    counter: {
      time: 0.9, reach: 130, stopAt: 26, // dashes up to `reach` pixels, and stops this far from him
      damage: 55, stagger: 16, windup: 0.14, active: 0.08, recovery: 0.3, cancelAfter: 0.1, range: 42, halfAngle: 1.3,
      safe: 0.24, // invincible while flying in
    },

    hurt: { flinch: 0.25, invincible: 0.5, knockback: 190 },

    // Bowing at Cameron: helpless while it lasts, adored if it works.
    bow: { duration: 0.9, reach: 90, drama: 15, cooldown: 8 },
  },

  // Playing together. None of this touches a solo fight.
  coop: {
    maxPlayers: 4,
    healthPerExtra: 0.8, // he gets this much more health for each player after the first
    damagePerExtra: 0.15, // and hits this much harder, because friends pick each other up
    otherTarget: 0.4, // chance that he goes for someone other than the nearest player
    revive: { reach: 28, duration: 2, health: 50, safe: 1.5, hype: 20 },
    highFive: { reach: 34, heal: 12, hype: 20, cooldown: 12 },
    beaten: 1.7, // seconds in the room after a win or a wipe, before moving on
    skipDelay: 0.6, // a scene can't be skipped by the click that started it
  },

  // Seconds unless noted. The server decides everything; browsers run ahead of it to hide the delay.
  net: {
    sendEvery: 2, // ticks of input in one message
    snapshotEvery: 3, // ticks between two updates from the server
    margin: [3, 12], // ticks of spare time an input should arrive with, at best and at worst
    maxLead: 40, // ticks a browser may run ahead of the server
    comeBack: 15, // a lost connection can take its place back this long
    ping: 2,
    silence: 12, // no word for this long means the connection is gone
    messagesPerSecond: 120,
    maxRooms: 40,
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
      // The Chud's
      lag: {
        label: 'Lag Spike', color: 'orange',
        windup: 0.8, nextWindup: 0.62, freezeWindup: 1.05, freezeChance: 0.35, // the last blink sometimes hangs
        lock: 0.32, follow: 150, beside: 26, // the marker stops following this long before he appears
        active: 0.08, radius: 42, damage: 20, stagger: 25, hits: 3, enragedHits: 4, punish: 1.0,
      },
      cans: {
        label: 'Energy Drinks', color: 'red',
        windup: 0.65, every: 0.36, count: 5, air: 0.9, radius: 25, damage: 16, punish: 1.0,
        perThrow: 2, apart: 40, // together, two players get one at once, or one between them if they stand this close
        puddle: { life: 5, slow: 0.55 }, // walking speed in it, as a fraction
      },
      // The Alpha's
      slam: {
        label: 'Deadlift', color: 'red',
        windup: 0.95, nextWindup: 0.8, speed: 560, lanes: 5, spread: 0.56, halfWidth: 8, damage: 30, punish: 1.3,
      },
      flex: {
        label: 'Flex', color: 'orange',
        windup: 0.8, nextWindup: 0.55, heldWindup: 0.95, heldChance: 0.4,
        active: 0.08, radius: 74, damage: 30, stagger: 38, pulses: 2, enragedPulses: 3, punish: 1.0,
      },
      // Not an attack: it is a gift, if you reach him in time.
      protein: {
        label: 'Protein', color: 'green',
        windup: 2.1, spillDamage: 60, spillStun: 2.2, heal: 90, drama: 40, punish: 0.4,
      },
      // The werewolf's
      pounce: {
        label: 'Pounce', color: 'red',
        windup: 0.85, nextWindup: 0.62, lock: 0.26, air: 0.24, radius: 27, damage: 26,
        leaps: 2, enragedLeaps: 3, punish: 1.2,
      },
      dig: {
        label: 'Dig', color: 'red',
        windup: 0.5, nextWindup: 0.3, chaseSpeed: 135, under: [0.6, 1.5], // at least and at most this long below
        rise: 0.62, active: 0.1, radius: 32, damage: 24, digs: 2, enragedDigs: 3, dizzy: 2.1,
      },
      moon: {
        label: 'Moonbeams', color: 'red',
        windup: 1.25, duration: 4.2, halfWidth: 13, spacing: 118, speed: 48, damage: 18, punish: 1.2,
        strideSpeed: 140, // he climbs to the back wall to howl, out of everyone's way
      },
      // The best friend's
      fans: {
        label: 'Fan Throw', color: 'orange',
        windup: 0.75, every: 0.22, count: 3, spread: 0.42, speed: 215, radius: 9, damage: 14,
        out: [0.4, 0.85], past: 24, // flies this far past the target before it turns
        turn: 4, tighten: 6, catchAt: 14, // turning speed on the way back, and how fast that grows
        lock: 0.25, stagger: 14, // for the parry; when it hits him:
        reflectSpeed: 330, reflectDamage: 30, reflectStagger: 11, punish: 1.0,
      },
      tea: {
        label: 'Spill the Tea', color: 'red',
        windup: 1.0, duration: 4.4, ramp: 0.5, spinSpeed: 1.15, streams: 2, enragedStreams: 3,
        length: 160, halfWidth: 8, damage: 21, punish: 1.4,
        wallGap: 58, strideSpeed: 110, // he steps this far away from the walls first, so nobody is trapped
      },
      // Only inside the frame is safe when it flashes.
      photo: {
        label: 'Group Photo', color: 'red',
        windup: 1.7, nextWindup: 1.35, active: 0.12, damage: 22, shots: 2, enragedShots: 3,
        halfWidth: 34, halfHeight: 25, reach: [45, 85], punish: 1.3,
        reaction: 0.5, // spare time for the player who has furthest to walk, playing together
      },
    },
  },

  // One lies on the floor now and then. Walk over it to pocket it, Q uses it.
  items: {
    first: [9, 13], every: [16, 22], life: 11, pickup: 14,
    clear: 60, // distance from everyone when it appears
    perExtraPlayer: 0.35, // together they come this much more often for each extra player
    kinds: { pizza: 1, preworkout: 1, airhorn: 1 }, // how likely
    pizza: { heal: 30 },
    preworkout: { time: 6, walk: 1.25 },
    airhorn: { stun: 1.3, stagger: 20 },
  },

  // The werewolf's one weakness. Walk over it to throw it.
  ball: { first: 8, every: 15, pickup: 13, air: 0.55, distance: [70, 110], runSpeed: 210, sit: 2.6 },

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
    fleeSpeed: 190,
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

  // Who you can fight. All share the numbers above; what is listed here is different.
  // `weights` is how likely each attack is by distance.
  fights: {
    cameron: { name: 'Drama King Cameron', maxHp: 1500, healthPerExtra: 0.6, damagePerExtra: 0, encore: true },
    chud: {
      name: 'Christian the Chud', maxHp: 1500,
      weights: {
        close: { mic: 3, lag: 4, cans: 3, note: 1, bingus: 1, entrance: 0.8 },
        far: { mic: 1, lag: 4, cans: 4, note: 1, bingus: 2, entrance: 1.6 },
      },
    },
    alpha: {
      name: 'Christian the Alpha', maxHp: 2000, speed: 1.12, healthPerExtra: 0.75, damagePerExtra: 0.2,
      weights: {
        close: { mic: 3, flex: 5, slam: 4, sandbags: 1, entrance: 1, protein: 0.9 },
        far: { mic: 1.2, flex: 0.8, slam: 5, sandbags: 1.4, entrance: 2, protein: 1.5 },
      },
    },
    wolf: {
      name: 'Christian the Werewolf', maxHp: 1230, speed: 1.08, ball: true, healthPerExtra: 0.85, damagePerExtra: 0.24,
      weights: {
        close: { mic: 3, dig: 4, moon: 3, pounce: 2, note: 0.8, entrance: 0.8 },
        far: { mic: 1, dig: 4, moon: 3.5, pounce: 3, note: 1, entrance: 1.4 },
      },
    },
    bestie: {
      name: 'Christian, Your Best Friend', maxHp: 1540, healPunish: 0, healthPerExtra: 0.7, damagePerExtra: 0.1,
      weights: {
        close: { mic: 3, tea: 4, fans: 3, photo: 1.8, note: 0.8, entrance: 0.8 },
        far: { mic: 1, tea: 2.5, fans: 5, photo: 2.2, note: 1, entrance: 1.4 },
      },
    },
  },
  story: ['chud', 'alpha', 'wolf', 'bestie'], // Christian's stages, in order

  // Christian's recordings, in public/assets/voice/. The knight has no voice, only subtitles.
  christian: {
    grunts: ['chud/grunt_1', 'chud/grunt_3', 'chud/grunt_5', 'chud/grunt_6', 'chud/grunt_7', 'chud/grunt_9'],
    hitGruntChance: 0.35,
    // Shouted with the wind-up, one of the list at random. Repeats make one likelier.
    attacks: {
      chud: { mic: ['chud/ratioed', 'chud/grunt_8', 'chud/grunt_8'], note: ['chud/hydration'], entrance: ['chud/chair'], sandbags: ['chud/laundry', 'chud/grunt_2'], lag: ['chud/lag', 'chud/grunt_8'], cans: ['chud/hydration', 'chud/grunt_4'] },
      alpha: { mic: ['chud/grunt_8', 'chud/grunt_4'], note: ['alpha/legday'], entrance: ['alpha/spot'], sandbags: ['chud/cry_1'], protein: ['alpha/protein'], slam: ['alpha/legday', 'chud/cry_1'], flex: ['alpha/stayhard', 'chud/grunt_8'] },
      wolf: { mic: ['wolf/growl'], note: ['wolf/howl'], entrance: ['wolf/growl'], pounce: ['wolf/tear', 'wolf/growl'], dig: ['wolf/growl', 'chud/grunt_4'], moon: ['wolf/howl'] },
      bestie: { mic: ['chud/grunt_4', 'chud/grunt_8'], note: ['bestie/coffee'], entrance: ['bestie/slay'], photo: ['bestie/photo'], fans: ['bestie/slay', 'chud/grunt_8'], tea: ['bestie/coffee', 'chud/grunt_4'] },
    },
    // Seconds each line lasts
    clips: {
      'chud/armor': 1.41, 'chud/banned': 4.34, 'chud/casual': 2.30, 'chud/chair': 1.52, 'chud/church': 1.54,
      'chud/cry_1': 1.10, 'chud/cry_2': 1.23, 'chud/cry_3': 3.89, 'chud/gg': 1.80, 'chud/hydration': 1.62, 'chud/kittens': 8.15,
      'chud/lag': 1.67, 'chud/laundry': 2.40, 'chud/lit': 4.44, 'chud/longsword': 2.80, 'chud/pushup': 2.27,
      'chud/ratioed': 1.59, 'chud/streak': 1.72, 'chud/subway': 4.44,
      'alpha/3am': 2.22, 'alpha/betas': 1.54, 'alpha/gains': 2.51, 'alpha/legday': 1.20, 'alpha/lone_wolf': 6.48,
      'alpha/protein': 0.97, 'alpha/roll': 2.01, 'alpha/routine': 1.33, 'alpha/spot': 1.20, 'alpha/stayhard': 1.33,
      'alpha/warmup': 1.54,
      'wolf/ball': 1.78, 'wolf/goodboy': 3.66, 'wolf/growl': 1.31, 'wolf/howl': 1.72, 'wolf/itchy': 4.88,
      'wolf/tear': 1.28, 'wolf/was_i': 2.56, 'wolf/whimper': 1.93,
      'bestie/address': 2.40, 'bestie/again': 2.27, 'bestie/athletic': 4.00, 'bestie/brunch': 4.10, 'bestie/castle': 2.25,
      'bestie/coffee': 1.70, 'bestie/feel': 1.78, 'bestie/foryou': 2.17, 'bestie/hydrate': 2.95, 'bestie/loveyou': 1.80,
      'bestie/photo': 1.88, 'bestie/slay': 1.62, 'bestie/worried': 3.53,
    },
    subtitle: { shortest: 1.2, base: 0.6, perLetter: 0.05 }, // seconds the knight's silent lines stay up
    talk: { pause: 0.25, gap: 3 }, // between two lines, and between two conversations
    beaten: 1.7, // seconds in the room before the next scene
  },

  // One song per stage, in public/assets/music/. Loop points are in seconds.
  music: {
    volume: 0.6, underVoice: 0.4, ragedRate: 1.05,
    chud: { file: 'phonk.mp3', start: 58.88, loopStart: 26.3077, loopEnd: 78, beat: 0.46154 },
    alpha: { file: 'gym.mp3', start: 0, loopStart: 11, loopEnd: 62.2, beat: 0.4 },
    wolf: { file: 'wolf.mp3', start: 0, loopStart: 14, loopEnd: 68.5, beat: 0.375 },
    bestie: { file: 'disco.mp3', start: 0, loopStart: 7.5, loopEnd: 67.5, beat: 0.46875 },
  },

  settings: { volume: 7, music: 5, shake: 10 }, // defaults, 0 to 10
};

export const TICK = 1 / CONFIG.sim.tickRate;
export const toTicks = (seconds) => Math.round(seconds * CONFIG.sim.tickRate);
