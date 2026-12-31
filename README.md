# Shattercrown

To update an existing imported build, back it up, then copy index.html, app.js, engine.js, style.css, crown.css, tests.html and tests.js into its root. Keep its own art.js and assets directory. Start a new game to test the new Vanguard progression.

Open index.html to play, or place the extracted contents at the root of a GitHub Pages branch. No install, external requests, or build needed. Open tests.html for browser checks.

Drag a weapon onto a target or click both in turn. Use the crossed swords to Cleave. The book opens the rules, the scroll shows the log, and the reset arrow offers a fresh game with a choice of weapon finishes and playtest rules. Browser storage, when available, keeps the environment, equipment, artwork assignments and progress for the run.

engine.js handles combat and seeded sampling. art.js supplies the roster and scenes. The preview catalog uses legacy artwork; importing the art folder replaces the catalog and removes all legacy images from the resulting build. Tyrants are always Elf, Dwarf, Human, Android. Each slot has Jack, Queen, King and Ascended artwork in that order. Thralls are sampled without replacement within each value, not by race.

Only weapons committed to a surviving Vanguard stay behind in playtest mode. Its damage resets, and those weapons return during recovery after its death. A Vanguard can be targeted before wounding the Thralls. Fatal Strike targets one unguarded Tyrant after promotions. The Graveyard recycles if the Spawn runs out.

Cinzel is distributed under assets/OFL.txt. Keep art backups private and publish only artwork you have permission to distribute.
