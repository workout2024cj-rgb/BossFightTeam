# BossFightTeam

A very hard, souls-like, top-down 2D boss fight. You go down to a basement at 3:47 AM to fight Christian, who comes back four times: the Chud, the Alpha, the werewolf and your best friend, who works at a maid cafe. Or fight KJ Lark, who has three careers: Lord Lark on his castle, the Amazing Lark in his circus, and a Navy SEAL with a shark. Or fight Mi-Cuh: a donkey, a onewheeler, half of a couple and a ballerina. Or the final boss, Cameron: a liberal femboy with a stamp, then Daddy Cameron, whose last fight has three acts and brings back the other three. Dying retries the current stage (with Daddy Cameron, the act you reached), and the title screen can jump to any of them. Alone, or online with up to 4 players. Plain JavaScript and HTML5 canvas; the server's only dependency is `ws`.

```bash
npm install
```

```bash
npm start
```

Then open http://localhost:3000. Set `PORT` to use another port. `npm test` runs the simulation tests.

## Layout

| Path | What it holds |
|---|---|
| `server.js` | Serves `public/` and nothing else, and starts the online games |
| `server/` | Online games: `online.js` connects players to rooms, `room.js` runs one game |
| `public/src/net/` | The browser's side of an online game |
| `public/src/config.js` | Every tunable number |
| `public/src/sim/` | Game rules at a fixed 60 Hz. No DOM or canvas, so it also runs in Node |
| `public/src/input/` | Turns keyboard and mouse into input messages for the simulation |
| `public/src/render/` | Draws the simulation's state at 480x270 |
| `public/src/audio/` | Voice clips, music and recorded sound effects (`effects.js` says which file plays when) |
| `public/src/main.js` | Connects them, runs the clock and switches screens |
| `public/src/scripts.js` | Everything said and written, by fight: one `*-lines.js` per stage (spoken conversations, written lines and his stream chat) |
| `public/src/conversation.js` | Decides which line is spoken when, one at a time |
| `public/src/scenes.js` | Cutscene timing. The pictures are in `render/cutscenes.js` and `render/scene-*.js` |
| `docs/game-state.md` | What the simulation tells the drawing, sound and menus |
| `docs/kj-lark.md` | The same, for what is only in KJ Lark's fights (`sim/kj/`) |
| `docs/mi-cuh.md` | The same, for Mi-Cuh's fights (`sim/micah/`) |
| `docs/cameron.md` | The same, for Cameron's fights (`sim/cameron/`), which have no cutscenes yet |
| `test/bot.js`, `test/kj-bot.js`, `test/micah-bot.js`, `test/cameron-bot.js` | Bots that play whole fights, used to check the difficulty |

The simulation is `step(world, inputs)`, where `inputs` maps a player id to a plain JSON message.
Nothing in `sim/` reads the keyboard, the clock or the screen.

## Playing online

One player makes a game and shares its 4 letter code or invite link. The host starts it. Scenes are skipped when
everyone votes to. A fallen player can be revived with E; when all are down, the team starts again from that boss's first stage (Mi-Cuh's and Cameron's from the one they reached).
Numbers are in `CONFIG.coop`.

The server runs the simulation and decides everything. Each browser runs the same simulation slightly ahead of the
server, so key presses act at once and arrive in time for the tick they were made on. Updates from the server
(20 a second, only what changed) correct it. `CONFIG.net` holds the timing. Games live in memory: a restart or a new
deploy ends them.

## Voice clips

They live in `public/assets/voice/`. `CONFIG.christian` in `config.js` says which clip goes with which attack, and how long each one lasts. The knight never says a word. The lines of KJ Lark, of Mi-Cuh's girlfriend and of Cameron's fights are only written until they record them (`unspoken` in `script-parts.js`). `CONFIG.music` has one song per stage, with loop points in seconds.

## Debug mode

Press backtick during the fight. It shows hitboxes and enables these keys:

| Key | Effect |
|---|---|
| I | Invincibility on or off |
| 1 to 8 | Choose the boss's next attack, in the order of `CONFIG.boss.attacks` or `CONFIG.kj.attacks` |
| 9 | Drop him to 40% health |

## Deploy to Render

`render.yaml` holds the settings. In Render, choose New, then Blueprint, and pick this repository and branch. Run a single instance: friends must
reach the same server to find each other's game.
