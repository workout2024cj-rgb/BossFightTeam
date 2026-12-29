# BossFightTeam

A very hard, souls-like, top-down 2D boss fight. Plain JavaScript, HTML5 canvas, no dependencies.

```bash
npm start
```

Then open http://localhost:3000. Set `PORT` to use another port. `npm test` runs the simulation tests.

## Layout

| Path | What it holds |
|---|---|
| `server.js` | Static file server. Serves `public/` and nothing else |
| `public/src/config.js` | Every tunable number |
| `public/src/sim/` | Game rules at a fixed 60 Hz. No DOM or canvas, so it also runs in Node |
| `public/src/input/` | Turns keyboard and mouse into input messages for the simulation |
| `public/src/render/` | Draws the simulation's state at 480x270 |
| `public/src/main.js` | Connects the three and runs the clock |

The simulation is `step(world, inputs)`, where `inputs` maps a player id to a plain JSON message.
Nothing in `sim/` reads the keyboard, the clock or the screen.
