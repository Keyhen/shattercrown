# Shattercrown workshop

## Illustrations

The assets directory is the original editable tree. No importer or generator is used. Keep paths relative to index.html with forward slashes. Use ordinary spaces and parentheses, and match capitalization exactly for hosting.

For a new Thrall, add a file such as 06-goblins-099.png to assets/thralls and one quoted filename to thrallFiles in config/artwork.js. To retire it, remove that line before removing its file. The first number is full HP (02 to 10); the final number distinguishes illustrations. Keep at least four different images per value for visual variety. Each value draws four independently of race. If a pool is short the game reuses images rather than changing deck size. Empty pools have no portrait.

Each court row lists Jack, Queen, King and Ascended in that order. Rows follow Elf, Dwarf, Human and Android. Replace a path in place; deleting a slot shifts the ranks. Environments are an ordinary list. A new game picks one. The drawn artwork uses a different random stream from combat, so adding a portrait cannot change an attack roll.

Active weapon art lives in assets/gear: 0 is gold, 1 is silver and K means Kingslayer. assets/armory contains reference art. Preserve both directories. Do not publish originals or references without checking permissions.

## Presentation

For sound, add a file under assets/sounds and set attack, slain or endBattle to its relative path in config/presentation.js. For music, use assets/music and set music to a path. Empty strings are silent. A configured track loops after interaction. Set rollDuration to 0 to disable the roll animation. A system reduced-motion preference disables it too.

## Combat timing

1. Alert Thralls accumulate wounds. A surviving wounded Thrall deals its damage and becomes enraged.
2. Before healing, Violent Recovery offers only the weapons that wounded that Thrall and can meet its remaining HP. One reroll total across all targets. A success meets or beats remaining HP. A failed attempt costs the champion 1 HP. Declining costs nothing.
3. An enraged Thrall requires a single lethal roll. Reject insufficient dice or known Blood Frenzy results before spending a weapon. A legal roll that misses spends the weapon without adding wounds. The Kingslayer still bypasses normal damage.
4. Reveal the Human Vanguard on the Dwarf’s death and the Android Vanguard on the Human’s death. Resolve each reveal immediately, not at recovery. Slaying the guard exposes its Tyrant in the same battle.

Example: two 1s from a d4 and d6 leave a 10 HP Thrall at 8. Neither weapon qualifies. Two 2s leave 6 HP, so only the d6 is offered. If declined, a single 10 or more is needed next battle.

## Review before committing

Test the flow affected by the change. For artwork, start a fresh game and inspect the crop at wide and narrow widths. For gameplay, add a focused case in tests/ and update the rulebook. Avoid fixed image counts, filenames, screenshot comparisons or assumptions about randomly dealt art in mechanics tests.
