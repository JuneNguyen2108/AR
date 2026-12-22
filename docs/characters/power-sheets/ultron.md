# Ultron: "Hivemind" kit

**Role:** Summoner. **Tracking difficulty:** 1.

## Research

- He fires blasts of energy from his eyes or hands, and has an "encephalo-ray" that puts people in a deep coma or controls their minds. [Wikipedia: Ultron](https://en.wikipedia.org/wiki/Ultron)
- He controls technology, including large groups of drones, and can move his mind from one body to another. (Same page; see also [Marvel: Ultron](https://www.marvel.com/characters/ultron/in-comics).)

**Idea we keep:** one mind, many bodies.

## Powers

| | Basic: Core beam | Skill: Drone swarm | Ultimate: Override |
|---|---|---|---|
| Pose | Show one open palm. Keep the other hand down. | Raise both hands out wide, above your shoulders. | Put one hand to your temple and hold. |
| Rule | `palm` on exactly one side | `wide`, both wrists above the shoulders | `temple` on exactly one side |
| Hold | 200 ms | 500 ms | 800 ms |
| Recharge | 1 s | 8 s | 14 s |
| Damage | 28 over 0.6 s | 3 helpers for 6 s, 8 damage a second each | The turned robot does 60 to each enemy it meets |
| Area | First enemy near the palm | Each helper picks the nearest enemy, flyers first | One lane, from the robot back to the start |
| Metal / living | Same | Same | Works on one metal enemy. With no metal in the lane: living enemies stop for 2 s and take 20. |
| Effect | Narrow beam from the palm with moving noise | Small drones that circle the player and fire short lines | Thin link line, the robot changes colour and turns around |

## AR gear (original)

Look: a living control room. Pearl white and deep indigo, with lime light. Rounded shapes, no metal skull or jaw.

| Item | Anchor |
|---|---|
| Smooth visor made of small tiles that ripple when you speak | Head |
| Floating ring of seven dots | Behind the head |
| Glowing seed in each hand | Palms |

Helpers look like small seed pods with one fin. They must be **lime with a ring under them**, so nobody confuses them with enemy drones.

**Reuse:** Iron Man's palm signal and beam, Cyclops' temple signal.

## Could be confused with

- **Beam while starting the swarm:** one hand may open first. The beam needs the other wrist at least 0.8 fh below its shoulder.
- **Beam and override:** the code already ignores `palm` when the hand is at the temple.

## If tracking struggles

- Open hand unclear: accept "other" as well as "open" if the wrist is above the shoulder.
- Fingertip hidden at the temple: use the wrist, within 0.9 fh of the side of the head.
