// Enraged Thralls cannot be chipped down. Each die stands alone.
function hit(g, x, d, r) {
  const resisted = x.angry && r < hp(x);
  if (x.angry) x.hits = resisted ? 0 : hp(x);
  else x.hits += r;
  x.dice.push(d);
  x.dead = x.hits >= hp(x);
  const outcome = resisted ? 'resist' : x.dead ? 'kill' : r ? 'wound' : 'miss';
  note(g,outcome,{weapon:d,roll:g.used[d],enemy:identity(x),max:hp(x),left:hp(x)-x.hits});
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
    note(g,'cleave',{die:d,roll:r,first:identity(a),second:identity(b)});
  }else{
    g.pending={ids:[a.id,b.id],d,r};
    note(g,'choose',{roll:r});
  }
}
