// Every case starts with its own run. No live art, screenshots, labels or storage.
const cases = [];
function test(name, run) { cases.push({name, run}); }
function expect(ok, message = 'Expectation failed') {
  if (!ok) throw new Error(message);
}
function equal(actual, expected) {
  expect(Object.is(actual, expected), 'Expected '+expected+', got '+actual);
}
function strike(game, die, result, id = 'f0') {
  expect(result > 0 && result <= die, 'Invalid test roll');
  game.frenzy[die] = result;
  attack(game, die, id);
}
function wound(game, n, die, result, slot = 0) {
  game.field[slot].n = n;
  strike(game, die, result, 'f'+slot);
}
