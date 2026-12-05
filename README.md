# THE LAST LIGHT OF MERROW — relight the lighthouse before dawn: 7 rooms, 3 keepers, 12 items, 6 chained puzzles, a ticking dawn clock, hints, saves, 2 endings

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/oxrhein/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/oxrhein/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure game for the [make.fun best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000). Pip, apprentice to the vanished Keeper Aldous, has one night — midnight to dawn — to relight the lighthouse of Merrow before the mail ship *Cormorant* runs aground on the rocks.

## The story

The lamp is dark, the keeper has vanished, and the mail ship *Cormorant* arrives at dawn. You are Pip, the apprentice. Six hours stand between midnight and the rocks. Find the oil, the flint, the wick and the lens crank — and make the light burn.

## The game

- **7 connected rooms** — The Dock, Village Square, the Chandler's Shop, the Old Mill, the Foggy Woods, the Lighthouse Base, and the Lamp Room itself.
- **3 NPCs with dialog trees** — Old Bram the fisherman, Mistress Wren the chandler, Miller Tobin — plus Mackerel the cat, who knows things. 40+ lines of dialog, with choices that open trades, clues and quests.
- **12 inventory items** — rope, sea-glass, tide chart, lantern, oil, flint, Bram's pipe, brass key, lens crank, lit lantern, new wick, and Aldous's note.
- **6 chained puzzles** — trade sea-glass for oil; show the tide chart for flint; rope the stuck waterwheel; oil the rusted hatch to find Bram's pipe; trade the pipe for the brass tower key; combine oil + lantern + flint into a lit lantern; find the lens crank in the hollow oak; then fit crank, wick and oil in the lamp room and strike the light.
- **A ticking dawn clock** — every move costs 10 minutes, every action 2–5, every hint 10. Dawn comes at 6:00 AM. Run out of night and the ship finds the rocks: a bad ending with a rewind.
- **Hint system** — contextual hints that always point at the next unsolved link in the chain.
- **Save / load + autosave** — three ways back into the night: a manual save, an autosave after every action, and a rewind on the bad ending.
- **2 endings** — the light burns, or dawn breaks dark.
- **Hand-drawn SVG scenes** — every room is its own illustrated backdrop, no assets, no libraries.

## Controls

| Action | How |
| --- | --- |
| Look / take / talk | Click anything in the scene |
| Move between rooms | Exit buttons, top right (costs 10 min) |
| Use an item | Click it in the satchel, then click the world |
| Combine items | Click one item in the satchel, then another |
| Hint | 💡 Hint button (costs 10 min) |
| Reveal all hotspots | 👁 Spots button |
| Save | 💾 Save button |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies: plain HTML, CSS and JavaScript. The entrypoint `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
