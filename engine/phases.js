function hurt(g,x,n){
  g.hp=Math.max(0,g.hp-n);note(g,nameOf(x)+' dealt '+n+' damage.');
}
function revealVanguards(g){
  g.reveals=[];
  for(const [i,v] of g.guards.entries()){
    const eligible=i===0?g.court[0].dead&&g.court[1].dead:g.court[2].dead;
    if(!eligible||v.dead||v.show)continue;
    v.show=true;
    const message=(i?'Android':'Human')+' Vanguard revealed: '+v.race+', '+v.n+' HP.';
    g.reveals.push(message);note(g,message);
  }
}
function endBattle(g){
  if(g.phase!=='attack'||g.pending)return;
  const before=g.hp;
  g.options=[];
  for(const x of [...g.field,...g.guards.filter(v=>v.show&&!v.buried)]){
    if(!x.dead){
      if(x.trap && g.wip && rules.experiments.embeddedWeapons){
        if(x.hits){x.trap.push(...x.dice);note(g,x.dice.map(d=>'d'+d).join(', ')+' embedded in '+nameOf(x)+'.')}
      }else if(x.angry){hurt(g,x,rules.enragedDamage);x.dead=true}
      else if(x.hits){
        hurt(g,x,rules.alertDamage);x.angry=true;
      }
    }
    if(x.dead){discard(g,x);x.buried=true;if(x.trap)x.trap=[]}
  }
  const attackers=g.court.some(x=>x.hits)?living(g).filter(x=>x.hits):living(g).slice(0,1);
  for(const x of attackers){
    hurt(g,x,power[x.rank]);x.rank=Math.min(ranks.length-1,x.rank+1);
    note(g,'Tyrant '+(x.i+1)+' is now '+nameOf(x)+'.');
  }
  revealVanguards(g);
  g.options = recoveryOptions(g);
  g.loss=before-g.hp;
  if(!g.hp)g.phase='dying';
  else if(g.options.length)g.phase='recover';
  else nextBattle(g);
}
function nextBattle(g){
  spawn(g);note(g,'Last battle: '+g.loss+' HP lost. '+(g.reveals?.join(' ')||'Available weapons recovered.'));
}
