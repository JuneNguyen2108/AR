# Architecture

TypeScript and Vite, with no UI framework. Screens are plain functions, and all tracking runs in the browser.

```
src/
  main.ts            Starts the app and switches screens
  core/
    session.ts       Players, chosen heroes, and which screen may open
    ready-check.ts   Rules for the stand-back spots
  data/characters.ts The roster: the one source for names, powers and gear
  vision/
    types.ts         The Vision interface everything else depends on
    camera-vision.ts Real camera and models
    sim-vision.ts    Fake players for /?sim (poses in sim-poses.ts)
    face-metrics.ts  Landmarks to head turn and tilt; camera to screen mapping
    enrolment.ts     The seven registration poses
    identity.ts      Face matching
    player-tracker.ts Follows each player between matches
  game/
    moves.ts         Body positions to signals, and signals to moves
    targets.ts       Training robots: spawning, movement, damage
    stage.ts         Heroes, gear placement, powers and drawing (three.js)
    effects.ts       Beams, glows and sparks
    smooth.ts        Steadies tracked points
    robots.ts, gear/ 3D models, all built in code
  screens/           One file per screen
  ui/                Styles, card art, original symbols, small DOM helpers
scripts/             Model setup, test launcher
tests/               Unit tests for all rules that need no camera
user-cards/          Your own pictures (ignored by git)
```

## Rules worth keeping

- **Screens only talk to `Vision`.** That is why the simulator can run the whole game.
- **Coordinates from tracking are fractions of the unmirrored camera frame.** Mirroring happens once, in `coverMap`.
- **Logic stays free of the DOM** where possible, so it can be tested.
- **Every screen returns `dispose()`** and stops its loop there.
- `guard()` sends players back to the first unfinished stage, so no screen opens half-prepared.

## Following two players

1. Each frame, `CameraVision.faces()` returns the faces.
2. `PlayerTracker` assigns them to players by nearest movement. This is cheap.
3. About once a second, one face is matched against the registered faces, and corrects the tracker if needed.
4. A player unseen for one second is dropped until a face match finds them again.

## Adding a hero

1. Add an entry in `src/data/characters.ts`.
2. Add a symbol in `src/ui/sigils.ts`.
3. Add research in `docs/characters/`.
4. Update the count in `tests/game.test.ts`, then run `npm test`.

To make the hero playable, also add:

1. Its three moves in `src/game/moves.ts`, with tests in `tests/powers.test.ts`.
2. Its gear in `src/game/gear/`, and its powers in `Stage.fire()`.
3. Its simulator poses in `SIM_POSES` in `src/screens/arena.ts`.

## The arena

One transparent canvas covers both panels, drawn in three layers: robots (clipped to the battlefield), gear (clipped to the camera picture) and effects (not clipped, so beams can cross).

Face and body models take turns between screen refreshes, and each body turn reads either one body or one hand. If this is still too slow on another computer, move `CameraVision` into a Web Worker; the `Vision` interface is the seam for that.
