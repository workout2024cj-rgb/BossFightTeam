# KJ Lark: the plan

A second boss with a story of his own: `lord` -> `juggler` -> `seal`. Christian's four stages must not change.
KJ may be young: clean jokes only, never mean, no innuendo. The knight never speaks and has no subtitles.
Reference photos are never committed or served.

## Who owns what
| Owner | Files |
|---|---|
| Gameplay | `public/src/sim/**`, `test/**` except the music and scene tests, the `kj` part of `config.js` |
| Art | `public/src/render/**`, except the menus below |
| Leader | the menus (`render/screens.js`, `title-screen.js`, `online-screens.js`, `result-screens.js`, `subtitles.js`), and everything else: `main.js`, `scenes.js`, `kj-scenes.js`, `*-lines.js`, `scripts.js`, `audio/**`, `server/**`, the rest of `config.js`, assets, docs |

Need a change in someone else's file? Say so in your report, or message the leader. Don't edit it.

## The fights
**Lord Lark** (medieval, smug, tiny). He stands on his balcony and can't be reached with a sword. Castle cannons fire at
players (orange, parry sends the ball back), and little minions attack (one hit each). Parried cannonballs, or sword hits on the
cracked wall under the balcony, break the wall. Broken: he falls ("this isn't part of the plan!"), lies dizzy, and is
open to the sword. Then he climbs back up and the wall is patched. At 40% health he comes down for good on stilts: kicks (orange), stomps and
sweeps (red). A full stagger bar topples him: TIMBER.

**The Amazing Lark** (circus). Juggles and throws balls that bounce off the walls. A parry sends one back at him. Rides a giant ball
as a charge. At 25% health Santa brings him a keyboard (`santa`, a full-screen scene). After it he plays at the back
wall, out of reach of the sword. Balls bounce off the keys, in time, and around the room. Only balls sent back hurt him.

**Petty Officer Lark** (beach, buzz cut). Nothing hurts him. Gel blasters lie about: walk over one to take it, and left click fires.
Gel fills his stagger bar. Full: he kneels, and now the sword works. Attacks: gel rifle burst (orange, parry sends it back),
grenades (red), tackle (orange), push-up shockwave (red), and KJ SHARK, GO!: a shark launches down a marked lane (red), hits
whoever is in it, then flops about and wriggles off screen.

## State. Plain JSON, sent over the network
`world.fight` is `lord | juggler | seal`. `world.kj` is null in Christian's fights, otherwise:

```js
kj: {
  wall: { hp, maxHp, broken },            // lord. Drawn at WEAK_WALL (kj-stages.js); hittable from the floor just below it
  minions: [{ id, x, y, state, time, facing, dead }], // state: run | aim (orange warning) | stab | rest | flee
  shots: [{ id, kind, x, y, vx, vy, radius, height, state, time, life, color, done }],
      // kind: cannonball | ball | note | gel (his). state: out | reflected. height: pixels above the floor, for drawing.
      // color: 0-4, which juggling ball. Every shot can be parried.
  cannons: [{ index, time, windup, angle, x, y }],    // about to fire, aimed at x, y. index into CANNONS (kj-stages.js)
  gels: [{ id, x, y, vx, vy, player }],               // fired by a player, harmless to players
  blasters: [{ id, x, y, time, life }],               // on the floor
  grenades: [{ id, from, to, x, y, time, air, fuse, radius }], // in the air until `air`, bursts at air + fuse
  shark: null | { x, y, angle, time, state, length, halfWidth }, // state: warn | charge | flop | gone; the lane starts at from: { x, y }
  keys: [{ index, time, warning }],       // piano: strips of the floor about to be struck, index 0-7 from left to right
}
```
`world.rings` is shared with Christian's shockwave (stomp, push-ups). Players get `gel`: shots left in the blaster, 0 without one.

`world.boss` has everything Christian's has (x, y, facing, hp, maxHp, state, time, attack { name, phase: 'windup' | 'active', time, windup, angle, ... },
stagger, drama, enraged, stunned, criticalReady), and:
- `perched`: on the balcony or behind the keyboard, out of the sword's reach
- `stilts`: on them
- `piano`: has the keyboard
- `armored`: the sword bounces off (seal, unless he kneels)
- `air`: height above the floor while he falls, climbs or leaps, in pixels

States: `perch | fall | downed | climb | mount` (getting on the stilts) `| stalk | approach | attack | recover | kneel | taunt | santa | dead`.

Attacks, `boss.attack.name`: lord `cannons, minions, kick, stomp, sweep`; juggler `throw, five, ride, pins, piano, scale`; seal `rifle, grenades, tackle, pushups, shark`.
Each has `{ label, color, windup, ... }` in `CONFIG.kj.attacks`.

## Events, on top of the usual ones
`attack, bossHit, parry, hurt, death, staggered, enraged, victory, ring, bossSwing` keep their meaning.
`cannonFire, cannonLand, shotReflect, shotHit` (his own shot hit him), `wallHit { broken }, lordFalls, lordLands, lordClimbs, minionSpawn, minionAim, minionStab, minionDeath,
stiltsOn, stiltStomp, timber, ballThrow, ballBounce, rideLaunch, pinLand, santa, santaOver { skipped }, pianoNote { index }, keyStrike { index },
rifleFire, grenadeThrow, grenadeBounce, grenadeBurst, sharkGo, sharkLaunch, sharkFlop, sharkGone, blasterAppears, blasterTaken, gelFire, gelHit, gelEmpty, swordBounces`.
All with x and y. Gameplay may add events: list them in the report.

## Scenes (`kj-scenes.js`)
`lordIntro, toJuggler, kjSanta, toSeal, kjEnding`. Each is painted by a function `(ctx, t, scene, line)` in `PAINT`, `render/cutscenes.js`.
`kjSanta` plays during the fight: while `boss.state === 'santa'`, `boss.time` is its clock, and `CONFIG.kj.santa.time` its length. Nobody can be hurt. E skips.
