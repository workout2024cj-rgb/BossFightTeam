# Game state: what the simulation tells everyone else

Rendering, sound and menus only read this. They never change it. Rules live in `public/src/sim/`.

**Setting:** a school theatre stage, with a live audience along the front edge. The boss is
Drama King Cameron, a theatre kid who treats the fight as his one-man show.

**Fights:** `world.fight` is `cameron`, or one of Christian's stages: `chud`, `alpha`, `wolf`, `bestie` (see
`CONFIG.fights` for who uses which attack). They share rules and names; the look, sound and words differ. Each stage
is a world of its own, with a cutscene in between. Only Cameron has the Monologue, the fake death and the encore.

| | `chud` | `alpha` | `wolf` | `bestie` |
|---|---|---|---|---|
| Place | Basement | Gym | Woods behind the gym | Rooftop brunch |
| `mic` | Controller | Dumbbell | Claws | Tote bag |
| `note` | Burp | | Howl | Iced coffee |
| `entrance` | Gaming chair | Barbell | On all fours | Runway walk |
| `sandbags` | | Plates | | |
| Only here | `bingus`, `lag`, `cans` | `protein`, `slam`, `flex` | `pounce`, `dig`, `moon`, the ball | `photo`, `fans`, `tea` |

## Boss (`world.boss`)

`state`: `stalk | approach | attack | recover | kneel | taunt | fetch | fakeDeath | encore | dead`

- `enraged`: Act II, below 40% health (costume change). `encore`: Act III, after the fake death.
- `drama` 0 to 100 and `divaTime` (seconds left of Diva Mode).
- `fakeDeath`: health hit 0 for the first time. He dies very slowly and very badly. Can't be hurt. `time` counts up.
- `encore`: he springs up and bows, still invulnerable, then fights on with some health back.
- `attack`: `{ name, phase, time, windup, ... }` or null.

| `attack.name` | Label | Colour | Phases and extra fields |
|---|---|---|---|
| `mic` | Mic Swing | orange | `windup`, `active`; `angle`, `index` (which swing), `hits` |
| `bingus` | Bingus | orange | `windup`. Hairless cats in ruffs, his understudies |
| `note` | The High Note | red | `windup`, `second` (Act II and later; `gap`). Shockwaves are `world.rings` |
| `entrance` | Grand Entrance | red | `windup`, `active`; `angle`, `left`, `locked`. Rides a wheeled throne |
| `sandbags` | Sandbags | red | `windup`, `active`. He yanks a rope; bags are `world.sandbags` |
| `monologue` | The Monologue | red | `windup`, `active`. Safe spot is `world.spotlight` |
| `protein` | Protein | green | `windup`. Harmless. Enough damage (`offence`) spills it and stuns him; otherwise he heals |
| `pounce` | Pounce | red | `windup`, `active`; `x`, `y` (where he lands), `index`, `leaps` |
| `photo` | Group Photo | red | `windup`, `active`. Only inside `world.frame` is safe |

### Attacks with their own files, `sim/stages/`

| Stage | Name | Label | Colour | What happens |
|---|---|---|---|---|
| chud | `lag` | Lag Spike | orange | He freezes and stutters, then teleports beside the target and swipes all round him (circle). 3 times, 4 enraged. Each blink shows where he will appear before he does. Parryable |
| chud | `cans` | Energy Drinks | red | Lobs 5 cans, one after another. Each bursts in a marked circle and leaves a sticky puddle that slows walking for a few seconds |
| alpha | `slam` | Deadlift | red | Slams the barbell. Cracks race out in a fan of 5 lanes, then again between the first ones. Stand between them |
| alpha | `flex` | Flex | orange | Big circle round him pulses 2 times (3 enraged), sometimes with a held pose to bait early parries. A parry hurts his feelings: extra stagger |
| wolf | `dig` | Dig | red | Dives underground (can't be hit), a mound chases the target, stops, erupts in a circle. 2 times, 3 enraged. Dizzy after the last |
| wolf | `moon` | Moonbeams | red | He howls. Vertical beams of moonlight sweep across the floor with gaps to stand in |
| bestie | `fans` | Fan Throw | orange | 3 fans fly out and curve back to him. A parried one flies back and hits him for damage and stagger |
| bestie | `tea` | Spill the Tea | red | Spins pouring tea in 2 opposite streams (3 enraged) that sweep round like clock hands. Walk with them or roll through |

- `lag`: `boss.attack.x, y` is where he appears next, `index`, `hits`. `phase` `windup` = marker up at x, y, he is still at the old place; `active` = he is at x, y and swipes. Radius `CONFIG.boss.attacks.lag.radius`.
- `cans`: `world.cans = [{ id, from: {x,y}, to: {x,y}, x, y, time, air, radius }]`, x and y on the straight line; the drawing adds the arc.
- `world.puddles = [{ id, x, y, radius, time, life }]`, harmless but slow.
- `slam`: `world.cracks = [{ x, y, angle, length, halfWidth, time, warning, travel }]`. A marker during `warning`, then the crack runs from (x, y) to its end in `travel` seconds.
- `flex`: `index`, `pulses`, radius in config.
- `dig`: phases `windup` (sinking), `under` (`boss.x, y` is the mound, `boss.under` true), `rise` (marker circle at boss, `left` seconds until eruption), `active`. Radius in config.
- `moon`: `world.beams = [{ x, halfWidth, vx, time, warning }]`, full height of the arena. Harmless and faint during `warning`.
- `fans`: `world.fans = [{ id, x, y, vx, vy, time, state: 'out' | 'back' | 'reflected', angle }]`.
- `tea`: `boss.attack.angle` (first stream), `streams` (how many), `spin` (1 or -1); length and half width in config. Phase `windup` shows the streams faint, not moving.

`sim/attacks.js` exports the exact shape of each hit; markers are drawn from those.

## World

- `cats`, `rings`, `sandbags` (`{ x, y, radius, time }`): see `sim/attacks.js` and `sim/cats.js`.
- `spotlight`: null or `{ x, y, radius, time, windup, duration }`. Exists for the whole Monologue. The light
  drifts; standing outside it during `active` hurts. Everything outside it is the danger zone.
- `frame`: null or `{ x, y, progress }`, the safe box of a Group Photo. Its size is in the config.
- `ball`: null, or the werewolf's tennis ball: `{ state, x, y, time }` with `gone | lying | flying | landed`. Walking over
  it throws it. He runs after it (`fetch`), then sits (`boss.sitting`, `stunned`) until he remembers you.
- `roses`: `[{ id, x, y, time, life }]`. Lands at `time` 0.5, can be picked up from then, gone at `life`.

## Player additions

- `hype` 0 to 100. Full means a standing ovation: the crowd throws roses.
- New action `bow` (E key), new state `bow`. Leaves you open; pays in hype when done near Cameron.

- `slot` 0 to 3: the player's colour. State `revive` with `reviving`, the friend's id: lasts `CONFIG.coop.revive.duration`.

- **Counter**: a last-moment dodge gives `p.counterTicks` (0.9 s). The next light attack in that time is a dash strike (`p.state = 'counter'`, uses `p.swing`): lunges to him, 55 damage, more stagger. Event `counter`.
- **Items**: one lies on the floor now and then: `world.item = null | { kind, x, y, time, life }`. Walk over it to pocket it (`p.item = kind`), **Q** (action `item`) uses it.
  - `pizza`: +30 health at once.
  - `preworkout`: `p.boost` seconds (6) of free stamina and 25% faster walking.
  - `airhorn`: he jumps out of his skin: ends his wind-up, short stun, +20 stagger. Cats run away. Does nothing to `fakeDeath`, `encore`, `kneel`.
- **High five**: two players who both bow (E) within 34 px of each other high-five: +12 health, +20 hype each, once per 12 s. Event `highFive`.

Together (`world.coop`), a `dead` player is only down. `world.toughness` multiplies the boss's health, and
`boss.targetId` is who he is after.

## Events (`world.events`, one tick only)

Existing: `attack {name,color}`, `bossSwing`, `entranceLaunch`, `wallSlam`, `ring`, `sandbagDrop`, `sandbagLand`,
`catSpawn`, `catAim`, `catLeap`, `catDeath`, `bossHit {damage,heavy,critical}`, `parry`, `lastMomentDodge`,
`hurt`, `death`, `staggered`, `divaMode`, `enraged`, `victory`, and the player's own (`roll`, `swing`,
`heavySwing`, `chargeStart`, `fullyCharged`, `parryStart`, `healStart`, `healed`, `noStamina`).

New, all with `x`, `y`:

| Event | When |
|---|---|
| `monologueInterrupted` | The player did enough damage mid-speech. He is stunned and offended |
| `monologueFinished` | He got to the end |
| `fakeDeath`, `encore` | See above |
| `bow` / `bowPaid {hype}` | The player starts a bow / it succeeded near Cameron |
| `ovation` | Hype filled up |
| `roseLand`, `rosePickup {heal}` | |
| `proteinSpilled`, `proteinDrunk {heal}` | See `protein` |
| `pounceLeap`, `pounceLand`, `photoFlash` | |
| `ballAppears`, `ballThrown`, `ballFetched` | See `ball` |
| `reviveStart`, `revived {by}` | A friend starts picking someone up / they are back |
| `outOfLight` | A player took damage outside the spotlight |

Placeholder values may be missing while a feature is being built, so readers must cope with `null` and empty arrays.

From the stages' own attacks, items and friends: `lagBlink {x,y}`, `lagSwipe`, `canThrow`, `canBurst {x,y}`, `crackSlam`, `crackRun`, `flexPulse`, `flexHurt`, `digDown`,
`digErupt {x,y}`, `moonRise`, `beamPass`, `fanThrow`, `fanReflect {player}`, `fanHit`, `teaPour`, `counter {player}`,
`itemAppears {kind}`, `itemTaken {player, kind}`, `itemUsed {player, kind}`, `airhorn {player}`, `highFive {player, with}`.
All with x and y.
