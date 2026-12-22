# Doctor Strange: "Loomkeeper" kit

**Role:** Controller. **Tracking difficulty:** 3, because three of the four moves need both hands read correctly.

This is an **original kit**: our own name, shapes, colours and time sign. Doctor Strange is only the source of the power ideas. Nothing here has been tested with a camera.

## Research

"Opened" means we read the page. "Summary" means we only saw it in search results.

| Ability | What it does | Source |
|---|---|---|
| Light discs | Used as shields and as weapons | Opened: [Wikipedia, film version](https://en.wikipedia.org/wiki/Stephen_Strange_(Marvel_Cinematic_Universe)) |
| Portals | One hand is held upright, the other draws a circle | Opened: [Sci-fi Interfaces](https://scifiinterfaces.com/category/marvel-cinematic-universe/doctor-strange-2016/) |
| Time Stone | Turns time back; shows possible futures | Opened: Wikipedia, film version |
| Living cloak | Gives flight; protects him in a fight | Opened: Wikipedia, film version |
| Mirror Dimension | A separate place to fight without harming the real world | Opened: [ComicBook.com](https://comicbook.com/marvel/news/avengers-infinity-war-doctor-strange-spells-used) |
| Copies of himself | Decoys that hide the real one | Opened: ComicBook.com |
| Crimson Bands | Tie up strong enemies | Opened: ComicBook.com, [Sideshow](https://www.sideshow.com/blog/doctor-strange-spells-the-best-and-most-popular-spells-from-the-sorcerer-supreme/) |
| Rings of Raggadorr | Block an enemy's powers | Opened: ComicBook.com, Sideshow |
| Winds of Watoomb | Strong wind | Opened: ComicBook.com, Sideshow |
| Blast into butterflies | Makes an attack harmless | Opened: ComicBook.com |
| Magic sword | A weapon made from energy | Opened: ComicBook.com |
| Astral form | His spirit leaves his body, for example when he is unconscious | Opened: Sci-fi Interfaces |
| Orb of Agamotto | Finds magic anywhere in the world (comics) | Opened: [Wikipedia, comics](https://en.wikipedia.org/wiki/Doctor_Strange) |
| Energy whip | No page we opened describes it | **Not verified** |

ComicBook.com and Sideshow are entertainment and shop sites, so spell names are less certain than the rest.

### The film's time sign

**No source we found gives the exact sign, finger by finger.** The best one is a [study of the film's gestures](https://scifiinterfaces.com/tag/eye-of-agamotto/). It says he makes a diamond or eye shape with his hands and spreads them, then puts his palms together with the fingers spread and turns them. After that, turning the right wrist anticlockwise moves time back.

It does not say which fingers touch, the angles or the timing. We therefore cannot promise an "exact" check. Touching hands are also what our hand model loses most easily.

## The four moves

The poses for moves 1 to 3 are the user's decision. All numbers are ours.

| | 1. Shield | 2. Portal | 3. Energy whip | 4. Rewind |
|---|---|---|---|---|
| Pose | Both hands fully open, all fingers spread | One hand open, palm out. The other points index and middle fingers up and draws a circle. | Touch two fists together, then pull them apart. Swing the whip between them. | A strict hand sign. See "Our time sign". |
| Rule | Both hands `open`, wrists at similar height (under 0.6 fh difference) and at least 0.8 fh apart | One hand `open`, the other `two`. Fingertip turns at least 300° within 3 s, radius at least 0.35 fh, at least 6 readings. | Both `fist`, wrists under 1.1 fh apart and under 0.4 fh height difference for 150 ms; then over 1.7 fh apart within 1.2 s | Three steps in order |
| Hold | 350 ms, then stays while held, 3 s at most | None | Lasts 6 s, or until a hand is open for 400 ms | 500 ms on step 1 |
| Recharge | 3 s after it ends | 12 s | 8 s after it ends | Once per wave |
| Effect in game | Blocks all hits from the front | Sends the first 3 enemies in the aimed lane back to the start; 10 damage | Each swing hits enemies with depth under 0.4 for 20; one swing every 0.5 s | All enemies return to where they were 5 s ago. Lost team health in those 5 s comes back. |
| Metal / living | Same | Same | Living also slowed for 2 s | Same. Defeated enemies stay defeated. |
| Drawing | Two woven discs that turn slowly | Ring of loose threads; a second picture masked inside | Rope of about 12 points between the fists | Picture loses colour, enemies leave trails and move backwards |

A **swing** is the middle point between the fists moving at least 1 fh within 500 ms.

### Risks and easier options

The easier options are backups to switch on if testing goes badly. They do not replace the chosen moves.

| Move | Risk | Easier option |
|---|---|---|
| Shield | Open palms are read badly on small pictures. Thumbs are the least certain, so "10 fingers" cannot be strict. | Count four straight fingers on each hand. If one hand is unclear, keep its last reading for 500 ms. |
| Portal | `two` does not exist in our code yet. A fast circle gives too few readings. | Ask for a slow circle, about 2 s. Then: ignore the fingers and use the wrist circle while the other hand is open. |
| Whip | Touching fists hide each other, and one hand can be read as both. | Use wrist distance from the body model. Accept "other" as well as "fist" while the wrists are close. |
| Rewind | The film sign has touching hands and no exact description. | Our time sign below keeps the hands apart. |

## Our time sign (our own design)

Like turning an hourglass. It is hard to do by accident, and the hands never touch.

1. **Stack:** both hands open in front of the chest, one above the other. Palms 0.9 to 1.8 fh apart in height and under 0.5 fh apart sideways. Hold 500 ms.
2. **Turn:** swap them, so the low hand is now high. Finish within 2.5 s.
3. **Lock:** close both hands to fists within 1 s and hold 300 ms.

All three steps are needed, in order. A wrong step cancels it, and no easier version is offered during play. This keeps the user's wish that only the right sign works.

**Another option:** the player records a personal sign once before the game, and the game compares hand positions with it. This is more work, and touching hands would still be a problem. Recordings must stay on the device, like face data.

## Two-finger shape (`two`)

- MediaPipe has a built-in "Victory" sign. [Its guide](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer) calls it only a peace sign, and does not say if it works with the fingers held together. **Do not depend on it.**
- Use the 21 hand points, which the model already returns. Index and middle fingers straight: tip over 1.15 times as far from the wrist as the middle joint, as in the existing `fingersOut` check. Ring and little fingers bent: tip nearer to the wrist than the middle joint.
- Accept "Victory" too, so spread and closed fingers both work.

## Reading speed

One model runs per camera frame. These numbers are calculated for a 30-frame camera, not measured.

| Players using hands | Each hand is read | Readings in a 2 s circle |
|---|---|---|
| 1 | About 10 times a second | About 20 |
| 2 | About 5 times a second | About 10 |

- With two players, one wrong hand reading lasts about 200 ms. That is longer than the 180 ms gap allowed in `moves.ts`, so **one bad reading can break a hold**. Use the most common of the last 3 readings, or allow about 300 ms.
- Draw the circle from the fingertip (`tip`). If two readings are more than 120° apart, the direction is unclear, so start again.

## Conflicts

| Moves | Problem | Rule |
|---|---|---|
| Shield and portal | The portal also has an open hand, and both hands may open first | Shield waits 350 ms, and is blocked for 600 ms after any `two` reading |
| Shield and time sign | Both start with two open hands | Shield needs hands side by side; the time sign needs them stacked. No shield during the time sign. |
| Whip and time sign | Both use two fists | The whip needs fists touching at the same height; the time sign ends with them stacked |
| Whip and other moves | Hands move a lot while swinging | Only the whip works during its 6 s |
| Touching hands | Both hand pictures can find the same hand | If the two palm points are under 0.25 fh apart, trust neither shape and use the wrists |

Iron Man also uses fists and palms, but the game only listens for the chosen hero, so there is no conflict between heroes.

## More active skills

Cooldown and game effects are our ideas. **Recommended first: Disc throw.** The four moves have no quick attack for far enemies or flyers.

| Skill | Camera looks for | Effect | Recharge | Difficulty | Could be confused with |
|---|---|---|---|---|---|
| **Disc throw** (light discs as weapons) | Shield is up, then both hands close to fists within 500 ms | Both discs fly out, 25 damage each, flyers too | 1.5 s | 1 | Whip: block it for 500 ms after a throw |
| Binding bands | Wrists crossed at the chest, 400 ms (`crossed`) | Holds the strongest enemy for 4 s | 10 s | 2 | Whip start, if the fists touch |
| Energy blade | One fist up beside the head (`forearm`), 400 ms | 40 damage to one close enemy | 6 s | 1 | None of the four |
| Decoys | Both fists out wide, 500 ms (`wide`) | Enemies attack copies for 4 s | 15 s | 1 | The end of the whip pull |
| Strong wind | One open hand sweeps across, other hand low | Pushes a lane back 0.3 depth | 8 s | 2 | The portal's open hand |
| Silence rings | One open hand held high above the head, 500 ms (`high`) | Enemies cannot shoot for 5 s | 12 s | 1 | The portal's open hand |
| Folded world | Palms together at the chest, 600 ms | All lanes become one lane for 6 s | 25 s | 3 | Time sign and whip start; touching hands |

## Passive skills

No gesture, so no tracking risk.

| Skill | Starts when | Effect | Limit | Difficulty to build |
|---|---|---|---|---|
| **Living scarf** (living cloak) | An enemy reaches the player | Catches the hit | Once every 30 s | 1 |
| **Foresight** (possible futures) | 3 s before a new group appears | Marks the lane it will use | Always on | 1 |
| Perfect guard (blast into butterflies) | The shield opens less than 300 ms before a shot lands | The shot becomes paper birds, and the shield recharges at once | None | 2; needs enemies that shoot |
| Spirit time (astral form) | Team health falls to zero for the first time | 5 s of slow motion to save the game | Once per game | 2 |
| Watching orb | A flyer comes from outside the view | Arrow at the edge of the screen | Always on | 1 |

## Recommended starting set

1. The four chosen moves.
2. **Disc throw**, as the quick attack.
3. **Living scarf** and **Foresight**.

Build order: shield, disc throw, whip, portal, rewind. Leave the rest for later.

## AR gear (original)

Look: a weaver of light. Midnight teal cloth, coral thread, pearl-white light for time. Woven patterns, not film symbols.

| Item | Anchor |
|---|---|
| Patchwork scarf with loose ends that move by themselves | Shoulders |
| Woven light disc with an uneven, eight-sided edge | Both palms |
| Two thin thread rings, on index and middle fingers | Hand that draws the circle |
| Small glass hourglass bead; sand runs up during a rewind | Chest |

**Reuse:** `Beam`, `Flare` and `Sparks` in `src/game/effects.ts` can make the disc glow, throw trails and portal sparks. The rope and the inside of the portal are new effects.
