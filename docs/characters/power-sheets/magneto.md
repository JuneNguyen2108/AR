# Magneto: "Lodestar" kit

**Role:** Controller. **Tracking difficulty:** 2, because every move is a movement and not a still pose.

## Research

- He creates and controls magnetic fields. [Marvel: Magneto](https://www.marvel.com/characters/magneto-max-eisenhardt/in-comics), [Wikipedia: Magneto (comics)](https://en.wikipedia.org/wiki/Magneto_(Marvel_Comics))
- His helmet was built to stop Charles Xavier's telepathy. [Marvel: the helmet explained](https://www.marvel.com/articles/comics/magneto-helmet-significance-explained)
- The film version controls only metals that magnets attract. [Wikipedia: film version](https://en.wikipedia.org/wiki/Magneto_(film_character))

**Idea we keep:** metal enemies are his weapons.

## Powers

| | Basic: Scrap sweep | Skill: Crush | Ultimate: Magnetic lift |
|---|---|---|---|
| Pose | Sweep one open hand across your body. | Hold one open hand at shoulder height, then close it. | Raise both open hands from your chest to above your eyes. |
| Rule | Wrist moves at least 1.2 fh sideways within 450 ms, and sideways at least twice as much as up or down | Hand open for 200 ms, then fist within 500 ms; wrist moves less than 0.4 fh | Both wrists rise at least 1.2 fh within 1.5 s and end above the eyes |
| Hold | None | 200 ms open | 200 ms at the top |
| Recharge | 1 s | 6 s | 13 s |
| Damage | 26 | Metal 80, living 20 | Metal held for 4 s, then 50 when dropped |
| Area | Aimed lane, first 2 enemies share the scrap | One enemy in the aimed lane; metal first | All metal enemies, all lanes |
| Metal / living | Metal takes 1.25 times | See above | Living: 15 damage and pushed back 0.2 depth |
| Effect | Small metal pieces on spring forces, thrown as a group | Enemy model gets thinner and folds, sparks | Enemies float and turn slowly, thin curved field lines |

**Weakness:** living enemies. The scrap sweep keeps him useful against them.

## AR gear (original)

Look: a broken compass. Dark iron, white enamel and cyan light. No red helmet, no purple cape.

| Item | Anchor |
|---|---|
| Crown of separate iron plates that float around the head and leave the face open | Head |
| Large compass needle that points to the aimed lane | Behind the shoulders |
| Small scrap that circles each hand and speeds up when a power is ready | Palms |

**Reuse:** nothing in the first five kits. "Floating metal" is a new effect, so plan extra time.

## Could be confused with

- **Sweep and crush:** the sweep must travel, the crush must stay still.
- **Lift and sweep:** block the sweep when both wrists are rising.
- **Relaxing the hand looks like a fist:** the wrist must stay at shoulder height, within 0.6 fh, while it closes.

## If tracking struggles

- Fast sweep blurs: use only the first and last clear wrist positions within 600 ms.
- Open and fist not clear at a distance: replace crush with `level` held for 500 ms.
- Rise not seen: accept both wrists above the eyes for 500 ms.
