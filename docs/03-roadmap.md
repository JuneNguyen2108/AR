# Roadmap

| Phase | What | Done when |
|---|---|---|
| **1. Foundation** (built) | Menus, camera, registration, hero select, stand-back check, research | Two real people can finish the flow and their name tags stay on the right person when they swap places |
| **2. Hands and body** | Add hand and pose tracking, assign hands to players, gesture test screen | Each basic gesture is recognised at 2 m in at least 9 of 10 tries |
| **3. First playable** | One hero, one ground enemy, one flyer, lanes, health, one wave | A round can be won and lost |
| **4. Gear** | Attachment system, gear for the first 4 heroes | Gear stays on during normal movement |
| **5. All heroes** | Powers and gear in batches | All 19 are playable |
| **6. Full game** | Five waves, bosses, sound, balance | A full session is fun twice in a row |

## Suggested first four heroes

They cover the four kinds of tracking the rest reuse:

1. **Cyclops:** head aim, one simple hand sign.
2. **Iron Man:** open palm shots.
3. **Doctor Strange:** two hands, and drawing a circle.
4. **Son Goku:** a two-step charge and release.

## Still to check from phase 1

- Real players at 2 m. Tests so far used stock photos as a fake webcam and simulated players.
- Head-turn thresholds in `src/vision/enrolment.ts` with real people. They are estimates.
- Dim rooms and glasses.
