[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/spy26/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/spy26/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Farmyard Dash — Turkey Escape

A turkey sprints for its life across a golden-hour farm, chased by a very determined farmer with a pitchfork. Jump fences and hay bales, slide under swinging carving knives, leap the glowing hot oven, dodge the mud, and gobble up corn on the way — every stumble lets the farmer close in, and if he catches you, Thanksgiving dinner is served. Survive 1,500 metres through the farmyard, the barn, and the kitchen to slip through the forest gate and cancel Thanksgiving.

## Run it

Serve the `game/` directory with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts 8901
# then open http://localhost:8901/
```

Or with Python:

```sh
python3 -m http.server 8901 --directory game
```

Controls: **Space / ArrowUp / W / click** — jump · **ArrowDown / S** — slide · **P** — pause · **R** — restart · **M** — mute. Best distance is saved in localStorage. All art is drawn in code on canvas and all sounds are WebAudio synth — no image or audio files, no network requests at runtime.
