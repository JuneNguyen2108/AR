# Face identity research

Goal: know which player is which, even when they cross over or leave and come back. This is for a game with two friends, not for security.

## How it works

Human turns a face into 1024 numbers. Two photos of the same person give similar numbers. Registration stores one set per pose; matching takes the best cosine similarity across a player's sets.

## Measurement

Data: the AT&T/Cambridge face set, 40 people with 10 photos each, small greyscale images with varied angle and expression. Seven photos were used to register each person and three to test, giving 120 correct comparisons and 4,680 wrong ones.

| | Similarity |
|---|---|
| Same person, lowest | 0.687 |
| Same person, typical | 0.927 |
| Different person, typical | 0.433 |
| Different person, highest | 0.677 |

| Threshold | Right person rejected | Wrong person accepted |
|---|---|---|
| 0.5 | 0% | 18.1% |
| 0.6 | 0% | 1.0% |
| 0.7 | 1.7% | 0% |

Choosing between two registered players, the right one always scored higher.

## Values used

In `src/vision/identity.ts`:

- `MIN_SIMILARITY = 0.55`: lower than the data suggests, because a live webcam has worse light than this set. The margin below does most of the work.
- `MIN_MARGIN = 0.02`: how much better the best player must score than the other.
- `SAME_PERSON = 0.65`: warns when player 2's first scan looks like player 1.

## Limits

- The dataset is old, small and not diverse, so expect worse results in some real conditions.
- Close relatives, and especially twins, may be confused.
- Heavy changes after registration (hat, mask, glasses on or off) can break matching. The AR gear does not, because it is drawn on top and tracking uses the plain camera image.

## Source

- [AT&T/Cambridge face database](https://www.cl.cam.ac.uk/Research/DTG/attarchive/facedatabase.html)
