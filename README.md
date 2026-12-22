# AR Hero Defense

A local webcam game for one or two players. Stand back from the screen, pick a hero, and use real gestures to stop enemies coming at you. Personal project, not for sale.

**Now:** a training range with two playable heroes, Iron Man (first suit) and Cyclops. The battlefield is on the left, and your live camera with your AR gear is on the right.
**Next:** waves, health, more suits and heroes. See the [roadmap](docs/03-roadmap.md).

## Run it

Needs Node 22 or newer, and Chrome or Edge.

```bash
npm install
npm run setup   # copies and downloads the tracking models, about 90 MB, once per device
npm run dev     # open the address it prints
```

After setup the game works without internet. Open `/?sim` to walk through everything with fake players and no camera.

## Face registration is optional for now

On the camera screen, **Choose heroes** skips face registration and the stand-back check. With two players, player 1 stands on the left and player 2 on the right. **Register faces first** still runs the full flow, which keeps players apart even when they swap places.

## Keys in the training range

| Key | What it does |
|---|---|
| D | Shows what the camera reads: face box, arms, hand shape and detected pose |
| 1, 2, 3 | Only in `/?sim`: hold to make player 1 do each move |
| 7, 8, 9 | Only in `/?sim`: the same for player 2 |

| Command | What it does |
|---|---|
| `npm test` | Unit tests |
| `npm run typecheck` | Type check only |
| `npm run build` | Type check and production build |

## Your own hero pictures

Cards use original symbols. To use your own pictures, put them in `user-cards/`, for example `user-cards/iron-man.jpg`. See [user-cards/README.md](user-cards/README.md).

## Privacy

This repo is public, so git ignores `user-cards/` pictures, videos and models. Face data lives in the browser tab's memory and is gone when the tab closes. Nothing is uploaded.

## Docs

| | |
|---|---|
| [Game design](docs/01-game-design.md) | Rules, flow, enemies, balance |
| [Architecture](docs/02-architecture.md) | Code layout and how to extend it |
| [Roadmap](docs/03-roadmap.md) | Phases and what "done" means |
| [Tracking research](docs/research/01-tracking.md) | Camera tracking choices and measurements |
| [Face identity research](docs/research/02-face-identity.md) | Telling two players apart |
| [Gear and effects research](docs/research/03-gear-and-effects.md) | Attaching equipment, drawing powers |
| [Character library](docs/characters/README.md) | All 19 heroes, plus enemies |
