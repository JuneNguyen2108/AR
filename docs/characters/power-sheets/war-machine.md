# War Machine: "Rampart" kit

**Role:** Marksman. **Tracking difficulty:** 1.

## Research

- In the films, his first suit was a changed Iron Man Mark II with guns on the wrists, a minigun on one shoulder and a missile launcher on the other. A later suit has two shoulder guns, rocket launchers and more weapons on the forearms. [Wikipedia: film armors](https://en.wikipedia.org/wiki/Iron_Man's_armor_(Marvel_Cinematic_Universe))
- In the comics he also uses repulsor rays, bombs, guns and missiles. [Marvel: War Machine](https://www.marvel.com/characters/war-machine-james-rhodes/in-comics), [Wikipedia: War Machine](https://en.wikipedia.org/wiki/War_Machine)
- The exact weapons change between versions.

**Idea we keep:** the most guns, slow and heavy.

## Powers

| | Basic: Shoulder cannon | Skill: Twin guns | Ultimate: Missile barrage |
|---|---|---|---|
| Pose | Raise one fist beside your head, elbow bent. Turn your head to aim. | Hold both fists side by side in front of your chest. | Cross your forearms, then open them wide. |
| Rule | `forearm` on exactly one side | `together`, both hands fist or unclear, not `crossed` in the last 0.5 s | `crossed` for 250 ms, then `wide` within 800 ms |
| Hold | 150 ms | 300 ms | None after opening |
| Recharge | 1 s | 6 s | 14 s |
| Damage | 5 quick shots of 6 = 30 | 12 hits of 10 over 2 s = 120 | Up to 8 missiles, 40 each |
| Area | Nearest enemy in the aimed lane. Look up for flyers. | Whole aimed lane; passes to the next enemy after a kill | All lanes, nearest enemies first |
| Metal / living | Same | Same | Same |
| Effect | Short bright lines, muzzle flash, small sparks | Two lines of tracers, barrels glow hotter | Homing sprites with smoke trails, ring flash on hit |

## AR gear (original)

Look: a walking fortress. Slate blue and signal orange, with blunt six-sided plates.

| Item | Anchor |
|---|---|
| Box helmet with one wide horizontal light slot | Head |
| Drum-shaped cannon that turns with the head | Right shoulder |
| Folding missile rack shaped like a honeycomb | Left shoulder |
| Three-barrel guard on each arm | Forearms |

**Reuse:** the planned homing sprites (Iron Man missiles). The tracer line can be a thin, short beam.

## Could be confused with

- **Twin guns and barrage:** hands pass each other on the way to a cross. The 300 ms hold and the "not crossed" rule stop a false start.
- **Cannon and twin guns:** the cannon needs one wrist above the shoulder. Twin guns needs both below.

## If tracking struggles

- Fists not recognised: ignore hand shape for twin guns and the barrage; wrist positions are enough.
- Crossed wrists lost: allow one wrist to be missing for 300 ms.
- Opening missed: fire when `crossed` has been held for 900 ms.
