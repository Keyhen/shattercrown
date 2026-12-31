// Enraged Thralls cannot be chipped down. Each die stands alone.
function hit(g, x, d, r) {
  const resisted = x.angry && r < hp(x);
  if (x.angry) x.hits = resisted ? 0 : hp(x);
  else x.hits += r;
  x.dice.push(d);
  x.dead = x.hits >= hp(x);
  const outcome = resisted ? 'no damage, needs '+hp(x)+' in one hit' :
    x.dead ? 'slain' : r ? (hp(x)-x.hits)+' HP left' : 'missed';
  note(g, (d === 'K' ? 'Kingslayer' : 'd'+d)+' rolled '+g.used[d]+
    ' against '+nameOf(x)+': '+outcome+'.');
  if (x.dead && x.id[0] === 't') revealVanguards(g);
  if (!living(g).length) g.phase = 'victory';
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
  if(!free(g,d)||(cleave?d==='K'||!pair(g,i):!x||!ready(g,x,d)))return;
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
