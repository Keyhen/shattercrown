test('Setup: 36 distinct cards, four per value, two guards and three Thralls', g => {
  equal(g.deck.length, 31);
  equal(g.guards.length, 2);
  equal(g.field.length, 3);
  const cards = [...g.deck,...g.guards,...g.field];
  equal(new Set(cards.map(x=>x.uid)).size, 36);
  for (let n=2;n<=10;n++) equal(cards.filter(x=>x.n===n).length,4);
});
test('Seeded runs repeat without any artwork', g => {
  equal(JSON.stringify(g), JSON.stringify(createGame(true,42)));
});
test('Alert Thralls take cumulative damage', g => {
  wound(g,8,4,3);
  strike(g,6,5);
  expect(g.field[0].dead);
});
test('Enraged Thralls resist separate small attacks without opening the court', g => {
  const enemy = g.field[0];
  enemy.angry = true;
  wound(g,8,4,4);
  strike(g,6,5);
  equal(enemy.hits,0);
  expect(!enemy.dead && !free(g,4) && !free(g,6));
  g.field[1].dead=g.field[2].dead=true;
  expect(!gate(g));
});
for(const result of [8,9]) test('Enraged 8 HP Thrall dies to a single '+result, g=>{
  g.field[0].angry=true;
  wound(g,8,10,result);
  expect(g.field[0].dead);
});
test('Surviving enraged Thrall attacks once and dies', g=>{
  const enemy=g.field[0];
  enemy.angry=true;
  endBattle(g);
  equal(g.hp,rules.startingHP-rules.enragedDamage-power[0]);
  expect(!g.field.includes(enemy));
});
test('Cleave failure consumes the attempt and lets the player assign the result', g=>{
  strike(g,4,1,'c0');
  expect(g.pending && !pair(g,1));
  attack(g,null,'f1');
  equal(g.field[1].hits,1);
  equal(g.field[0].hits,0);
  expect(!g.pending && g.cleaved);
});
test('Cleave can kill two intact adjacent Thralls',g=>{
  strike(g,20,20,'c1');
  expect(g.field[1].dead && g.field[2].dead);
});
test('Enraged center prevents both Cleaves', g=>{
  g.field[1].angry=true;
  expect(!pair(g,0) && !pair(g,1));
});
test('Kingslayer leaves play after a kill',g=>{
  attack(g,'K','f0');
  expect(!g.king && g.field[0].dead);
  attack(g,'K','f1');
  expect(!g.field[1].dead);
});
test('Blood Frenzy charges every living Tyrant only once',g=>{
  rage(g); rage(g);
  equal(g.hp,rules.startingHP-4*rules.frenzyCostPerTyrant);
  equal(Object.keys(g.frenzy).length,weapons.length);
});
test('A recycled Graveyard restores cards without old wounds',g=>{
  g.grave=g.deck.splice(0);
  g.field[0].dead=true;
  endBattle(g);
  equal(g.field.length,3);
  expect(g.field.every(x=>!x.dead && !x.hits));
});
