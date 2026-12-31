// Keep the art draw independent of deck order and combat randomness.
function newRun(playtest, seed) {
  const run = createGame(playtest, seed);
  const random = {seed: run.seed ^ 0x7be1};
  const pick = list => list.splice(roll(random, list.length) - 1, 1)[0];
  run.environment = art.backgrounds.length ? pick([...art.backgrounds]) : '';
  const cards = [...run.deck, ...run.guards, ...run.field];
  for (let n = 2; n <= 10; n++) {
    const candidates = art.pool[n] || [];
    let remaining = [...candidates];
    for (const card of cards.filter(x => x.n === n)) {
      if (!remaining.length) remaining = [...candidates];
      if (!remaining.length) continue;
      const image = pick(remaining);
      card.race = image.race;
      card.src = image.src;
    }
  }
  return run;
}

function artURL(src) {
  if (!src) return 'none';
  const url = new URL(src, document.baseURI).href.replaceAll("'", '%27');
  return "url('" + url + "')";
}
