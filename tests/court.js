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
test('The Dwarf alone triggers the Human Vanguard, not the Elf',g=>{
  g.field.forEach(x=>x.dead=true);
  strike(g,10,10,'t1');
  expect(!g.court[0].dead && ready(g,g.guards[0]));
});
for(const mode of [true,false]) test('Both Vanguards can fall in one battle, playtest='+mode,g=>{
  g.wip=mode;
  g.court[0].dead=true;
  g.field.forEach(x=>x.n=2);
  g.guards[0].n=7;
  strike(g,4,2,'f0');
  strike(g,6,4,'c1');
  expect(!g.guards[0].show);
  strike(g,10,10,'t1');
  expect(ready(g,g.guards[0]) && !ready(g,g.court[2]));
  strike(g,8,7,'v2');
  expect(ready(g,g.court[2]));
  strike(g,20,20,'t2');
  expect(ready(g,g.guards[1]) && !ready(g,g.court[3]));
  attack(g,'K','v3');
  expect(ready(g,g.court[3]) && !g.king);
  equal(g.turn,1);
  endBattle(g);
  equal(g.turn,2);
  equal(g.field.length,3);
  expect(g.field.every(x=>!x.dead&&!x.hits) && !guarded(g,3) && !ready(g,g.court[3]));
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
  endBattle(g);
  g.seed=1500; // A high d12 roll against the last Ascended Tyrant.
  fatal(g,'t0');
  equal(g.phase,'sacrifice');
});
for(const result of [1,9,10,12]) test('Fatal Strike uses only one d12: '+result+' vs 10 HP',g=>{
  g.phase='dying';
  g.hp=0;
  const original=roll;
  const dice=[];
  try{
    roll=(_,sides)=>{dice.push(sides);return result};
    fatal(g,'t0');
  }finally{roll=original}
  equal(dice.join(','),'12');
  equal(!!g.court[0].dead,result>=10);
  equal(g.history[0][1].data.roll,result);
  equal(g.phase,'fallen');
});
test('Guarded targets and declining Fatal Strike consume no roll',g=>{
  g.phase='dying';
  const seed=g.seed;
  fatal(g,'t2');
  equal(g.phase,'dying');
  fatal(g,null);
  equal(g.phase,'defeat');
  equal(g.seed,seed);
});
test('Slaying the last Tyrant normally wins',g=>{
  g.court.slice(1).forEach(x=>x.dead=true);
  g.field.forEach(x=>x.dead=true);
  strike(g,20,20,'t0');
  equal(g.phase,'victory');
});
