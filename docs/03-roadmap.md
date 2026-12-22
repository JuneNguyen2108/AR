# Roadmap

| Phase | What | Done when |
|---|---|---|
| **1. Foundation** (built) | Menus, camera, registration, hero select, stand-back check, research | Two real people can finish the flow and their name tags stay on the right person when they swap places |
| **2. First two heroes** (built, needs a real test) | Iron Man (first suit) and Cyclops: gear, three powers each, robots, two-panel arena | Each move works at 2 m in at least 9 of 10 tries |
| **3. First playable round** | Lanes, health, one wave | A round can be won and lost |
| **4. More versions and heroes** | Iron Man's heavy and nano suits, then heroes one at a time from the [power sheets](characters/power-sheets/README.md) | All 19 are playable |
| **5. Full game** | Five waves, bosses, sound, balance | A full session is fun twice in a row |

## Still to check from phase 2

- Iron Man's three poses with a real person. So far they were only run with simulated players.
- Cyclops's hand at the temple with a real webcam. It worked on a recorded video.
- Two real players at once.

## Still to check from phase 1

- Real players at 2 m. Tests so far used stock photos as a fake webcam and simulated players.
- Head-turn thresholds in `src/vision/enrolment.ts` with real people. They are estimates.
- Dim rooms and glasses.
