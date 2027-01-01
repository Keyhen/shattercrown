# Shattercrown

Open **index.html** in a browser. No installer, npm, server or art builder is needed. On the Mac, run `open index.html` from this folder. Open the book to read the rules. Use the circular arrow to start fresh after editing the catalog. Saved games keep their dealt portraits.

## Where to edit

For publishing, see [GitHub Pages and Porkbun](docs/publishing.md). No build step or repository rename is needed.

| I want to… | Start here |
| --- | --- |
| Replace an illustration | Replace its file under assets/, keeping the path and name |
| Add or remove a portrait or environment | config/artwork.js |
| Rebalance damage, ranks or Blood Frenzy | config/rules.js |
| Enable individual playtest rules | config/rules.js → experiments |
| Change color or Thrall emphasis | styles/theme.css |
| Shape a frame or position a Vanguard | styles/portraits.css |
| Adjust spacing or mobile layouts | styles/layout.css and styles/portraits.css |
| Change the roll animation or supply audio | config/presentation.js and ui/effects.js |
| Edit vocabulary, buttons, instructions, endings or the rulebook | [English catalog](locales/en.js) and [language guide](docs/language.md) |
| Change combat, damage timing or recovery | engine/combat.js, phases.js or recovery.js |
| Edit buttons, input or saved-game behavior | ui/dialogs.js and ui/interactions.js |

## Test a change

Open **tests.html** for the offline rules suite. It reads no art catalog or image files. With Node installed, these independent commands run from this folder:

    node tests/run.cjs         # same game rules, no browser
    node tests/interface.cjs   # reroll and decline actions
    node tests/language.cjs    # catalog and placeholder checks
    node tests/artwork.cjs     # optional, advisory inventory check

See [Workshop](docs/workshop.md) for art, sound and playtest examples. Cinzel's license is in assets/OFL.txt.
