# Tracking research

Checked December 2026.

## Choice

| Need | Tool | Licence |
|---|---|---|
| Face position, turn, tilt | MediaPipe Face Landmarker (`@mediapipe/tasks-vision` 1.5.0) | Apache 2.0 |
| Finding faces at a distance, telling players apart | Human 3.3.6 | MIT |
| Hands (phase 2) | MediaPipe Gesture Recognizer | Apache 2.0 |
| Body (phase 2) | MediaPipe Pose Landmarker | Apache 2.0 |

All of them run in the browser on the graphics card, offline.

## Finding: the face model alone cannot see players who stand back

Measured in this project with two stock photos in a 1280x720 frame. "Face size" is face height divided by frame height.

| Face size | MediaPipe, whole frame | MediaPipe, half frames | Human detector | MediaPipe Pose (lite) |
|---|---|---|---|---|
| 0.20 | 1 of 2 | 2 | **2** | 2 |
| 0.16 | 0 | 2 | **2** | 1 |
| 0.13 | 0 | 3 (one false) | **2** | 2 |
| 0.10 | 0 | 0 | **2** | 2 |
| 0.08 | 0 | 0 | **2** | 1 |
| 0.06 | 0 | 0 | **2** | 0 |

At about 2 m, a face is roughly 0.13 of the frame (estimated from a typical webcam's field of view). So the game uses two stages:

1. Human's detector scans the whole frame a few times a second.
2. MediaPipe runs every frame on a zoomed crop around each known face.

With this, both faces were found and correctly identified at size 0.10 to 0.11, including after swapping sides. This is a small test: two photos, plain background. Repeat it with real players.

**Expect the same problem with hands.** In phase 2, crop around each wrist (from Pose) before running the hand model.

## Findings: body and hands

- The body model invents wrists that are outside the picture, so joints outside the frame are ignored.
- A fist is recognised down to a 50-pixel crop (score 0.90). An open palm is weak on small crops (0.61, or missed), so four straight fingers also count as open.
- Not tested yet: Iron Man's poses with a real person.

## Speed

In the arena, with one player on recorded video (RTX 3070 laptop, automated Chrome): about 50 frames per second for Cyclops and 35 for Iron Man, who also needs hand reading. Each model takes roughly 15 to 35 ms.

On the development PC, in an automated Chrome window with two faces tracked, the registration screen ran at about 36 frames per second. The first run of each model takes several seconds, so the camera screen warms them up.

## What the tools offer for phase 2

- **Gesture Recognizer** knows closed fist, open palm, pointing up, thumbs up, thumbs down, victory and "I love you", and can be extended with custom gestures. "I love you" (thumb, index and little finger out) already matches the web-shooting sign.
- **Pose Landmarker** can follow several people (`numPoses`) and can output a mask of the person, which is useful for vanishing and aura effects.
- **Holistic Landmarker** combines face, hands and pose. Not chosen yet: check whether it supports two people first.
- No published figures were found for running face, hands and pose together. Measure on this PC before committing.

## Assigning hands to players (phase 2)

1. Match each pose to a player by its nose position against the tracked face.
2. Match each hand to the nearest wrist of a pose.
3. If hands from two players overlap, keep the previous owner until they separate.

## Sources

- [Face Landmarker for web](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js)
- [Pose Landmarker for web](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/web_js)
- [Gesture Recognizer for web](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer/web_js)
- [Human: face embeddings](https://github.com/vladmandic/human/wiki/Embedding)
- [Consumed endurance: measuring arm fatigue](https://www.lri.fr/~anab/teaching/evaluation/papers/consumed-endurance.pdf)
- [Purdue study on arm fatigue](https://engineering.purdue.edu/cdesign/wp/study-researches-gorilla-arm-fatigue-in-mid-air-computer-usage)
