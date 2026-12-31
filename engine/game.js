// A run is plain data. A separate UI pass assigns portraits after dealing.
const weapons = rules.weapons;
const seats = rules.court;
const ranks = rules.ranks.map(rank => rank.name);
const health = rules.ranks.map(rank => rank.hp);
const power = rules.ranks.map(rank => rank.attack);
const frenzyCost = g => living(g).length * rules.frenzyCostPerTyrant;

function createGame(wip = true, seed = Date.now() >>> 0) {
  const g = {
    seed, wip, hp: rules.startingHP, turn: 0, deck: [], grave: [], court: [],
    field: [], guards: [], history: [], king: true, gear: 0, options: []
  };
  seats.forEach((race, i) => g.court.push({id: 't'+i, i, race, rank: 0, hits: 0, dice: []}));
  for (let n = 2; n <= 10; n++) {
    for (let i = 0; i < 4; i++) {
      g.deck.push({ n, i, uid: n+'-'+i, race: 'Thrall', hits: 0, dice: [] });
    }
  }
  shuffle(g);
  for (let i = 2; i <= 3; i++) {
    g.guards.push({...g.deck.pop(), id: 'v'+i, trap: [], show: false});
  }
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
// Store facts, not translated prose. Snapshot ranks before promotion.
function identity(x){
  return {kind:x.id[0],race:x.race,max:x.n,rank:x.rank};
}
function note(g,event,data={}){
  g.history.unshift([g.turn,{event,data}]);g.history.length=Math.min(160,g.history.length);
}
function draw(g){
  if(!g.deck.length){
    g.deck=g.grave.splice(0);shuffle(g);note(g,'shuffle');
  }
  return g.deck.pop();
}
function discard(g,{i,n,race,src,uid}){g.grave.push({i,n,race,src,uid,hits:0,dice:[]})}
function spawn(g){
  Object.assign(g,{turn:g.turn+1,phase:'attack',used:{},frenzy:{},cleaved:false,pending:null});
  g.field=g.field.filter(x=>!x.dead);
  while(g.field.length<3){
    g.field.push(draw(g));
  }
  g.field.forEach((x,i)=>x.id='f'+i);
  for(const x of all(g)){x.hits=0;x.dice=[]}
  note(g,'spawn');
}
const all=g=>[...g.field,...g.court,...g.guards],
  living=g=>g.court.filter(x=>!x.dead),
  hp=x=>x.n||health[x.rank],
  free=(g,d)=>d==='K'?g.king:weapons.includes(d)&&!g.used[d]&&!g.guards.some(v=>v.trap.includes(d)),
  gate=g=>g.field.every(x=>x.hits||x.dead),
  guarded=(g,i)=>i>=2&&!g.guards[i-2].dead,
  canSlayEnraged=(g,x,d)=>!x.angry||d==='K'||(g.frenzy[d]??d)>=hp(x),
  ready=(g,x,d=null)=>!x.dead&&(!d||canSlayEnraged(g,x,d))&&
    (x.id[0]==='f'||(x.id[0]==='v'?x.show:gate(g)&&!guarded(g,x.i))),
  canRage=g=>g.phase==='attack'&&!g.pending&&!Object.keys(g.used).length&&!Object.keys(g.frenzy).length&&g.hp>frenzyCost(g),
  pair=(g,i)=>!g.cleaved&&[g.field[i],g.field[i+1]].every(x=>x&&!x.hits&&!x.dead&&!x.angry);
