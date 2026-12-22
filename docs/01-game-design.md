# Game design

## Idea

Tower defense where **you are the tower**. The camera shows you on screen with your hero's gear. Enemies walk, run and fly toward the screen. You stop them with physical gestures.

One or two players, same room, same camera. In two-player mode you share one health bar and win or lose together.

## Flow

1. **Players:** 1 or 2.
2. **Camera:** choose a device, see a live check.
3. **Face registration:** each player alone in view, seven poses: front, left, right, up, down, near, far.
4. **Hero select:** by category. Two players cannot pick the same hero, so gear is never confused.
5. **Stand back:** each player puts their face in their outline. The game checks it is the right person, then counts down 3-2-1.
6. **Arena:** waves of enemies.

Steps 1 to 5 are built. Step 6 is currently a tracking test.

## Arena (proposal, not built)

- **View:** the mirrored camera fills the screen, dimmed a little. Enemies start small in the distance and grow as they approach.
- **Lanes:** three ground lanes and an air layer. Lanes make "aim" forgiving, because hand tracking at two metres is not precise.
- **Lose:** an enemy that reaches the front damages the shared health bar. **Win:** clear the last wave.
- **Session length:** 5 waves of about 60 to 90 seconds, with 15 seconds of rest between them.

### Why rest matters

Holding arms up without support tires people quickly; the research calls it "gorilla arm". So:

- Attacks are short movements. No hold longer than about 2 seconds.
- Prefer bent elbows to outstretched arms.
- Every hero has at least one power that uses the head, or hands below the shoulders, where the character allows it.

### Powers

Each hero has three: **basic** (about 1 s recharge), **skill** (about 6 s) and **ultimate** (charges by defeating enemies). They follow the order in `src/data/characters.ts`.

| Role | Job |
|---|---|
| Blaster | Damage down one lane |
| Marksman | Picks off flyers and weak points |
| Bruiser | Heavy close damage, knockback |
| Controller | Slow, lift, push back |
| Defender | Blocks and protects |
| Summoner | Creates helpers |

### Enemies

Details in [characters/enemies.md](characters/enemies.md). Metal enemies are weak to magnetism and lightning, which gives heroes matchups.

## Visual rule

Characters and gear in this repo are **original designs based on each power** (a beam visor, a spell ring), not redrawings of film or comic art. Your own pictures can go on the cards locally.

## Open questions

- Endless mode as well as five waves?
- Should a player who leaves the frame pause the game or just stop attacking?
- Sound and music style?
