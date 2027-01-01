# Cameron: his fights and their state

What the simulation (`sim/cameron/`) tells the drawing, sound and menus, on top of [game-state.md](game-state.md).
His stages are `CONFIG.camStory`; the numbers are in `CONFIG.cam`. He uses the rules of a guest in `sim/guest.js`.
This is the final boss, and the hardest fight in the game. Every death must still feel like your own mistake:
orange can be parried, red must be dodged, the marker shows the exact shape (`sim/cameron/shapes.js`), and
nothing hits without one. There are no cutscenes yet.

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
cleared and everyone's heals come back. Dying retries the act you reached.

**Act 1, The Legend.** Alone, and barely trying. His abs block every sword from the front (`abs: true`, event `absBlock`), except while he is stunned or recovering.
Get behind him, or break his guard (`guardBroken` seconds) by sending a plate back.

**Act 2, The Boys.** He calls Christian, KJ and Mi-Cuh. Two fight while one rests and cheers. Each has a move from his own fight:
Christian `mic` (orange swing), KJ `cannon` (orange ball, can be sent back at anyone), Mi-Cuh `ride` (red dash on his Onewheel).
Knock one into Cameron (a heavy hit, a parry, or a ball sent back) and he is open. His abs block from everywhere until then. Knocked out, a boy is down for a while.

**Act 3, Final Form.** He glows, all of them fight, and his abs block only from the front. FULL FLEX: he counts three, two, one, and the blast fills the room except in the shadow
behind one of the boys. At zero health comes the group photo: the whole group poses on the beat and every pose must be parried or dodged in the order shown. Survive it, and one last heavy ends it.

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
