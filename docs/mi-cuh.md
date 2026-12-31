# Mi-Cuh: his fights and their state

What the simulation (`sim/micah/`) tells the drawing, sound and menus, on top of [game-state.md](game-state.md).
His stages are `CONFIG.miStory`; the numbers are in `CONFIG.mi`. The rules he shares with KJ Lark are in `sim/guest.js`.
His cutscenes are in `mi-scenes.js`, and `miEncore` plays inside the fight (`IN_FIGHT` in `scenes.js`):
while he is in the state `wake` nothing can act or be hurt, `boss.skips` holds who wants to skip, and `encoreOver` ends it. Micah speaks (`public/assets/voice/micah/`, what he shouts is `shouts` in `config.js`); his girlfriend's lines are only written until she records them.

## The fights
**The Donkey** (farm). Learn to use his attacks against him. Back kick (orange): a parry sends him sliding. Stampede (red):
if you stand by the barn he gets his head stuck in it. Hee-haw (red): count the hees, the shockwave comes on the haw. Bales
(orange) can be sent back. When he sits, his front blocks everything: go round, or fetch the carrot.

**The Onewheeler** (skate park). Learn to manage his battery. Every trick drains it. Empty, he nosedives and is open. Kickflips are
orange, grinds (which leave sparks) and ollies are red. He does one backflip at the end, out of reach.

**Mi-Cuh & Girlfriend** (date night). Learn to fight two. They share one health bar. The leash sweeps round the room (red); a lamp post
stops it and ties them both up. A parried throw (`fetch`) lands him on her. `both` is one orange and one red, half a beat
apart. Hit only one of them and the other gets jealous. Once, at low health, they argue: free hits until interrupted.

**The Recital** (theater). Everything, on the beat. He shows the steps of a phrase, then dances them in that order: orange is parried,
red is dodged. The light off his head can be parried back. Roses from Girlfriend's box heal or explode. At zero health he gets up for an
encore, can't be hurt until he bows, and then one hit ends it.

## State. Plain JSON, sent over the network
`world.fight` is `donkey | wheel | couple | recital`. `world.mi` is null in everyone else's fights, otherwise it has
`shots` (bales, shoes, sequins: `state` is `out` or `reflected`), `sparks` (burning lines), `roses` (exploding ones; healing ones are in
`world.roses`), `carrot`, `gf` (Girlfriend: where she stands) and `posts` (lamp posts, `bent` while they are tied up). `world.boss` also has
`battery` and `encore`. The shapes that hit are in `sim/micah/shapes.js`, and the markers draw exactly those.
