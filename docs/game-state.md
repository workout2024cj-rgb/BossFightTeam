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
| `note` | Burp | Leg day | Howl | Iced coffee |
| `entrance` | Gaming chair | Barbell | On all fours | Runway walk |
| `sandbags` | Laundry | Plates | | Mimosas |
| Only here | `bingus` | `protein` | `pounce`, the ball | `photo` |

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
