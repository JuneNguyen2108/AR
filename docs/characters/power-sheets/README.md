# Power sheets

Build-ready plans for the next heroes. All numbers are starting points. Nothing here has been tested with a camera yet.

**These are original kits.** The Marvel or DC hero is only the source of the power idea. Each kit has its own name, shapes and colours. Do not copy film or comic costumes, props or logos when making models.

## Build order

| # | Hero sheet | Kit name | In one line |
|---|---|---|---|
| 1 | [War Machine](war-machine.md) | Rampart | Head-aimed cannon, then heavy fire in one lane |
| 2 | [Dr. Doom](doctor-doom.md) | Hexwright | Bolts, burning ground and a dome that bursts |
| 3 | [Thor](thor.md) | Stormbell | Returning throw, stun and chain lightning |
| 4 | [Ultron](ultron.md) | Hivemind | Beam, helper drones, turns robots against each other |
| 5 | [Wonder Woman](wonder-woman.md) | Dawnguard | Returning blade, binding cord, all-lane shockwave |
| 6 | [Magneto](magneto.md) | Lodestar | Best hero against metal, weak against living enemies |
| 7 | [Doctor Strange](doctor-strange.md) | Loomkeeper | Shield, portal, whip and a rewind; needs the most hand tracking |
| + | [Iron Man versions](iron-man-versions.md) | Spark, Siege, Shift | Three suits: balanced, heavy, flexible |

The order puts still poses first. Moves with two steps come later, because the move system needs a small addition for them.

## Shared words

- **fh** = face heights, the unit in `src/game/moves.ts`.
- **Level** = height compared with the player's own shoulders or eyes.
- **Own side** = the left hand on the left of the body, the right hand on the right.
- **Lane aim** = head yaw. Start with: over +0.2 is the left lane, under -0.2 is the right lane, between is the middle.
- **Look up** = pitch at least 0.05 lower than the player's normal pitch. Used to aim at flyers.
- **Depth** = 1 is far away, 0 is at the screen, as in `src/game/targets.ts`. "Near half" means depth under 0.5.

## Shared signals

| Signal | Rule | State |
|---|---|---|
| `palm` | Hand open, wrist less than 1.1 fh below the shoulder, not at the temple | In code |
| `temple` | Index fingertip within 0.7 fh of the side of the head, wrist above the shoulder | In code |
| `forearm` | Fist, wrist above the shoulder and more than 0.7 fh above the elbow, forearm near vertical | In code |
| `ribs` | Both wrists 0.5 to 2.3 fh below the shoulders, elbows bent under 125° | In code |
| `crossed` | Wrists have swapped sides by at least 0.3 fh, both from 0.3 fh above to 1.6 fh below the shoulders | New |
| `wide` | Both wrists at least 0.9 fh outside their own shoulders and no more than 0.6 fh below them | New |
| `together` | Wrists 0.25 to 0.9 fh apart, not crossed, both 0 to 1.2 fh below the shoulders | New |
| `level` | Fist, wrist from 0.9 fh above to 0.5 fh below the shoulder; other wrist at least 1 fh below its shoulder, or not visible | New |
| `high` | Wrist at least 0.6 fh above the eyes | New |
| `two` | Index and middle fingers straight, ring and little fingers bent | New |

Every "A, then B" move needs a short history of wrist positions, about 1.5 s.

## Damage reference

Walker 40 health, drone 20. A basic does 25 to 30, so a walker needs two hits. The "metal" and "living" tags are in [enemies.md](../enemies.md), but the code does not have them yet.
