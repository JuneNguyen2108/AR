# Character library

Research for each hero: what they look like, what they do, and how we turn that into moves the camera can see. Powers and gear in the game are defined in `src/data/characters.ts`; these pages explain why.

| Page | Heroes |
|---|---|
| [Avengers](avengers.md) | Iron Man, Captain America, Hawkeye, Doctor Strange, Scarlet Witch, Thor, War Machine, Thanos, Ultron, Spider-Man |
| [Fantastic Four](fantastic-four.md) | Dr. Doom, Sue Storm |
| [X-Men](x-men.md) | Cyclops, Magneto |
| [DC](dc.md) | Batman, Superman, Wonder Woman |
| [Anime](anime.md) | Naruto, Son Goku |
| [Enemies](enemies.md) | Ground, air and boss enemies |
| [Power sheets](power-sheets/README.md) | Build-ready moves, numbers and gear for the next heroes |

## How to read an entry

- **Known for:** the reference. Statements with a link were checked; the rest is general knowledge of the character, so check it before relying on fine detail.
- **AR gear:** what we attach and where. Always our own design. Anchors are explained in [gear and effects](../research/03-gear-and-effects.md).
- **Moves:** what the camera looks for.
- **Difficulty:** how hard the tracking is. 1 is a simple pose; 3 needs careful finger tracking or fast movement.

## Template

```
## Name
**Known for:**
**AR gear:** item (anchor), ...
| Move | Camera looks for | Effect |
**Difficulty:** 1-3, and why
**Sources:**
```
