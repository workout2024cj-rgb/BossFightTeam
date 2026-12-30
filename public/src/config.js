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
  },
  story: ['chud', 'alpha', 'wolf', 'bestie'], // Christian's stages, in order
  kjStory: ['lord', 'juggler', 'seal'], // KJ Lark's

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
    // Shouted with the wind-up, one of the list at random. Repeats make one likelier.
    attacks: {
      chud: { mic: ['chud/ratioed', 'chud/grunt_8', 'chud/grunt_8'], note: ['chud/hydration'], entrance: ['chud/chair'], lag: ['chud/lag', 'chud/grunt_8'], cans: ['chud/hydration', 'chud/grunt_4'] },
      alpha: { mic: ['chud/grunt_8', 'chud/grunt_4'], entrance: ['alpha/spot'], sandbags: ['chud/cry_1'], protein: ['alpha/protein'], slam: ['alpha/legday', 'chud/cry_1'], flex: ['alpha/stayhard', 'chud/grunt_8'] },
      wolf: { mic: ['wolf/growl'], note: ['wolf/howl'], entrance: ['wolf/growl'], pounce: ['wolf/tear', 'wolf/growl'], dig: ['wolf/growl', 'chud/grunt_4'], moon: ['wolf/howl'] },
      bestie: { mic: ['maid/order', 'maid/grunt_2', 'maid/grunt_5'], note: ['maid/coffee'], entrance: ['maid/table'], photo: ['bestie/photo'], fans: ['maid/omelette', 'maid/omelette', 'maid/grunt_1'], tea: ['maid/grunt_3', 'maid/grunt_4', 'maid/grunt_5'] },
    },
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
    },
    talk: { pause: 0.25, gap: 3 }, // between two lines, and between two conversations
    beaten: 3.1, // seconds in the room before the next scene
  },

  // One song per stage, in public/assets/music/. Times are seconds of the recording.
  // `loop` lists only the parts at full power, so the song never winds down in the middle of a fight. It plays
  // from `start` to the end of the first part, then the others, then the first again.
  // A new song needs a new file name: browsers keep the old file for an hour.
  music: {
    volume: 1.15, underVoice: 0.85, ragedRate: 1.05,
    chud: { file: 'brazilian-phonk.mp3', start: 58.88, loop: [[59.5385, 78], [7.8462, 37.3846]], beat: 0.46154 },
    alpha: { file: 'gym-gr0za.mp3', start: 0, loop: [[8, 123.2]], beat: 0.4, beatAt: 8.04 },
    wolf: { file: 'phonk-aura.mp3', start: 48.505, loop: [[48.505, 86.22]], beat: 0.33674 },
    bestie: { file: 'bouncy.mp3', start: 10.468, loop: [[11.268, 49.668], [68.868, 120.068]], beat: 0.4 },
    // KJ's songs play from their first second, then only their loud parts go round
    lord: { file: 'tavern-phonk.mp3', start: 0, loop: [[32.977, 61.713], [76.081, 90.449], [97.633, 104.817]], beat: 0.449 },
    juggler: { file: 'carnivel-de-ferro.mp3', start: 0, loop: [[21.464, 46.272], [63.992, 92.344]], beat: 0.443 },
    seal: { file: 'boss-fight-cleared.mp3', start: 0, loop: [[54.14, 61.58], [69.02, 76.46], [85.76, 93.2], [109.94, 128.54], [132.26, 139.7]], beat: 0.465 },
  },

  settings: { volume: 7, music: 7, shake: 10 }, // defaults, 0 to 10
};

// The story a stage belongs to
export const storyOf = (fight) => (CONFIG.kjStory.includes(fight) ? CONFIG.kjStory : CONFIG.story);
export const STAGES = [...CONFIG.story, ...CONFIG.kjStory];

export const TICK = 1 / CONFIG.sim.tickRate;
export const toTicks = (seconds) => Math.round(seconds * CONFIG.sim.tickRate);
