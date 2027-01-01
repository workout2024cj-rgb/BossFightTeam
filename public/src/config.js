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
      lastMoment: 0.18, // dodging a hit this soon after pressing roll drains his drama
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

    // Bullet time after a perfect dodge or a streak of parries, see sim/rush.js. Seconds as the players feel them.
    rush: {
      slow: 4, // the world runs this many times slower than the players
      time: 0.8, // to decide on the dash
      rushTime: 1.5, // for everything after the dash
      parries: 3, // this many in a row earn it as well
      cooldown: 5, // until then, a perfect dodge only earns the counter
      reach: 260, // the dash gets there from anywhere near
      hits: 5, stopAt: 24, turn: 2.35, // each cut goes through him and ends this far round
      grace: 0.35, // safe this long afterwards
      stun: 0.9,
      cut: { damage: 9, stagger: 2, windup: 0.07, active: 0.05, recovery: 0.2, cancelAfter: 0.02, range: 46, halfAngle: 1.6 },
      finish: { damage: 40, stagger: 12, windup: 0.2, active: 0.07, recovery: 0.4, cancelAfter: 0.15, range: 52, halfAngle: 1.6 },
    },

    hurt: { flinch: 0.25, invincible: 0.5, knockback: 190 },

    // Bowing at him: helpless while it lasts, adored if it works.
    bow: { duration: 0.9, reach: 90, drama: 15, cooldown: 8, offence: 60 }, // `offence` counts as damage towards spilling his shake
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

  // What chat thinks of a player. Hype never fades by itself.
  crowd: {
    max: 100,
    parry: 8,
    lastMomentDodge: 8,
    critical: 25,
    interrupt: 25,
    knockout: 30, // the last blow
    catDeath: 5,
    comboFinisher: 4, // the third hit of a combo
    bow: 35,
    hurt: -15,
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

  // How the fight looks, see sim/style.js. Fades after a moment without doing anything.
  style: {
    max: 100, hold: 2.5, fadePerSecond: 5,
    ranks: [
      { letter: 'D', name: 'Damp', from: 0, damage: 1 },
      { letter: 'C', name: 'Cooking', from: 22, damage: 1.03 },
      { letter: 'B', name: 'Based', from: 45, damage: 1.06 },
      { letter: 'A', name: 'Unhinged', from: 68, damage: 1.1 },
      { letter: 'S', name: 'Sheeeesh', from: 90, damage: 1.15 },
    ],
    light: 3, finisher: 5, heavy: 8, critical: 20, counter: 6, cut: 2, rushFinish: 14, parry: 12, dodge: 10, cat: 4,
    onBeat: 4, // extra for a hit that was pressed on the beat
    beatWindow: 0.075, // seconds either side of the beat
    hurt: -40,
  },

  boss: {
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
      divaTime: 8,
      divaSpeed: 1.2,
    },

    closeRange: 85, // see `weights` in `fights`
    // An attack grows likelier the longer he hasn't used it.
    freshness: { perAttack: 0.4, max: 1.6 },

    attacks: {
      mic: {
        label: 'Swing', color: 'orange',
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
        label: 'Shockwave', color: 'red',
        windup: 1.2, dramaticWindup: 1.75, pauseChance: 0.3, damage: 30, ringSpeed: 165, thickness: 10, startRadius: 12,
        secondRingGap: [0.55, 0.95], punish: 1.0,
      },
      entrance: {
        label: 'Charge', color: 'red',
        windup: 0.9, dramaticWindup: 1.45, pauseChance: 0.3, lock: 0.3, damage: 35, speed: 330, halfWidth: 14,
        minLength: 170, overshoot: 50, // how far past the player he rolls
        wallStun: 2.5, punish: 0.6,
      },
      sandbags: {
        label: 'Falling weights', color: 'red',
        windup: 1.0, duration: 3, waveEvery: 0.5, perWave: 9, damage: 14,
        radius: 15, warning: 0.85, gap: 14, // clear floor between two circles
        bonkDamage: 10, bonkStagger: 6, // they fall on him too
        punish: 1.2,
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
        strideSpeed: 140, howlAt: 36, // he howls this far from the back wall: out of the way, but not behind his health bar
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

  hitStop: { light: 0.06, heavy: 0.12, critical: 0.2, cut: 0.03, rushFinish: 0.2, parry: 0.12, hurt: 0.08 },

  shake: { light: 1.5, heavy: 4, parry: 4, hurt: 5, wall: 7, critical: 9, key: 1 }, // pixels

  // See render/camera.js
  camera: {
    zoom: { close: 1.09, slow: 1.26, rush: 1.36, kneel: 1.14, execute: 1.3, mom: 1.45, victory: 1.5, death: 1.3 },
    near: 60, far: 190, // distance between player and boss at which it is nearest and widest
    zoomIn: 9, zoomOut: 5, follow: 6, shakeFade: 7, // rates: higher is quicker
    beat: { base: 0.012, zoom: 0.008, drop: 1.3, sway: 5, lean: 0.007, styled: 0.9 }, // `styled`: how much more at full style
    // What a hit does: a jump closer, a tilt, a shove along the blow
    hits: {
      light: { punch: 0.012, tilt: 0.003, shove: 2 },
      finisher: { punch: 0.03, tilt: 0.008, shove: 4 },
      heavy: { punch: 0.05, tilt: 0.012, shove: 6 },
      counter: { punch: 0.07, tilt: 0.02, shove: 7 },
      cut: { punch: 0.03, tilt: 0.022, shove: 4 },
      critical: { punch: 0.16, tilt: 0.035, shove: 11 },
      rushFinish: { punch: 0.2, tilt: 0.045, shove: 13 },
      parry: { punch: 0.06, tilt: 0.014, shove: -4 },
      hurt: { punch: 0.05, tilt: 0.03, shove: 0 },
      victory: { punch: 0.2, tilt: 0.03, shove: 0 },
      rankUp: { punch: 0.02, tilt: 0, shove: 0 },
    },
  },

  // See feel.js. Real seconds.
  feel: {
    slowScale: 0.55, // on top of the world's own slowness, how fast everything runs in bullet time
    // Time drops to `scale` for `hold`, then comes back over `ease`. `deep`: the music goes under too.
    moments: {
      slowStart: { scale: 0.1, hold: 0.12, ease: 0.25 },
      rushFinish: { scale: 0.18, hold: 0.22, ease: 0.3 },
      critical: { scale: 0.15, hold: 0.32, ease: 0.35, deep: true },
      staggered: { scale: 0.35, hold: 0.14, ease: 0.3 },
      parry: { scale: 0.45, hold: 0.05, ease: 0.12 },
      victory: { scale: 0.14, hold: 1.1, ease: 0.7, deep: true },
      // Cameron
      absBlock: { scale: 0.3, hold: 0.05, ease: 0.1 },
      guardBreak: { scale: 0.15, hold: 0.16, ease: 0.3 },
      boyCrash: { scale: 0.15, hold: 0.16, ease: 0.3 },
      fullFlex: { scale: 0.12, hold: 0.25, ease: 0.45, deep: true },
      actOver: { scale: 0.14, hold: 0.7, ease: 0.6, deep: true },
      actStart: { scale: 0.3, hold: 0.15, ease: 0.3 },
      finalBow: { scale: 0.15, hold: 0.5, ease: 0.5, deep: true },
    },
    impacts: { critical: 0.09, rushFinish: 0.09, victory: 0.13 },
    holds: { parry: 0.06, critical: 0.1, rushFinish: 0.1, heavy: 0.05 }, // online
    slowRate: 0.8, // the song's speed in bullet time
    bassPerRank: 1.3, // dB
  },

  render: {
    staminaFlash: 0.3, // bar flash when there isn't enough stamina
    afterimages: 5,
  },

  screens: {
    deathDelay: 0.7,
    victoryDelay: 1.6,
    teaserDelay: 2.4, // after the victory screen appears
  },

  // Who you can fight. All share the numbers above; what is listed here is different.
  // `weights` is how likely each attack is by distance.
  fights: {
    chud: {
      name: 'Christian the Chud', maxHp: 2250,
      weights: {
        close: { mic: 3, lag: 4, cans: 3, note: 1, bingus: 1, entrance: 0.8 },
        far: { mic: 1, lag: 4, cans: 4, note: 1, bingus: 2, entrance: 1.6 },
      },
    },
    alpha: {
      name: 'Christian the Alpha', maxHp: 2450, speed: 1.12, healthPerExtra: 0.75, damagePerExtra: 0.2,
      weights: {
        close: { mic: 3, flex: 5, slam: 4, sandbags: 1, entrance: 1, protein: 0.9 },
        far: { mic: 1.2, flex: 0.8, slam: 5, sandbags: 1.4, entrance: 2, protein: 1.5 },
      },
    },
    wolf: {
      name: 'Christian the Werewolf', maxHp: 1550, speed: 1.08, ball: true, healthPerExtra: 0.85, damagePerExtra: 0.24,
      weights: {
        close: { mic: 3, dig: 4, moon: 3, pounce: 2, note: 0.8, entrance: 0.8 },
        far: { mic: 1, dig: 4, moon: 3.5, pounce: 3, note: 1, entrance: 1.4 },
      },
    },
    bestie: {
      name: 'Christian, Maid of Honor', maxHp: 2050, healPunish: 0, healthPerExtra: 0.7, damagePerExtra: 0.1,
      weights: {
        close: { mic: 3, tea: 4, fans: 3, photo: 1.8, note: 0.8, entrance: 0.8 },
        far: { mic: 1, tea: 2.5, fans: 5, photo: 2.2, note: 1, entrance: 1.4 },
      },
    },
    lord: {
      name: 'Lord Lark', kj: true, maxHp: 1650, healthPerExtra: 0.75, damagePerExtra: 0.15,
      weights: { close: { kick: 4, stomp: 2.5, sweep: 3 }, far: { kick: 4, stomp: 2.5, sweep: 1 } }, // once he is on stilts
    },
    juggler: {
      name: 'The Amazing Lark', kj: true, maxHp: 1950, healthPerExtra: 0.75, damagePerExtra: 0.15,
      weights: { close: { throw: 3, five: 3, ride: 2, pins: 2 }, far: { throw: 3, five: 3, ride: 2.5, pins: 2 } },
    },
    seal: {
      name: 'Petty Officer Lark', kj: true, maxHp: 1500, healthPerExtra: 0.62, damagePerExtra: 0.15,
      weights: { close: { tackle: 3, pushups: 3, rifle: 1.5, grenades: 2, shark: 3 }, far: { rifle: 3, grenades: 2, shark: 3.5, tackle: 1.5, pushups: 1.5 } },
    },
    donkey: {
      name: 'Mi-Cuh the Donkey', mi: true, maxHp: 2850, healthPerExtra: 0.75, damagePerExtra: 0.15,
      weights: { close: { backkick: 4, stampede: 2.5, heehaw: 2.5, sit: 2 }, far: { stampede: 4, bales: 4, heehaw: 2, sit: 1.6 } },
    },
    wheel: {
      name: 'Mi-Cuh, Onewheeler', mi: true, maxHp: 1800, healthPerExtra: 0.75, damagePerExtra: 0.15,
      weights: { close: { kickflip: 4, grind: 2.5, ollie: 3 }, far: { kickflip: 4, grind: 3.5, ollie: 2.5 } },
    },
    couple: {
      name: 'Mi-Cuh & Girlfriend', mi: true, maxHp: 2950, healthPerExtra: 0.75, damagePerExtra: 0.15,
      weights: { close: { both: 4, leash: 3, fetch: 2.5, shoes: 1.5 }, far: { fetch: 4, leash: 2.5, shoes: 3, both: 2.5 } },
    },
    recital: {
      name: 'Mi-Cuh, Prima Ballerina', mi: true, maxHp: 1700, healthPerExtra: 0.75, damagePerExtra: 0.15,
      weights: { close: { phrase: 5, beam: 3, pirouette: 2.5, glide: 1.5, tap: 1.5 }, far: { phrase: 5, beam: 3, pirouette: 2.5, glide: 2, tap: 1.5 } },
    },
    liberal: {
      name: 'Liberal Femboy Cameron', cam: true, maxHp: 3450, speed: 1.17, healthPerExtra: 0.8, damagePerExtra: 0.24,
      weights: { close: { twirl: 5, cancel: 2.5, left: 2, comments: 3, latte: 1.5, signs: 2, hottake: 2, megaphone: 2 }, far: { twirl: 1, signs: 4, cancel: 2, latte: 2.5, hottake: 2.5, left: 2, megaphone: 2.5, comments: 3 } }, // the comments are off until 40%
    },
    daddy: {
      name: 'Daddy Cameron', cam: true, maxHp: 2700, healthPerExtra: 0.8, damagePerExtra: 0.24, // for his first act. Each act has its own in CONFIG.cam.acts
      weights: { close: { reps: 5, deadlift: 2, aura: 2, plates: 1 }, far: { plates: 4, charge: 3, flexline: 2, spotme: 2, fullflex: 2 } },
    },
  },
  story: ['chud', 'alpha', 'wolf', 'bestie'], // Christian's stages, in order
  kjStory: ['lord', 'juggler', 'seal'], // KJ Lark's

  miStory: ['donkey', 'wheel', 'couple', 'recital'], // Mi-Cuh's
  camStory: ['liberal', 'daddy'], // Cameron's, the last boss

  // Cameron. See docs/cameron.md
  cam: {
    headroom: 44, // how far from the back wall he likes to be
    stepAway: 90, // how fast he gets there
    pause: [0.1, 0.3],
    freshness: { perAttack: 0.4, max: 1.6 },
    enragedBelow: 0.5,

    // The coffee shop
    cancelled: { time: 7, grace: 0.35 }, // seconds without that move, and a press this soon after the stamp is forgiven
    fizzle: { after: 0.4, stun: 2.9 }, // his next attack, when he is the one who got cancelled
    slick: { life: 7.5, radius: 25, grip: 0.1, brake: 0.05, slipFrom: 40 }, // grip: how well you start walking on it, as a fraction. Faster than `slipFrom` is a slip

    // The temple. Three acts, three health bars
    acts: [
      { maxHp: 2700, speed: 1.05, abs: 'front', turn: 2.1, weights: { close: { reps: 5, deadlift: 2.5, aura: 2, plates: 2, charge: 1.5 }, far: { plates: 4, charge: 3, deadlift: 2, aura: 2 } } },
      { maxHp: 3300, speed: 1.1, abs: 'all', turn: 9, join: ['flexline'], weights: { close: { reps: 5, deadlift: 1, flexline: 2.5, spotme: 3, plates: 1.5, charge: 1.5 }, far: { plates: 2.5, charge: 2.5, deadlift: 1, flexline: 2.5, spotme: 3.5 } } },
      { maxHp: 2900, speed: 1.12, abs: 'front', turn: 2.6, join: ['aura', 'flexline'], weights: { close: { reps: 4, flexline: 2.5, aura: 2, spotme: 2.5, fullflex: 4, deadlift: 1, charge: 1.5, plates: 1 }, far: { plates: 2, charge: 2.5, flexline: 2.5, aura: 1.5, spotme: 3, fullflex: 3, deadlift: 0.7 } } },
    ],
    ascend: { time: 3.2, heal: 35, revive: 60 }, // between two acts. `heal`: a little health back
    abs: { guard: 1.2, broken: 3.8 }, // half of the angle they cover from the front, and seconds they stay open after a plate
    crash: { stun: 1.9, damage: 40, stagger: 10, broken: 3.6 }, // when a boy flies into him

    // Christian, KJ and Mi-Cuh, his gym buddies
    boys: {
      hp: 75, hurtRadius: 11, speed: 74, down: 8, arrive: 1.4,
      rotate: 15, // seconds until someone else has a rest
      every: [0.7, 1.3], everyFinal: [0.8, 1.5], // seconds between two of their attacks, in act 2 and 3
      apart: 0.45, // two hits never land closer together than this
      rest: 1.1, keep: 84, // how far from their victim they hang about
      launch: { speed: 430, drag: 0.955, time: 0.85, assist: 0.75, reach: 26 }, // `assist`: a launch this close to Cameron's direction goes straight to him
      spots: [{ x: 70, y: 84 }, { x: 410, y: 84 }, { x: 240, y: 78 }], // where they cheer
    },
    boyAttacks: {
      mic: { label: 'Swing', color: 'orange', windup: 0.95, lock: 0.16, active: 0.09, range: 54, halfAngle: 1.05, step: 128, damage: 29, stagger: 4 },
      cannon: { label: 'Cannonball', color: 'orange', windup: 0.9, lock: 0.2 },
      ride: { label: 'Onewheel', color: 'red', windup: 0.95, lock: 0.3, speed: 350, length: 260, halfWidth: 12, damage: 30 },
    },

    // Everything that flies. `hit...` is what it does to him when it is sent back.
    shots: {
      sign: { radius: 8, speed: 230, back: 255, damage: 31, hover: 0.22, past: 34, life: 5, stagger: 3, hitDamage: 34, hitStagger: 8 },
      plate: { radius: 9, speed: 235, damage: 24, life: 5, bounces: 1, stagger: 3, hitDamage: 26, hitStagger: 8 },
      ball: { radius: 7, speed: 215, damage: 25, life: 4, bounces: 0, stagger: 4, hitDamage: 20, hitStagger: 8 },
    },
    reflectSpeed: 360,

    // At zero health everybody gets together for one picture.
    photo: { poses: [5, 4, 3], sliver: 0.06, gather: 1.1, ready: 0.87, show: 0.435, go: 0.87, active: 0.08, damage: 20, bow: 5, again: 0.8 },

    attacks: {
      // Liberal Femboy Cameron
      twirl: {
        label: 'Twirl', color: 'orange',
        windup: 0.58, nextWindup: 0.44, heldWindup: 0.82, heldChance: 0.5, hits: 3, enragedHits: 4,
        active: 0.08, radius: 50, damage: 36, stagger: 7, lock: 0.12, stepSpeed: 100, startRange: 66, punish: 0.75,
      },
      signs: { label: 'Protest Signs', color: 'orange', windup: 0.7, count: 4, enragedCount: 5, every: 0.42, lock: 0.16, punish: 0.8, wait: 0.7 },
      cancel: { label: 'Cancelled', color: 'orange', windup: 1.15, nextWindup: 0.85, follow: 165, lock: 0.34, active: 0.08, radius: 31, damage: 35, stagger: 12, stamps: 2, enragedStamps: 3, punish: 0.9 },
      latte: { label: 'Iced Latte', color: 'red', windup: 0.65, count: 6, enragedCount: 8, every: 0.34, air: 0.98, radius: 28, damage: 31, lead: 0.45, punish: 0.85 },
      hottake: { label: 'Hot Take', color: 'red', windup: 0.7, count: 4, enragedCount: 5, every: 1.32, warning: 0.9, speed: 124, width: 15, gap: 42, shift: [28, 68], damage: 36, punish: 0.7 },
      left: { label: 'Far Left', color: 'red', windup: 0.45, show: 0.48, arrows: 4, enragedArrows: 5, ready: 0.45, step: 0.88, enragedStep: 0.82, flash: 0.28, active: 0.1, damage: 38, punish: 1 },
      megaphone: { label: 'Megaphone', color: 'red', count: 3, beat: 0.434, lock: 0.42, turnSpeed: 1.9, active: 0.75, enragedActive: 1.5, sweep: 0.62, range: 235, halfAngle: 0.44, push: 250, damage: 34, punish: 0.9 },
      comments: { label: 'Group Chat', color: 'red', below: 0.4, windup: 0.8, waves: 6, every: 0.74, perWave: 11, fuse: 1.02, radius: 20, gap: 15, damage: 33, punish: 1 },

      // Daddy Cameron
      reps: {
        label: 'One More Rep', color: 'orange',
        windup: 0.56, nextWindup: 0.42, lateWindup: [0.62, 0.95], hits: 3, moreHits: 4, moreChance: 0.5,
        active: 0.08, range: 62, halfAngle: 1.0, damage: 27, stagger: 8, lastStagger: 18, lock: 0.13, turnSpeed: 6.5, stepSpeed: 92, startRange: 72, punish: 1.05,
      },
      plates: { label: 'Weight Plates', color: 'orange', windup: 0.72, count: 4, enragedCount: 5, every: 0.48, lock: 0.17, punish: 1.05 },
      deadlift: { label: 'Deadlift', color: 'red', windup: 0.95, slams: 2, enragedSlams: 3, every: 0.72, gaps: [0.66, 1.1], punish: 1.1 },
      charge: { label: 'Shoulder Day', color: 'red', windup: 0.88, nextWindup: 0.6, lock: 0.3, speed: 385, halfWidth: 15, damage: 35, runs: 2, enragedRuns: 3, stun: 2, bump: 0.35 },
      aura: { label: 'The Aura', color: 'red', windup: 1.1, time: 4.6, arms: 3, enragedArms: 4, spin: 0.72, ramp: 0.4, length: 420, halfWidth: 6, turns: 1, enragedTurns: 2, warn: 0.5, damage: 29, punish: 1.3 },
      flexline: { label: 'Eight Pack', color: 'red', windup: 1.0, nextWindup: 0.66, halves: 3, enragedHalves: 4, active: 0.12, length: 460, halfWidth: 12, damage: 35, punish: 1.1 },
      spotme: { label: 'Spot Me', color: 'orange', windup: 0.9, lock: 0.2, speed: 345, halfWidth: 12, damage: 34, stagger: 8, punish: 1 },
      fullflex: { label: 'Full Flex', color: 'red', gather: 0.7, count: 3, beat: 0.8, active: 0.5, damage: 55, ring: 54, shadow: { length: 64, halfWidth: 14 }, punish: 1.9 },
      photo: { label: 'Group Photo', color: 'orange' },
    },
  },

  // Mi-Cuh. See docs/mi-cuh.md
  mi: {
    pause: [0.25, 0.65],
    freshness: { perAttack: 0.4, max: 1.6 },
    enragedBelow: 0.45,

    // The donkey
    carrot: { after: 0.7, pickup: 14, air: 0.5, eat: 2.8, clear: 60 }, // walk over it to throw it at him
    slide: { speed: 330, drag: 0.93, wallStun: 1.9, stun: 0.9, damage: 30 }, // when a kick is parried
    stuck: 2.9, // head first in the barn wall

    // The Onewheel
    battery: { max: 100, idle: 2.2, low: 30, crash: 3.6 },
    cruise: { speed: 118, turn: 2.6, near: 74 }, // he never stops rolling
    backflip: { below: 0.4, up: 0.95, air: 1.25, down: 3.4, height: 74, rings: 2, gap: 0.55 },
    spark: { life: 3.4, halfWidth: 8, damage: 13 },

    // The two of them
    leashLength: 118,
    gf: { hurtRadius: 10, speed: 82, share: 0.8, keep: 74 }, // `share` of a hit on her that counts
    posts: [{ x: 156, y: 150 }, { x: 324, y: 150 }],
    post: { radius: 7, bent: 11 }, // seconds until a bent one stands up again
    tangled: 3.8,
    jealous: { after: 260, time: 6, speed: 1.22 }, // damage to only one of them until the other has had enough
    praise: { time: 5, speed: 1.15 }, // good boy
    mope: 0.85, // bad boy
    argue: { below: 0.25, time: 9, hits: 7 },

    // The recital
    encore: {
      time: 7.4, health: 90, bow: 5.5, dance: ['tap', 'glide', 'phrase', 'beam'],
      breath: 2, // seconds after the scene before he dances
      x: 240, y: 110, row: 204, gap: 40, // where the scene leaves him, and the row of players facing him
    },
    box: { x: 62, y: 54 }, // her seat, in the picture of the theater
    roses: { every: [6, 9.5], bombChance: 0.55, air: 0.8, fuse: 0.9, radius: 26, damage: 18, life: 7 },

    shots: {
      bale: { radius: 9, speed: 200, damage: 20, life: 4, parryable: true, hitDamage: 42, hitStagger: 15 },
      shoe: { radius: 6, speed: 215, damage: 13, life: 4, parryable: true, hitDamage: 34, hitStagger: 12 },
      sequin: { radius: 4, speed: 78, damage: 10, life: 6, parryable: false, hitDamage: 0, hitStagger: 0 },
    },
    reflectSpeed: 340,

    attacks: {
      // The donkey's
      backkick: {
        label: 'Back Kick', color: 'orange',
        windup: 0.72, nextWindup: 0.5, heldWindup: 0.92, heldChance: 0.4, kicks: 2, enragedKicks: 3,
        active: 0.09, damage: 27, stagger: 22, range: 68, halfAngle: 0.85, lock: 0.16, turnSpeed: 7, stepSpeed: 84, punish: 0.8,
      },
      stampede: {
        label: 'Stampede', color: 'red',
        windup: 0.95, nextWindup: 0.6, lock: 0.3, speed: 345, halfWidth: 15, damage: 34, runs: 1, enragedRuns: 2, bump: 1.1,
      },
      // HEE is a lie. HAW is not.
      heehaw: { label: 'Hee-Haw', color: 'red', windup: 0.7, beat: 0.52, most: 3, haw: 0.46, haws: 1, enragedHaws: 2, punish: 1.1 },
      bales: { label: 'Hay Bales', color: 'orange', windup: 0.75, count: 3, enragedCount: 4, every: 0.5, lock: 0.16, punish: 0.9 },
      // Nope. Not moving.
      sit: { label: 'Stubborn', color: 'green', windup: 6, turnSpeed: 1.5, behind: 1.5, offence: 150, stun: 2, heal: 70, guard: 1.45 },

      // The Onewheel's
      kickflip: {
        label: 'Kickflip', color: 'orange', battery: 16,
        windup: 0.72, nextWindup: 0.46, lock: 0.2, speed: 350, length: 190, halfWidth: 13, damage: 20, stagger: 14, passes: 2, enragedPasses: 3, drain: 26, stun: 1.1, punish: 0.35,
      },
      grind: {
        label: 'Grind', color: 'red', battery: 24,
        windup: 0.82, nextWindup: 0.56, lock: 0.28, speed: 380, halfWidth: 13, damage: 26, runs: 2, enragedRuns: 3, punish: 0.4,
      },
      ollie: {
        label: 'Ollie', color: 'red', battery: 18,
        windup: 0.8, nextWindup: 0.6, lock: 0.26, air: 0.3, radius: 30, damage: 24, hops: 2, enragedHops: 3, punish: 0.45,
      },

      // Theirs
      fetch: {
        label: 'Fetch', color: 'orange',
        windup: 0.9, lock: 0.22, speed: 400, back: 330, wait: 0.42, halfWidth: 13, damage: 22, crash: 2.4, crashDamage: 60, throws: 1, enragedThrows: 2, nextWindup: 0.6, punish: 1.1,
      },
      leash: {
        label: 'Leash', color: 'red',
        windup: 0.95, spin: 2.7, turns: 1, enragedTurns: 1.6, halfWidth: 4, body: 13, damage: 22, punish: 1.2,
      },
      // One of each colour, half a beat apart
      both: {
        label: 'Couple Goals', color: 'orange',
        windup: 0.85, nextWindup: 0.75, gap: 0.44, active: 0.09, range: 58, halfAngle: 1.1, stepSpeed: 92, lock: 0.14, damage: 20, stagger: 24,
        purse: { radius: 32, damage: 22, lock: 0.42 }, rounds: 2, enragedRounds: 3, punish: 1,
      },
      shoes: { label: 'Shoes', color: 'orange', windup: 0.7, count: 4, enragedCount: 6, every: 0.36, lock: 0.12, punish: 0.9 },

      // The ballerina's
      phrase: {
        label: 'Dance Phrase', color: 'orange', // each step has a colour of its own
        windup: 0.5, show: 0.42, steps: 3, enragedSteps: 4, ready: 0.4,
        step: 0.72, enragedStep: 0.64, lock: 0.24, active: 0.08, radius: 40, damage: 21, stagger: 20, punish: 1.3,
      },
      beam: {
        label: 'The Shine', color: 'orange',
        windup: 1.05, spin: 1.55, sweep: 2.6, halfWidth: 6, length: 420, damage: 20, passes: 1, enragedPasses: 2, nextWindup: 0.45, blind: 2.4, stagger: 30, punish: 1.1,
      },
      pirouette: {
        label: 'Pirouette', color: 'red',
        windup: 0.9, time: 3.4, pull: 46, radius: 24, damage: 18, every: 0.2, arms: 2, enragedArms: 3, turn: 0.42, dizzy: 1.9,
      },
      glide: { label: 'Grand Jete', color: 'red', windup: 0.8, nextWindup: 0.52, lock: 0.27, speed: 390, halfWidth: 13, damage: 24, runs: 2, enragedRuns: 3, punish: 0.9 },
      tap: { label: 'Tap Dance', color: 'red', windup: 0.7, beat: 0.42, most: 2, haw: 0.6, haws: 2, enragedHaws: 3, punish: 1 },
    },
  },

  // KJ Lark. See docs/kj-lark.md
  kj: {
    pause: [0.35, 0.8], // random wait between attacks
    freshness: { perAttack: 0.4, max: 1.6 }, // an attack grows likelier the longer he hasn't used it

    // Lord Lark. The places match the castle in render/kj-stages.js
    balcony: { x: 240, y: 49 },
    cannonsAt: [96, 168, 312, 384], // x of each cannon. A ball reaches the floor right under it
    wall: {
      x: 214, y: 45, w: 52, h: 19, // the cracked part
      hp: 100, perFall: 20, // every repair is a little better than the last
      sword: 0.42, shot: 40, // what a sword hit, as a share of its damage, and a ball sent back take off
    },
    fall: { time: 0.6, y: 94, hop: 14 }, // he lands this far down
    downed: { time: 4, startle: 2.6 }, // `startle`: when an airhorn blew him off the balcony
    climb: { crouch: 0.35, time: 1.15, hop: 30 },
    stiltsBelow: 0.4, // share of his health
    mount: { time: 1.7, again: 0.9, y: 104 }, // `again`: after a fall
    wobble: 2, // a sword hit on the stilts staggers him this many times more
    lowBelow: 0.2, // his last stand: the minions come back
    minion: {
      damage: 12, maxAlive: 5, hurtRadius: 8, speed: 74, fleeSpeed: 150,
      reach: 22, // stops this far from his victim
      aim: 0.6, lock: 0.16, stab: 0.1, length: 30, halfWidth: 6, rest: 1,
      every: 0.45, // seconds between two of them attacking
      quiet: 0.7, // none attacks someone a ball reaches within this time
      bowl: 7, // a ball on its way back takes them along from this much further away
      trip: 1.7, // flat on his face after stepping on a cannonball
      stagger: 10, // for parrying one
    },
    strike: { from: 2, hype: 20 }, // this many minions bowled over by one ball

    // Everything he fires or throws. `hit...` is what it does to him when it is sent back.
    shots: {
      settle: 0.22, floats: 7, // seconds until it has come down to this height
      reflectSpeed: 340, reflectLife: 3,
      cannonball: { radius: 7, speed: 205, damage: 16, life: 4, bounces: 0, stagger: 0, hitDamage: 45, hitStagger: 20 },
      ball: { radius: 7, speed: 175, damage: 13, life: 9, bounces: 2, stagger: 6, hitDamage: 34, hitStagger: 12 },
      note: { radius: 7, speed: 150, damage: 12, life: 5, bounces: 0, stagger: 6, hitDamage: 34, hitStagger: 12 },
      gel: { radius: 6, speed: 235, damage: 11, life: 3, bounces: 0, stagger: 0, hitDamage: 0, hitStagger: 9 },
    },
    // He bats a returned ball back once, faster, if you stand far enough away to see it coming.
    rally: { below: 0.7, chance: [0.35, 0.8], speed: 1.45, bonus: 1.7, room: 90 },
    encore: { stagger: 30, hype: 35 }, // for sending back every one of his five balls

    // The Amazing Lark
    enragedBelow: 0.5, // the juggler's and the seal's
    santa: { below: 0.25, time: 21, least: 0.22 }, // share of his health, seconds the scene lasts, and he has at least this much left
    piano: {
      x: 240, y: 52, width: 64, // the keyboard
      pause: [0.5, 0.9], tough: 1.15, // balls hurt this much more
      friends: 0.75, // together, a ball makes up for this share of his extra health
    },
    keys: 8, // the floor is this many strips wide

    // Petty Officer Lark
    kneel: 4.4, // seconds. Longer than Christian, it is harder to get him there
    drainPerSecond: 1.5,
    gel: {
      shots: 24, burst: 3, gap: 0.06, again: 0.16, // seconds between two shots, and after a burst
      speed: 340, radius: 4, spread: 0.05, stagger: 2.3, walk: 0.6, style: 0.8,
      bulletTime: 1.7, // a perfect dodge with a blaster in hand slows everything but you and your gel
    },
    blaster: { first: 0.8, every: [6, 9], empty: 1.6, life: 14, pickup: 14, clear: 55, near: 150 },

    attacks: {
      cannons: {
        label: 'Cannons', color: 'orange',
        windup: 0.5, count: 3, perFall: 1, most: 5, every: 0.62, aim: 0.95, lock: 0.3, punish: 1.1,
      },
      minions: { label: 'Minions', color: 'orange', windup: 0.7, count: 2, perFall: 1, every: 0.25, punish: 1.2 },
      kick: {
        label: 'Lord Lark Kick', color: 'orange',
        windup: 0.62, nextWindup: 0.5, heldWindup: 0.9, heldChance: 0.4, kicks: 2, lowKicks: 3,
        active: 0.08, damage: 20, stagger: 24, range: 66, halfAngle: 0.8, lock: 0.14, turnSpeed: 6, stepSpeed: 76, punish: 0.9,
        puntFrom: 92, puntWindup: 0.8, puntNext: 0.62, punts: 3, puntLock: 0.2, // from further away he kicks a cannonball at you
      },
      stomp: {
        label: 'Stomp', color: 'red',
        windup: 0.95, radius: 30, damage: 26, stomps: 1, lowStomps: 2, gap: [0.6, 0.95], punish: 1.1,
      },
      sweep: {
        label: 'Stilt Sweep', color: 'red', // in front of him first, then behind
        windup: 0.95, nextWindup: 0.66, active: 0.1, damage: 24, range: 82, halfAngle: Math.PI / 2, sweeps: 2, lowSweeps: 3, punish: 1.3,
      },
      throw: { label: 'Throw', color: 'orange', windup: 0.65, count: 3, enragedCount: 4, every: 0.42, lock: 0.16, punish: 1 },
      five: { label: 'Five Balls', color: 'orange', windup: 0.95, count: 5, every: 0.36, lock: 0.12, punish: 1.3 },
      ride: {
        label: 'Ball Ride', color: 'red',
        windup: 0.95, nextWindup: 0.68, lock: 0.3, speed: 310, halfWidth: 17, damage: 25, legs: 2, enragedLegs: 3, bow: 2.4,
      },
      pins: {
        label: 'Fire Pins', color: 'red',
        windup: 0.7, waves: 5, enragedWaves: 6, every: 0.5, perWave: 3, air: 1, radius: 21, gap: 12, damage: 16, punish: 1.4,
      },
      piano: { label: 'Piano', color: 'orange', windup: 0.7, notes: 6, every: 0.5, most: 5, spread: 0.5, punish: 0.8 },
      scale: {
        label: 'Scales', color: 'red', // one strip after the other, or every second one and then the rest
        windup: 0.45, warning: 0.95, step: 0.2, chordGap: 0.8, chordChance: 0.5, chords: 3, damage: 18, punish: 0.9,
      },
      rifle: { label: 'Gel Rifle', color: 'orange', windup: 0.75, count: 3, enragedCount: 5, every: 0.36, lock: 0.14, punish: 1 },
      grenades: {
        label: 'Grenades', color: 'red',
        windup: 0.65, throws: 3, enragedThrows: 4, every: 0.45, air: 0.6, fuse: 0.65, radius: 32, damage: 22, stagger: 12, punish: 1.2,
      },
      tackle: {
        label: 'Tackle', color: 'orange',
        windup: 0.8, lock: 0.24, speed: 390, length: 165, halfWidth: 13, damage: 22, stagger: 30, punish: 1.4,
      },
      pushups: { label: 'Push-ups', color: 'red', windup: 0.85, count: 3, enragedCount: 4, every: 1.2, punish: 1.5 },
      shark: {
        label: 'KJ Shark', color: 'red',
        windup: 1.15, lock: 0.36, speed: 440, halfWidth: 16, length: 34, damage: 30, launches: 1, enragedLaunches: 2, nextWindup: 0.8,
        snack: { air: 0.3, fuse: 1.3 }, // angry, he throws a grenade down the lane as well. The shark is always quicker
        flop: 2.2, crawl: 90, hurtRadius: 16, gulp: 24, // it lies there for a while, then wriggles off this fast
        whackSpeed: 380, whackStagger: 35, // hit it with the sword and it slides back at him
        punish: 0.9,
      },
    },
  },

  // Once in the Chud fight he yells for his mom, and regrets it: she yells back down the stairs.
  // A cutscene in the middle of the fight: nobody can move or be hurt until it is over.
  mom: {
    below: 0.7, // share of his health
    after: 4, // seconds from his yell until she can turn up
    leaves: 13.4, // seconds: her yelling and his answer, then the door slams
    time: 21.3, // seconds until the fight goes on
    talks: 9.1, // her part of it
    stairs: { x: 70, y: 66 },
    yells: [0.9, 1.75, 3.05, 3.8, 4.4, 4.75, 6, 6.65, 7.2, 9], // her loudest words
  },

  // Christian's recordings, in public/assets/voice/. The knight never says a word.
  christian: {
    grunts: ['chud/grunt_1', 'chud/grunt_3', 'chud/grunt_5', 'chud/grunt_6', 'chud/grunt_7', 'chud/grunt_9'],
    hitGruntChance: 0.35,
    micahGrunts: ['micah/hurt_1', 'micah/hurt_2', 'micah/hurt_3', 'micah/hurt_4', 'micah/hurt_5'],
    // Shouted with the wind-up, one of the list at random. Repeats make one likelier.
    attacks: {
      chud: { mic: ['chud/ratioed', 'chud/grunt_8', 'chud/grunt_8'], note: ['chud/hydration'], entrance: ['chud/chair'], lag: ['chud/lag', 'chud/grunt_8'], cans: ['chud/hydration', 'chud/grunt_4'] },
      alpha: { mic: ['chud/grunt_8', 'chud/grunt_4'], entrance: ['alpha/spot'], sandbags: ['chud/cry_1'], protein: ['alpha/protein'], slam: ['alpha/legday', 'chud/cry_1'], flex: ['alpha/stayhard', 'chud/grunt_8'] },
      wolf: { mic: ['wolf/growl'], note: ['wolf/howl'], entrance: ['wolf/growl'], pounce: ['wolf/tear', 'wolf/growl'], dig: ['wolf/growl', 'chud/grunt_4'], moon: ['wolf/howl'] },
      bestie: { mic: ['maid/order', 'maid/grunt_2', 'maid/grunt_5'], note: ['maid/coffee'], entrance: ['maid/table'], photo: ['bestie/photo'], fans: ['maid/omelette', 'maid/omelette', 'maid/grunt_1'], tea: ['maid/grunt_3', 'maid/grunt_4', 'maid/grunt_5'] },
    },
    // Mi-Cuh's, by attack or by anything else that happens in the fight
    shouts: {
      donkey: { backkick: ['micah/grunt_1', 'micah/grunt_2', 'micah/grunt_3', 'micah/grunt_4', 'micah/grunt_5'], stampede: ['micah/snort'], bales: ['micah/grunt_1', 'micah/grunt_2', 'micah/grunt_3', 'micah/grunt_4', 'micah/grunt_5'], hee: ['micah/hee_1', 'micah/hee_2'], haw: ['micah/haw'], blocked: ['micah/snort'], kickedAway: ['micah/hurt_4'], hurt: ['micah/giggle', 'micah/laugh'], staggered: ['micah/pant'], divaMode: ['micah/heehaw'], victory: ['micah/hurt_5'] },
      wheel: { kickflip: ['micah/kickflip'], grind: ['micah/grind'], ollie: ['micah/grunt_1', 'micah/grunt_2', 'micah/grunt_3', 'micah/grunt_4', 'micah/grunt_5'], charged: ['micah/keepup'], hurt: ['micah/left'], staggered: ['micah/pant'], enraged: ['micah/laugh'], victory: ['micah/hurt_4'] },
      couple: { fetch: ['micah/hard'], both: ['micah/grunt_1', 'micah/grunt_2', 'micah/grunt_3', 'micah/grunt_4', 'micah/grunt_5'], coupleCrash: ['micah/hurt_4', 'micah/hurt_5'], goodBoy: ['micah/seeme'], scold: ['micah/sorry'], staggered: ['micah/pant'], victory: ['micah/scream'] },
      recital: { phrase: ['micah/count'], glide: ['micah/grunt_1', 'micah/grunt_2', 'micah/grunt_3', 'micah/grunt_4', 'micah/grunt_5'], tap: ['micah/grunt_1', 'micah/grunt_2', 'micah/grunt_3', 'micah/grunt_4', 'micah/grunt_5'], pirouette: ['micah/turn'], beam: ['micah/shine'], hurt: ['micah/offbeat'], dizzy: ['micah/pant'], staggered: ['micah/pant'], victory: ['micah/hurt_4'] },
    },
    louder: { micah: 1.55 }, // whose voice is turned up, by the folder of the recording
    // Seconds each line lasts
    clips: {
      'mom/shower': 9.1, 'chud/supps': 3.68, 'chud/soap': 3.95, 'chud/sorry': 5.6,
      'chud/armor': 1.41, 'chud/banned': 4.34, 'chud/casual': 2.30, 'chud/chair': 1.52,
      'chud/cry_1': 1.10, 'chud/cry_2': 1.23, 'chud/cry_3': 3.89, 'chud/gg': 1.80, 'chud/hydration': 1.62, 'chud/kittens': 8.15,
      'chud/lag': 1.67, 'chud/laundry': 2.40, 'chud/lit': 4.44, 'chud/longsword': 2.80, 'chud/pushup': 2.27,
      'chud/ratioed': 1.59, 'chud/streak': 1.72, 'chud/subway': 4.44,
      'alpha/3am': 2.22, 'alpha/betas': 1.54, 'alpha/gains': 2.51, 'alpha/legday': 1.20, 'alpha/lone_wolf': 6.48,
      'alpha/protein': 0.97, 'alpha/roll': 2.01, 'alpha/routine': 1.33, 'alpha/spot': 1.20, 'alpha/stayhard': 1.33,
      'alpha/warmup': 1.54,
      'wolf/ball': 1.78, 'wolf/goodboy': 3.66, 'wolf/growl': 1.31, 'wolf/howl': 1.72, 'wolf/itchy': 4.88,
      'wolf/tear': 1.28, 'wolf/was_i': 2.56, 'wolf/whimper': 1.93,
      'bestie/loveyou': 1.80, 'bestie/photo': 1.88, 'bestie/slay': 1.62,
      'maid/welcome': 2.82, 'maid/outfit': 1.88, 'maid/college': 1.62, 'maid/mopped': 1.28, 'maid/refills': 1.54, 'maid/dessert': 1.70, 'maid/tip': 1.57,
      'maid/clock': 2.09, 'maid/paid': 1.65, 'maid/wall': 1.31, 'maid/closed': 1.70, 'maid/star': 1.49, 'maid/fight': 1.88, 'maid/bill': 2.35,
      'micah/donkey': 2.69, 'micah/micuh': 2.51, 'micah/nope': 1.93, 'micah/carrot': 1.96, 'micah/behind': 3.03, 'micah/stuck': 2.74, 'micah/bite': 2.30,
      'micah/lost': 2.01, 'micah/legs': 2.43, 'micah/onewheel': 2.25, 'micah/kickflip': 0.94, 'micah/grind': 0.89, 'micah/keepup': 1.04, 'micah/left': 1.59,
      'micah/nobody': 2.87, 'micah/battery': 4.52, 'micah/meant': 1.93, 'micah/backflip': 2.46, 'micah/helmet': 1.96, 'micah/bought': 1.83, 'micah/babe': 2.46,
      'micah/strap': 2.74, 'micah/showered': 1.59, 'micah/tuesday': 2.35, 'micah/hard': 2.32, 'micah/seeme': 2.17, 'micah/didgood': 1.04, 'micah/sorry': 2.38,
      'micah/tangled': 3.84, 'micah/hither': 1.44, 'micah/treat': 0.97, 'micah/hair': 2.35, 'micah/needit': 2.48, 'micah/years': 3.71, 'micah/watch': 3.19,
      'micah/tutu': 2.19, 'micah/count': 1.57, 'micah/turn': 2.64, 'micah/shine': 1.75, 'micah/offbeat': 2.25, 'micah/encore': 2.25, 'micah/photo': 2.04,
      'micah/goodboy': 1.67, 'micah/her_here': 1.93, 'micah/haw': 0.63, 'micah/hee_1': 0.47, 'micah/hee_2': 0.50, 'micah/heehaw': 1.65,
      'micah/grunt_1': 0.39, 'micah/grunt_2': 0.37, 'micah/grunt_3': 0.50, 'micah/grunt_4': 0.34, 'micah/grunt_5': 0.37, 'micah/hurt_1': 0.37, 'micah/hurt_2': 0.34,
      'micah/hurt_3': 0.44, 'micah/hurt_4': 0.57, 'micah/hurt_5': 0.50, 'micah/scream': 2.56, 'micah/snort': 0.81, 'micah/laugh': 1.59, 'micah/giggle': 2.17,
      'micah/pant': 3.76,
    },
    talk: { pause: 0.25, gap: 3 }, // between two lines, and between two conversations
    beaten: 3.1, // seconds in the room before the next scene
  },

  // One song per stage, in public/assets/music/. Times are seconds of the recording.
  // `loop` lists only the parts at full power, so the song never winds down in the middle of a fight. It plays
  // from `start` to the end of the first part, then the others, then the first again.
  // A new song needs a new file name: browsers keep the old file for an hour.
  music: {
    volume: 1.15, underVoice: 0.85, underLoudVoice: 0.48, ragedRate: 1.05,
    chud: { file: 'brazilian-phonk.mp3', start: 58.88, loop: [[59.5385, 78], [7.8462, 37.3846]], beat: 0.46154 },
    alpha: { file: 'gym-gr0za.mp3', start: 0, loop: [[8, 123.2]], beat: 0.4, beatAt: 8.04 },
    wolf: { file: 'phonk-aura.mp3', start: 48.505, loop: [[48.505, 86.22]], beat: 0.33674 },
    bestie: { file: 'bouncy.mp3', start: 10.468, loop: [[11.268, 49.668], [68.868, 120.068]], beat: 0.4 },
    // KJ's and Mi-Cuh's songs play from their first second, then only their loud parts go round
    lord: { file: 'tavern-phonk.mp3', start: 0, loop: [[32.977, 61.713], [76.081, 90.449], [97.633, 104.817]], beat: 0.449 },
    juggler: { file: 'carnivel-de-ferro.mp3', start: 0, loop: [[21.464, 46.272], [63.992, 92.344]], beat: 0.443 },
    donkey: { file: 'bate-pate-do-churrasco.mp3', start: 0, loop: [[15.094, 26.086], [29.75, 40.742], [44.406, 51.734], [73.718, 84.71], [88.374, 95.702]], beat: 0.458, beatAt: 15.114 },
    wheel: { file: 'pista-de-asfalto.mp3', start: 0, loop: [[14.12, 41.549], [55.263, 68.977]], beat: 0.428571, beatAt: 14.14 },
    couple: { file: 'tango-da-noiva.mp3', start: 0, loop: [[18.564, 43.932], [51.18, 65.676], [80.172, 98.292], [107.352, 114.6]], beat: 0.453, beatAt: 18.584 },
    recital: { file: 'rising-motif.mp3', start: 0, loop: [[14.773, 24.373], [27.573, 33.973], [46.773, 53.173]], beat: 0.4, beatAt: 14.793 },
    liberal: { file: 'cameron-boss-fight.mp3', start: 0, loop: [[15.824, 22.768], [48.808, 59.224], [62.696, 69.64], [83.528, 90.472], [106.096, 116.512], [119.984, 126.928]], beat: 0.434 },
    // `acts`: where his second and third act come in, in seconds of the arranged loop (see track.js): the biggest drops
    daddy: { file: 'daddy-cameron.mp3', start: 0, loop: [[36.74, 47.18], [50.66, 61.1], [64.58, 71.54], [78.5, 85.46], [99.38, 109.82], [144.62, 155.06], [158.54, 165.5]], beat: 0.435, acts: [0, 71.54, 81.98] },
    seal: { file: 'boss-fight-cleared.mp3', start: 0, loop: [[54.14, 61.58], [69.02, 76.46], [85.76, 93.2], [109.94, 128.54], [132.26, 139.7]], beat: 0.465 },
  },

  settings: { volume: 7, music: 7, shake: 10 }, // defaults, 0 to 10
};

// The story a stage belongs to
export const storyOf = (fight) => [CONFIG.kjStory, CONFIG.miStory, CONFIG.camStory].find((stages) => stages.includes(fight)) ?? CONFIG.story;
export const STAGES = [...CONFIG.story, ...CONFIG.kjStory, ...CONFIG.miStory, ...CONFIG.camStory];

export const TICK = 1 / CONFIG.sim.tickRate;
export const toTicks = (seconds) => Math.round(seconds * CONFIG.sim.tickRate);
