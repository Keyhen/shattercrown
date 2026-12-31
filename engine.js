// No DOM dependencies. Each command mutates one serializable run.
const weapons=[4,6,8,10,20], ranks=['Jack','Queen','King','Ascended'],
      health=[10,8,6,4], power=[1,2,2,12], seats=['elf','dwarf','human','android'];
function createGame(wip=true,seed=Date.now()>>>0){
  const g={seed,wip,hp:12,turn:0,deck:[],grave:[],court:[],field:[],guards:[],history:[],king:true};
  for(let i=0;i<4;i++){
    g.court.push({id:'t'+i,i,race:seats[i],rank:0,hits:0,dice:[]});
  }
  g.environment=art.backgrounds[roll(g,art.backgrounds.length)-1];
  g.gear=0;
  for(let n=2;n<=10;n++){
    const pool=art.pool[n].slice();
    for(let i=0;i<4;i++){
      const [item]=pool.splice(roll(g,pool.length)-1,1);
      g.deck.push({...item,n,i,hits:0,dice:[]});
    }
  }
  shuffle(g);
  for(let i=2;i<=3;i++)g.guards.push({...g.deck.pop(),id:'v'+i,trap:[],show:false});
  spawn(g);
  return g;
}
function roll(g,n){
  g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;
  return 1+Math.floor(g.seed/4294967296*n);
}
function shuffle(g){
  for(let i=g.deck.length-1;i;i--){
    const j=roll(g,i+1)-1;
    [g.deck[i],g.deck[j]]=[g.deck[j],g.deck[i]];
  }
}
function note(g,s){
  g.history.unshift([g.turn,s]);g.history.length=Math.min(160,g.history.length);
}
function draw(g){
  if(!g.deck.length){
    g.deck=g.grave.splice(0);shuffle(g);note(g,'Graveyard reshuffled into the Spawn.');
  }
  return g.deck.pop();
}
function discard(g,{i,n,race,src,uid}){g.grave.push({i,n,race,src,uid,hits:0,dice:[]})}
function spawn(g){
  Object.assign(g,{turn:g.turn+1,phase:'attack',used:{},frenzy:{},cleaved:false,pending:null});
  g.field=g.field.filter(x=>!x.dead);
  while(g.field.length<3){
    // The legacy preview only has four paintings. Prefer visual variety there.
    if(art.preview){
      const j=g.deck.findIndex(x=>!g.field.some(y=>y.src===x.src));
      if(j>=0)g.deck.push(g.deck.splice(j,1)[0]);
    }
    g.field.push(draw(g));
  }
  g.field.forEach((x,i)=>x.id='f'+i);
  for(const x of all(g)){x.hits=0;x.dice=[]}
  note(g,'Thralls fill the battlefield.');
}
const all=g=>[...g.field,...g.court,...g.guards],
  living=g=>g.court.filter(x=>!x.dead),
  hp=x=>x.n||health[x.rank],
  nameOf=x=>x.id[0]==='t'?x.race+' '+ranks[x.rank]:(x.id[0]==='v'?'Vanguard ':'')+x.race+' ('+x.n+')',
  free=(g,d)=>d==='K'?g.king:weapons.includes(d)&&!g.used[d]&&!g.guards.some(v=>v.trap.includes(d)),
  gate=g=>g.field.every(x=>x.hits||x.dead),
  guarded=(g,i)=>i>=2&&!g.guards[i-2].dead,
  ready=(g,x)=>!x.dead&&(x.id[0]==='f'||(x.id[0]==='v'?x.show:gate(g)&&!guarded(g,x.i))),
  canRage=g=>g.phase==='attack'&&!g.pending&&!Object.keys(g.used).length&&!Object.keys(g.frenzy).length&&g.hp>living(g).length,
  pair=(g,i)=>!g.cleaved&&[g.field[i],g.field[i+1]].every(x=>x&&!x.hits&&!x.dead&&!x.angry);
function hit(g,x,d,r){
  const miss=x.angry&&x.hits+r>hp(x)&&d!=='K';
  if(!miss)x.hits+=r;
  x.dice.push(d);
  if(x.hits>=hp(x)){
    x.dead=true;
  }
  note(g,(d==='K'?'Kingslayer':'d'+d)+' rolled '+g.used[d]+' against '+nameOf(x)+(miss?': overshot.':x.dead?': slain.':r?': '+(hp(x)-x.hits)+' HP left.':': missed.'));
  if(!living(g).length)g.phase='victory';
}
function attack(g,d,id){
  if(g.phase!=='attack')return;
  const x=all(g).find(a=>a.id===id);
  if(g.pending){
    const p=g.pending;
    if(p.ids.includes(id)){g.pending=null;hit(g,x,p.d,p.r)}
    return;
  }
  const i=Number(id[1]),cleave=id[0]==='c';
  if(!free(g,d)||(cleave?d==='K'||!pair(g,i):!x||!ready(g,x)))return;
  let r=g.used[d]=g.frenzy[d]||roll(g,d==='K'?10:d);
  if(d==='K'){
    g.king=false;
    r=x.n||r>1?hp(x):0;
  }
  if(!cleave)return hit(g,x,d,r);
  g.cleaved=true;
  const a=g.field[i],b=g.field[i+1];
  if(r>=a.n+b.n){
    a.dead=b.dead=true;a.hits=a.n;b.hits=b.n;
    note(g,'d'+d+' rolled '+r+' and cleaved '+nameOf(a)+' and '+nameOf(b)+'.');
  }else{
    g.pending={ids:[a.id,b.id],d,r};
    note(g,'Cleave rolled '+r+'. Choose one of the two thralls.');
  }
}
function rage(g){
  if(!canRage(g))return;
  g.hp-=living(g).length;
  for(const d of weapons)if(free(g,d))g.frenzy[d]=roll(g,d);
  note(g,'Blood Frenzy cost '+living(g).length+' HP. Assign your rolls.');
}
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
      if(x.trap&&g.wip){
        if(x.hits){x.trap.push(...x.dice);note(g,x.dice.map(d=>'d'+d).join(', ')+' embedded in '+nameOf(x)+'.')}
      }else if(x.angry){hurt(g,x,2);x.dead=true}
      else if(x.hits){
        hurt(g,x,1);x.angry=true;
        if(g.wip)for(const d of x.dice)g.options.push({id:x.id,d});
      }
    }
    if(x.dead){discard(g,x);x.buried=true;if(x.trap)x.trap=[]}
  }
  const attackers=g.court.some(x=>x.hits)?living(g).filter(x=>x.hits):living(g).slice(0,1);
  for(const x of attackers){
    hurt(g,x,power[x.rank]);x.rank=Math.min(3,x.rank+1);
    note(g,'Tyrant '+(x.i+1)+' is now '+nameOf(x)+'.');
  }
  revealVanguards(g);
  g.loss=before-g.hp;
  if(!g.hp)g.phase='dying';
  else if(g.options.length)g.phase='recover';
  else nextBattle(g);
}
function nextBattle(g){
  spawn(g);note(g,'Last battle: '+g.loss+' HP lost. '+(g.reveals?.join(' ')||'Available weapons recovered.'));
}
function recover(g,index){
  if(g.phase!=='recover')return;
  const opt=g.options[index];
  if(opt){
    const x=g.field.find(x=>x.id===opt.id),r=roll(g,opt.d);
    if(r===x.n){x.dead=true;discard(g,x)}
    else {g.hp--;g.loss++}
    note(g,'Violent Retrieval rolled '+r+' against '+nameOf(x)+(x.dead?': slain.':': lost 1 HP.'));
  }
  if(!g.hp)g.phase='dying';else nextBattle(g);
}
function fatal(g,id){
  if(g.phase!=='dying')return;
  const x=living(g).find(t=>t.id===id&&!guarded(g,t.i));
  if(!x){if(!id)g.phase='defeat';return}
  const dice=[...weapons.filter(d=>!g.guards.some(v=>v.trap.includes(d))),12];
  const rolls=dice.map(d=>roll(g,d)),sum=rolls.reduce((a,b)=>a+b,0);
  if(sum>=hp(x))x.dead=true;
  note(g,'Fatal Strike against '+nameOf(x)+': '+rolls.join(' + ')+' = '+sum+'. '+(x.dead?'Slain.':'Survived.'));
  g.phase=living(g).length?'fallen':'sacrifice';
}
