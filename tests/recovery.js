test('10 HP minus 1 on d4 and 1 on d6: no prompt, then full HP',g=>{
  wound(g,10,4,1);
  strike(g,6,1);
  endBattle(g);
  equal(g.options.length,0);
  equal(g.phase,'attack');
  equal(g.turn,2);
  expect(g.field[0].angry && g.field[0].hits===0);
  expect(free(g,4) && free(g,6));
});
test('Only dice used on this Thrall that can meet the threshold qualify', g=>{
  wound(g,10,4,2);
  strike(g,6,2);
  endBattle(g);
  equal(g.phase,'recover');
  equal(g.options.length,1);
  equal(g.options[0].d,6);
  equal(g.options[0].target,6);
});
test('Unreachable Thrall is omitted while another remains eligible', g=>{
  wound(g,10,4,1);
  strike(g,6,1);
  wound(g,9,8,2,1);
  endBattle(g);
  equal(g.options.length,1);
  equal(g.options[0].id,'f1');
  equal(g.options[0].target,7);
});
for (const result of [5,6,8]) test('Recovery against 6 remaining HP with roll '+result,g=>{
  const enemy=g.field[0];
  wound(g,10,8,4);
  endBattle(g);
  const before=g.hp;
  recover(g,0,()=>result);
  equal(g.hp,before-(result<6?rules.recoveryPenalty:0));
  equal(g.field.includes(enemy),result<6);
  equal(g.phase,'attack');
  expect(free(g,8));
});
test('Only one attempt across all weapons and targets',g=>{
  wound(g,6,6,3);
  wound(g,8,8,4,1);
  endBattle(g);
  equal(g.options.length,2);
  let rolls=0;
  const rollOnce=()=>{rolls++;return 5};
  recover(g,1,rollOnce);recover(g,0,rollOnce);
  equal(rolls,1);
  equal(g.turn,2);
});
test('Decline leaves the Thrall alive without a penalty',g=>{
  wound(g,10,8,4);
  endBattle(g);
  const before=g.hp;
  recover(g,-1);
  equal(g.hp,before);
  expect(g.field[0].angry);
});
test('A failed recovery can be lethal',g=>{
  g.hp=3;
  wound(g,10,8,4);
  endBattle(g);
  recover(g,0,()=>1);
  equal(g.phase,'dying');
});
test('Classic mode never prompts',g=>{
  g.wip=false;
  wound(g,10,8,4);
  endBattle(g);
  equal(g.phase,'attack');
});
test('Recovery can be disabled independently of embedded weapons',g=>{
  rules.experiments.violentRecovery=false;
  wound(g,10,8,4);
  endBattle(g);
  equal(g.phase,'attack');
  expect(rules.experiments.embeddedWeapons);
});
