# Iron Man versions: Spark, Siege and Shift

The player picks the Iron Man card, then one of three suits. Each suit has something the others do not. None is simply the best.

| | Spark (idea: Mark III) | Siege (idea: Hulkbuster, Mark 44) | Shift (idea: nano suit, Mark 85) |
|---|---|---|---|
| **Strength** | Best against flyers; no special limits | Strongest hits, knockback, blocks damage | Fastest shots, hits three lanes, flexible |
| **Weakness** | No defence, no knockback | Slow; basic cannot hit flyers or far enemies | Overheats; lowest damage per shot |
| **Good for** | Learning the game | Shield bots and bosses | Mixed waves, skilled players |
| **Difficulty** | 1 | 2 | 2 |

## Research

- **Mark III** (*Iron Man*, 2008) uses a gold-titanium alloy, which fixed the icing problem of the suit before it. [Wikipedia: film armors](https://en.wikipedia.org/wiki/Iron_Man's_armor_(Marvel_Cinematic_Universe))
- **Mark 44** is a set of add-on parts, made to hold back the Hulk. A flying service unit called Veronica supports it. (Same page.) A fan wiki says the unit also brings new parts when some break: [Marvel Database: MK XLIV](https://marvel.fandom.com/wiki/Iron_Man_Armor_MK_XLIV_(Earth-199999)). Sources do not agree on what Veronica exactly is.
- **Mark 85** (*Endgame*) keeps the nanotechnology of the Mark 50 and can change shape. (Wikipedia page above.) Tools such as an energy shield and a refocuser come from a fan wiki: [MCU Wiki: Mark LXXXV](https://marvelcinematicuniverse.fandom.com/wiki/Iron_Man_Armor:_Mark_LXXXV).

The overheating and "no flyers" limits are design choices for balance.

## Spark: the balanced suit

This is the suit being built now. `src/game/moves.ts` is the source for its rules.

| Power | Pose | Hold | Recharge | Job |
|---|---|---|---|---|
| Palm blast | One open palm | 150 ms | 0.75 s | One target |
| Chest beam | Both fists beside the ribs | 1 s | 9 s | One lane |
| Micro missiles | One forearm up, fist closed | 400 ms | 6 s | Several flyers |

**Keep it special:** only Spark has missiles that find flyers by themselves.

## Siege: the heavy suit

| | Basic: Ram fist | Skill: Ground pound | Ultimate: Fresh plates |
|---|---|---|---|
| Pose | Lift one fist to shoulder height, other hand low. | Both fists above your head, then bring them down. | Both fists beside your ribs, hold. |
| Rule | `level` on one side | Both wrists at least 0.3 fh above the eyes for 150 ms, then drop at least 1.5 fh within 500 ms | `ribs` |
| Hold | 200 ms | 150 ms at the top | 1 s |
| Recharge | 1.8 s | 7 s | 15 s |
| Damage | 45, pushes back 0.15 depth | 40 | Blocks the next 3 hits for 6 s, then a burst of 60 |
| Area | Ground, aimed lane, depth under 0.6 | Ground, near half of all lanes | Burst: near half of all lanes, flyers too |
| Metal / living | Same | Living also stunned for 1.5 s | Same |
| Effect | Large ghost fist shoots down the lane, dust ring | Flat shockwave with floor cracks | New plates fly in from the screen edges and lock on |

- **Confusion:** ram fist and ground pound differ by one hand or two. Block ram fist while both wrists are above the shoulders.
- **Fallback:** if the drop is lost to blur, fire when both wrists leave the top zone downwards.
- **Gear (original):** a deep-sea digger. Mustard yellow and charcoal, very wide round shoulders (shoulders), porthole helmet (head), big three-finger claws (palms and forearms). Keep shoulder parts under 1.2 fh high, so they do not hide enemies or the second player.
- **Reuse:** Spark's `ribs` signal; Dr. Doom's `level` signal; shockwave ring from Thor's clap.

## Shift: the shape-changing suit

| | Basic: Quick palm | Skill: Edge sweep | Ultimate: Full bloom |
|---|---|---|---|
| Pose | Show one open palm. | Sweep one closed hand across your body. | Open both hands, out wide. |
| Rule | `palm` on exactly one side, other wrist at least 0.8 fh below its shoulder | Not open; wrist moves at least 1.2 fh sideways within 450 ms | `wide`, both hands open |
| Hold | 100 ms | None | 700 ms |
| Recharge | 0.6 s | 6 s | 16 s |
| Damage | 18 | 35 | 90 in the aimed lane, 30 in the others |
| Area | One enemy near the palm | Near half of all lanes | All lanes, flyers too |
| Metal / living | Same | Same | Same |
| Effect | Short beam | Curved blade of light follows the forearm | Petals open behind the player, thin beams join into one |

- **Overheat:** each quick palm adds 1 heat, and 1 heat leaves every 0.9 s. At 6 heat the basic stops for 2.5 s. Show heat as colour on the gear, not only as a bar.
- **Confusion:** the palm needs an open hand and the sweep a closed one. The bloom needs both hands, and the palm is blocked when the other hand is up.
- **Fallback:** if the closed hand is unclear in the sweep, use the wrist path only and block the palm for 300 ms after it.
- **Gear (original):** liquid glass. Silver-blue with coral light. The mask flows in from the ears (head), a small off-centre light (chest), and the hand part changes shape for each power (palms and forearms).
- **Reuse:** Spark's palm beam; Magneto's sweep rule.

## Build order

Spark, then Shift (it reuses the palm beam), then Siege (it needs the most new models).
