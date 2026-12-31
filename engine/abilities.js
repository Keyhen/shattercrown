function rage(g){
  if(!canRage(g))return;
  g.hp-=frenzyCost(g);
  for(const d of weapons)if(free(g,d))g.frenzy[d]=roll(g,d);
  note(g,'rage',{cost:frenzyCost(g)});
}
function fatal(g,id){
  if(g.phase!=='dying')return;
  const x=living(g).find(t=>t.id===id&&!guarded(g,t.i));
  if(!x){if(!id)g.phase='defeat';return}
  const dice=[...weapons.filter(d=>!g.guards.some(v=>v.trap.includes(d))),12];
  const rolls=dice.map(d=>roll(g,d)),sum=rolls.reduce((a,b)=>a+b,0);
  if(sum>=hp(x))x.dead=true;
  note(g,x.dead?'fatalKill':'fatalMiss',{enemy:identity(x),rolls,sum});
  g.phase=living(g).length?'fallen':'sacrifice';
}
