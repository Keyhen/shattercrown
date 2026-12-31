# Shattercrown language pass

Open [the English catalog](../locales/en.js) in your editor. The [Spanish draft](../locales/es.js) has matching keys. In the game, choose **Rulebook → Language**. English is the default. The browser remembers the choice separately from the saved game when local storage is available.

## Find a line

| Key or prefix | Use |
| --- | --- |
| noun., state., weapon., rank., race. | Names, objects, conditions, card identities |
| verb. | Action vocabulary, including button labels |
| hint.start | First instruction about dragging a weapon |
| hint., board., card., nav., page., die. | Targeting, tooltips, headings, status, accessibility labels |
| recovery.option | Die, race, maximum HP and required roll |
| fatal.blocked | No exposed Tyrant. This is the line awaiting your rewrite. |
| fatal.help | Fatal Strike is available |
| title., end. | Ending headings, flavor text and replay choices |
| deck., grave., new., rage., recovery., fatal. | Other dialogs and choices |
| log. | Battle history, also used on the status line |
| rules. | Rulebook headings, explanations, examples and rank table |

Edit the text on the right of the colon. Leave the key on the left unchanged. Keep quotes and commas intact. Reload the game to see changes. For example:

    "hint.start": "Drag a weapon onto a Thrall, or select a die and then a target.",

The glossary is a terminology guide as well as a source of short labels. Editing a noun does **not** rewrite every sentence. Search the catalog for related forms too: slay, slays, slaying, slain. Translate the full message in context, including inflections. Avoid changing engine IDs or art filenames.

## Translation conventions

- Keep named placeholders such as {race}, {max} and {target}. Move them as needed. In recovery.option, {max} identifies the card and {target} is its remaining HP.
- Use plain text, not HTML. In rulebook paragraphs only, surround emphasis with two asterisks on each side and use \n for a line break.
- For card counts, use deck.one and deck.other. Add deck.zero, deck.two, deck.few or deck.many if the language uses them. The browser selects the category.
- For old saves, literal log entries retain their original wording. New events are translated at display time, including earlier turns. Switching language does not reroll dice or restart the game.
- English is the fallback for missing keys. Keep both the mechanical values and examples in the rulebook current when changing game balance.

## Add a language

1. Copy locales/en.js to a new file such as locales/fr.js. Change the first assignment to locales.fr and the language name to Français. For a region use bracket notation such as locales['fr-CA'].
2. Translate values. Add a classic script tag for the new file immediately after locales/es.js in index.html. The Rulebook selector lists registered languages automatically.
3. Run node tests/language.cjs and node tests/interface.cjs. Check long labels on a phone and desktop, especially the armory, recovery choices and end-of-battle messages. Check font coverage and layout for new scripts.

## Design references

Unity describes string tables and dynamic messages: https://docs.unity.com/en-us/engine/6000.3/manual/best-practice-guides/bpg-uiad-index/localization

Godot covers translation keys, named arguments, context and plural forms: https://docs.godotengine.org/en/latest/tutorials/i18n/internationalizing_games.html
