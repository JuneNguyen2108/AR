# Gear and effects research

A plan for the next phases. Nothing here is built, and it is engineering judgement rather than measured results.

## Attaching gear

Gear follows an **anchor**: a point, a size and a rotation taken from tracking.

| Anchor | From | Used for |
|---|---|---|
| Head | Face Landmarker, `outputFacialTransformationMatrixes` | Helmets, masks, cowls, wigs, visors, tiaras |
| Eyes | Face landmarks | Eye beams, visor glow |
| Palm | Wrist, index base and little-finger base | Palm emitters, spell rings, energy spheres |
| Forearm | Elbow to wrist (Pose) | Shields, wrist launchers, cuffs |
| Shoulders | Both shoulders (Pose) | Capes, shoulder cannon, collar |
| Chest | Midpoint of shoulders, lowered | Chest light, amulet |

Making it look attached:

- **Smooth it.** Use a One Euro filter: steady when still, quick when moving.
- **Hide what is behind the head.** Draw an invisible head shape that only writes depth, so the back of a helmet or wig disappears correctly.
- **Fade, don't pop.** Lost tracking keeps the last position for about 200 ms, then fades.
- **Scale from the face,** so gear stays right as the player moves.

## Drawing

three.js (MIT) in a transparent canvas above the video. Gear as `.glb` models, original designs made in Blender. Aim for under 20,000 triangles per hero.

| Effect | Technique | Heroes |
|---|---|---|
| Beam | Two crossed glowing planes, scrolling noise, light at the start | Iron Man, Cyclops, Superman, Goku, Ultron |
| Lightning | Random midpoint line, rebuilt every few frames | Thor, Dr. Doom |
| Spell ring | Rotating line texture facing the palm | Doctor Strange, Dr. Doom |
| Portal | Ring of sparks with a second image masked inside | Doctor Strange |
| Swirling energy | Sprites pulled around the hand by noise | Scarlet Witch, Naruto |
| Returning throw | Curve out to the target and back to the hand | Captain America, Thor, Wonder Woman, Batman |
| Rope | Verlet rope of about 12 points | Spider-Man, Wonder Woman, Doctor Strange, Batman |
| Clear bubble | Sphere bright at the edges with slight distortion | Sue Storm |
| Vanish | Show a saved empty-room image through the person mask | Sue Storm |
| Ash | Enemy breaks into particles along a noise edge | Thanos |
| Floating metal | Instanced scrap on spring forces | Magneto |
| Copies | Person mask drawn again, offset and delayed | Naruto |
| Aura | Person mask, blurred and pushed upwards | Goku |

"Vanish" needs an empty-room picture first, so ask for one during the stand-back step when a hero uses it. A moved camera or changed light shows up as visible edges.

## Recognising gestures

- **Only listen for the chosen hero's three moves.** Three options are far easier to separate than 57.
- Describe a move as a short sequence of states, for example Goku: *hands together near hip* for 400 ms, then *both hands forward* within 800 ms.
- Measure distances in face heights, not pixels, so it works near and far.
- "Forward" is hard for one camera. Detect it as the hand growing quickly relative to the face, plus the elbow straightening.
- Require the hand to relax before the same move can fire again.
