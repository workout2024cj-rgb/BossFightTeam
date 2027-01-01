# Cameron: his fights and their state

What the simulation (`sim/cameron/`) tells the drawing, sound and menus, on top of [game-state.md](game-state.md).
His stages are `CONFIG.camStory`; the numbers are in `CONFIG.cam`. He uses the rules of a guest in `sim/guest.js`.
This is the final boss, and the hardest fight in the game. Every death must still feel like your own mistake:
orange can be parried, red must be dodged, the marker shows the exact shape (`sim/cameron/shapes.js`), and
nothing hits without one. There are no cutscenes yet. He gets faster (`enraged`) at half of a health bar.

## Liberal Femboy Cameron (`liberal`, a coffee shop on open mic night)
Learn to fight with less than you are used to.

| Attack | Colour | What happens |
|---|---|---|
| `twirl` | orange | Close. 2 to 3 spinning kicks, the last one sometimes held back |
| `signs` | orange | Throws protest signs that fly out and come back. A parry sends one into him |
| `cancel` | orange | A giant stamp comes down where you stand. Hit: one of `light`, `heavy`, `heal` is CANCELLED for some seconds (never roll or parry). Parried: HE is cancelled, and his next attack fizzles into a long stun |
| `latte` | red | Lobs iced coffees. Each lands in a marked circle and leaves a slippery puddle: you slide on it |
| `hottake` | red | Walls of speech bubbles cross the room with one gap each. Get to the gap |
| `left` | red | Far Left. Shows 3 to 4 arrows, then those halves of the room blow up in that order. Remember it |
| `megaphone` | red | Counts, then shouts a wide cone that pushes. Enraged: turns while shouting |
| `comments` | red | Below 40% only. His group chat rains down in marked circles, leaving safe gaps |

## Daddy Cameron (`daddy`, a marble temple in the clouds that is also a gym)
One fight in three acts, each with a health bar of its own (`world.cam.act` 1, 2, 3). Between acts he can't be hurt (`state: 'ascend'`), the floor is
cleared, everyone's heals come back with a little health, and a fallen friend gets up. Dying retries the act you reached:
`createWorld(ids, { boss: true, fight: 'daddy', act })` starts at act 1, 2 or 3 (read it from the last world's `cam.act`; `server/room.js` does the same online).

**Act 1, The Legend.** Alone, and barely trying. His abs block every sword from the front (`cam.abs: 'front'`, event `absBlock`), except while he is stunned or recovering.
Get behind him, or break his guard (`guardBroken` seconds) by sending a plate back.

**Act 2, The Boys.** He calls Christian, KJ and Mi-Cuh. Two fight while one rests and cheers. Each has a move from his own fight:
Christian `mic` (orange swing), KJ `cannon` (orange ball; a parry sends it to whoever you were looking at), Mi-Cuh `ride` (red dash on his Onewheel; it can end in Cameron too).
Two of them never strike at the same moment as each other or as him. A perfect dodge (counter, rush) cuts through his abs.
Knock one into Cameron (a heavy hit, a parry, or a ball sent back) and he is open. His abs block from everywhere until then. Knocked out, a boy is down for a while.

**Act 3, Final Form.** He glows, all of them fight, and his abs block only from the front. FULL FLEX: he counts three, two, one, and the blast fills the room except in the shadow
behind one of the boys. At zero health comes the group photo: the whole group poses on the beat and every pose must be parried or dodged in the order shown. Survive it, and one last heavy ends it.
Too slow: he gets up with a sliver of health and wants a shorter photo (`CONFIG.cam.attacks.photo`: 5, 4, then 3 poses). Nothing can hurt him during a photo (`boss.encore`).

| Attack | Colour | Acts | What happens |
|---|---|---|---|
| `reps` | orange | all | Close. 3 to 4 punches, then "one more rep": a late extra one |
| `plates` | orange | all | Rolls weight plates that bounce off a wall once. A parry sends one into his guard |
| `deadlift` | red | all | Slams a barbell: rings cross the room, with uneven gaps when angry |
| `charge` | red | all | Shoulder first in a straight line. A wall stuns him |
| `aura` | red | 1, 3 | You may look. Beams of light turn slowly round him, and sometimes change direction |
| `flexline` | red | 2, 3 | The eight pack: eight lanes of light leave his abs in two halves, one after the other |
| `spotme` | orange | 2, 3 | Throws one of the boys at you. A parry sends him back into Cameron |
| `fullflex` | red | 3 | See above |
| `photo` | both | 3, once | The group photo |

## State. Plain JSON, sent over the network
`world.fight` is `liberal | daddy`. `world.cam` is null in everyone else's fights, otherwise

| Field | What it is |
|---|---|
| `act` | 1 to 3 (`daddy`), always 1 in `liberal` |
| `shots` | `{ id, kind: 'sign' \| 'plate' \| 'ball', x, y, vx, vy, radius, state: 'out' \| 'back' \| 'reflected', by, time }` |
| `cups` | lobbed coffees: `{ id, from, to, time, air, radius }` |
| `slicks` | puddles: `{ id, x, y, radius, time, life }` |
| `walls` | speech bubbles: `{ id, x, y, w, h, vx, vy, gap: { from, to }, axis: 'x' \| 'y', time }` |
| `comments` | `{ id, x, y, radius, time, fuse }` |
| `cancelled` | `{ [playerId]: { move: 'light' \| 'heavy' \| 'heal', left } }` seconds |
| `boys` | act 2 and 3: `{ id: 'christian' \| 'kj' \| 'micah', x, y, facing, hp, maxHp, state, time, move, angle, phase }`, `state` one of `arrive, cheer, roam, windup, act, recover, thrown, launched, down, pose` |
| `guardBroken` | seconds his abs stay open |
| `poses` | the group photo: `{ steps: ['parry' \| 'dodge', ...], index, phase: 'show' \| 'go' }` or null |

`world.boss.maxHp` is that of the current act. Events of his own: `absBlock {x,y,angle}`, `guardBreak`, `actOver {act}`, `actStart {act}`, `boyAttack {boy,name}`,
`boyHit {boy,damage}`, `boyLaunched {boy}`, `boyCrash {boy}` (into Cameron), `boyDown {boy}`, `boyUp {boy}`, `flexCount {left}`, `fullFlex`, `posesStart`, `pose {step,index}`, `poseGo {step,index}`,
`finalBow`, `cancelStamp`, `cancelled {player,move}`, `uncancelled {player,move}`, `heCancelled`, `camThrow {kind}`, `camReflect {kind}`, `camShotHit {kind}`, `camShotLand {kind}`, `cupLand`,
`slip {player}`, `wallStart`, `arrow {side}`, `halfBoom {side}`, `megaphoneCount {left}`, `megaphoneShout`, `commentDrop`, `commentLand`, `deadliftSlam`, `auraOn`, `auraTurn`, `eightPack`, `boyThrown {boy}`.
And: `noMove {player,move}` (pressed a cancelled move), `fizzle {name}` (his attack after a parried stamp), `boyAct {boy,name,angle}` (the blow itself, after `boyAttack`),
`boySwap {boy}` (his turn to fight), `plateBounce`, `oneMoreRep`, `chargeStarts`. `camThrow` and the other shot events have `kind` `sign | plate | ball` (`camThrow` also `cup`).

More fields: `world.cam.abs` is `null | 'front' | 'all'`: what his abs block at this moment (`boss.facing` is the front, half angle `CONFIG.cam.abs.guard`).
`slicks[].on` are the ids of those sliding on it, `boyIn` and `rotateIn` seconds until the boys' next move and next swap, `photos` how many group photos there were.
`world.cam.fizzle` is true while HE is cancelled: his next attack goes wrong (event `fizzle`).

### Fields of `world.boss.attack`, next to `name`, `phase` (`windup | active` unless noted), `time` and `windup`
| Attack | Fields |
|---|---|
| `twirl` | `index` (which kick), `hits`, `held` (this one is the late one) |
| `signs`, `plates` | `angle` (where the next one goes), `thrown`, `count`; signs also `reach` (length of its flight) |
| `cancel` | `x`, `y` (the stamp's spot), `index`, `stamps` |
| `latte`, `comments` | `thrown` / `wave` |
| `hottake` | `thrown`, `count` |
| `left` | `phase` `show` (then `shown` = the arrow on show, -1 before the first, `arrows.length` after the last), `windup`, `active`; `arrows` (`left right up down`), `index` |
| `megaphone` | `angle`, `count` (3, 2, 1, 0) |
| `reps` | `angle`, `index`, `hits`, `late` (one more rep) |
| `deadlift` | `index`, `slams` |
| `charge` | `angle`, `left` (pixels), `locked`, `index`, `runs` |
| `aura` | `beam` (angle of the first beam), `arms`, `spin` (1 or -1), `turning` (seconds until it changes direction, or null) |
| `flexline` | `angle`, `half` (0, 1, 2), `halves` |
| `spotme` | `boy` (id), `angle`, `left` |
| `fullflex` | `phase` `windup` (gathering and counting, `left` beats to go: 3, 2, 1) then `active` |
| `photo` | `phase` `gather`, `show`, `ready`, `windup`, `active`. The poses are in `world.cam.poses` |

`boss.state` of his own: `ascend` (between two acts, `boss.wait` seconds long) and `bow` (after the photo: one heavy ends it).

Boys: `move` is `mic | cannon | ride`, `time` seconds in this state, `angle` where he aims or flies, `left` how far the ride goes, `prey` a player id.

## Shapes: `sim/cameron/shapes.js`
All pure. A shape is one of those in `sim/geometry.js`; new there: `{ kind: 'box', x, y, halfWidth, halfHeight }`, x and y are its middle.

**`dangers(world)`** is the easy way: a list of everything that has to be marked right now,
`{ id, name, shape, color: 'orange' | 'red', left, total, by, thrown }`. `left` is real seconds until it hurts (0 while it does), `total` how long
that was at first, so the fill is `1 - left / total`. `by` is `cameron`, a boy's id, `cup` or `comment`. `thrown: true`: a preview of where something will fly.
Shots, speech bubbles and rings are already moving and are not in it.

| Function | Shape |
|---|---|
| `twirlSpot(boss)` | circle |
| `stampSpot(boss)` | circle |
| `signLane(from, angle, length)` | lane |
| `cupSpot(cup)`, `commentSpot(comment)` | circle |
| `wallParts(wall)` | array of boxes, either side of the gap (`gap.from`, `gap.to` in room coordinates: y for `axis: 'x'`, x for `axis: 'y'`; `x, y` is the wall's top left corner) |
| `halfBox(side)` | box: `left right up down` half of the room |
| `shoutCone(boss)` | arc |
| `repArc(boss)` | arc |
| `plateLanes(from, angle)` | `[lane, lane]`: to the wall and on after the bounce |
| `chargeLane(boss)` | lane |
| `auraBeams(boss)` | array of lanes |
| `flexLanes(boss, half)` | array of 4 lanes |
| `spotLane(world)` | lane, from him or from the boy who is flying |
| `shadowOf(boss, boy)`, `shadows(world)`, `inShadow(world, point)` | the safe lanes during `fullflex`; feet decide |
| `isStanding(boy)` | does he cast one |
| `boyArc(boy)`, `boyLane(boy)`, `ballLane(boy)` | `mic`, `ride`, `cannon` |
| `roomBox()` | the whole floor: `fullflex` and the photo |
