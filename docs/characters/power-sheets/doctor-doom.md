# Dr. Doom: "Hexwright" kit

**Role:** Controller. **Tracking difficulty:** 1.

## Research

- His armor can make a force field and give electric shocks, and it fires blasts of force from the gauntlets. [Marvel: Doctor Doom](https://www.marvel.com/characters/doctor-doom-victor-von-doom/in-comics), [Wikipedia: Doctor Doom](https://en.wikipedia.org/wiki/Doctor_Doom)
- He is also a strong sorcerer. His spells include absorbing and firing energy. (Same Wikipedia page.)
- The burning ring is our design choice, not a power we found in a source.

**Idea we keep:** half machine, half magic.

## Powers

| | Basic: Hex bolt | Skill: Rune ring | Ultimate: Force dome |
|---|---|---|---|
| Pose | Lift one fist to shoulder height. Keep the other hand low. | Open both hands, out to your sides, elbows bent. | Cross your forearms in front of your chest and hold. |
| Rule | `level` on one side | `wide`, both hands open | `crossed` |
| Hold | 150 ms | 500 ms | 600 ms |
| Recharge | 1 s | 7 s | 14 s |
| Damage | 26, then 13 to one enemy close by | 10 every 0.5 s for 4 s = 80 | Blocks all hits for 2.5 s, then a burst of 45 |
| Area | Aimed lane | Ground enemies in the aimed lane; does not touch flyers | Burst hits the near half of all lanes |
| Metal / living | Metal takes 1.5 times | Living takes 1.25 times | Same |
| Effect | Lightning line, rebuilt every few frames | Flat rotating ring with rising embers | Clear dome, bright at the edge, cracks and then bursts |

The old "punch forward" move is replaced. One camera cannot see a punch towards it well.

## AR gear (original)

Look: a clockmaker who studies magic. Dark plum and brass, with violet light.

| Item | Anchor |
|---|---|
| Half mask of overlapping brass leaves, like a closed flower | Head |
| Tall split collar with hanging glass beads | Shoulders |
| Gloves with small turning gears and a glowing palm line | Palms and forearms |

**Reuse:** planned lightning (Thor), spell ring (Doctor Strange), clear bubble (Sue Storm).

## Could be confused with

- **Bolt and ring:** the bolt needs one fist with the other hand low. The ring needs two open hands.
- **Bolt while starting the dome:** the arms may rise one after the other. The bolt is blocked while the other wrist is rising.

## If tracking struggles

- Hand shape unclear: use only positions. One wrist up is a bolt, both out is a ring, crossed is the dome.
- Hands leave the frame at the sides: reduce `wide` from 0.9 to 0.7 fh.
