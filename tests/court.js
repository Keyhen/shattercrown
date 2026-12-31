test('Court is protected until the field takes damage',g=>{
  attack(g,20,'t0');
  expect(free(g,20));
  g.field.forEach(x=>x.hits=1);
  expect(ready(g,g.court[0]) && !ready(g,g.court[2]));
});
test('Unchallenged Tyrant attacks and promotes',g=>{
  endBattle(g);
  equal(g.court[0].rank,1);
  equal(g.hp,rules.startingHP-power[0]);
});
for(const first of [0,1]) test('First Vanguard waits for both kills, first seat '+first,g=>{
  g.court[first].dead=true;
  endBattle(g);
  attack(g,'K','v2');
  expect(!g.guards[0].show && g.king);
  g.court[1-first].dead=true;
  endBattle(g);
  expect(ready(g,g.guards[0]));
});
for(const mode of [true,false]) test('Vanguard plus Human kill reveals final guard, playtest='+mode,g=>{
  g.wip=mode;
  g.court[0].dead=g.court[1].dead=true;
  endBattle(g);
  g.field.forEach(x=>x.dead=true);
  attack(g,'K','v2');strike(g,20,20,'t2');
  expect(g.court[2].dead && !g.guards[1].show);
  endBattle(g);
  expect(ready(g,g.guards[1]));
});
test('Untouched guard takes nothing, wounded guard holds only committed weapons',g=>{
  const v=g.guards[0];
  v.show=true;v.n=10;
  endBattle(g);
  equal(g.deck.length,31);
  equal(v.trap.length,0);
  strike(g,6,2,'v2');endBattle(g);
  expect(!free(g,6) && free(g,4));
  equal(v.hits,0);
  attack(g,'K','v2');
  expect(v.dead && !free(g,6));
  endBattle(g);
  expect(free(g,6));
});
test('Ascended hit is lethal and a final strike cannot award normal victory',g=>{
  g.court[0].rank=3;
  endBattle(g);
  equal(g.phase,'dying');
  fatal(g,'t0');
  equal(g.phase,'fallen');
});
test('Mutual destruction is distinct from victory',g=>{
  g.court.slice(1).forEach(x=>x.dead=true);
  g.court[0].rank=3;
  endBattle(g);fatal(g,'t0');
  equal(g.phase,'sacrifice');
});
test('Slaying the last Tyrant normally wins',g=>{
  g.court.slice(1).forEach(x=>x.dead=true);
  g.field.forEach(x=>x.dead=true);
  strike(g,20,20,'t0');
  equal(g.phase,'victory');
});
