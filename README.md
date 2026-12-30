# BossFightTeam

A very hard, souls-like, top-down 2D boss fight. You go down to a basement at 3:47 AM to fight Christian, who comes back four times: the Chud, the Alpha, the werewolf and your best friend. Dying retries the current stage, and the title screen can jump to any of them. Cameron's one-man show is a second fight on the title screen. Alone, or online with up to 4 players. Plain JavaScript and HTML5 canvas; the server's only dependency is `ws`.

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
| `tools/phonk.py` | Composes the Chud stage's song |
| `server.js` | Serves `public/` and nothing else, and starts the online games |
| `server/` | Online games: `online.js` connects players to rooms, `room.js` runs one game |
| `public/src/net/` | The browser's side of an online game |
| `public/src/config.js` | Every tunable number |
| `public/src/sim/` | Game rules at a fixed 60 Hz. No DOM or canvas, so it also runs in Node |
| `public/src/input/` | Turns keyboard and mouse into input messages for the simulation |
| `public/src/render/` | Draws the simulation's state at 480x270 |
| `public/src/audio/` | Voice clips, music and recorded sound effects (`effects.js` says which file plays when) |
| `public/src/main.js` | Connects them, runs the clock and switches screens |
| `public/src/scripts.js` | Everything said and written, by fight: `lines.js` is Cameron's, `*-lines.js` one per Christian (spoken conversations, written lines and his stream chat) |
| `public/src/conversation.js` | Decides which line is spoken when, one at a time |
| `public/src/scenes.js` | Cutscene timing. The pictures are in `render/cutscenes.js` |
| `docs/game-state.md` | What the simulation tells the drawing, sound and menus |
| `test/bot.js` | A bot that plays whole fights, used to check the difficulty |

The simulation is `step(world, inputs)`, where `inputs` maps a player id to a plain JSON message.
Nothing in `sim/` reads the keyboard, the clock or the screen.

## Playing online

One player makes a game and shares its 4 letter code or invite link. The host starts it. Scenes are skipped when
everyone votes to. A fallen player can be revived with E; when all are down, the team starts again from stage 1.
Numbers are in `CONFIG.coop`.

The server runs the simulation and decides everything. Each browser runs the same simulation slightly ahead of the
server, so key presses act at once and arrive in time for the tick they were made on. Updates from the server
(20 a second, only what changed) correct it. `CONFIG.net` holds the timing. Games live in memory: a restart or a new
deploy ends them.

## Voice clips

They live in `public/assets/voice/`. `CONFIG.voice` in `config.js` says which of Cameron's clips goes with which attack.
`CONFIG.christian` holds Christian's clips. The knight has no voice, only subtitles. `CONFIG.music` has one song per stage, with loop points in seconds.

## Debug mode

Press backtick during the fight. It shows hitboxes and enables these keys:

| Key | Effect |
|---|---|
| I | Invincibility on or off |
| 1 to 6 | Choose the boss's next attack, in the order of `CONFIG.boss.attacks` |
| 9 | Drop him to 40% health |

## Deploy to Render

`render.yaml` holds the settings. In Render, choose New, then Blueprint, and pick this repository and branch. Run a single instance: friends must
reach the same server to find each other's game.
