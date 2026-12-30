# Big update: shared design

The contract between the people building it. Names and fields here are fixed; numbers are starting points.
Read `docs/game-state.md` first. Tone: silly, affectionate, never mean. Hard but fair.

Rules for everything in the simulation: plain JSON in `world` (no functions, Maps, class instances, NaN, Infinity),
randomness only from `sim/random.js`, no hit-stop or time tricks in co-op, 1 to 4 players. The browser replays
`step` to hide network delay, so nothing may live outside `world`.

## New attacks: two of his own for each of Christian's stages

They get high weights, so each stage plays differently, and the shared ones (`mic`, `note`, `entrance`, `sandbags`)
get rarer: every stage keeps `mic` and at most two of the other shared ones.
All use `boss.attack = { name, phase: 'windup' | 'active' | ..., time, windup, ... }`.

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

### Fields for drawing

- `lag`: `boss.attack.x, y` is where he appears next, `index`, `hits`. `phase` `windup` = marker up at x, y, he is still at the old place; `active` = he is at x, y and swipes. Radius `CONFIG.boss.attacks.lag.radius`.
- `cans`: `world.cans = [{ id, from: {x,y}, to: {x,y}, x, y, time, air, radius }]`, x and y on the straight line; the drawing adds the arc.
- `world.puddles = [{ id, x, y, radius, time, life }]`, harmless but slow.
- `slam`: `world.cracks = [{ x, y, angle, length, halfWidth, time, warning, travel }]`. A marker during `warning`, then the crack runs from (x, y) to its end in `travel` seconds.
- `flex`: `index`, `pulses`, radius in config.
- `dig`: phases `windup` (sinking), `under` (`boss.x, y` is the mound, `boss.under` true), `rise` (marker circle at boss, `left` seconds until eruption), `active`. Radius in config.
- `moon`: `world.beams = [{ x, halfWidth, vx, time, warning }]`, full height of the arena. Harmless and faint during `warning`.
- `fans`: `world.fans = [{ id, x, y, vx, vy, time, state: 'out' | 'back' | 'reflected', angle }]`.
- `tea`: `boss.attack.angle` (first stream), `streams` (how many), `spin` (1 or -1); length and half width in config. Phase `windup` shows the streams faint, not moving.

## New things for players

- **Counter**: a last-moment dodge gives `p.counterTicks` (0.9 s). The next light attack in that time is a dash strike (`p.state = 'counter'`, uses `p.swing`): lunges to him, 55 damage, more stagger. Event `counter`.
- **Items**: one lies on the floor now and then: `world.item = null | { kind, x, y, time, life }`. Walk over it to pocket it (`p.item = kind`), **Q** (action `item`) uses it.
  - `pizza`: +30 health at once.
  - `preworkout`: `p.boost` seconds (6) of free stamina and 25% faster walking.
  - `airhorn`: he jumps out of his skin: ends his wind-up, short stun, +20 stagger. Cats run away. Does nothing to `fakeDeath`, `encore`, `kneel`.
- **High five**: two players who both bow (E) within 34 px of each other high-five: +12 health, +20 hype each, once per 12 s. Event `highFive`.
- A dead friend still comes first for E.

## Events

`lagBlink {x,y}`, `lagSwipe`, `canThrow`, `canBurst {x,y}`, `crackSlam`, `crackRun`, `flexPulse`, `flexHurt`, `digDown`,
`digErupt {x,y}`, `moonRise`, `beamPass`, `fanThrow`, `fanReflect {player}`, `fanHit`, `teaPour`, `counter {player}`,
`itemAppears {kind}`, `itemTaken {player, kind}`, `itemUsed {player, kind}`, `airhorn {player}`, `highFive {player, with}`.
All with x and y.

## Who owns which files

Nobody edits a file that isn't theirs. If you need something there, say so in your report.

| Who | Files |
|---|---|
| Gameplay | `public/src/sim/**`, `public/src/config.js` (not its `music`, `christian`, `voice` parts), `public/src/input/local-input.js`, `test/**` (not `test/online.test.js`, `test/effects.test.js`) |
| Art | `public/src/render/**` except `cutscenes.js` and `online-screens.js` |
| Cutscenes | `public/src/render/cutscenes.js`, new `public/src/render/scene-*.js`, `public/src/scenes.js` |
| Leader | everything else: audio, words, `main.js`, `net/`, `server/`, `docs/`, README, `config.js` parts `music`, `christian`, `voice` |
