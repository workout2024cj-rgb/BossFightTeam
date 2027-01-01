# Who changes what (while Cameron is being built)

| Who | Files |
|---|---|
| Gameplay | `public/src/sim/**`, `server/**`, `public/src/net/**`, `test/**`, and in `config.js` only `cam` and the two fights `liberal` and `daddy` |
| Art | `public/src/render/`: `cam-head.js`, `cam-body.js`, `cam-moves.js`, `cam-boys.js`, `cam-props.js`, `cam-stages.js`, `renderer.js`, `portrait.js`, `title-screen.js`, `result-screens.js`, `pixels.js` |
| FX | `public/src/render/`: `cam-markers.js`, `cam-projectiles.js`, `cam-effects.js`, `cam-ambience.js`, `markers.js`, `event-effects.js`, `effects.js`, `ambience.js`, `drama.js`, `camera.js`, `hud.js`, `debug.js`, `projectiles.js`, `kj-scenery.js` |
| Leader | everything else: `main.js`, the `*-lines.js` scripts, sound, songs, menus (`screens.js`, `online-screens.js`), `bubbles.js`, `chat.js`, `subtitles.js`, docs, merging |

Need a change in someone else's file? Ask the leader, don't make it. The state and the names in `docs/cameron.md` are the contract. Only Gameplay may refine them, in that file.
